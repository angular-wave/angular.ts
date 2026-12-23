import {
  cpSync,
  existsSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join } from "node:path";

// Full example documents retain their own bootstrap. Fragments get a document
// with the local runtime and, when present, their companion script.
export function publishExamples(out, demos) {
  const examples = join(out, "examples");
  cpSync("../dist", join(out, "dist"), {
    recursive: true,
    filter: (file) => !/angular-ts\.|externs|\.gz$|\.map$/.test(file),
  });
  for (const name of readdirSync(examples, { recursive: true })) {
    const file = join(examples, name);
    if (name.endsWith(".js")) {
      // Resolve development imports against the shipped browser modules.
      const js = readFileSync(file, "utf8")
        .replaceAll(/(['"])\/src\/([\w/-]+)\.ts\1/g, '"../../dist/$2.js"')
        .replaceAll("'@angular-wave/angular.ts'", '"../../dist/index.js"');
      writeFileSync(file, js);
    }
    // The typed entry owns bootstrap for the standalone task board.
    if (name.endsWith("task-board-demo.html")) {
      const html = readFileSync(file, "utf8");
      writeFileSync(
        file,
        html.replace('import "../../utils/source-bootstrap.js";', ""),
      );
    }
    if (!demos.has(name.replaceAll("\\", "/"))) continue;
    let html = readFileSync(file, "utf8");
    if (!/<!doctype html>/i.test(html)) {
      const script = basename(file, ".html") + ".js";
      const companion = existsSync(join(dirname(file), script))
        ? `<script src="./${script}"></script>`
        : "";
      html = `<!doctype html><html lang="en"><head>
        <meta charset="utf-8"><title>AngularTS demo</title>
        <script src="../../angular.js"></script></head>
        <body>${html}${companion}</body></html>`;
    }
    html = html
      .replace(
        "</head>",
        '<link rel="stylesheet" href="../../demo.css"></head>',
      )
      .replace(
        /<script\s+type="module"\s+src="\/utils\/source-bootstrap.js"\s+data-angular-ts-entry="([^"]+)"\s*><\/script>/,
        '<script type="module">import "../../utils/source-bootstrap.js"; import "$1";</script>',
      );
    writeFileSync(file, html);
  }
}
