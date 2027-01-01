import { test } from "@playwright/test";
import { expectNoJasmineFailures } from "../../../playwright-jasmine.js";

const TEST_URL = "src/core/compile/compile.html?random=false";

test("unit tests contain no errors", async ({ page }) => {
  // This page runs over 700 Jasmine specs before Playwright collects coverage.
  test.setTimeout(120_000);
  await expectNoJasmineFailures(page, TEST_URL);
});
