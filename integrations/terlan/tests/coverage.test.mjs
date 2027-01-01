import { literalKey, nameBindingKeys } from "../tool/literal-keys.mjs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { coverageReport } from "../tool/coverage.mjs";

test("coverage measures published TypeScript members and identifies missing operations", (t) => {
  const root = mkdtempSync(path.join(tmpdir(), "terlan-coverage-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(path.join(root, "@types"));
  const pkg = { name: "@angular-wave/angular.ts", version: "0.37.0" };
  writeFileSync(path.join(root, "package.json"), JSON.stringify(pkg));
  const declarations = [
    [
      "@types/namespace.d.ts",
      `
      import type { Surface, Factory, NamespaceTable } from "./api.ts";
      declare global {
        export namespace ng {
          type Example = Surface;
          type ExampleFactory = Factory;
          type Namespaces = NamespaceTable;
          type Formatter = (label: string) => string;
          type Delay = number | ((attempt: number, error?: unknown) => number);
          type Link = ((label: string) => string) | ((label: string, detail?: boolean) => string);
          type MixedFactory = ((label: string) => string) | (new (label: string) => Surface);
          type Mode = "on" | "off";
          type Tags = Readonly<{ [K in keyof Pick<HTMLElementTagNameMap, "div">]: K }>;
        }
      }
    `,
    ],
    [
      "@types/api.d.ts",
      `
      declare class Base {
        private hidden: string;
        protected internal: string;
        _public: boolean;
      }
      export interface Surface extends Base {
        [key: \`data-\${string}\`]: string;
        readonly [key: number]: boolean;
        [key: symbol]: string;
        version: string;
        lookup(key: string): string;
        lookup(key: number): number;
        at(key: string): string;
        direction(key?: "to"): number;
        direction(key: "from"): boolean;
        direction(key: string): unknown;
        select(key: string): string;
      }
      export interface Factory {
        (label: string): string;
        new (label: string): Surface;
      }
      export interface NamespaceTable {
        (namespace: "vector"): string;
        (namespace: string): boolean;
      }
    `,
    ],
  ];
  const inputs = declarations.map(([file, source]) => {
    writeFileSync(path.join(root, file), source);
    return {
      path: file,
      package: pkg.name,
      package_version: pkg.version,
      namespace: "fixture.sdk",
      sha256: createHash("sha256").update(source).digest("hex"),
    };
  });
  const toProgram = 'fixture.sdk.Surface.direction["to"]';
  const fromProgram = 'fixture.sdk.Surface.direction["from"]';
  const toResult = `std.js.TypeScript.Evaluate[${literalKey(toProgram)}, {T}]`;
  const fromResult = `std.js.TypeScript.Evaluate[${literalKey(fromProgram)}, {T}]`;
  const manifest = {
    schema: "terlan.std.js.bindings.v1",
    inputs,
    coverage: { complete: true },
    typescript_literal_method_programs: { [toProgram]: {}, [fromProgram]: {} },
    outputs: [
      {
        module: "fixture.sdk.ng.Example",
        conditional_indexed_methods: ["select"],
        members: [
          { name: "read_version", js_name: "version", kind: "property" },
          { name: "lookup_string", js_name: "lookup", kind: "method" },
          { name: "at_name", js_name: "at", kind: "method", fixed_key: "name" },
          { name: "direction", js_name: "direction", kind: "method", arity: 2 },
          { name: "direction_to", js_name: "direction", kind: "method", fixed_key: "to", arity: 1, return_type: toResult },
          { name: "direction_from", js_name: "direction", kind: "method", fixed_key: "from", arity: 1, return_type: fromResult },
          { name: "direction_without_key", js_name: "direction", kind: "method", receiver_alias_of: "direction", arity: 1, return_type: toResult },
          { name: "read_number", js_name: "[number]", kind: "index" },
          { name: "read_symbol", js_name: "[symbol]", kind: "index" },
        ],
      },
      {
        module: "fixture.sdk.ng.ExampleFactory",
        members: [{ name: "new", kind: "construct", js_name: "" }],
      },
      {
        module: "fixture.sdk.ng.Namespaces",
        members: [
          { name: "call", kind: "call", js_name: "", fixed_key: "vector" },
          { name: "call_overload_2", kind: "call", js_name: "" },
        ],
      },
      { module: "fixture.sdk.ng.Mode", members: [] },
      { module: "fixture.sdk.ng.Formatter", members: [], callable_alias: true },
      { module: "fixture.sdk.ng.Delay", members: [
        { name: "call", kind: "guarded_call", js_name: "" },
        { name: "call_without_error", kind: "guarded_call", js_name: "", receiver_alias_of: "call" },
        { name: "as_number", kind: "primitive_narrow", js_name: "number" },
      ] },
      { module: "fixture.sdk.ng.Link", members: [
        { name: "call", kind: "union_call", js_name: "" },
        { name: "call_without_detail", kind: "union_call", js_name: "", receiver_alias_of: "call" },
      ] },
      { module: "fixture.sdk.ng.MixedFactory", callable_alias: true, members: [
        { name: "call", kind: "union_call", js_name: "" },
        { name: "new", kind: "construct", js_name: "" },
      ] },
    ],
  };
  const report = coverageReport(root, manifest);
  const type = (name) => report.types.find((entry) => entry.name === name);
  const member = (typeName, name) =>
    type(typeName).members.find((entry) => entry.name === name);
  assert.deepEqual(
    type("Example")
      .members.map((entry) => entry.name)
      .sort(),
    [
      "[`data-${string}`]",
      "[number]",
      "[symbol]",
      "_public",
      "at",
      "direction",
      "lookup",
      "select",
      "version",
    ],
  );
  assert.deepEqual(member("Example", "lookup"), {
    name: "lookup",
    kind: "method",
    signatures: 2,
    bindings: ["lookup_string"],
    partial: true,
  });
  assert.equal(member("Example", "at").partial, true);
  assert.equal(member("Example", "direction").partial, false);
  const withoutOmission = coverageReport(root, {
    ...manifest,
    outputs: manifest.outputs.map((output) => ({
      ...output,
      members: output.members.filter((binding) => binding.name !== "direction_without_key"),
    })),
  });
  const omittedDirection = withoutOmission.types
    .find((entry) => entry.name === "Example").members
    .find((entry) => entry.name === "direction");
  assert.equal(omittedDirection.partial, true);
  const withoutPrograms = coverageReport(root, {
    ...manifest,
    typescript_literal_method_programs: {},
  });
  const unprovedDirection = withoutPrograms.types
    .find((entry) => entry.name === "Example").members
    .find((entry) => entry.name === "direction");
  assert.equal(unprovedDirection.partial, true);
  assert.equal(member("Example", "select").indexedLookup, true);
  assert.equal(member("Example", "select").partial, true);
  assert.equal(member("Example", "[`data-${string}`]").kind, "index");
  assert.equal(member("Example", "[number]").partial, false);
  assert.equal(member("Example", "[symbol]").partial, true);
  assert.deepEqual(member("ExampleFactory", "new").bindings, ["new"]);
  assert.deepEqual(member("ExampleFactory", "call").bindings, []);
  assert.equal(member("Namespaces", "call").partial, false);
  assert.equal(member("Formatter", "call").callableAlias, true);
  assert.deepEqual(member("Delay", "call").bindings, ["call"]);
  assert.equal(member("Delay", "call").requiresNarrowing, true);
  assert.equal(member("Delay", "call").partial, false);
  assert.equal(member("Link", "call").signatures, 2);
  assert.equal(member("Link", "call").requiresNarrowing, undefined);
  assert.deepEqual(member("Link", "call").bindings, ["call"]);
  assert.equal(member("Link", "call").partial, false);
  for (const operation of ["call", "new"]) {
    const mixed = member("MixedFactory", operation);
    assert.equal(mixed.requiresNarrowing, true);
    assert.deepEqual(mixed.bindings, []);
    assert.deepEqual(mixed.bindingsWithoutNarrowing, [operation]);
    assert.equal(mixed.callableAlias, undefined);
  }
  assert.equal(member("MixedFactory", "call").callableAliasWithoutNarrowing, true);
  assert.deepEqual(type("Mode").members, []);
  assert.deepEqual(
    type("Tags").members.map((entry) => entry.name),
    ["div"],
  );
  assert.deepEqual(report.counts, {
    types: 9,
    missingTypes: 1,
    members: 18,
    missingMembers: 6,
    partialMembers: 4,
  });
  assert.equal(report.complete, false);

  const uncheckedAlias = coverageReport(root, {
    ...manifest,
    outputs: manifest.outputs.map((output) =>
      output.module === "fixture.sdk.ng.Delay"
        ? { ...output, callable_alias: true }
        : output),
  });
  const mixedDelay = uncheckedAlias.types.find((entry) => entry.name === "Delay").members[0];
  assert.deepEqual(mixedDelay.bindings, ["call"]);
  assert.equal(mixedDelay.callableAliasWithoutNarrowing, true);
  assert.equal(mixedDelay.partial, true);

  writeFileSync(
    path.join(root, "@types/api.d.ts"),
    "export type Changed = string;",
  );
  assert.throws(
    () => coverageReport(root, manifest),
    /declaration hash does not match @types\/api\.d\.ts/,
  );
});

test("binding keys preserve exact compiler literal bits", (t) => {
  const root = mkdtempSync(path.join(tmpdir(), "binding-keys-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, "std/js/manifests");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "std_js_bindings.json");
  const input = '{"generated_files":[],"bits":4607182418800017408}';
  writeFileSync(file, input);
  nameBindingKeys(root);
  assert.equal(readFileSync(file, "utf8"), input);
  writeFileSync(file, input.slice(0, -1) + ',"key":' + JSON.stringify('Atom["a"]') + '}');
  nameBindingKeys(root);
  const updated = readFileSync(file, "utf8");
  assert.match(updated, /4607182418800017408/);
  assert.equal(JSON.parse(updated).key, "BindingKey_a");
});
