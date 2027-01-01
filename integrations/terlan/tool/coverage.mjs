import { literalKey } from "./literal-keys.mjs";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { generateBindings } from "./bindings.mjs";
import { publicNamespaceTypes } from "./typescript-inventory.mjs";

function verifyDeclarationInputs(runtimeRoot, manifest, namespaceInput) {
  const runtime = JSON.parse(
    readFileSync(path.join(runtimeRoot, "package.json"), "utf8"),
  );
  if (
    runtime.name !== namespaceInput.package ||
    runtime.version !== namespaceInput.package_version
  ) {
    throw new Error(
      "binding manifest package or version does not match the selected runtime",
    );
  }
  for (const input of manifest.inputs) {
    const digest = createHash("sha256")
      .update(readFileSync(path.join(runtimeRoot, input.path)))
      .digest("hex");
    if (digest !== input.sha256) {
      throw new Error(
        `binding manifest declaration hash does not match ${input.path}`,
      );
    }
  }
}

function matchesMember(member, binding) {
  if (binding.receiver_alias_of !== undefined) return false;
  if (member.kind === "call" || member.kind === "construct") {
    return binding.kind === member.kind ||
      (member.kind === "call" && ["guarded_call", "union_call", "nonconstructible_call"].includes(binding.kind)) ||
      (member.kind === "construct" && binding.kind === "class_construct");
  }
  if (member.kind === "index") {
    return (
      (binding.kind === "index" || binding.kind === "index_set") &&
      binding.js_name === member.name
    );
  }
  return (
    binding.js_name === member.name &&
    (binding.kind === "method" ||
      (member.kind === "property" && binding.kind === "property"))
  );
}

function isGuardedInvocation(binding) {
  return ["guarded_call", "nonconstructible_call", "class_construct"].includes(binding.kind);
}

function coveredLiteralOverloads(member, bindings, allBindings, programPrefixes) {
  const literals = member.literalStringOverloads ?? [];
  return literals.filter(({ key, optional }) => {
    if (literals.filter((signature) => signature.key === key).length !== 1) return false;
    const binding = bindings.find((candidate) =>
      candidate.kind === "method" &&
      candidate.fixed_key === key &&
      !candidate.fixed_key_prefix?.length &&
      candidate.arity === 1 &&
      candidate.partial !== true &&
      candidate.specializes === undefined &&
      programPrefixes.some((prefix) => candidate.return_type?.startsWith(prefix)),
    );
    if (!binding) return false;
    return !optional || allBindings.some((candidate) =>
      candidate.kind === "method" &&
      candidate.js_name === binding.js_name &&
      candidate.fixed_key === undefined &&
      candidate.receiver_alias_of !== undefined &&
      candidate.arity === 1 &&
      candidate.partial !== true &&
      candidate.return_type === binding.return_type,
    );
  }).length;
}

export function coverageReport(runtimeRoot, manifest) {
  if (manifest.schema !== "terlan.std.js.bindings.v1") {
    throw new Error(`unexpected binding manifest schema ${manifest.schema}`);
  }
  const namespaceInput = manifest.inputs.find(
    (input) => input.path === "@types/namespace.d.ts",
  );
  if (!namespaceInput)
    throw new Error("binding manifest is missing the ng namespace input");

  verifyDeclarationInputs(runtimeRoot, manifest, namespaceInput);
  const sourceTypes = publicNamespaceTypes(
    path.resolve(runtimeRoot, namespaceInput.path),
  );
  if (!sourceTypes.length) throw new Error("ng namespace has no public types");

  const modules = new Map(
    manifest.outputs.map((output) => [output.module, output]),
  );
  const literalProgramPrefixes = Object.keys(manifest.typescript_literal_method_programs ?? {})
    .map((name) => `std.js.TypeScript.Evaluate[${literalKey(name)}, `);
  const counts = {
    types: sourceTypes.length,
    missingTypes: 0,
    members: 0,
    missingMembers: 0,
    partialMembers: 0,
  };
  const types = sourceTypes.map(({ typeName, members }) => {
    const moduleName = `${namespaceInput.namespace}.ng.${typeName[0].toUpperCase()}${typeName.slice(1)}`;
    const output = modules.get(moduleName);
    if (!output) counts.missingTypes++;
    return {
      name: typeName,
      module: output?.module ?? null,
      members: members.map((member) => {
        const candidates = (output?.members ?? []).filter((binding) =>
          matchesMember(member, binding),
        );
        const bindings = member.requiresNarrowing
          ? candidates.filter(isGuardedInvocation)
          : candidates;
        const bindingsWithoutNarrowing = member.requiresNarrowing
          ? candidates.filter((binding) => !isGuardedInvocation(binding)).map((binding) => binding.name)
          : [];
        const direct = bindings.filter(
          (binding) =>
            (binding.fixed_key === undefined ||
              (binding.kind === "call" && binding.partial !== true)) &&
            binding.specializes === undefined,
        );
        const completeSignatures = direct.length + coveredLiteralOverloads(
          member, bindings, output?.members ?? [], literalProgramPrefixes,
        );
        const exposedCallableAlias =
          member.kind === "call" && output?.callable_alias === true;
        const callableAlias = exposedCallableAlias && !member.requiresNarrowing;
        const callableAliasWithoutNarrowing = exposedCallableAlias && member.requiresNarrowing;
        const indexedLookup = member.kind === "method" &&
          output?.conditional_indexed_methods?.includes(member.name);
        const requiresReturnAdapter =
          callableAlias &&
          output.callable_alias_requires_return_adapter === true;
        // A common call already checks the argument domains of all arms.
        const commonCall = direct.some((binding) => binding.kind === "union_call");
        const supported = bindings.length > 0 || callableAlias || indexedLookup;
        const incompleteIndex =
          member.kind === "index" &&
          (!direct.some((binding) => binding.kind === "index") ||
            (!member.readonly &&
              !direct.some((binding) => binding.kind === "index_set")));
        counts.members++;
        const partial =
          supported &&
          (incompleteIndex ||
            bindingsWithoutNarrowing.length > 0 ||
            callableAliasWithoutNarrowing ||
            (requiresReturnAdapter && direct.length === 0) ||
            bindings.some((binding) => binding.partial === true) ||
            (!commonCall && Math.max(completeSignatures, Number(callableAlias)) <
              (member.signatures ?? 1)));
        if (!supported) counts.missingMembers++;
        if (partial) counts.partialMembers++;
        return {
          ...member,
          bindings: bindings.map((binding) => binding.name),
          ...(bindingsWithoutNarrowing.length > 0 && { bindingsWithoutNarrowing }),
          ...(callableAlias && { callableAlias }),
          ...(callableAliasWithoutNarrowing && { callableAliasWithoutNarrowing }),
          ...(indexedLookup && { indexedLookup }),
          ...(requiresReturnAdapter && { requiresReturnAdapter }),
          partial,
        };
      }),
    };
  });

  return {
    runtime: namespaceInput.package,
    version: namespaceInput.package_version,
    declarationHash: namespaceInput.sha256,
    complete:
      manifest.coverage.complete === true &&
      counts.missingTypes === 0 &&
      counts.missingMembers === 0 &&
      counts.partialMembers === 0,
    compilerCoverage: manifest.coverage,
    counts,
    types,
  };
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
        default: fileURLToPath(new URL("../../..", import.meta.url)),
      },
      check: { type: "boolean" },
    },
  });
  const output = mkdtempSync(path.join(tmpdir(), "angular-terlan-coverage-"));
  try {
    const runtimeRoot = path.resolve(values["runtime-root"]);
    generateBindings({ compiler: values.compiler, runtimeRoot, output });
    const manifest = JSON.parse(
      readFileSync(
        path.join(output, "std/js/manifests/std_js_bindings.json"),
        "utf8",
      ),
    );
    const report = coverageReport(runtimeRoot, manifest);
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    if (values.check && !report.complete) process.exitCode = 1;
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
}
