import { readFileSync } from "node:fs";
import { extname } from "node:path";
import MarkdownIt from "markdown-it";
import hljs from "highlight.js";

const md = new MarkdownIt();
export const escapeHtml = md.utils.escapeHtml;

function code(source, language) {
  const html = hljs.getLanguage(language)
    ? hljs.highlight(source, { language }).value
    : escapeHtml(source);
  return `<pre><code class="hljs language-${escapeHtml(language)}">${html}</code></pre>`;
}

// Terlan's base element makes all local URLs relative to the site root.
function links(text, route) {
  return text.replace(/\]\(([^()\s]+)\)/g, (original, href) => {
    if (/^(?:[a-z]+:|\/\/|#)/i.test(href)) return original;
    const { pathname, search, hash } = new URL(
      href,
      "https://docs.invalid" + route,
    );
    const path = pathname.startsWith("/docs/")
      ? pathname.toLowerCase()
      : pathname;
    return `](${path.slice(1) || "./"}${search}${hash})`;
  });
}

// Keep literal code and pipe tables out of Terlan's template parser. Terlan
// still renders the Markdown document, its headings, anchors and outline.
export function prepareMarkdown(body, route) {
  const blocks = [];
  const demos = [];
  const lines = body.split("\n");
  for (const token of md.parse(body, {})) {
    if (!token.map) continue;
    const [start, end] = token.map;
    let html, text;
    if (token.type === "fence" || token.type === "code_block") {
      text = token.content;
      html = code(text, token.info.trim().split(/\s+/)[0] || "text");
    } else if (token.type === "table_open") {
      text = lines.slice(start, end).join("\n");
      html = `<div class="table-wrap">${md.render(links(text, route))}</div>`;
    } else if (token.type === "paragraph_open" && end === start + 1) {
      const example = lines[start]
        .trim()
        .match(
          /^\[(Source|Live demo)\]\(\/(examples\/[\w-]+\/[\w-]+\.(?:html|js|css))\)$/,
        );
      if (!example) continue;
      const [, action, file] = example;
      const source = readFileSync(`static/${file}`, "utf8");
      if (action === "Source") {
        text = source;
        html = code(source, extname(file).slice(1));
      } else {
        if (!file.endsWith(".html"))
          throw new Error(`Expected an HTML demo at ${file}`);
        demos.push(file.slice("examples/".length));
        text = `Live demo of ${file.split("/").pop()}`;
        html = `<iframe title="${text}" src="${file}" loading="lazy"></iframe>`;
      }
    } else continue;
    const indent = lines[start].match(/^\s*/)[0];
    lines[start] = `${indent}AngularDocsBlock${blocks.length}End`;
    lines.fill("", start + 1, end);
    blocks.push({ html, text });
  }

  const markdown = links(lines.join("\n"), route)
    .replace(/^[ \t]*<!-- tested-by:[^\n]*-->[ \t]*$/gm, "")
    .replaceAll("{", "\uE000")
    .replaceAll("}", "\uE001");
  function restore(value, field) {
    return value
      .replaceAll("\uE000", "{")
      .replaceAll("\uE001", "}")
      .replace(
        /<p>AngularDocsBlock(\d+)End<\/p>|AngularDocsBlock(\d+)End/g,
        (_, paragraph, inline) => blocks[paragraph ?? inline][field],
      );
  }
  return { markdown, restore, demos };
}
