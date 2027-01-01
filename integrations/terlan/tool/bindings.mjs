import { nameBindingKeys } from "./literal-keys.mjs";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const packageRoot = fileURLToPath(new URL("..", import.meta.url));
const bindingManifest = "std/js/manifests/std_js_bindings.json";

function run(compiler, args, cwd, timeout = 120_000) {
  const result = spawnSync(compiler, args, {
    cwd,
    encoding: "utf8",
    timeout,
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(
      `${compiler} ${args.join(" ")} failed:\n${result.stdout}${result.stderr}`,
    );
  }
  return result.stdout;
}

export function generateBindings({
  compiler,
  runtimeRoot,
  output,
  additionalInputs = [],
  timeout,
}) {
  compiler = compiler.includes(path.sep) ? path.resolve(compiler) : compiler;
  runtimeRoot = path.resolve(runtimeRoot);
  output = path.resolve(output);
  const runtime = JSON.parse(
    readFileSync(path.join(runtimeRoot, "package.json"), "utf8"),
  );
  if (runtime.name !== "@angular-wave/angular.ts") {
    throw new Error(`expected Angular.ts runtime at ${runtimeRoot}`);
  }
  const version = run(compiler, ["--version"], runtimeRoot).match(
    /\b\d+\.\d+\.\d+(?:-[\w.-]+)?\b/,
  )?.[0];
  if (!version) throw new Error("compiler did not report its version");
  const inputs = [
    ["@types/namespace.d.ts", "terlan.angular"],
    ["@types/interface.d.ts", "terlan.angular.interfaces"],
    ["@types/core/di/injector.d.ts", "terlan.angular.di"],
    ...additionalInputs,
  ].map(([input, namespace]) => ({
    path: input,
    sha256: createHash("sha256")
      .update(readFileSync(path.join(runtimeRoot, input)))
      .digest("hex"),
    kind: "typescript-declaration",
    namespace,
  }));
  const manifest = {
    schema: "terlan.std.js.input-manifest.v1",
    generator: {
      name: "terlc",
      version,
      profile: "typescript-declarations",
      oxc_parser: true,
    },
    target_profile: "js.browser",
    emit_interfaces: false,
    source_package: {
      name: runtime.name,
      version: runtime.version,
      resolution: inputs[0].path,
    },
    inputs,
    computed_aliases: [
      {source: "terlan.angular.ng.RoutesOf"},
      {
        source: "terlan.angular.declarations.types.router.state.interface.RoutesOf",
        module: "terlan.angular.routing.RoutesOf",
      },
    ],
    module_exports: [
      [".", "terlan.angular.Exports"],
      ["./runtime", "terlan.angular.runtime.Composition"],
      ["./runtime/web-component", "terlan.angular.runtime.WebComponent"],
    ].flatMap(([entry, module]) => {
      const declarations = runtime.exports?.[entry]?.types;
      return typeof declarations === "string" ? [{
        path: declarations.replace(/^\.\//, ""),
        module,
        specifier: runtime.name + entry.slice(1),
      }] : [];
    }),
  };
  const staging = mkdtempSync(path.join(tmpdir(), "angular-terlan-inputs-"));
  try {
    const inputManifest = path.join(staging, "inputs.json");
    writeFileSync(inputManifest, `${JSON.stringify(manifest, null, 2)}\n`);
    run(
      compiler,
      ["bind", "typescript", "--manifest", inputManifest, "--out", output],
      runtimeRoot,
      timeout,
    );
    nameBindingKeys(output);
    return manifest;
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

function treeEntries(root, relative = "") {
  return readdirSync(path.join(root, relative), { withFileTypes: true })
    .flatMap((entry) => {
      const name = path.join(relative, entry.name);
      return entry.isDirectory() ? treeEntries(root, name) : [name];
    })
    .sort();
}

function refreshBindings({ output, check, compiler, runtimeRoot }) {
  output = path.resolve(output);
  const parent = path.dirname(output);
  const existing = existsSync(output);
  if (existing) {
    const manifest = JSON.parse(readFileSync(path.join(output, bindingManifest), "utf8"));
    if (manifest.schema !== "terlan.std.js.bindings.v1") {
      throw new Error(`expected an existing generated binding tree at ${output}`);
    }
  } else if (check) {
    throw new Error(`generated binding tree is missing at ${output}`);
  }
  mkdirSync(parent, { recursive: true });
  const staging = mkdtempSync(path.join(parent, ".terlan-bindings-"));
  const candidate = path.join(staging, "generated");
  const backup = path.join(staging, "previous");
  let keepBackup = false;
  try {
    generateBindings({ compiler, runtimeRoot, output: candidate });
    if (check) {
      const expected = treeEntries(candidate);
      const actual = treeEntries(output);
      const mismatch = expected.find((name, index) => name !== actual[index]
        || !readFileSync(path.join(candidate, name)).equals(readFileSync(path.join(output, name))));
      if (mismatch || expected.length !== actual.length) {
        throw new Error(`generated bindings differ at ${mismatch ?? actual[expected.length]}\nRun make bindings to regenerate them.`);
      }
      return;
    }
    if (existing) renameSync(output, backup);
    try {
      renameSync(candidate, output);
    } catch (error) {
      if (existing) {
        try {
          renameSync(backup, output);
        } catch (restoreError) {
          keepBackup = true;
          throw new AggregateError([error, restoreError], `previous bindings are at ${backup}`);
        }
      }
      throw error;
    }
  } finally {
    if (!keepBackup) rmSync(staging, { recursive: true, force: true });
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const { values } = parseArgs({
    options: {
      compiler: { type: "string", default: process.env.TERLC || "terlc" },
      "runtime-root": {
        type: "string",
        default: path.resolve(packageRoot, "../.."),
      },
      out: {
        type: "string",
        default: path.join(packageRoot, "generated"),
      },
      check: { type: "boolean" },
      replace: { type: "boolean" },
    },
  });
  const options = {
    compiler: values.compiler,
    runtimeRoot: values["runtime-root"],
    output: values.out,
  };
  if (values.check || values.replace) {
    refreshBindings({ ...options, check: values.check });
  } else {
    generateBindings(options);
  }
}
