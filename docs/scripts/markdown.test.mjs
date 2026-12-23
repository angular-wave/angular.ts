import assert from "node:assert/strict";
import test from "node:test";
import { parseFragment } from "parse5";
import { prepareMarkdown } from "./markdown.mjs";

function assertNoScriptElements(node) {
  assert.notEqual(node.tagName, "script");
  for (const child of node.childNodes ?? []) assertNoScriptElements(child);
}

test("keeps code literal in the page and the search index", () => {
  const code = [
    'import { start } from "app";',
    "@example",
    'const text = "<script>{{ value }}</script>";',
    'const mixed = "<ScRiPt defer>example()</ScRiPt>";',
    'const href = "[Example](../intro/)";',
  ].join("\n");
  const page = prepareMarkdown(
    ["Use `{{ value }}`.", "", "```ts", code, "```"].join("\n"),
    "/docs/page/",
  );
  assert.doesNotMatch(page.markdown, /[{}]|@example|import /);
  const html = page.restore(page.markdown, "html");
  assert.match(html, /<pre><code class="hljs language-ts">/);
  assert.match(html, /&lt;script&gt;{{ value }}&lt;\/script&gt;/);
  assert.ok(html.includes("&lt;ScRiPt defer&gt;example()&lt;/ScRiPt&gt;"));
  assertNoScriptElements(parseFragment(html));
  const text = page.restore(page.markdown, "text");
  assert.ok(text.includes(code));
  assert.ok(text.includes("Use `{{ value }}`."));
});

test("renders tables with local links and preserves nested routes", () => {
  const page = prepareMarkdown(
    [
      "[See also](../other/#start)",
      "",
      "| API | Guide |",
      "| --- | --- |",
      "| `$http` | [HTTP](/docs/services/http/) |",
    ].join("\n"),
    "/docs/guide/",
  );
  const html = page.restore(page.markdown, "html");
  assert.match(html, /<table>/);
  assert.ok(html.includes('<a href="docs/services/http/">HTTP</a>'));
  assert.ok(html.includes("[See also](docs/other/#start)"));
});

test("only explicit example links create live frames", () => {
  const page = prepareMarkdown(
    "[Source](/examples/counter/counter.html)\n\n[Live demo](/examples/counter/counter.html)\n\n[Read more](/examples/counter/counter.html)",
    "/docs/",
  );
  const html = page.restore(page.markdown, "html");
  assert.ok(html.includes("ng-click"));
  assert.equal(html.match(/<iframe/g).length, 1);
  assert.match(html, /src="examples\/counter\/counter.html"/);
  assert.ok(html.includes("[Read more](examples/counter/counter.html)"));
});
