import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

// Escape non-identifier characters reversibly so "$http", "http" and
// "HTTP" cannot collide, even in separately generated modules.
export function literalKey(value) {
  return "BindingKey_" + value.replace(/[^A-Za-z0-9]/gu,
    (ch) => "_" + ch.codePointAt(0).toString(16) + "_");
}

function replaceKeys(text, declarations) {
  return text.replace(/\bAtom\[("(?:[^"\\]|\\.)*")\]/gu, (_, quoted) => {
    const value = JSON.parse(quoted);
    const name = literalKey(value);
    declarations?.set(name, value);
    return name;
  });
}

export function nameKeys(source) {
  const keys = new Map();
  const body = replaceKeys(source, keys);
  if (!keys.size) return body;
  const header = /^(?:pub )?module [\w.]+\.(?:\s*import [^;]*?\.(?=\s|$))*/m.exec(body);
  if (!header) throw new Error("Missing module for binding keys");
  const block = Array.from(keys, ([name, value]) => {
    if (new RegExp("\\b" + name + "\\b").test(source)) throw new Error("Binding key collision " + name);
    return "const " + name + " = " + JSON.stringify(value) + ".";
  });
  const start = header.index + header[0].length;
  return body.slice(0, start) + "\n\n" + block.join("\n") + "\n" + body.slice(start);
}

export function nameBindingKeys(root) {
  const file = path.join(root, "std/js/manifests/std_js_bindings.json");
  const input = readFileSync(file, "utf8");
  // The compiler now names keys itself. Preserve its bytes, including
  // literal type programs with integer fields larger than 2^53.
  const manifest = JSON.parse(input, (_, value, context) =>
    typeof value === "number" && Number.isInteger(value) && !Number.isSafeInteger(value)
      ? JSON.rawJSON(context.source) : value);
  let changed = false;
  for (const entry of manifest.generated_files) {
    if (!entry.path.endsWith(".terl")) continue;
    const source = path.resolve(root, entry.path);
    if (!source.startsWith(path.resolve(root) + path.sep)) throw new Error("Invalid generated source path");
    const text = readFileSync(source, "utf8");
    const next = nameKeys(text);
    if (text === next) continue;
    if (createHash("sha256").update(text).digest("hex") !== entry.sha256)
      throw new Error("Stale generated binding " + entry.path);
    changed = true;
    writeFileSync(source, next);
    entry.sha256 = createHash("sha256").update(next).digest("hex");
  }
  if (!changed && !input.includes("Atom[")) return;
  const normalized = JSON.stringify(manifest, (_, value) =>
    typeof value === "string" ? replaceKeys(value) : value, 2);
  writeFileSync(file, normalized + "\n");
}
