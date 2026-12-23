#!/usr/bin/env node

import { readFile, readdir } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { parse } from "parse5";

const externalPattern = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/iu;

async function filesBelow(directory, current = directory) {
  const files = [];
  for (const entry of await readdir(current, { withFileTypes: true })) {
    const path = resolve(current, entry.name);
    if (entry.isDirectory()) files.push(...(await filesBelow(directory, path)));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

function inspect(html) {
  const anchors = new Set();
  const references = [];
  let base;
  function visit(node) {
    for (const { name, value } of node.attrs ?? []) {
      if (name === "id" || name === "name") anchors.add(value);
      if (node.tagName === "base" && name === "href") base ??= value;
      else if (name === "href" || name === "src") references.push(value);
    }
    for (const child of node.childNodes ?? []) visit(child);
  }
  visit(parse(html));
  return { anchors, references, base };
}

function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return undefined;
  }
}

export async function checkLinks(directory) {
  const root = resolve(directory);
  const files = new Set(await filesBelow(root));
  const documents = new Map();
  for (const file of files) {
    if (file.endsWith(".html"))
      documents.set(file, inspect(await readFile(file, "utf8")));
  }
  const prefix = documents.get(resolve(root, "index.html"))?.base ?? "/";
  const errors = [];
  let references = 0;
  for (const [document, info] of documents) {
    const sourceName = relative(root, document).replaceAll(sep, "/");
    if (info.base !== undefined && info.base !== prefix) {
      errors.push(`${sourceName}: unexpected base path ${info.base}`);
    }
    for (const rawReference of info.references) {
      const reference = rawReference.trim();
      if (!reference || externalPattern.test(reference)) continue;
      references += 1;
      const hashAt = reference.indexOf("#");
      const rawFragment = hashAt === -1 ? "" : reference.slice(hashAt + 1);
      const withoutFragment =
        hashAt === -1 ? reference : reference.slice(0, hashAt);
      const rawPath = withoutFragment.split("?", 1)[0];
      const path = decode(rawPath);
      const fragment = decode(rawFragment);
      if (path === undefined || fragment === undefined) {
        errors.push(`${sourceName}: invalid URL encoding in ${rawReference}`);
        continue;
      }
      if (path.startsWith("/") && !path.startsWith(prefix)) {
        errors.push(`${sourceName}: link outside site prefix: ${rawReference}`);
        continue;
      }
      // Terlan pages have a base element. TypeDoc and demos resolve their
      // links relative to the file that contains them.
      const candidate = path.startsWith("/")
        ? resolve(root, path.slice(prefix.length))
        : info.base
          ? resolve(root, path)
          : path
            ? resolve(dirname(document), path)
            : document;
      const relativeCandidate = relative(root, candidate);
      if (
        relativeCandidate === ".." ||
        relativeCandidate.startsWith(`..${sep}`)
      ) {
        errors.push(
          `${sourceName}: link escapes the site root: ${rawReference}`,
        );
        continue;
      }
      const target = [candidate, resolve(candidate, "index.html")].find(
        (file) => files.has(file),
      );
      if (target === undefined) {
        errors.push(`${sourceName}: missing target: ${rawReference}`);
        continue;
      }
      if (
        fragment &&
        target.endsWith(".html") &&
        !documents.get(target)?.anchors.has(fragment)
      ) {
        errors.push(
          `${sourceName}: missing fragment #${fragment}: ${rawReference}`,
        );
      }
    }
  }
  return { documents: documents.size, references, errors };
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const directory = resolve(process.argv[2] ?? "public");
  const result = await checkLinks(directory);
  if (result.errors.length > 0) {
    for (const error of result.errors) console.error(error);
    console.error(`${result.errors.length} broken local documentation links.`);
    process.exitCode = 1;
  } else {
    console.log(
      `Checked ${result.references} local links across ${result.documents} documentation pages.`,
    );
  }
}
