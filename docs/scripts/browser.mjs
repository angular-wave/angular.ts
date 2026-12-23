import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";

const prefix = new URL(process.env.DOCS_URL || "http://localhost:4173/")
  .pathname;
const server = await preview({
  base: prefix.endsWith("/") ? prefix : prefix + "/",
  build: { outDir: "public" },
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch();
try {
  const base = server.resolvedUrls.local[0];
  const page = await browser.newPage({ baseURL: base });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400)
      errors.push(`${response.status()} ${response.url()}`);
  });
  async function checkTabIcon() {
    const icon = page.locator('link[rel="icon"][type="image/svg+xml"]');
    assert.equal(
      await icon.evaluate((el) => el.href),
      new URL("images/logo.svg", base).href,
    );
  }
  await page.goto("./");
  await checkTabIcon();
  await page.evaluate(() => document.fonts.ready);
  for (const [selector, decoration] of [
    ["header .brand", "none"],
    ["header nav a", "underline"],
  ]) {
    const link = page.locator(selector).first();
    await link.hover();
    assert.equal(
      await link.evaluate((el) => getComputedStyle(el).textDecorationLine),
      decoration,
    );
  }
  for (const selector of [".brand", "h1"]) {
    const mark = page.locator(selector + " .wordmark");
    assert.equal(await mark.textContent(), "AngularTS");
    assert.equal(await mark.locator("span").textContent(), "TS");
    assert.equal(
      await mark.locator("span").evaluate((el) => getComputedStyle(el).color),
      "rgb(49, 120, 198)",
    );
    assert.ok(
      await mark.evaluate((el) =>
        document.fonts.check(
          getComputedStyle(el).fontWeight + ' 16px "Noto Sans"',
        ),
      ),
    );
  }
  const index = Promise.withResolvers();
  await page.route(
    "**/search-index.json",
    async (route) => {
      await index.promise;
      await route.continue();
    },
    { times: 1 },
  );
  await page.goto("docs/get-started/web-basics/");
  await page.waitForURL("docs/get-started/introduction/");
  await page.getByRole("searchbox").fill("ng-click");
  index.resolve();
  await page
    .locator("[data-terl-docs-search-results]")
    .getByText("ng-click", { exact: true })
    .click();
  await page.waitForURL("docs/directive/click/");
  assert.equal(await page.locator("h1").innerText(), "ng-click");
  await page.setViewportSize({ width: 390, height: 820 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.getByText("Browse documentation").click();
  assert.ok(await page.locator(".sidebar a[aria-current]").isVisible());
  await page.locator('article a[href*="typedoc/"]').first().click();
  await page.waitForURL("**/typedoc/types/Expression.html");
  await checkTabIcon();

  await page.goto("docs/");
  await page.locator("iframe").scrollIntoViewIfNeeded();
  const counter = page.frameLocator("iframe").getByRole("button");
  await counter.click();
  await page.frameLocator("iframe").getByText("Count is: 1").waitFor();

  await page.goto("examples/ng-class/ng-class.html");
  await page.locator('input[ng-model="invalid"]').check();
  await page.locator("p.has-error").waitFor();
  await page.goto("examples/ng-load/ng-load.html");
  await page.getByText("Image loaded").waitFor();
  await page.goto("examples/canvas/chart.html");
  await page.getByText("60", { exact: true }).waitFor();
  await page.goto("examples/task-board/task-board-demo.html");
  await page.getByText("Read the guide").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    `Verified navigation, search, TypeDoc and interactive examples at ${base}`,
  );
} finally {
  await browser.close();
  await server.close();
}
