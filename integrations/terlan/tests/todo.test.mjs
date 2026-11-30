import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium, firefox, request, webkit } from "playwright";

const packageRoot = fileURLToPath(new URL("..", import.meta.url));
const work = mkdtempSync(path.join(tmpdir(), "angular-terlan-todo-"));
const fixtureCompilerTimeout = Number(process.env.ANGULAR_TERLAN_FIXTURE_BUILD_TIMEOUT_MS ?? 1_200_000);
const defaults = { items: [
  { task: "Learn AngularTS", done: false },
  { task: "Build a Terlan app", done: false },
] };
let server;
let closed;
let address;
let serverLog = "";

before(async () => {
  const selected = process.env.TERLC || "terlc";
  const compiler = selected.includes(path.sep) ? path.resolve(selected) : selected;
  const runtimeRoot = path.resolve(process.env.ANGULAR_RUNTIME_ROOT || path.join(packageRoot, "../.."));
  const bindings = path.resolve(process.env.ANGULAR_TERLAN_BINDINGS || path.join(packageRoot, "generated"));
  const result = spawnSync("make", ["todo-app", `TERLC=${compiler}`, `RUNTIME_ROOT=${runtimeRoot}`, `BUILD_DIR=${work}`, `BINDINGS_DIR=${bindings}`], {
    cwd: packageRoot,
    encoding: "utf8",
    timeout: fixtureCompilerTimeout,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  server = spawn(compiler, ["serve", "_build/web", "--host", "127.0.0.1", "--port", "0"], {
    cwd: path.join(work, "todo-server"),
  });
  closed = once(server, "close").catch(() => []);
  address = await new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error(`Todo API did not start within ${fixtureCompilerTimeout} ms\n${serverLog}`)),
      fixtureCompilerTimeout,
    );
    const output = (chunk) => {
      serverLog += chunk;
      const match = serverLog.match(/terlc serve: (https:\/\/127\.0\.0\.1:\d+)/);
      if (match) {
        clearTimeout(timeout);
        resolve(match[1]);
      }
    };
    server.stdout.on("data", output);
    server.stderr.on("data", output);
    closed.then(() => {
      clearTimeout(timeout);
      reject(new Error(`Todo API exited before startup\n${serverLog}`));
    });
  });
});

after(async () => {
  if (server) {
    server.kill("SIGTERM");
    await closed;
  }
  rmSync(work, { recursive: true, force: true });
});

test("Terlan Todo API validates and stores snapshots in the server session", { timeout: 30_000 }, async () => {
  const options = { baseURL: address, ignoreHTTPSErrors: true };
  const session = await request.newContext(options);
  const independent = await request.newContext(options);
  try {
    const initial = await session.get("/api/todos");
    assert.equal(initial.status(), 200, await initial.text());
    assert.match(initial.headers()["cache-control"], /no-store/i);
    assert.match(initial.headers()["set-cookie"], /^terlan_session=/);
    assert.deepEqual(await initial.json(), defaults);

    const put = (data) => session.put("/api/todos", {
      headers: { "content-type": "application/json" },
      data,
    });
    const snapshot = { items: [{ task: "Generate bindings", done: true }] };
    const saved = await put(JSON.stringify(snapshot));
    assert.equal(saved.status(), 200, await saved.text());
    assert.deepEqual(await saved.json(), snapshot);
    for (const invalid of ["{", "null", '{"items":{}}', '{"items":[{"task":" ","done":false}]}',
      '{"items":[{"task":"Build","done":"yes"}]}']) {
      const rejected = await put(invalid);
      assert.equal(rejected.status(), 400, await rejected.text());
    }
    assert.deepEqual(await (await session.get("/api/todos")).json(), snapshot);
    assert.deepEqual(await (await independent.get("/api/todos")).json(), defaults);
  } finally {
    await Promise.all([session.dispose(), independent.dispose()]);
  }
});

for (const [name, browserType] of Object.entries({ chromium, firefox, webkit })) {
  test(`Todo built with checked-in bindings runs in ${name}`, { timeout: 90000 }, async () => {
    const browser = await browserType.launch({ headless: true });
    try {
      const page = await browser.newPage({ ignoreHTTPSErrors: true });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(new URL("/assets/index.html", address).href);
      await page.getByText("Learn AngularTS", { exact: true }).waitFor({ timeout: 15000 }).catch((error) => {
        if (errors.length) throw new Error(errors.join("\n"), { cause: error });
        throw error;
      });
      const rows = page.getByRole("listitem");
      assert.deepEqual(await rows.allTextContents().then((values) => values.map((value) => value.trim())), [
        "Learn AngularTS", "Build a Terlan app",
      ]);
      const title = page.getByRole("textbox", { name: "Todo title" });
      await title.fill("   ");
      await page.getByRole("button", { name: "Add", exact: true }).click();
      assert.equal(await rows.count(), 2);
      await title.fill("  Generate bindings  ");
      await page.getByRole("button", { name: "Add", exact: true }).click();
      await page.getByText("Generate bindings", { exact: true }).waitFor();
      assert.equal(await title.inputValue(), "");
      const checkbox = page.getByRole("checkbox", { name: "Learn AngularTS" });
      const readCompletion = () => page.evaluate(async () => {
        const { angular } = await import("/assets/angular-ts.esm.js");
        return angular.getModel("todoState").snapshot().items[0].done;
      });
      await page.route(new URL("/api/todos", address).href, (route) =>
        route.fulfill({ status: 503, json: { error: "Unavailable" } }), { times: 1 });
      await checkbox.click();
      const alert = page.getByRole("alert");
      await alert.waitFor();
      assert.equal(await alert.textContent(), "Could not save or load your tasks.");
      assert.equal(await checkbox.isChecked(), false);
      assert.equal(await readCompletion(), false);
      await checkbox.click();
      await page.locator("li.done").getByText("Learn AngularTS").waitFor();
      assert.equal(await readCompletion(), true);
      await page.waitForFunction(() => document.querySelector('li.done input[type="checkbox"]')?.checked);
      await page.waitForFunction(async () => {
        const response = await fetch("/api/todos");
        return response.ok && (await response.json()).items[0].done === true;
      });
      await page.getByRole("button", { name: "Archive completed" }).click();
      await page.getByText("Learn AngularTS", { exact: true }).waitFor({ state: "detached" });
      assert.deepEqual(await rows.allTextContents().then((values) => values.map((value) => value.trim())), [
        "Build a Terlan app", "Generate bindings",
      ]);
      const snapshot = await page.evaluate(async () => {
        const response = await fetch("/api/todos");
        return { status: response.status, state: await response.json() };
      });
      assert.equal(snapshot.status, 200);
      assert.deepEqual(snapshot.state, { items: [
        { task: "Build a Terlan app", done: false },
        { task: "Generate bindings", done: false },
      ] });
      await page.reload();
      await page.getByText("Generate bindings", { exact: true }).waitFor();
      assert.deepEqual(await rows.allTextContents().then((values) => values.map((value) => value.trim())), [
        "Build a Terlan app", "Generate bindings",
      ]);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
}
