import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import { parse } from "yaml";
import { prepareMarkdown, escapeHtml } from "./markdown.mjs";
import { publishExamples } from "./examples.mjs";

const version = JSON.parse(readFileSync("../package.json", "utf8")).version;
const base = new URL(process.env.DOCS_URL || "http://localhost:4173/");
if (!base.pathname.endsWith("/")) base.pathname += "/";
const read = (file) =>
  readFileSync(file, "utf8").replaceAll("@package-version@", version);
const work = mkdtempSync(".site-");
const out = join(work, "public");
const pages = new Map();

function prepareSite() {
  cpSync("terlan.toml", join(work, "terlan.toml"));
  cpSync("templates", join(work, "templates"), { recursive: true });
  const entry = "src/angular_docs/Site.terl";
  const imports = [];
  for (const file of readdirSync("content", { recursive: true }).sort()) {
    if (!file.endsWith(".md")) continue;
    const route =
      "/" +
      file
        .replaceAll("\\", "/")
        .toLowerCase()
        .replace(/(^|\/)_index\.md$/, "$1")
        .replace(/\.md$/, "/");
    if (pages.has(route)) throw new Error(`Duplicate route ${route}`);
    const match = read(join("content", file)).match(
      /^---\n([\s\S]*?)\n---\n([\s\S]*)$/,
    );
    if (!match) throw new Error(`Missing page metadata in ${file}`);
    const data = parse(match[1]);
    const parent = posix.dirname(route);
    const meta = {
      title: data.title.trim(),
      layout: "DocsLayout",
      kind: route === "/" ? "page" : "docs",
      section: route === "/" ? "Home" : "Documentation",
      description: data.description?.trim(),
      nav_title: data.linkTitle,
      weight: data.weight,
      parent: parent === "/" ? undefined : parent,
      aliases: data.aliases?.map((url) => url.replace(/\/$/, "")),
    };
    const header = Object.entries(meta)
      .filter(([, value]) => value != null)
      .map(([key, value]) => `  ${key} = ${JSON.stringify(value)}`)
      .join("\n");
    const page = prepareMarkdown(match[2], route);
    const target = `content${route}index.terl.md`;
    mkdirSync(dirname(join(work, target)), { recursive: true });
    writeFileSync(
      join(work, target),
      `@page {\n${header}\n}\n\n${page.markdown}`,
    );
    imports.push(`import markdown "../../${target}" as Page${pages.size}.`);
    pages.set(route, { ...page, description: meta.description });
  }
  mkdirSync(dirname(join(work, entry)), { recursive: true });
  writeFileSync(
    join(work, entry),
    read(entry).replace(
      "import std.template",
      imports.join("\n") + "\nimport std.template",
    ),
  );
  const compiler = process.env.TERLC || "terlc";
  execFileSync(
    compiler.includes("/") ? resolve(compiler) : compiler,
    [
      "static",
      "emit",
      entry,
      "--docs",
      "--as-of",
      new Date().toISOString().slice(0, 10),
      "--base-path",
      base.pathname,
      "--out-dir",
      "public",
    ],
    { cwd: work, stdio: "inherit" },
  );
}

// Keep the tab icon consistent on standalone examples and TypeDoc pages,
// which resolve URLs independently of the Terlan layout.
function publishIcons() {
  const icons = [
    '<link rel="icon" type="image/png" sizes="16x16" href="favicons/favicon-16x16.png">',
    '<link rel="icon" type="image/png" sizes="32x32" href="favicons/favicon-32x32.png">',
    '<link rel="icon" type="image/svg+xml" sizes="any" href="images/logo.svg">',
    '<link rel="apple-touch-icon" href="favicons/apple-touch-icon-180x180.png">',
  ]
    .join("\n")
    .replaceAll('href="', `href="${base.pathname}`);
  cpSync(join(out, "favicons/favicon.ico"), join(out, "favicon.ico"));
  for (const name of readdirSync(out, { recursive: true })) {
    if (!name.endsWith(".html")) continue;
    const file = join(out, name);
    const html = readFileSync(file, "utf8");
    if (html.includes("</head>")) {
      writeFileSync(
        file,
        html.replace("</head>", () => icons + "\n</head>"),
      );
    }
  }
}

function finishSite() {
  const index = join(out, "search-index.json");
  const search = JSON.parse(read(index));
  for (const doc of search.documents) {
    const route = new URL(doc.url, "https://docs.invalid/").pathname;
    doc.content = pages.get(route).restore(doc.content, "text");
  }
  writeFileSync(index, JSON.stringify(search));
  const urls = [];
  for (const [route, page] of pages) {
    const target = join(out, route, "index.html");
    const url = new URL(route.slice(1), base).href;
    urls.push(`<url><loc>${url}</loc></url>`);
    const description = page.description
      ? `<meta name="description" content="${escapeHtml(page.description)}">`
      : "";
    let html = page
      .restore(read(target), "html")
      .replace(
        "</head>",
        () => `${description}<link rel="canonical" href="${url}"></head>`,
      );
    if (route === "/")
      html = html
        .replace("<body>", '<body class="home">')
        .replace("AngularTS · AngularTS", "AngularTS")
        .replace(
          "<h1>AngularTS</h1>",
          '<h1><span class="wordmark">Angular<span>TS</span></span></h1>',
        );
    writeFileSync(target, html);
  }
  writeFileSync(
    join(out, "sitemap.xml"),
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
  );
  writeFileSync(
    join(out, "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${base.href}sitemap.xml\n`,
  );
  writeFileSync(
    join(out, "404.html"),
    read("templates/404.html").replace("@base@", base.pathname),
  );
  cpSync("static", out, {
    recursive: true,
    dereference: true,
    filter: (file) => !/(?:\.test\.js|\.spec\.[tj]s|-test\.html)$/.test(file),
  });
  cpSync(
    "node_modules/highlight.js/styles/github.css",
    join(out, "highlight.css"),
  );
  publishExamples(
    out,
    new Set([...pages.values()].flatMap((page) => page.demos)),
  );
  publishIcons();
}

try {
  prepareSite();
  finishSite();
  rmSync("public", { recursive: true, force: true });
  renameSync(out, "public");
  console.log(
    `Built ${pages.size} pages under ${base.pathname} with AngularTS ${version}.`,
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
