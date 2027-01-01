import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { generateBindings } from "../tool/bindings.mjs";
import { coverageReport } from "../tool/coverage.mjs";

const packageRoot = fileURLToPath(new URL("..", import.meta.url));
const runtimeRoot = path.resolve(
  process.env.ANGULAR_RUNTIME_ROOT || path.join(packageRoot, "../.."),
);
const selectedCompiler = process.env.TERLC || "terlc";
const compiler = selectedCompiler.includes(path.sep)
  ? path.resolve(selectedCompiler)
  : selectedCompiler;
const workspace = mkdtempSync(path.join(tmpdir(), "angular-terlan-test-"));
const bindings = path.join(workspace, "bindings");
const recipeRoot = path.join(workspace, "recipe");
const recipeBindings = path.join(recipeRoot, "bindings");
const compiled = path.join(workspace, "compiled");
const consumer = path.join(workspace, "consumer");
const manifestPath = "std/js/manifests/std_js_bindings.json";
const fixtureCompilerTimeout = Number(process.env.ANGULAR_TERLAN_FIXTURE_BUILD_TIMEOUT_MS ?? 1_200_000);
let buildInvalidCases;

function runCompiler(args, cwd, { bindingRoots = [recipeBindings], timeout = fixtureCompilerTimeout } = {}) {
  const result = spawnSync(compiler, args, {
    cwd,
    env: {
      ...process.env,
      TERLAN_JS_BINDING_MANIFESTS: bindingRoots
        .map((root) => path.join(root, manifestPath))
        .join(path.delimiter),
    },
    encoding: "utf8",
    timeout,
    maxBuffer: 16 * 1024 * 1024,
  });
  assert.ifError(result.error);
  return result;
}

function prepareFixtures() {
  for (const [name, page] of [["lifecycle", html], ["composition", compositionHtml]]) {
    const scripts = [...page.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)];
    assert.ok(scripts.length, `missing ${name} browser module`);
    for (const [, script] of scripts) {
      const parsed = spawnSync(process.execPath, ["--input-type=module", "--check"], {
        input: script,
        encoding: "utf8",
      });
      assert.ifError(parsed.error);
      assert.equal(parsed.status, 0, `${name} browser module\n${parsed.stderr}`);
    }
  }
  const inputs = generateBindings({ compiler, runtimeRoot, output: bindings, timeout: fixtureCompilerTimeout });
  const runtime = JSON.parse(
    readFileSync(path.join(runtimeRoot, "package.json"), "utf8"),
  );
  assert.equal(inputs.source_package.version, runtime.version);
  const manifestSource = readFileSync(
    path.join(bindings, manifestPath),
    "utf8",
  );
  const manifest = JSON.parse(manifestSource);
  for (const input of inputs.inputs) {
    assert.equal(
      input.sha256,
      createHash("sha256")
        .update(readFileSync(path.join(runtimeRoot, input.path)))
        .digest("hex"),
    );
  }
  const regenerated = path.join(workspace, "regenerated");
  generateBindings({ compiler, runtimeRoot, output: regenerated, timeout: fixtureCompilerTimeout });
  assert.equal(
    readFileSync(path.join(regenerated, manifestPath), "utf8"),
    manifestSource,
  );
  const report = coverageReport(runtimeRoot, manifest);
  for (const [name, operations] of [
    ["ControllerConstructor", ["call", "new"]],
    ["ProviderDefinition", ["call", "new"]],
    ["Injectable", ["new"]],
  ]) {
    const type = report.types.find((entry) => entry.name === name);
    for (const operation of operations) {
      const member = type.members.find((entry) => entry.name === operation);
      assert.equal(member.requiresNarrowing, true);
      assert.deepEqual(member.bindings, [operation]);
      assert.equal(member.partial, true);
    }
  }
  const childCall = report.types.find((type) => type.name === "ProgrammaticViewChild")
    .members.find((member) => member.kind === "call");
  assert.equal(childCall.requiresNarrowing, true);
  assert.deepEqual(childCall.bindings, ["call"]);
  assert.equal(childCall.partial, false);
  const inputCall = report.types.find((type) => type.name === "WebComponentInput")
    .members.find((member) => member.kind === "call");
  assert.equal(inputCall.requiresNarrowing, true);
  assert.deepEqual(inputCall.bindings, ["call"]);
  assert.equal(inputCall.partial, false);
  assert.ok(report.counts.types > 0 && report.counts.members > 0);
  const declarations = (name) => report.types.find((type) => type.name === name).members;
  for (const type of ["NativeCapabilityMethodMap", "NativeCapabilityEventMap"]) {
    assert.ok(declarations(type).length > 0);
    for (const member of declarations(type)) {
      assert.deepEqual(member.bindings, [member.name]);
      assert.equal(member.partial, false);
    }
  }
  const serviceWorker = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.ServiceWorkerConfig");
  for (const [name, binding] of [["scope", "scope"], ["type", "type_"], ["updateViaCache", "update_via_cache"]]) {
    assert.equal(serviceWorker.members.find((member) => member.name === binding).js_name, name);
  }
  for (const name of ["HttpDefaults", "HttpRequestConfig", "HttpRequestOptions"]) {
    const http = manifest.outputs.find((entry) => entry.module === `terlan.angular.ng.${name}`);
    assert.equal(http.members.find((member) => member.name === "credentials").return_type,
      "std.core.Option[std.js.Dom.RequestCredentials]");
  }
  const cookie = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.CookieOptions");
  assert.equal(cookie.members.find((member) => member.name === "expires").return_type,
    "std.core.Option[std.js.Date | std.js.Number.JsNumber | std.js.String.JsString]");
  const registryChange = declarations("StateRegistryService").find((member) => member.name === "onStatesChanged");
  assert.deepEqual(registryChange.bindings, ["on_states_changed"]);
  assert.equal(registryChange.partial, false);
  const eventBus = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.EventBusService");
  for (const [name, binding] of [["subscribe", "subscribe"], ["subscribeOnce", "subscribe_once"], ["unsubscribe", "unsubscribe"]]) {
    const overload = eventBus.members.find((member) => member.name === `${binding}_overload_2`);
    assert.equal(overload.parameters[1].skip_inference, true);
    assert.equal(overload.parameters[2].skip_inference, undefined);
    assert.equal(declarations("EventBusService").find((member) => member.name === name).partial, false);
  }
  const currencyOptions = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.CurrencyFilterOptions");
  const currencyConstructor = currencyOptions.members.find((member) => member.name === "construct");
  assert.deepEqual(currencyConstructor.js_names, [
    "localeMatcher", "currency", "currencyDisplay", "useGrouping", "minimumIntegerDigits",
    "minimumFractionDigits", "maximumFractionDigits", "minimumSignificantDigits", "maximumSignificantDigits",
  ]);
  assert.ok(currencyConstructor.parameters.every((parameter) => parameter.optional));
  const workerMessages = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.WorkerModelMessage");
  const snapshotMessage = workerMessages.members.find((member) => member.name === "from_type_angular_ts_worker_model_snapshot");
  assert.equal(snapshotMessage.kind, "shape_construct");
  assert.deepEqual(snapshotMessage.record_bounds, ["T"]);
  assert.equal(snapshotMessage.parameters[1].type, "T");
  assert.equal(snapshotMessage.parameters[2].optional, true);
  assert.equal(workerMessages.members.find((member) => member.name === "channel").js_name, "channel");
  assert.equal(workerMessages.members.find((member) => member.name === "type_").js_name, "type");
  const workerConfig = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.WorkerConfig");
  assert.deepEqual(workerConfig.members.filter(({ kind }) => kind === "shape_construct").map(({ name }) => name), ["from_restart_true", "from_restart_false", "without_restart"]);
  const credentialResult = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.NativeCredentialResult");
  assert.deepEqual(credentialResult.members.filter(({ kind }) => kind === "property").map(({ js_name }) => js_name), ["type"]);
  const literalTrue = "terlan.angular.literals.BooleanTrue";
  for (const [owner, key, optional] of [
    ["CanvasRenderer", "$nonscope", true],
    ["NativeCredentialClearResult", "cleared", false],
    ["NativeCredentialCreatePasskeyResult", "created", false],
    ["NativeCredentialCreatePasswordResult", "created", false],
    ["NativeNavigationRouteResult", "routed", false],
  ]) {
    const output = manifest.outputs.find((entry) => entry.module === `terlan.angular.ng.${owner}`);
    assert.equal(output.members.find((member) => member.js_name === key).return_type,
      optional ? `std.core.Option[${literalTrue}]` : literalTrue);
    const coverage = declarations(owner).find((member) => member.name === key);
    assert.equal(coverage.bindings.length, 1);
    assert.equal(coverage.partial, false);
  }
  const navigationChange = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.NativeNavigationChange");
  for (const name of ["as_native_navigation_bridge_change", "as_native_navigation_platform_change"]) {
    const member = navigationChange.members.find((entry) => entry.name === name);
    assert.equal(member.kind, "record_narrow");
    assert.equal(member.record_guard[0].key, "source");
  }
  assert.equal(navigationChange.members.find(({ name }) => name === "url").return_type, "std.core.Option[std.js.String.JsString]");
  const worker = declarations("NgModule").find((member) => member.name === "worker");
  assert.deepEqual(worker.bindings, ["worker"]);
  assert.equal(worker.partial, false);
  const workerService = declarations("WorkerService").find((member) => member.kind === "call");
  assert.deepEqual(workerService.bindings, ["call"]);
  assert.equal(workerService.partial, false);
  const restUpdateCoverage = declarations("RestService").find(({ name }) => name === "update");
  assert.deepEqual(restUpdateCoverage.bindings, ["update"]);
  assert.equal(restUpdateCoverage.partial, false);
  const restService = manifest.outputs.find(({ module }) => module === "terlan.angular.ng.RestService");
  const restUpdate = restService.members.find(({ name }) => name === "update");
  assert.deepEqual(restUpdate.type_constraints, ["std.js.Record.Partial[T]"]);
  assert.equal(restUpdate.return_type, "std.js.Promise[T | std.js.Null]");
  const orderCoverage = declarations("SecurityCredentialsConfig").find(({ name }) => name === "order");
  assert.deepEqual(orderCoverage.bindings, ["order"]);
  assert.equal(orderCoverage.partial, false);
  const credentials = manifest.outputs.find(({ module }) => module === "terlan.angular.ng.SecurityCredentialsConfig");
  const order = credentials.members.find(({ name }) => name === "order");
  assert.equal(order.return_type, "std.core.Option[std.js.ReadonlyArray[terlan.angular.literals.SecurityCredentialsConfigOrder]]");
  assert.equal(credentials.members.find(({ name }) => name === "set_order").parameters[0].type, order.return_type);
  const policyCoverage = declarations("SecurityPolicy").find(({ name }) => name === "check");
  assert.deepEqual(policyCoverage.bindings, ["check", "check_overload_2", "check_overload_3"]);
  assert.equal(policyCoverage.partial, false);
  const policy = manifest.outputs.find(({ module }) => module === "terlan.angular.ng.SecurityPolicy");
  const policyDecision = policy.members.find(({ name }) => name === "check").return_type;
  assert.equal(policyDecision, `${policy.module}.SecurityPolicyDecision`);
  assert.deepEqual(
    policyCoverage.bindings.map((binding) => policy.members.find(({ name }) => name === binding).parameters[0].type),
    ["RequestPolicyContext", "NavigationPolicyContext", "SecurityPolicyContext"].map((type) => `${policy.module}.${type}`),
  );
  const asyncDecision = `std.js.Promise[${policyDecision}]`;
  assert.equal(policy.members.find(({ name }) => name === "check_overload_2").return_type, asyncDecision);
  assert.equal(policy.members.find(({ name }) => name === "check_overload_3").return_type, `${asyncDecision} | ${policyDecision}`);
  const wasmOptions = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.WasmLoadOptions");
  const wasmConstructor = wasmOptions.members.find((member) => member.name === "construct");
  assert.deepEqual(wasmConstructor.js_names, ["source", "imports", "compile", "diagnostics"]);
  assert.equal(wasmConstructor.partial, undefined);
  assert.equal(wasmConstructor.parameters[1].type, "std.js.Dom.WebAssembly.Imports");
  assert.equal(wasmOptions.members.find((member) => member.name === "imports").return_type,
    "std.core.Option[std.js.Dom.WebAssembly.Imports]");
  const wasmService = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.WasmService");
  const wasmLoad = wasmService.members.find((member) => member.name === "load");
  assert.deepEqual(wasmLoad.type_constraints, ["std.js.Dom.WebAssembly.Exports"]);
  assert.equal(wasmLoad.type_application, undefined);
  const wasmAbi = manifest.outputs.find((entry) => entry.module.endsWith(".WasmAbiExports"));
  const memoryView = wasmAbi.members.find((member) => member.name === "memory").return_type;
  const memoryBinding = manifest.outputs.find((entry) => entry.module === memoryView);
  assert.equal(memoryBinding.members.find((member) => member.name === "buffer").return_type,
    "std.js.ArrayBuffer");
  assert.ok(memoryBinding.members.every((member) => !["grow", "set_buffer"].includes(member.name)));
  for (const [name, binding] of [["source", "source"], ["module", "module_"], ["instance", "instance"]]) {
    assert.deepEqual(declarations("WasmResource").find((member) => member.name === name).bindings, [binding]);
  }
  const wasmBind = declarations("WasmResource").find((member) => member.name === "bind");
  assert.deepEqual(wasmBind.bindings, ["bind"]);
  assert.equal(wasmBind.partial, false);
  const lazyState = declarations("RouterModule").find((member) => member.name === "lazyState");
  assert.deepEqual(lazyState.bindings, ["lazy_state"]);
  assert.equal(lazyState.partial, false);
  assert.ok(declarations("Validator").find((member) => member.kind === "call").callableAlias);
  for (const name of ["ListenerFn", "ModelParser"]) {
    const call = declarations(name).find((member) => member.kind === "call");
    assert.equal(call.callableAlias, true);
    assert.equal(call.partial, false);
  }
  assert.equal(declarations("CompileService").find((member) => member.kind === "call").callableAlias, true);
  const attach = manifest.outputs.find((entry) => entry.module.endsWith(".CloneAttachFn"));
  assert.equal(attach.callable_alias, true);
  assert.deepEqual(attach.members.find((member) => member.name === "call").parameters.map(({ optional }) => optional), [true, true]);
  assert.deepEqual(declarations("ParseService").find((member) => member.kind === "call").bindings, ["call"]);
  for (const name of ["compile", "link"]) {
    assert.deepEqual(declarations("Directive").find((member) => member.name === name).bindings, [name]);
  }
  for (const type of ["Scope", "Model"]) {
    for (const key of ["string", "number", "symbol"]) {
      const index = declarations(type).find((member) => member.kind === "index" && member.name === `[${key}]`);
      assert.equal(index.partial, false);
      assert.deepEqual(index.bindings, [`get_${key}_index`, `set_${key}_index`]);
    }
  }
  const model = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.Model");
  const restore = model.members.find((member) => member.name === "restore");
  const omittedRestore = model.members.find((member) => member.receiver_alias_of === "restore");
  assert.deepEqual(restore.parameters.map(({ optional }) => optional), [false, true]);
  assert.equal(omittedRestore.arity, 2);
  assert.deepEqual(omittedRestore.parameters, restore.parameters.slice(0, 1));
  for (const type of ["ClassMap", "ModelValidators", "AsyncModelValidators", "RestOptions", "RouteMap"]) {
    const index = declarations(type).find((member) => member.kind === "index" && member.name === "[string]");
    assert.equal(index.partial, false);
    assert.deepEqual(index.bindings, ["get_string_index", "set_string_index"]);
  }
  for (const name of ["params", "resolves"]) {
    const field = declarations("RouteContract").find((member) => member.name === name);
    assert.deepEqual(field.bindings, [name]);
    assert.equal(field.partial, false);
  }
  assert.deepEqual(declarations("ProgrammaticViewProperties").find((member) => member.name === "onclick").bindings, ["onclick"]);
  for (const field of ["onfullscreenchange", "onfullscreenerror"]) {
    const property = declarations("ProgrammaticViewProperties").find((member) => member.name === field);
    assert.deepEqual(property.bindings, [field]);
    assert.equal(property.partial, false);
  }
  for (const [property, binding] of [["id", "id"], ["className", "class_name"], ["textContent", "text_content"], ["role", "role"], ["childNodes", "child_nodes"]]) {
    assert.deepEqual(declarations("ProgrammaticViewProperties").find((member) => member.name === property).bindings, [binding]);
  }
  const defaultProperties = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.ProgrammaticViewProperties");
  assert.ok(!defaultProperties.members.some((member) => member.name === "with_disabled"));
  assert.match(defaultProperties.members.find((member) => member.name === "child_nodes").return_type, /std\.js\.Dom\.NodeListOf\[std\.js\.Dom\.ChildNode\]/);
  const restResponse = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.RestResponse");
  for (const [name, binding] of [["status", "status"], ["headers", "headers"], ["config", "config"], ["statusText", "status_text"], ["transportStatus", "transport_status"], ["source", "source"]]) {
    const property = declarations("RestResponse").find((member) => member.name === name);
    assert.deepEqual(property.bindings, [binding]);
    assert.equal(property.partial, false);
    assert.match(restResponse.members.find((member) => member.name === binding).return_type, /^std\.core\.Option\[/);
  }
  assert.equal(restResponse.members.find((member) => member.name === "data").return_type, "T");
  for (const prefix of ["aria", "data"]) {
    const key = "[`" + prefix + "-${string}`]";
    const index = declarations("ProgrammaticViewProperties").find((member) => member.kind === "index" && member.name === key);
    assert.deepEqual(index.bindings, [`get_${prefix}_index`, `set_${prefix}_index`]);
    assert.equal(index.partial, false);
    for (const operation of index.bindings) {
      const binding = defaultProperties.members.find((member) => member.name === operation);
      assert.deepEqual(binding.index_template, [`${prefix}-`, ""]);
    }
  }
  for (const [field, value] of [["element_node", 1], ["attribute_node", 2]]) {
    const literalType = `terlan.angular.literals.Number${value}`;
    assert.ok(defaultProperties.members.find((member) => member.name === field).return_type.includes(literalType));
    assert.ok(defaultProperties.members.find((member) => member.name === `with_${field}`).parameters[0].type.includes(literalType));
    const literal = manifest.outputs.find((entry) => entry.module === literalType);
    assert.deepEqual(literal.members.find((member) => member.name === "value").shape, { kind: "literal", value });
  }
  const tagMembers = declarations("ProgrammaticViewTags");
  assert.deepEqual(tagMembers.find((member) => member.name === "div").bindings, ["div_"]);
  assert.ok(tagMembers.every((member) => member.bindings.length > 0 && !member.partial));
  const angular = report.types.find((type) => type.name === "Angular");
  assert.deepEqual(angular.members.find((member) => member.name === "view").bindings, ["view"]);
  const ariaConfig = declarations("AriaService").find((member) => member.name === "config");
  assert.ok(ariaConfig.bindings.includes("config"));
  assert.ok(ariaConfig.bindings.includes("config_aria_current_token"));
  assert.equal(ariaConfig.partial, false);
  const angularBinding = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.Angular");
  const tokenType = "terlan.angular.interfaces.PublicInjectionTokens";
  for (const owner of ["Angular", "AngularService"]) {
    const runtime = manifest.outputs.find((entry) => entry.module === `terlan.angular.ng.${owner}`);
    const tokens = runtime.members.find((member) => member.name === "tokens");
    assert.equal(tokens.return_type, tokenType);
    const coverage = declarations(owner).find((member) => member.name === "tokens");
    assert.deepEqual(coverage.bindings, ["tokens"]);
    assert.equal(coverage.partial, false);
  }
  const tokens = manifest.outputs.find((entry) => entry.module === tokenType);
  assert.ok(tokens.members.every((member) => member.kind === "property"));
  for (const [name, native, literal] of [
    ["scope", "$scope", "PublicInjectionTokensScope"],
    ["state", "$state", "PublicInjectionTokensState"],
  ]) {
    const getter = tokens.members.find((member) => member.name === name);
    assert.equal(getter.js_name, native);
    assert.equal(getter.return_type, `terlan.angular.literals.${literal}`);
  }
  const viewType = angularBinding.members.find((member) => member.name === "view").return_type;
  const view = manifest.outputs.find((entry) => entry.module === viewType);
  const tag = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.ProgrammaticViewTag");
  for (const [operation, table] of [["attrs", "ProgrammaticViewAttributes"], ["props", "ProgrammaticViewLiteralProperties"]]) {
    const binding = view.members.find((member) => member.name === operation);
    assert.ok(tag.members.find((member) => member.name === "call").parameters[0].type.includes(binding.return_type));
    assert.match(binding.parameters[0].type, new RegExp(`\\.${table}$`));
    const dictionary = manifest.outputs.find((entry) => entry.module === `terlan.angular.${table}`);
    assert.equal(dictionary.members.find((member) => member.name === "from_entries").kind, "record_entries");
  }
  assert.ok(
    angular.members
      .find((member) => member.name === "createModule")
      .bindings.includes("create_module"),
  );
  for (const name of ["bootstrap", "injector"]) {
    const runtime = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.Angular");
    const binding = runtime.members.find((member) => member.name === name);
    assert.equal(binding.return_type, "terlan.angular.ng.InjectorService[std.js.Object]");
    assert.equal(binding.partial, undefined);
    assert.match(binding.parameters.at(-1).type, /VariadicCallable/);
  }
  const ngModule = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.NgModule");
  for (const name of ["NgModule", "RouterModule"]) {
    const provider = declarations(name).find((member) => member.name === "provider");
    assert.deepEqual(provider.bindings, ["provider"]);
    assert.equal(provider.partial, false);
  }
  const openRouter = ngModule.members.find((member) => member.name === "router");
  assert.match(openRouter.type_application, /\.NgModule\.router$/);
  assert.equal(openRouter.arity, 2);
  const configMap = manifest.outputs.find((entry) => entry.module.endsWith(".AngularConfigMap"));
  const canvasSupport = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.HtmlCanvasRuntimeSupport");
  const modesBinding = canvasSupport.members.find((member) => member.name === "modes");
  assert.equal(modesBinding.return_type, "terlan.angular.ng.HtmlCanvasRuntimeSupport.Modes");
  const canvasModes = manifest.outputs.find((entry) => entry.module === modesBinding.return_type);
  assert.deepEqual(canvasModes.members.filter((member) => member.kind === "property").map((member) => member.js_name),
    ["2d", "webgl", "webgpu"]);
  assert.equal(canvasModes.members.find((member) => member.name === "set_webgl").parameters[0].type, "Bool");
  const publicRouterConfig = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.RouterConfig");
  const scroll = publicRouterConfig.members.find((member) => member.name === "scroll");
  assert.match(scroll.return_type, /\.RouterScrollConfig\]$/);
  assert.equal(publicRouterConfig.members.find((member) => member.name === "set_scroll").parameters[0].type,
    scroll.return_type);
  const routerConfigSetter = configMap.members.find((member) => member.name === "set_router");
  assert.equal(routerConfigSetter.js_name, "$router");
  assert.match(routerConfigSetter.parameters[0].type, /\.RouterConfig\]$/);
  const partialParam = manifest.outputs.find((entry) => entry.module.endsWith(".PartialParamTypeDefinition"));
  const setParamTypes = publicRouterConfig.members.find((member) => member.name === "set_param_types");
  assert.equal(setParamTypes.js_name, "paramTypes");
  assert.equal(setParamTypes.parameters[0].type, `std.core.Option[std.js.Record[${partialParam.module}]]`);
  const constructPartialParam = partialParam.members.find((member) => member.name === "construct");
  assert.deepEqual(constructPartialParam.js_names, ["pattern", "raw", "inherit", "dynamic", "is", "encode", "decode", "equals"]);
  assert.ok(constructPartialParam.parameters.every((parameter) => parameter.optional));
  assert.equal(constructPartialParam.parameters[0].type, "std.js.RegExp");
  assert.equal(constructPartialParam.parameters[4].type, "(std.js.Unknown) -> Bool");
  const runtimeContract = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.Angular");
  const serviceContract = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.AngularService");
  const scopeElementClass = runtimeContract.members.find((entry) => entry.name === "scope_element");
  assert.equal(scopeElementClass.kind, "property");
  assert.equal(scopeElementClass.js_name, "ScopeElement");
  assert.equal(serviceContract.members.find((entry) => entry.name === "scope_element").return_type,
    scopeElementClass.return_type);
  const classContract = manifest.outputs.find((entry) => entry.module === scopeElementClass.return_type);
  const observedAttributes = classContract.members.find((entry) => entry.name === "observed_attributes");
  assert.equal(observedAttributes.js_name, "observedAttributes");
  assert.equal(observedAttributes.return_type, "std.js.Array[std.js.String.JsString]");
  assert.ok(classContract.members.every((entry) => entry.kind !== "construct"));
  const elementScope = runtimeContract.members.find((entry) => entry.name === "get_scope");
  assert.equal(elementScope.kind, "method");
  assert.equal(elementScope.js_name, "getScope");
  assert.equal(elementScope.parameters[0].type, "std.js.Dom.Element");
  assert.equal(elementScope.return_type, "std.core.Option[terlan.angular.ng.Scope]");
  assert.equal(elementScope.undefined_only, true);
  const elementAttribute = runtimeContract.members.find((entry) => entry.name === "get_normalized_attr");
  assert.equal(elementAttribute.return_type, "std.core.Option[std.js.String.JsString]");
  assert.equal(elementAttribute.undefined_only, true);
  const scopeContract = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.Scope");
  const watch = scopeContract.members.find((entry) => entry.name === "watch");
  assert.equal(watch.return_type, "std.core.Option[() -> std.core.Unit]");
  assert.equal(watch.undefined_only, true);
  assert.equal(watch.parameters[1].type, "(std.js.Unknown, std.js.Object | std.js.Undefined) -> std.core.Unit");
  const on = scopeContract.members.find((entry) => entry.name === "on");
  assert.equal(on.return_type, "() -> std.core.Unit");
  assert.equal(on.parameters[1].type, "std.js.Callable.VariadicCallable[std.js.Callable.UnknownArguments]");
  const getTarget = scopeContract.members.find((entry) => entry.name === "get");
  assert.equal(getTarget.parameters[0].type, "terlan.angular.ng.Scope.ScopeTarget");
  assert.equal(getTarget.parameters[1].type, "std.js.Number.JsNumber | std.js.String.JsString | std.js.Symbol");
  assert.equal(scopeContract.members.find((entry) => entry.name === "delete_property").parameters[1].type,
    getTarget.parameters[1].type);
  const scopeTarget = manifest.outputs.find((entry) => entry.module === getTarget.parameters[0].type);
  for (const kind of ["string", "number", "symbol"]) {
    assert.equal(scopeTarget.members.find((entry) => entry.name === `get_${kind}_index`).return_type,
      "std.js.Unknown");
    assert.ok(!scopeTarget.members.some((entry) => entry.name === `set_${kind}_index`));
  }
  const stateService = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.StateService");
  for (const generated of [ngModule, runtimeContract, stateService]) {
    const generatedContract = runCompiler([
      "check", path.join(bindings, generated.test), "--cache-dir", path.join(workspace, "cache"),
    ], bindings, { bindingRoots: [bindings] });
    assert.equal(generatedContract.status, 0, `${generatedContract.stdout}\n${generatedContract.stderr}`);
  }
  const service = ngModule.members.find((member) => member.name === "service");
  assert.equal(service.arity, 3);
  assert.equal(service.partial, undefined);
  assert.match(service.parameters[1].type, /VariadicCallable\[std\.js\.Callable\.NeverArguments\]/);
  assert.match(service.parameters[1].type, /VariadicConstructor\[std\.js\.Callable\.AnyArguments\]/);
  const routerModule = manifest.outputs.find((member) => member.module === "terlan.angular.ng.RouterModule");
  assert.equal(routerModule.members.find((member) => member.name === "name").return_type, "std.js.String.JsString");
  const routedService = routerModule.members.find((member) => member.name === "service");
  assert.match(routedService.return_type, /\.NgModule$/);
  assert.deepEqual(routedService.parameters, service.parameters);
  const filterFactory = "std.js.Callable.VariadicFunction[std.js.Callable.AnyArguments, std.js.Callable.VariadicCallable[std.js.Callable.AnyArguments]]";
  for (const module of [ngModule, routerModule]) {
    const typedComponent = module.members.find((member) => member.name === "component_overload_2");
    assert.equal(typedComponent.js_name, "component");
    assert.equal(typedComponent.receiver_overload_of, "component");
    assert.equal(typedComponent.partial, undefined);
    assert.deepEqual(typedComponent.type_constraints, ["terlan.angular.ng.Controller"]);
    assert.match(typedComponent.parameters[1].type, /\.ComponentDefinition\[TController,/);
    const filter = module.members.find((member) => member.name === "filter");
    assert.equal(filter.arity, 3);
    assert.equal(filter.partial, undefined);
    assert.equal(filter.parameters[1].type, `${filterFactory} | terlan.angular.interfaces.AnnotatedFactory[${filterFactory}]`);
    const model = module.members.find((member) => member.name === "model");
    assert.equal(model.arity, 3);
    assert.deepEqual(model.record_bounds, ["T"]);
    assert.match(model.parameters[1].type, /\.ModelInitializer\[T\]$/);
    const directive = module.members.find((member) => member.name === "directive");
    assert.equal(directive.arity, 3);
    assert.equal(directive.partial, true);
    assert.match(directive.parameters[1].type, /std\.js\.Array\[std\.js\.Callable\.VariadicFunction/);
    assert.match(directive.parameters[1].type, /terlan\.angular\.interfaces\.Directive\[std\.js\.Unknown,/);
    const workflow = module.members.find((member) => member.name === "workflow");
    assert.equal(workflow.arity, 3);
    assert.equal(workflow.partial, undefined);
    assert.deepEqual(workflow.type_parameters, ["TDefinition"]);
    assert.match(workflow.type_constraints[0], /\.NamedWorkflowDefinition$/);
    assert.match(workflow.parameters[1].type, /AnnotatedFactory\[\(\) -> TDefinition\]/);
    const typedWorkflow = module.members.find((member) =>
      member.js_name === "workflow" && member.type_parameters?.includes("TContract"));
    assert.equal(typedWorkflow.arity, 3);
    assert.deepEqual(typedWorkflow.type_constraints, [
      "{data: std.js.Object, commands: std.js.Object, state: std.js.String.JsString}",
    ]);
    assert.match(typedWorkflow.parameters[1].type, /\.WorkflowConfig\[TContract\]/);
    assert.match(typedWorkflow.parameters[1].type, /AnnotatedFactory\[\(\) -> [^|]*\.WorkflowConfig\[TContract\]\]/);
    for (const [name, options] of [["app_component", "AppComponentOptions"], ["web_component", "ScopeElementConstructor"]]) {
      const registration = module.members.find((member) => member.name === name);
      assert.deepEqual(registration.object_bounds, ["T"]);
      assert.match(registration.parameters[1].type, new RegExp(`\\.${options}\\[T\\]$`));
      assert.equal(registration.partial, undefined);
    }
  }
  const definition = manifest.outputs.find((entry) => entry.module === "terlan.angular.records.NamedWorkflowDefinition");
  const workflowConstructor = definition.members.find((member) => member.name === "construct");
  assert.equal(workflowConstructor.parameters[workflowConstructor.js_names.indexOf("commands")].type,
    "std.js.Record[terlan.angular.records.NamedWorkflowDefinitionCommands]");
  const command = manifest.outputs.find((entry) => entry.module === "terlan.angular.records.NamedWorkflowDefinitionCommands");
  const commandConstructor = command.members.find((member) => member.name === "construct");
  assert.deepEqual(commandConstructor.parameters[commandConstructor.js_names.indexOf("execute")], {
    optional: true,
    type: "std.js.Callable.VariadicCallable[std.js.Callable.NeverArguments]",
    undefined_only: true,
  });
  const appComponent = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.AppComponentOptions");
  const appComponentConstructor = appComponent.members.find((member) => member.name === "construct");
  assert.deepEqual(appComponentConstructor.object_bounds, ["T"]);
  assert.deepEqual(appComponentConstructor.js_names, ["template", "shadow", "scope", "inputs", "isolate", "connected", "disconnected", "attributeChanged"]);
  assert.equal(appComponentConstructor.partial, undefined);
  const inputConfig = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.WebComponentInputConfig");
  const converterType = inputConfig.members.find((member) => member.name === "type_").return_type;
  assert.match(converterType, /^std\.core\.Option\[.*\.WebComponentInputType\]$/);
  const converter = manifest.outputs.find((entry) => entry.module === converterType.slice("std.core.Option[".length, -1));
  const coerce = converter.members.find((member) => member.name === "call");
  assert.equal(coerce.kind, "union_call");
  assert.deepEqual(coerce.parameters, [{ type: "std.js.Unknown", optional: false, rest: false }]);
  assert.equal(coerce.return_type, "std.js.Unknown");
  const input = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.WebComponentInput");
  const guardedConverter = input.members.find((member) => member.name === "call");
  assert.equal(guardedConverter.kind, "guarded_call");
  assert.deepEqual(guardedConverter.parameters, coerce.parameters);
  assert.equal(guardedConverter.return_type, "std.core.Option[std.js.Unknown]");
  for (const [type, name] of [
    ["ScopeElement", "scope"],
    ["WebComponentContext", "scope"],
    ["WebComponentService", "create_element_scope"],
  ]) {
    const output = manifest.outputs.find((entry) => entry.module === `terlan.angular.ng.${type}`);
    const scope = output.members.find((member) => member.name === name);
    assert.equal(scope.return_type, "std.js.Intersection[terlan.angular.ng.Scope, T]");
    assert.equal(scope.partial, undefined);
    if (name === "create_element_scope") assert.deepEqual(scope.object_bounds, ["T"]);
  }
  const filterFn = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.FilterFn");
  const modelSyncTarget = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.ModelSyncTarget");
  const restoreSyncTarget = modelSyncTarget.members.find((member) => member.name === "restore");
  assert.equal(restoreSyncTarget.optional_method, true);
  assert.equal(restoreSyncTarget.return_type, "std.core.Option[T | std.js.Promise[T | std.js.Null | std.js.Undefined]]");
  const filterCall = filterFn.members.find((member) => member.name === "call");
  assert.equal(filterCall.kind, "call");
  assert.deepEqual(filterCall.parameters, [{ optional: false, rest: true, type: "std.js.Array[RestValue]" }]);
  assert.equal(filterCall.return_type, "std.js.Unknown");
  const controller = ngModule.members.find((member) => member.name === "controller");
  assert.equal(controller.arity, 3);
  assert.match(controller.parameters[1].type, /UndefinedOr\[terlan\.angular\.ng\.Controller\]/);
  assert.match(controller.parameters[1].type, /VariadicConstructorOf\[std\.js\.Callable\.AnyArguments, terlan\.angular\.ng\.Controller\]/);
  const controllerRecord = manifest.outputs.find((entry) => entry.module === "terlan.angular.interfaces.Controller");
  const directiveController = declarations("Directive").find(({ name }) => name === "controller");
  assert.deepEqual(directiveController.bindings, ["controller"]);
  assert.equal(directiveController.partial, false);
  const directiveBinding = manifest.outputs.find(({ module }) => module === "terlan.angular.ng.Directive");
  const controllerGetter = directiveBinding.members.find(({ name }) => name === "controller");
  assert.equal(controllerGetter.undefined_only, true);
  assert.match(controllerGetter.return_type, /std\.js\.Intersection\[TController, terlan\.angular\.interfaces\.Controller\]/);
  for (const branch of ["VariadicConstructorOf", "VariadicFunction", "JsString", "AnnotatedFactory", "RestTail"]) {
    assert.ok(controllerGetter.return_type.includes(branch));
  }
  const constructController = controllerRecord.members.find((member) => member.name === "construct");
  assert.deepEqual(constructController.js_names, ["name", "onInit", "onChanges", "onDestroy", "postLink", "afterRender"]);
  assert.match(constructController.parameters[2].type, /Record\[.*ChangesObject\[std\.js\.Unknown\]/);
  const changesObject = manifest.outputs.find((entry) => entry.module === "terlan.angular.interfaces.ChangesObject");
  assert.equal(changesObject.members.find((member) => member.js_name === "firstChange").return_type, "Bool");
  const component = ngModule.members.find((member) => member.name === "component");
  assert.equal(component.arity, 3);
  assert.equal(component.partial, true);
  assert.equal(component.parameters[1].type, "terlan.angular.ng.NgModule.ComponentOptions");
  const componentOptions = manifest.outputs.find((entry) => entry.module === component.parameters[1].type);
  const inline = componentOptions.members.find((member) => member.name === "from_template");
  const external = componentOptions.members.find((member) => member.name === "from_template_url");
  const programmatic = componentOptions.members.find((member) => member.name === "from_view");
  for (const name of ["ProgrammaticView", "ProgrammaticViewDefault"]) {
    const view = manifest.outputs.find((entry) => entry.module === `terlan.angular.ng.${name}`);
    assert.equal(view?.callable_alias, true, name);
  }
  const openDefinition = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.ComponentDefinition");
  assert.equal(openDefinition.members.find((member) => member.name === "bindings").return_type,
    "std.core.Option[terlan.angular.interfaces.ControllerBindings[TControllerInstance]]");
  assert.equal(openDefinition.members.find((member) => member.name === "view").return_type,
    "std.core.Option[(terlan.angular.interfaces.ProgrammaticViewContext[TControllerInstance, std.js.Undefined, TScopeInstance, TElement]) -> terlan.angular.interfaces.ProgrammaticViewChild]");
  const openController = openDefinition.members.find((member) => member.name === "controller");
  assert.match(openController.return_type, /VariadicConstructorOf\[std\.js\.Callable\.AnyArguments, TControllerInstance\]/);
  assert.match(openController.return_type, /UndefinedOr\[TControllerInstance\]/);
  assert.match(openController.return_type, /RestTail\[std\.js\.String\.JsString, .*ControllerConstructor\[TControllerInstance\]\]/);
  assert.deepEqual(inline.js_names, ["controller", "controllerAs", "bindings", "transclude", "require", "template", "replace"]);
  assert.deepEqual(external.js_names, ["controller", "controllerAs", "bindings", "transclude", "require", "templateUrl", "replace"]);
  assert.match(inline.parameters[5].type, /VariadicFunction\[std\.js\.Callable\.NeverArguments, std\.js\.String\.JsString\]/);
  assert.equal(external.parameters[5].optional, false);
  assert.deepEqual(programmatic.js_names, ["controller", "controllerAs", "bindings", "transclude", "require", "view"]);
  assert.equal(programmatic.parameters[5].optional, false);
  assert.match(programmatic.parameters[5].type, /ProgrammaticViewContext\[terlan\.angular\.ng\.Controller, std\.js\.Undefined, terlan\.angular\.ng\.Scope, std\.js\.Dom\.HTMLElement\]\) -> terlan\.angular\.interfaces\.ProgrammaticViewChild/);
  const standaloneDefinition = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.ComponentDefinitionDefault");
  assert.match(standaloneDefinition.members.find((member) => member.name === "controller").return_type, /RestTail\[std\.js\.String\.JsString, .*ControllerConstructor\[/);
  assert.match(programmatic.parameters[0].type, /RestTail\[std\.js\.String\.JsString, .*ControllerConstructor\[/);
  const controllerService = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.ControllerService");
  const deferredController = controllerService.members.find((member) => member.name === "call_with_later");
  assert.match(deferredController.return_type, /\.DeferredControllerInitializer$/);
  assert.match(deferredController.parameters[1].type, /^std\.js\.Undefined \| .*\.ControllerLocals$/);
  assert.equal(deferredController.parameters[1].optional, false);
  assert.match(deferredController.parameters[2].type, /\.BooleanTrue$/);
  assert.equal(controllerService.members.find((member) => member.name === "call").return_type, "std.js.Unknown");
  for (const constructor of [programmatic, inline, external]) {
    const standalone = standaloneDefinition.members.find((member) => member.name === constructor.name);
    assert.deepEqual(standalone.js_names, constructor.js_names);
  }
  for (const mode of ["view", "template_", "template_url"]) {
    assert.equal(standaloneDefinition.members.find((member) => member.name === mode).undefined_only, true);
  }
  const viewChild = manifest.outputs.find((entry) => entry.module === "terlan.angular.interfaces.ProgrammaticViewChild");
  assert.equal(viewChild.members.find((member) => member.name === "from_null").shape.kind, "null");
  assert.equal(viewChild.members.find((member) => member.name === "from_undefined").shape.kind, "undefined");
  assert.equal(viewChild.members.find((member) => member.name === "from_callback").parameters[0].type, "() -> terlan.angular.interfaces.ProgrammaticViewChild");
  assert.equal(viewChild.members.find((member) => member.name === "from_readonly_array").parameters[0].type, "std.js.ReadonlyArray[terlan.angular.interfaces.ProgrammaticViewChild]");
  const readChild = viewChild.members.find((member) => member.name === "call");
  assert.equal(readChild.kind, "guarded_call");
  assert.equal(readChild.return_type, "std.core.Option[terlan.angular.interfaces.ProgrammaticViewChild]");
  const sseRegistration = ngModule.members.find((member) => member.name === "sse");
  assert.equal(sseRegistration.arity, 4);
  assert.equal(sseRegistration.partial, undefined);
  assert.match(sseRegistration.parameters[2].type, /VariadicFunction\[std\.js\.Callable\.NeverArguments, [^\]]+\.SseConfig\]/);
  for (const name of ["go", "prefetch", "href"]) {
    const method = stateService.members.find((entry) => entry.name === name);
    assert.equal(method.partial, true);
    assert.equal(method.parameters[1].optional, false);
    assert.equal(method.parameters[2].optional, true);
    assert.equal(stateService.members.find((entry) => entry.name === `${name}_without_options`).receiver_alias_of, name);
    const withoutParams = stateService.members.find((entry) => entry.name === `${name}_without_params_and_options`);
    assert.equal(withoutParams.receiver_alias_of, name);
    assert.equal(withoutParams.arity, 2);
  }
  const registry = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.StateRegistryService");
  const stateType = registry.members.find((member) => member.name === "register").parameters[0].type;
  const stateDeclaration = manifest.outputs.find((entry) => entry.module === stateType);
  const stateConstructor = stateDeclaration.members.find((member) => member.name === "construct");
  assert.deepEqual(stateConstructor.js_names, ["name", "abstract", "parent", "url", "dynamic", "component", "bindings", "controller", "template", "templateUrl"]);
  assert.equal(stateConstructor.parameters[0].optional, false);
  assert.equal(stateConstructor.partial, true);
  const injector = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.InjectorService");
  const sseLookup = injector.members.find((member) => member.name === "get_sse");
  assert.equal(sseLookup.arity, 1);
  assert.equal(sseLookup.fixed_key, "$sse");
  assert.match(sseLookup.return_type, /\.SseService$/);
  const cacheLookup = injector.members.find((member) => member.name === "get_template_cache");
  assert.equal(cacheLookup.arity, 1);
  assert.equal(cacheLookup.fixed_key, "$templateCache");
  assert.equal(cacheLookup.return_type, "terlan.angular.ng.TemplateCacheService");
  const storageLookup = injector.members.find((member) => member.name === "get_storage");
  assert.equal(storageLookup.fixed_key, "$storage");
  assert.equal(storageLookup.return_type, "terlan.angular.ng.StorageService");
  const storageService = manifest.outputs.find((entry) => entry.module === storageLookup.return_type);
  const storageCall = storageService.members.find((member) => member.name === "call");
  assert.equal(storageCall.kind, "call");
  assert.equal(storageCall.partial, true);
  assert.deepEqual(storageCall.property_key_bounds, ["T"]);
  assert.equal(storageCall.parameters[0].type, "T");
  assert.equal(storageCall.return_type, "T");
  assert.equal(storageCall.parameters[3].optional, true);
  assert.equal(storageService.members.find((member) => member.name === "call_without_options").receiver_alias_of, "call");
  const storageOptions = manifest.outputs.find((entry) =>
    entry.module === storageCall.parameters[3].type.replace(/\[T\]$/, ""),
  );
  assert.deepEqual(storageOptions.members.find((member) => member.name === "construct").js_names, ["serialize", "deserialize"]);
  const angularType = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.Angular");
  const viewBuilderType = angularType.members.find((member) => member.name === "view").return_type;
  const viewBuilder = manifest.outputs.find((entry) => entry.module === viewBuilderType);
  const packageExports = manifest.outputs.find((entry) => entry.module === "terlan.angular.Exports");
  for (const [owner, kind] of [[viewBuilder, "method"], [packageExports, "module_function"]]) {
    const each = owner.members.find((member) => member.name === "each");
    assert.equal(each.kind, kind);
    assert.deepEqual(each.type_parameters, ["T"]);
    assert.deepEqual(each.parameters.map((parameter) => parameter.type), [
      "() -> (std.js.Iterable[T, std.js.Unknown, std.js.Unknown] | std.js.Null | std.js.Undefined)",
      "(T) -> (std.js.Number.JsNumber | std.js.String.JsString | std.js.Symbol)",
      "(terlan.angular.interfaces.ProgrammaticViewReader[T]) -> terlan.angular.interfaces.ProgrammaticViewChild",
    ]);
    const keyed = manifest.outputs.find((entry) => entry.module === each.return_type);
    assert.equal(keyed.members.find((member) => member.name === "as_callback").kind, "identity");
    const tag = owner.members.find((member) => member.name === "tag");
    assert.equal(tag.kind, kind);
    assert.equal(tag.parameters[1].rest, true);
    assert.match(tag.parameters[1].type, /std\.js\.ReadonlyArray\[.*ProgrammaticViewChild\]/);
    const button = owner.members.find((member) => member.name === "tag_button");
    assert.equal(button.kind, kind);
    assert.equal(button.fixed_key, "button");
    assert.equal(button.js_name, "tag");
    assert.equal(button.return_type, "std.js.Dom.HTMLButtonElement");
    assert.deepEqual(button.parameters, tag.parameters.slice(1));
    for (const [namespace, key, element] of [
      ["http://www.w3.org/2000/svg", "circle", "SVGCircleElement"],
      ["http://www.w3.org/1998/Math/MathML", "mrow", "MathMLElement"],
    ]) {
      const operation = owner.members.find((member) =>
        member.js_name === "tagNS" && member.fixed_key === key &&
        member.fixed_key_prefix?.[0] === namespace);
      assert.equal(operation.kind, kind);
      assert.equal(operation.return_type, `std.js.Dom.${element}`);
      assert.deepEqual(operation.parameters, tag.parameters.slice(1));
    }
  }
  const serviceLookup = manifest.indexed_receiver_lookups.find((lookup) =>
    lookup.receiver.endsWith(".InjectorService") && lookup.js_name === "get",
  );
  assert.equal(serviceLookup.record_parameter, 0);
  assert.ok(serviceLookup.static_keys.includes("$controller"));
  const missing = coverageReport(runtimeRoot, { ...manifest, outputs: [] });
  assert.equal(missing.complete, false);
  assert.equal(missing.counts.missingTypes, report.counts.types);
  assert.equal(missing.counts.missingMembers, report.counts.members);
  for (const name of ["OnInit", "OnDestroy"]) {
    const module = manifest.outputs.find(
      (entry) => entry.module === `terlan.angular.interfaces.${name}`,
    );
    assert.ok(module, `missing ${name} binding`);
    assert.ok(
      module.members.some(
        (member) => member.name === "with_members" && member.kind === "mixin",
      ),
    );
  }
  assert.ok(
    !manifest.outputs.some((entry) => entry.module === "terlan.angular.Ng"),
    "bindings must come from declarations",
  );
  mkdirSync(recipeRoot);
  copyFileSync(path.join(runtimeRoot, "package.json"), path.join(recipeRoot, "package.json"));
  cpSync(path.join(runtimeRoot, "@types"), path.join(recipeRoot, "@types"), {
    recursive: true,
  });
  copyFileSync(
    new URL("./fixtures/Recipe.d.ts", import.meta.url),
    path.join(recipeRoot, "Recipe.d.ts"),
  );
  generateBindings({
    compiler,
    runtimeRoot: recipeRoot,
    output: recipeBindings,
    additionalInputs: [["Recipe.d.ts", "probe.recipe"]],
    timeout: fixtureCompilerTimeout,
  });
  const recipeManifest = JSON.parse(readFileSync(path.join(recipeBindings, manifestPath), "utf8"));
  const nullishRecord = recipeManifest.outputs.find((output) => output.module === "probe.recipe.ProbeNullishServices");
  assert.deepEqual(nullishRecord?.typescript_record_shape, [
    { key: "probeNullOnly", required: true, value: { Type: "std.js.Null" } },
    { key: "probeUndefinedOnly", required: false, value: { Type: "std.js.Undefined" } },
    { key: "probeOptionalNull", required: false, value: { Type: "std.js.Null" } },
  ]);
  const typedState = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeTypedState");
  for (const operation of ["go", "prefetch", "href"]) {
    for (const [suffix, key, type, optional] of [
      ["details", "typedDetails", "probe.recipe.ProbeTypedStateTypedDetailsParams", false],
      ["filter", "typedFilter", "probe.recipe.ProbeTypedStateTypedFilterParams", true],
      ["home", "typedHome", "std.js.Record[Never]", true],
    ]) {
      const bound = typedState.members.find((member) => member.name === `${operation}_typed_${suffix}`);
      assert.equal(bound.fixed_key, key);
      assert.equal(bound.parameters[0].type, type);
      assert.equal(bound.parameters[0].optional, optional);
      const arities = typedState.members.filter((member) =>
        member.js_name === operation && member.fixed_key === key,
      ).map((member) => member.arity).sort();
      assert.deepEqual(arities, optional ? [1, 2, 3] : [2, 3]);
    }
  }
  const typedHomeHref = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeTypedHomeHref");
  assert.equal(typedHomeHref.members.find((member) => member.name === "invoke").parameters[1].type, "std.js.Record[Never]");
  assert.ok(!recipeManifest.outputs.some((entry) => entry.module === "probe.recipe.InvalidTypedStateHref"));
  const computedState = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeComputedState");
  assert.equal(computedState.members.find((member) => member.name === "href_projected_route").fixed_key, "projectedRoute");
  assert.match(readFileSync(path.join(recipeBindings, computedState.source), "utf8"), /\[probe\.recipe\.PredeclaredRoutes\]/);
  const routeInjector = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeRouteInjector");
  assert.match(routeInjector.members.find((member) => member.name === "get_state").return_type, /^std\.js\.Intersection\[.*, probe\.recipe\.ProbeTypedState\]$/);
  const eventListener = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeEventListener");
  assert.equal(eventListener.members.find((member) => member.name === "from_function").kind, "receiver_variadic_function");
  const callListener = eventListener.members.find((member) => member.name === "call_with_receiver");
  assert.deepEqual(callListener.parameters.map(({ type }) => type), ["probe.recipe.ProbeEventContext", "std.js.Array[std.js.Unknown]"]);
  const subscribeEvent = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.SubscribeToProbeEvent");
  assert.equal(subscribeEvent.members.find((member) => member.name === "invoke").parameters[2].type, "probe.recipe.ProbeEventContext");
  const runWorkflow = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.RunProbeWorkflow");
  const run = runWorkflow.members.find((entry) => entry.name === "invoke");
  assert.equal(run.js_name, "run");
  assert.equal(run.arity, 3);
  assert.deepEqual(run.parameters.map((parameter) => parameter.type), [
    "terlan.angular.literals.RunProbeWorkflowCommand",
    "std.js.String.JsString",
  ]);
  assert.match(run.return_type, /^std\.js\.Promise\[.*\.WorkflowResult\[std\.js\.String\.JsString\]\]$/);
  const workflowStatus = declarations("WorkflowResult").find((member) => member.name === "status");
  assert.deepEqual(workflowStatus.bindings, ["status"]);
  assert.equal(workflowStatus.partial, false);
  const commandContext = declarations("WorkflowCommandContext").find((member) => member.name === "data");
  assert.deepEqual(commandContext.bindings, ["data"]);
  const commandContextType = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeWorkflowExecuteContext");
  assert.match(commandContextType.members.find((member) => member.name === "data").return_type,
    /^std\.js\.ReadonlyRecord\[/);
  const optionalContext = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeOptionalWorkflowDataContext");
  const optionalData = optionalContext.members.find((member) => member.name === "data");
  assert.match(optionalData.return_type, /enabled: Bool \| std\.js\.Undefined/);
  assert.match(optionalData.return_type, /reason: std\.js\.Null \| std\.js\.String\.JsString \| std\.js\.Undefined/);
  const runOptional = recipeManifest.outputs
    .find((entry) => entry.module === "probe.recipe.RunProbeOptionalWorkflow")
    .members.find((entry) => entry.name === "invoke");
  assert.equal(runOptional.js_name, "run");
  assert.equal(runOptional.arity, 3);
  assert.equal(runOptional.parameters[1].type, "Bool");
  assert.equal(runOptional.parameters[1].optional, true);
  for (const name of ["ProbeWorkflow", "ProbeWorkflowSnapshot"]) {
    const output = recipeManifest.outputs.find((entry) => entry.module === `probe.recipe.${name}`);
    assert.equal(output.members.find((member) => member.name === "state").return_type,
      "probe.recipe.ProbeWorkflowState");
    assert.equal(output.members.find((member) => member.name === "data").return_type,
      "{label: std.js.String.JsString}");
  }
  const transition = recipeManifest.outputs
    .find((entry) => entry.module === "terlan.angular.records.ProbePendingTransition")
    .members.find((entry) => entry.name === "construct");
  assert.deepEqual(transition.js_names, ["to", "update"]);
  assert.equal(transition.parameters[0].type, "probe.recipe.ProbeWorkflowState");
  assert.match(transition.parameters[1].type, /\(.*\.WorkflowLifecycleContext\[probe\.recipe\.ProbeWorkflowContract, std\.js\.String\.JsString\]\) -> std\.core\.Unit/);
  assert.equal(transition.parameters[1].optional, true);
  const workflowConfig = recipeManifest.outputs
    .find((entry) => entry.module === "probe.recipe.ProbeWorkflowConfig")
    .members.find((entry) => entry.name === "construct");
  assert.deepEqual(workflowConfig.js_names, [
    "diagnosticLimit", "id", "initial", "historyLimit", "migrateSnapshot", "data", "commands",
  ]);
  assert.equal(workflowConfig.parameters[2].type, "probe.recipe.ProbeWorkflowState");
  assert.equal(workflowConfig.parameters[6].type, "terlan.angular.records.ProbeWorkflowConfigCommands");
  const workflowCommand = recipeManifest.outputs
    .find((entry) => entry.module === "probe.recipe.ProbeWorkflowCommand");
  assert.ok(workflowCommand.members.every((member) => !member.name.startsWith("with_")));
  const constructCommand = workflowCommand.members.find((member) => member.name === "construct");
  assert.deepEqual(constructCommand.js_names, [
    "from", "pending", "execute", "success", "failure", "cancelled", "timeout", "concurrency", "commandTimeout", "retry",
  ]);
  assert.equal(constructCommand.parameters[0].type,
    "probe.recipe.ProbeWorkflowState | std.js.ReadonlyArray[probe.recipe.ProbeWorkflowState]");
  assert.equal(constructCommand.parameters[1].type, "probe.recipe.ProbePendingTransition");
  assert.match(constructCommand.parameters[2].type,
    /WorkflowCommandContext\[probe\.recipe\.ProbeWorkflowContract, std\.js\.String\.JsString\].*std\.js\.Promise\[std\.js\.String\.JsString\]/);
  assert.deepEqual(constructCommand.parameters.map(({optional}) => optional), [
    false, false, true, false, false, true, true, true, true, true,
  ]);
  const machineResult = manifest.outputs.find((entry) => entry.module === "terlan.angular.ng.MachineSendResult");
  const fromState = machineResult.members.find((member) => member.name === "from_").return_type;
  assert.match(fromState, /^T[A-Za-z]+$/);
  assert.equal(machineResult.members.find((member) => member.name === "to").return_type, fromState);
  assert.equal(machineResult.members.find((member) => member.name === "ok").return_type, "Bool");
  assert.match(machineResult.members.find((member) => member.name === "as_ok_false").return_type, /\.OkFalse\[/);
  const machine = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeMachine");
  const machineSend = machine.members.find((member) => member.name === "send_finish");
  const machineCan = machine.members.find((member) => member.name === "can_finish");
  assert.equal(machineSend.fixed_key, "finish");
  assert.equal(machineSend.js_name, "send");
  assert.equal(machineSend.parameters[0].type, "std.js.String.JsString");
  assert.match(machineSend.return_type, /\.MachineSendResult\[probe\.recipe\.ProbeMachineState\]$/);
  assert.equal(machineCan.fixed_key, "finish");
  assert.equal(machineCan.js_name, "can");
  assert.equal(machineCan.return_type, "Bool");
  const machineConfig = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeMachineConfig");
  const constructMachineConfig = machineConfig.members.find((member) => member.name === "construct");
  assert.deepEqual(constructMachineConfig.js_names, ["id", "initial", "states", "hooks", "policy", "meta", "data"]);
  assert.equal(constructMachineConfig.parameters[1].type, "probe.recipe.ProbeMachineState");
  assert.equal(constructMachineConfig.parameters[6].type, "probe.recipe.ProbeMachineData");
  const machineUpdate = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeMachineUpdateContext");
  assert.equal(machineUpdate.members.find((member) => member.name === "data").return_type, "probe.recipe.ProbeMachineData");
  const guardData = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.bindings.ProbeMachineConfigStatesDoneOnFinishGuardArgument1Data");
  assert.deepEqual(guardData.members.map((member) => member.name), ["label"]);
  const inferredMachine = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeStateInferredMachine");
  assert.equal(inferredMachine.members.find((member) => member.name === "state").return_type, "probe.recipe.ProbeMachineState");
  assert.equal(inferredMachine.members.find((member) => member.name === "data").return_type, "probe.recipe.ProbeMachineData");
  const inferredSend = recipeManifest.outputs
    .find((entry) => entry.module === "probe.recipe.SendProbeStateInferredFinish")
    .members.find((member) => member.name === "invoke");
  assert.equal(inferredSend.js_name, "send");
  assert.equal(inferredSend.parameters[1].type, "std.js.Unknown");
  assert.equal(inferredSend.parameters[1].optional, true);
  assert.match(inferredSend.return_type, /\.MachineSendResult\[probe\.recipe\.ProbeMachineState\]$/);
  assert.ok(!recipeManifest.outputs.some((entry) => entry.module === "probe.recipe.SendProbeStateInferredReset"));
  const inferredRegistration = recipeManifest.outputs
    .find((entry) => entry.module === "probe.recipe.RegisterProbeStateInferredMachine")
    .members.find((member) => member.name === "invoke");
  assert.equal(inferredRegistration.js_name, "machine");
  const inferredInput = inferredRegistration.parameters[1].type;
  assert.match(inferredInput, /\.InferredNamedMachineConfig\[probe\.recipe\.ProbeMachineData, probe\.recipe\.ProbeInferredStateMap\]/);
  assert.match(inferredInput, /AnnotatedFactory\[\(\) -> /);
  const inferredFactory = recipeManifest.outputs
    .find((entry) => entry.module === "probe.recipe.ProbeInferredMachineFactory")
    .members.find((member) => member.name === "invoke");
  assert.equal(inferredFactory.kind, "call");
  assert.equal(inferredFactory.parameters[0].type, "probe.recipe.ProbeInferredMachineFactoryConfig");
  for (const name of ["ProbeInferredMachineFactoryConfig", "RegisterProbeStateInferredMachineConfig"]) {
    const constructor = recipeManifest.outputs.find((entry) => entry.module === `probe.recipe.${name}`)
      .members.find((member) => member.name === "construct");
    const required = constructor.parameters.flatMap(({ optional, type }, index) =>
      optional ? [] : [[constructor.js_names[index], type]]);
    assert.deepEqual(Object.fromEntries(required), {
      data: "probe.recipe.ProbeMachineData",
      initial: "probe.recipe.ProbeMachineState",
      states: "probe.recipe.ProbeInferredStateMap",
    });
    assert.equal(constructor.partial, true);
  }
  for (const [name, optional] of [["ProbeOpenMachine", false], ["ProbeOpenOptionalMachine", true]]) {
    const machine = recipeManifest.outputs.find((entry) => entry.module === `probe.recipe.${name}`);
    for (const operation of ["can", "send"]) {
      const method = machine.members.find((member) => member.name === operation);
      assert.equal(method.fixed_key, undefined);
      assert.deepEqual(method.parameters.map(({ type, optional }) => [type, optional]), [
        ["std.js.String.JsString", false],
        ["Bool", optional],
      ]);
    }
    const config = recipeManifest.outputs.find((entry) => entry.module === `probe.recipe.${name}Config`);
    const constructor = config.members.find((member) => member.name === "construct");
    assert.equal(constructor.partial, undefined);
    const payload = optional ? /, Bool \| std\.js\.Undefined, probe\.recipe\.ProbeMachineState\]/ : /, Bool, probe\.recipe\.ProbeMachineState\]/;
    const policy = constructor.parameters[constructor.js_names.indexOf("policy")];
    assert.match(policy.type, payload);
    const idle = recipeManifest.outputs.find((entry) => entry.module === `terlan.angular.records.${name}ConfigStatesIdle`);
    const table = idle.members.find((member) => member.name === "construct").parameters[0];
    assert.match(table.type, /^std\.js\.Record\[/);
    assert.equal(table.optional, true);
  }
  const connectWorker = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ConnectProbeWorker")
    .members.find((member) => member.name === "invoke");
  assert.equal(connectWorker.kind, "call");
  assert.equal(connectWorker.parameters[1].optional, true);
  assert.match(connectWorker.return_type, /\.WorkerHandle\[std\.js\.String\.JsString, Bool\]$/);
  const buttonProperties = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeButtonProperties");
  const constructButtonProperties = buttonProperties.members.find((member) => member.name === "construct");
  assert.deepEqual(constructButtonProperties.js_names, ["aria-label", "data-state", "onclick", "title"]);
  assert.ok(constructButtonProperties.parameters.every((parameter) => parameter.optional));
  assert.match(constructButtonProperties.parameters[1].type, /\(\) -> /);
  const onclick = buttonProperties.members.find((member) => member.name === "with_onclick");
  assert.equal(onclick.kind, "shape_construct");
  assert.match(onclick.parameters[0].type, /std\.js\.Dom\.PointerEvent/);
  const concreteButton = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeConcreteButtonProperties");
  assert.match(concreteButton.members.find((member) => member.name === "with_disabled").parameters[0].type, /\bBool\b/);
  assert.equal(concreteButton.members.find((member) => member.name === "id").js_name, "id");
  const directive = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.RegisterProbeDirective");
  const registerDirective = directive.members.find((member) => member.name === "invoke");
  assert.equal(registerDirective.js_name, "directive");
  assert.match(registerDirective.parameters[1].type, /VariadicFunction\[std\.js\.Callable\.NeverArguments, \([^)]*Scope, std\.js\.Dom\.HTMLElement\) -> std\.core\.Unit\]/);
  const directiveObject = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.RegisterProbeDirectiveObject");
  const registerDirectiveObject = directiveObject.members.find((member) => member.name === "invoke");
  assert.equal(registerDirectiveObject.js_name, "directive");
  assert.match(registerDirectiveObject.parameters[1].type, /\{compile: \(std\.js\.Dom\.Element\) -> /);
  assert.ok(!recipeManifest.outputs.some((entry) => entry.module === "probe.recipe.RegisterInvalidDirectiveObject"));
  const choice = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.RegisterProbeDirectiveChoice");
  const registerChoice = choice.members.find((member) => member.name === "invoke");
  assert.equal(registerChoice.js_name, "directive");
  assert.match(registerChoice.parameters[1].type, /VariadicFunction\[std\.js\.Callable\.NeverArguments, \(\([^)]*Scope, std\.js\.Dom\.HTMLElement\) -> std\.core\.Unit\) \| \{compile: /);
  assert.match(registerChoice.parameters[1].type, /std\.js\.Array\[/);
  const inferred = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.RegisterInferredComponent");
  const inferredCall = inferred.members.find((member) => member.name === "invoke");
  assert.equal(inferredCall.js_name, "component");
  const inferredOptions = recipeManifest.outputs.find((entry) => entry.module === inferredCall.parameters[1].type);
  const inferredView = inferredOptions.members.find((member) => member.name === "from_view");
  assert.deepEqual(inferredView.js_names, ["controllerAs", "transclude", "require", "view", "controller", "bindings"]);
  assert.match(inferredView.parameters[3].type, /ProgrammaticViewContext\[probe\.recipe\.RecipeController,/);
  assert.equal(inferredView.parameters[4].type, "() -> probe.recipe.RecipeController");
  assert.equal(inferredView.parameters[5].type, "probe.recipe.ComponentBindings");
  const registerConcrete = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.RegisterConcreteDefinition")
    .members.find((member) => member.name === "invoke");
  assert.equal(registerConcrete.js_name, "component");
  assert.equal(registerConcrete.parameters[1].type, "probe.recipe.ProbeConcreteDefinition");
  const concreteDefinition = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeConcreteDefinition");
  const concreteTemplate = concreteDefinition.members.find((member) => member.name === "from_template");
  assert.equal(concreteTemplate.partial, undefined);
  assert.equal(concreteTemplate.parameters[concreteTemplate.js_names.indexOf("bindings")].type,
    "terlan.angular.interfaces.ControllerBindings[probe.recipe.RecipeController]");
  const concreteBindings = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeConcreteBindings")
    .members.find((member) => member.name === "construct");
  assert.deepEqual(concreteBindings.js_names, ["label", "name", "onDone"]);
  assert.ok(concreteBindings.parameters.every((parameter) => parameter.optional));
  for (const index of [0, 2]) {
    const mode = recipeManifest.outputs.find((entry) => entry.module === concreteBindings.parameters[index].type);
    const parser = mode.members.find((member) => member.name === "from_string");
    assert.equal(parser.kind, "string_narrow");
    assert.equal(parser.string_templates.some((parts) => parts[0] === "&"), index === 2);
  }
  const viewComponent = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeViewComponent");
  const optionalView = viewComponent.members.find((member) => member.name === "view");
  assert.match(optionalView.return_type, /Option\[\(\(.*ProgrammaticViewContext\[probe\.recipe\.RecipeController,.*std\.js\.Dom\.HTMLElement\]\) -> .*ProgrammaticViewChild\)\]/);
  assert.equal(optionalView.undefined_only, true);
  const badOptions = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.RegisterBadComponent.ComponentOptions");
  assert.ok(badOptions.members.every((member) => !member.js_names.includes("bindings")));
  const customInjector = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeInjector");
  const stateLookup = customInjector.members.find((member) => member.name === "get_probe_state");
  assert.equal(stateLookup.arity, 1);
  assert.equal(stateLookup.fixed_key, "probeState");
  assert.equal(stateLookup.return_type, "probe.recipe.State");
  const registeredLookup = customInjector.members.find((member) => member.name === "get_probe_registered_sse");
  assert.equal(registeredLookup.fixed_key, "probeRegisteredSse");
  assert.match(registeredLookup.return_type, /\.SseConnection$/);
  assert.equal(customInjector.members.find((member) => member.name === "get_template_cache").fixed_key, "$templateCache");
  const fieldLookup = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeFieldLookup");
  assert.deepEqual(fieldLookup.members.filter((member) => member.js_name === "readField")
    .map((member) => [member.name, member.fixed_key, member.return_type]), [
    ["read_field", undefined, "TFieldValue"],
    ["read_field_enabled", "enabled", "Bool"],
    ["read_field_label", "label", "std.js.String.JsString"],
  ]);
  const genericLookup = recipeManifest.indexed_receiver_lookups.find((lookup) =>
    lookup.receiver === "probe.recipe.ProbeGenericFieldLookup",
  );
  assert.equal(genericLookup.js_name, "readField");
  assert.equal(genericLookup.record_parameter, 0);
  assert.equal(genericLookup.constrained_only, true);
  const forest = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeForest");
  const forestConstructor = forest.members.find((member) => member.name === "construct");
  assert.equal(forestConstructor.kind, "shape_construct");
  assert.deepEqual(forestConstructor.parameters.map(({ type }) => type), [
    "(std.js.Unknown) -> std.js.Promise[std.js.Number.JsNumber]",
  ]);
  const applications = recipeManifest.method_applications;
  const forestApplication = applications.find(
    (entry) => entry.operation === openRouter.type_application && entry.input === "probe.recipe.ProbeForest",
  );
  assert.match(forestApplication.receiver, /^terlan\.angular\..*\.NgModule$/);
  assert.match(forestApplication.output, /\.RouterModule\[probe\.recipe\.RegisteredRoutes\]$/);
  assert.ok(!applications.some(
    (entry) => entry.operation === openRouter.type_application && entry.input === "probe.recipe.NumericRoute",
  ));
  const unknownRoute = applications.find(
    (entry) => entry.operation === openRouter.type_application && entry.input === "probe.recipe.UnknownProjectedRoute",
  );
  const computedMap = unknownRoute.output.match(/\.RouterModule\[(probe\.recipe\.ComputedType[0-9a-f]+)\]$/);
  assert.ok(computedMap);
  assert.ok(recipeManifest.outputs.some((entry) => entry.module === computedMap[1]));
  const createTyped = recipeManifest.outputs
    .find((entry) => entry.module === "terlan.angular.ng.Angular")
    .members.find((member) => member.name === "create_module_overload_2");
  assert.equal(createTyped.js_name, "createModule");
  assert.equal(createTyped.type_application, undefined);
  assert.ok(!createTyped.partial);
  assert.match(createTyped.return_type, /\.RouterModule\[TRouteMap\]$/);
  assert.deepEqual(createTyped.parameters.map((parameter) => parameter.optional), [false, true, true]);
  const predeclaredRouter = createTyped.return_type.replace("[TRouteMap]", "[probe.recipe.PredeclaredRoutes]");
  const registerProjected = applications.find(
    (entry) => entry.receiver === predeclaredRouter && entry.input === "probe.recipe.ProjectedRoute",
  );
  assert.equal(registerProjected.output, predeclaredRouter);
  assert.match(registerProjected.operation, /\.RouterModule\.router$/);
  for (const name of ["UnknownProjectedRoute", "WrongProjectedParam"]) {
    assert.ok(!applications.some(
      (entry) => entry.receiver === predeclaredRouter && entry.input === `probe.recipe.${name}`,
    ));
  }
  const routerConfigType = recipeManifest.outputs.find((entry) => entry.module === "probe.recipe.ProbeRouterConfig");
  const configSource = readFileSync(path.join(recipeBindings, routerConfigType.source), "utf8");
  assert.match(configSource, /pub type ProbeRouterConfig = [\s\S]*\.RouterConfig\./);
  for (const [name, type] of [
    ["OverrideRouteId", "std.js.String.JsString"],
    ["OverrideRouteTags", "std.js.Array[std.js.Number.JsNumber]"],
    ["ProbeRouteEnabled", "Bool"],
    ["ProbeRouteId", "std.js.Number.JsNumber"],
    ["ProbeRouteLabel", "probe.recipe.ProbeLabelValue"],
    ["ProbeRouteScore", "std.js.Number.JsNumber"],
    ["ProjectedRouteId", "std.js.Number.JsNumber"],
  ]) {
    const source = readFileSync(path.join(recipeBindings, "probe", "recipe", `${name}.terl`), "utf8");
    assert.ok(source.includes(`pub type ${name} = ${type}.`), source);
  }
  mkdirSync(path.join(consumer, "src/probe"), { recursive: true });
  copyFileSync(
    new URL("./fixtures/Runtime.terl", import.meta.url),
    path.join(consumer, "src/probe/Runtime.terl"),
  );
  copyFileSync(
    new URL("./fixtures/Factory.terl", import.meta.url),
    path.join(consumer, "src/probe/Factory.terl"),
  );
  copyFileSync(
    new URL("./fixtures/GuardedFactories.terl", import.meta.url),
    path.join(consumer, "src/probe/GuardedFactories.terl"),
  );
  copyFileSync(
    new URL("./fixtures/CurrencyFiltering.terl", import.meta.url),
    path.join(consumer, "src/probe/CurrencyFiltering.terl"),
  );
  copyFileSync(
    new URL("./fixtures/PersistentStorage.terl", import.meta.url),
    path.join(consumer, "src/probe/PersistentStorage.terl"),
  );
  copyFileSync(
    new URL("./fixtures/ModelRegistration.terl", import.meta.url),
    path.join(consumer, "src/probe/ModelRegistration.terl"),
  );
  copyFileSync(
    new URL("./fixtures/WorkflowRegistration.terl", import.meta.url),
    path.join(consumer, "src/probe/WorkflowRegistration.terl"),
  );
  copyFileSync(
    new URL("./fixtures/StructuralWorkflowRegistration.terl", import.meta.url),
    path.join(consumer, "src/probe/StructuralWorkflowRegistration.terl"),
  );
  copyFileSync(
    new URL("./fixtures/WorkerModelMessages.terl", import.meta.url),
    path.join(consumer, "src/probe/WorkerModelMessages.terl"),
  );
  copyFileSync(
    new URL("./fixtures/OpenTypedRoutes.terl", import.meta.url),
    path.join(consumer, "src/probe/OpenTypedRoutes.terl"),
  );
  copyFileSync(
    new URL("./fixtures/OwnRoute.terl", import.meta.url),
    path.join(consumer, "src/probe/OwnRoute.terl"),
  );
  copyFileSync(
    new URL("./fixtures/RouteForest.terl", import.meta.url),
    path.join(consumer, "src/probe/RouteForest.terl"),
  );
  copyFileSync(
    new URL("./fixtures/TransitionParams.terl", import.meta.url),
    path.join(consumer, "src/probe/TransitionParams.terl"),
  );
  copyFileSync(
    new URL("./fixtures/InjectorKeys.terl", import.meta.url),
    path.join(consumer, "src/probe/InjectorKeys.terl"),
  );
  copyFileSync(
    new URL("./fixtures/NullishOnly.terl", import.meta.url),
    path.join(consumer, "src/probe/NullishOnly.terl"),
  );
  copyFileSync(
    new URL("./fixtures/ProjectedRoutes.terl", import.meta.url),
    path.join(consumer, "src/probe/ProjectedRoutes.terl"),
  );
  copyFileSync(
    new URL("./fixtures/NativeIndexes.terl", import.meta.url),
    path.join(consumer, "src/probe/NativeIndexes.terl"),
  );
  copyFileSync(
    new URL("./fixtures/NativeCapabilities.terl", import.meta.url),
    path.join(consumer, "src/probe/NativeCapabilities.terl"),
  );
  copyFileSync(
    new URL("./fixtures/NativeReplies.terl", import.meta.url),
    path.join(consumer, "src/probe/NativeReplies.terl"),
  );
  copyFileSync(
    new URL("./fixtures/NativeExplicitKeys.terl", import.meta.url),
    path.join(consumer, "src/probe/NativeExplicitKeys.terl"),
  );
  copyFileSync(
    new URL("./fixtures/Injectables.terl", import.meta.url),
    path.join(consumer, "src/probe/Injectables.terl"),
  );
  copyFileSync(
    new URL("./fixtures/WorkflowInvocation.terl", import.meta.url),
    path.join(consumer, "src/probe/WorkflowInvocation.terl"),
  );
  copyFileSync(
    new URL("./fixtures/InlineWorkflow.terl", import.meta.url),
    path.join(consumer, "src/probe/InlineWorkflow.terl"),
  );
  copyFileSync(
    new URL("./fixtures/WorkflowKeys.terl", import.meta.url),
    path.join(consumer, "src/probe/WorkflowKeys.terl"),
  );
  copyFileSync(
    new URL("./fixtures/WorkflowTransition.terl", import.meta.url),
    path.join(consumer, "src/probe/WorkflowTransition.terl"),
  );
  copyFileSync(
    new URL("./fixtures/WorkflowSupervisor.terl", import.meta.url),
    path.join(consumer, "src/probe/WorkflowSupervisor.terl"),
  );
  copyFileSync(
    new URL("./fixtures/WorkflowSupervisorDefaults.terl", import.meta.url),
    path.join(consumer, "src/probe/WorkflowSupervisorDefaults.terl"),
  );
  copyFileSync(
    new URL("./fixtures/FactoryUnions.terl", import.meta.url),
    path.join(consumer, "src/probe/FactoryUnions.terl"),
  );
  copyFileSync(
    new URL("./fixtures/WebTransportRetry.terl", import.meta.url),
    path.join(consumer, "src/probe/WebTransportRetry.terl"),
  );
  copyFileSync(
    new URL("./fixtures/MachineExecution.terl", import.meta.url),
    path.join(consumer, "src/probe/MachineExecution.terl"),
  );
  copyFileSync(
    new URL("./fixtures/InlineMachineRegistration.terl", import.meta.url),
    path.join(consumer, "src/probe/InlineMachineRegistration.terl"),
  );
  copyFileSync(
    new URL("./fixtures/OpenMachineExecution.terl", import.meta.url),
    path.join(consumer, "src/probe/OpenMachineExecution.terl"),
  );
  copyFileSync(
    new URL("./fixtures/StateChanges.terl", import.meta.url),
    path.join(consumer, "src/probe/StateChanges.terl"),
  );
  copyFileSync(
    new URL("./fixtures/EventBus.terl", import.meta.url),
    path.join(consumer, "src/probe/EventBus.terl"),
  );
  copyFileSync(
    new URL("./fixtures/Rest.terl", import.meta.url),
    path.join(consumer, "src/probe/Rest.terl"),
  );
  copyFileSync(
    new URL("./fixtures/Capability.terl", import.meta.url),
    path.join(consumer, "src/probe/Capability.terl"),
  );
  copyFileSync(
    new URL("./fixtures/CapabilityResult.terl", import.meta.url),
    path.join(consumer, "src/probe/CapabilityResult.terl"),
  );
  writeFileSync(
    path.join(consumer, "terlan.toml"),
    `[package]\nname = "probe"\nversion = "0.1.0"\n[build]\nsource_roots = ["src"]\nartifact = "library"\n[dependencies]\nangular = { path = ${JSON.stringify(packageRoot)} }\n`,
  );
  writeFileSync(
    path.join(consumer, "src/probe/Controller.terl"),
    `module probe.Controller.
import std.core.Option.{None}.
import terlan.angular.Lifecycle.
import probe.Runtime.
import terlan.angular.ng.Angular.{Angular}.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
import terlan.angular.ng.SseConnection.
import terlan.angular.ng.SseConnection.{SseConnection}.
import terlan.angular.ng.SseService.
import terlan.angular.ng.SseService.{SseService}.

pub struct View {
    label: String,
    update_label: (String) -> String,
}.

pub view(label: String): View ->
    View {label: label, update_label: ((current: String) -> current + " updated")}.

pub attach[Controller](controller: Controller, initialize: () -> Unit, destroy: () -> Unit): Controller ->
    Lifecycle.attach(controller, initialize, destroy).

pub create_app(runtime: Angular): NgModule ->
    runtime.create_module("terlanProbeApp", ["terlanProbeDependency"]).

pub create_dependency(runtime: Angular): NgModule ->
    Runtime.create_module(runtime, "terlanProbeDependency", []).

pub get_app(runtime: Angular): NgModule ->
    Runtime.get_module(runtime, "terlanProbeApp").

pub module_name(value: NgModule): String ->
    NgModule.name(value).

pub destroy_app(runtime: Angular): Unit ->
    Runtime.destroy_root_scope(runtime).

pub open_events(service: SseService, url: String): SseConnection ->
    SseService.call(service, url, None).

pub close_events(connection: SseConnection): Unit ->
    SseConnection.close(connection).
`,
  );
  for (const input of [".", "src/probe/Controller.terl"]) {
    const result = runCompiler(
      [
        "build",
        input,
        "--target",
        "js.browser",
        "--out-dir",
        compiled,
        "--cache-dir",
        path.join(workspace, "cache"),
        "--declarations",
      ],
      consumer,
      { timeout: fixtureCompilerTimeout },
    );
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  }
  const routeDeclarations = readFileSync(path.join(compiled, "js/modules/probe/OwnRoute.d.ts"), "utf8");
  assert.match(routeDeclarations, /export function quoted_flag\(\): "true";/);
  const browserConsumer = path.join(workspace, "browser-consumer");
  mkdirSync(path.join(browserConsumer, "src/probe"), { recursive: true });
  copyFileSync(
    new URL("./fixtures/AppComponent.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/AppComponent.terl"),
  );
  copyFileSync(
    new URL("./fixtures/ViewChild.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/ViewChild.terl"),
  );
  copyFileSync(
    new URL("./fixtures/TypedComponentRegistration.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/TypedComponentRegistration.terl"),
  );
  copyFileSync(
    new URL("./fixtures/ComponentOverloads.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/ComponentOverloads.terl"),
  );
  copyFileSync(
    new URL("./fixtures/InferredComponentReceiver.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/InferredComponentReceiver.terl"),
  );
  copyFileSync(
    new URL("./fixtures/InlineComponentOptions.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/InlineComponentOptions.terl"),
  );
  copyFileSync(
    new URL("./fixtures/VariadicView.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/VariadicView.terl"),
  );
  copyFileSync(
    new URL("./fixtures/NamespacedTag.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/NamespacedTag.terl"),
  );
  copyFileSync(
    new URL("./fixtures/KeyedView.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/KeyedView.terl"),
  );
  copyFileSync(
    new URL("./fixtures/Compile.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/Compile.terl"),
  );
  copyFileSync(
    new URL("./fixtures/DirectiveFactoryShapes.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/DirectiveFactoryShapes.terl"),
  );
  copyFileSync(
    new URL("./fixtures/DirectiveLink.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/DirectiveLink.terl"),
  );
  copyFileSync(
    new URL("./fixtures/BrowserOptions.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/BrowserOptions.terl"),
  );
  copyFileSync(
    new URL("./fixtures/PolicyDictionary.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/PolicyDictionary.terl"),
  );
  copyFileSync(
    new URL("./fixtures/Stream.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/Stream.terl"),
  );
  copyFileSync(
    new URL("./fixtures/RouterHooks.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/RouterHooks.terl"),
  );
  copyFileSync(
    new URL("./fixtures/OptionalRecords.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/OptionalRecords.terl"),
  );
  copyFileSync(
    new URL("./fixtures/RealtimeProtocol.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/RealtimeProtocol.terl"),
  );
  copyFileSync(
    new URL("./fixtures/EventPolicy.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/EventPolicy.terl"),
  );
  copyFileSync(
    new URL("./fixtures/DefaultRouting.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/DefaultRouting.terl"),
  );
  copyFileSync(
    new URL("./fixtures/TypedRouting.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/TypedRouting.terl"),
  );
  copyFileSync(
    new URL("./fixtures/Tokens.terl", import.meta.url),
    path.join(browserConsumer, "src/probe/Tokens.terl"),
  );
  writeFileSync(
    path.join(browserConsumer, "terlan.toml"),
    `[package]\nname = "probe-browser"\nversion = "0.1.0"\nnamespace = "probe"\n[build]\nsource_roots = ["src"]\nartifact = "library"\n[dependencies]\nangular-browser = { path = ${JSON.stringify(path.join(packageRoot, "browser"))} }\n`,
  );
  writeFileSync(
    path.join(browserConsumer, "src/probe/BrowserStart.terl"),
    `module probe.BrowserStart.

import std.js.Array.{ToArray}.
import std.core.Option.{Some, with_default}.
import std.js.{Array}.
import terlan.angular.ng.Angular.
import std.js.Dom.{Element, HTMLElement}.
import std.js.Object.{Object as JsObject}.
import std.core.Option.{Option}.
import terlan.angular.di.ModuleLike.{ModuleLike}.
import terlan.angular.ng.Angular.{Angular}.
import terlan.angular.ng.InjectorService.{InjectorService}.
import terlan.angular.ng.Scope.{Scope}.
pub launch(runtime: Angular, root: HTMLElement, application: String): InjectorService[JsObject] ->
    Angular.bootstrap(runtime, root, Some(([application]).to_array())).

pub element_scope(runtime: Angular, element: Element): Option[Scope] ->
    runtime.get_scope(element).

pub element_injector(runtime: Angular, element: Element): InjectorService[JsObject] ->
    runtime.get_injector(element).

pub element_attribute(runtime: Angular, element: Element, name: String): String ->
    runtime.get_normalized_attr(Some(element), name).with_default("").
`,
  );
  const browserFacade = runCompiler(
    [
      "build",
      ".",
      "--target",
      "js.browser",
      "--out-dir",
      compiled,
      "--cache-dir",
      path.join(workspace, "cache"),
      "--declarations",
    ],
    browserConsumer,
    { timeout: fixtureCompilerTimeout },
  );
  assert.equal(browserFacade.status, 0, `${browserFacade.stdout}\n${browserFacade.stderr}`);
  const source = readFileSync(
    path.join(compiled, "js/modules/probe/Controller.js"),
    "utf8",
  );
  assert.match(source, /export function attach/);

  buildInvalidCases = () => [
    {
      name: "InvalidModuleArrayLiteral",
      command: "check",
      source: `module probe.InvalidModuleArrayLiteral.
import terlan.angular.ng.Angular.{Angular}.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(runtime: Angular): NgModule ->
    runtime.create_module("invalid", ["dependency", 123]).
`,
      diagnostic: /no receiver method `create_module` \/ 2/,
      errorCode: "type_error",
    },
    {
      name: "WrongInjectorDictionaryResult",
      source: `module probe.WrongInjectorDictionaryResult.
import terlan.angular.ng.InjectorService.
import std.js.Record.{Record}.
import terlan.angular.ng.InjectorService.{InjectorService}.

pub invalid(injector: InjectorService[Record[String]], key: String): Bool ->
    injector.get(key).
`,
      diagnostic: /expected:\s+Bool\s*= found:\s+Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "WrongExplicitInjectorResult",
      source: `module probe.WrongExplicitInjectorResult.
import std.js.String.{Literal}.
import terlan.angular.ng.{InjectorService}.

const BindingKey__24_http = "$http".

type HttpKey = Literal[BindingKey__24_http].

pub wrong(injector: InjectorService[{flag: Bool}]): HttpKey ->
    injector.get[HttpKey]("$http").
`,
      diagnostic: /expected:[^\n]*Literal[^\n]*\s*= found:[^\n]*\.HttpService/,
      errorCode: "type_mismatch",
    },
    {
      name: "WrongQualifiedInjectorResult",
      source: `module probe.WrongQualifiedInjectorResult.
import terlan.angular.ng.InjectorService.
import terlan.angular.ng.InjectorService.{get as imported_get}.
import std.js.Record.{Record}.
import terlan.angular.ng.{InjectorService}.

pub wrong_qualified(injector: InjectorService[Record[String]], key: String): Bool ->
    InjectorService.get(injector, key).

pub wrong_selected(injector: InjectorService[Record[String]], key: String): Bool ->
    imported_get(injector, key).
`,
      diagnostic: /expected:\s+Bool\s*= found:\s+Binary[\s\S]*expected:\s+Bool\s*= found:\s+Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "WrongOptionalInjectorResult",
      source: `module probe.WrongOptionalInjectorResult.
import terlan.angular.ng.InjectorService.
import terlan.angular.ng.InjectorService.{get as imported_get}.
import probe.recipe.{ProbeOptionalServices}.
import terlan.angular.ng.{InjectorService}.

pub wrong_receiver(injector: InjectorService[ProbeOptionalServices]): String ->
    injector.get("probeMaybe").

pub wrong_qualified(injector: InjectorService[ProbeOptionalServices]): String ->
    InjectorService.get(injector, "probeMaybe").

pub wrong_selected(injector: InjectorService[ProbeOptionalServices]): String ->
    imported_get(injector, "probeMaybe").
`,
      diagnostic: /(?:expected:\s+Binary\s*= found:\s+Binary \| std\.js\.Undefined[\s\S]*?){3}/,
      errorCode: "type_mismatch",
    },
    {
      name: "WrongNullishLookupResult",
      source: `module probe.WrongNullishLookupResult.
import probe.recipe.{ProbeNullishServices, ProbeOnlyNull}.
import terlan.angular.ng.{InjectorService}.

pub invalid(injector: InjectorService[ProbeNullishServices]): ProbeOnlyNull ->
    injector.get("probeUndefinedOnly").
`,
      diagnostic: /expected:\s+std\.js\.Null\s*= found:\s+std\.js\.Undefined$/m,
      errorCode: "type_mismatch",
    },
    {
      name: "WrongBuiltinOverlapResult",
      source: `module probe.WrongBuiltinOverlapResult.
import probe.recipe.{ProbeBuiltinTag, ProbeFlaggedBuiltin, ProbeOptionalBuiltin}.
import std.js.Intersection.{Intersection}.
import terlan.angular.ng.{HttpService, InjectorService}.

pub invalid(injector: InjectorService[ProbeOptionalBuiltin | ProbeFlaggedBuiltin]): Intersection[HttpService, ProbeBuiltinTag] ->
    injector.get("$http").
`,
      diagnostic: /found:\s+(?=[^\n]*probe_tag: Binary)(?=[^\n]*probe_flag: Bool)[^\n]*\.Intersection\[[^\n]* \| [^\n]*\.Intersection\[/,
      errorCode: "type_mismatch",
    },
    {
      name: "WrongOptionalWorkflowResult",
      source: `module probe.WrongOptionalWorkflowResult.
import probe.recipe.{ProbeOptionalWorkflowSlot, ProbeOptionalWorkflowSlotContract}.
import terlan.angular.ng.{Workflow, WorkflowSupervisor}.

pub invalid(supervisor: WorkflowSupervisor[ProbeOptionalWorkflowSlot]): Workflow[ProbeOptionalWorkflowSlotContract] ->
    supervisor.workflow("entry").
`,
      diagnostic: /found:\s+[^\n]*\.Workflow\[#\{data: #\{label: Binary\},[^\n]*\] \| [^\n]*\.Workflow\[#\{data: std\.js\.Object,/,
      errorCode: "type_mismatch",
    },
    {
      name: "WrongExplicitWorkflowResult",
      source: `module probe.WrongExplicitWorkflowResult.
import std.js.String.{Literal}.
import terlan.angular.ng.{Workflow, WorkflowSupervisor}.

const BindingKey_primary = "primary".
const BindingKey_alternate = "alternate".


type Primary = {data: {label: String}, commands: {}, state: String}.
type Alternate = {data: {count: Bool}, commands: {}, state: String}.
type Workflows = {primary: Workflow[Primary], alternate: Workflow[Alternate]}.
type Either = Literal[BindingKey_primary] | Literal[BindingKey_alternate].

pub invalid(supervisor: WorkflowSupervisor[Workflows]): Workflow[Primary] ->
    supervisor.workflow[Either]("primary").
`,
      diagnostic: /found:\s+(?=[^\n]*count: Bool)(?=[^\n]*label: Binary)[^\n]*\.Workflow\[[^\n]* \| [^\n]*\.Workflow\[/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidExplicitWorkflowKey",
      source: `module probe.InvalidExplicitWorkflowKey.
import terlan.angular.ng.WorkflowSupervisor.
import std.js.String.{Literal}.
import terlan.angular.ng.{Workflow, WorkflowSupervisor}.

const BindingKey_primary = "primary".
const BindingKey_absent = "absent".


type Contract = {data: {label: String}, commands: {}, state: String}.
type Workflows = {primary: Workflow[Contract], alternate: Workflow[Contract]}.
type PrimaryKey = Literal[BindingKey_primary].
type MissingKey = PrimaryKey | Literal[BindingKey_absent].

pub wrong_argument(supervisor: WorkflowSupervisor[Workflows]): Workflow[Contract] ->
    supervisor.workflow[PrimaryKey]("alternate").

pub missing_key(supervisor: WorkflowSupervisor[Workflows]): Workflow[Contract] ->
    WorkflowSupervisor.workflow[MissingKey](supervisor, "primary").

pub unbounded(supervisor: WorkflowSupervisor[Workflows]): Workflow[Contract] ->
    supervisor.workflow[String]("primary").
`,
      diagnostic: /key must belong to its explicit string key type[\s\S]*(?:explicit key type for .workflow. includes a key unavailable on the receiver[\s\S]*?){2}/,
      errorCode: "type_error",
    },
    {
      name: "WrongQualifiedWorkflowNamespace",
      source: `module probe.WrongQualifiedWorkflowNamespace.
import terlan.angular.ng.InjectorService.
import probe.recipe.{ProbeOptionalWorkflowSlot, ProbeOptionalWorkflowSlotContract}.
import std.js.Object.{Object as JsObject}.
import terlan.angular.ng.{Workflow, WorkflowSupervisor}.

type DefaultContract = {data: JsObject, commands: {}, state: String}.
type LookupResult = Workflow[ProbeOptionalWorkflowSlotContract] | Workflow[DefaultContract].

pub invalid(supervisor: WorkflowSupervisor[ProbeOptionalWorkflowSlot]): LookupResult ->
    InjectorService.workflow(supervisor, "entry").
`,
      diagnostic: /module .terlan\.angular\.ng\.InjectorService. has no public function .workflow\/2./,
      errorCode: "type_error",
    },
    {
      name: "PureQualifiedWorkflowLookup",
      source: `module probe.PureQualifiedWorkflowLookup.
import terlan.angular.ng.WorkflowSupervisor.
import probe.recipe.{ProbeOptionalWorkflowSlot, ProbeOptionalWorkflowSlotContract}.
import std.js.Object.{Object as JsObject}.
import terlan.angular.ng.{Workflow, WorkflowSupervisor}.

type DefaultContract = {data: JsObject, commands: {}, state: String}.
type LookupResult = Workflow[ProbeOptionalWorkflowSlotContract] | Workflow[DefaultContract].

@pure
pub invalid_qualified(supervisor: WorkflowSupervisor[ProbeOptionalWorkflowSlot]): LookupResult ->
    WorkflowSupervisor.workflow(supervisor, "entry").

@pure
pub invalid_receiver(supervisor: WorkflowSupervisor[ProbeOptionalWorkflowSlot]): LookupResult ->
    supervisor.workflow("entry").
`,
      diagnostic: /function invalid_qualified annotated @pure.*effectful imported function call[\s\S]*function invalid_receiver annotated @pure.*effectful imported receiver method call/,
      errorCode: "type_error",
    },
    {
      name: "KeyedViewWithBooleanKey",
      command: "check",
      source: `module probe.KeyedViewWithBooleanKey.
import std.js.Iterable.
import terlan.angular.ng.Angular.
import std.js.Array.{Array}.
import terlan.angular.interfaces.ProgrammaticViewChild.{ProgrammaticViewChild}.
import terlan.angular.ng.Angular.{Angular}.
type Item = { id: String }.
pub invalid(runtime: Angular, read: () -> Array[Item], render: (() -> Item) -> ProgrammaticViewChild): Unit ->
    let keyed = runtime.view().each(
        () -> Iterable.from_array(read()),
        (item: Item) -> true,
        render,
    );
    Unit.
`,
      diagnostic: /expected: std\.js\.Number\.JsNumber \| Binary \| std\.js\.Symbol\n\s*= found:\s+Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "MachineEventWithWrongPayload",
      command: "check",
      source: `module probe.MachineEventWithWrongPayload.
import terlan.angular.ng.Machine.
import terlan.angular.ng.Machine.{Machine}.
import probe.recipe.{ProbeMachineContract}.
pub invalid(machine: Machine[ProbeMachineContract]): Bool ->
    machine.can("finish", true).
`,
      diagnostic: /no receiver method `can` \/ 2[^\n]*finish/,
      errorCode: "type_error",
    },
    {
      name: "MachineEventWithoutRequiredPayload",
      command: "check",
      source: `module probe.MachineEventWithoutRequiredPayload.
import terlan.angular.ng.Machine.
import terlan.angular.ng.Machine.{Machine}.
import probe.recipe.{ProbeMachineContract}.
pub invalid(machine: Machine[ProbeMachineContract]): Bool ->
    machine.can("finish").
`,
      diagnostic: /unproven record payload: `can` requires a payload that permits JavaScript undefined/,
      errorCode: "type_error",
    },
    {
      name: "UnknownWorkflowCommandKey",
      command: "check",
      source: `module probe.UnknownWorkflowCommandKey.
import terlan.angular.ng.Workflow.
import terlan.angular.ng.Workflow.{Workflow}.
import probe.recipe.{ProbeWorkflowContract}.
pub invalid(workflow: Workflow[ProbeWorkflowContract]): Bool ->
    workflow.can("missing").
`,
      diagnostic: /unproven record key: `can` cannot use missing as a key of .*finish/,
      errorCode: "type_error",
    },
    {
      name: "RestrictedFilterFactory",
      command: "check",
      source: `module probe.RestrictedFilterFactory.
import std.js.Callable.{NeverArguments, VariadicFunction}.
import terlan.angular.ng.{FilterFactory, FilterFn}.
pub invalid(value: VariadicFunction[NeverArguments, FilterFn]): FilterFactory ->
    value.
`,
      diagnostic: /found:\s+std\.js\.Callable\.VariadicFunction\[std\.js\.Callable\.NeverArguments/,
      errorCode: "type_mismatch",
    },
    {
      name: "IncompatibleController",
      command: "check",
      source: `module probe.IncompatibleController.
import terlan.angular.ng.DirectiveLinkFn.
import std.js.Dom.HTMLElement.{HTMLElement}.
import terlan.angular.ng.{DirectiveLinkFn, Scope, TranscludeFn}.
pub invalid(link: DirectiveLinkFn[Bool], scope: Scope, element: HTMLElement, transclude: TranscludeFn): Unit ->
    link.call(scope, element, transclude).
`,
      diagnostic: /expected: std\.js\.Intersection\[Bool, [^\n]*\.TranscludeFn\]\n\s*= found:\s+[^\n]*\.TranscludeFn/,
      errorCode: "type_mismatch",
    },
    {
      name: "MissingController",
      command: "check",
      source: `module probe.MissingController.
import terlan.angular.ng.DirectiveLinkFn.
import std.js.{Unknown}.
import std.js.Dom.HTMLElement.{HTMLElement}.
import terlan.angular.ng.{DirectiveLinkFn, Scope}.
pub invalid(link: DirectiveLinkFn[Unknown], scope: Scope, element: HTMLElement): Unit ->
    link.call(scope, element).
`,
      diagnostic: /no receiver method `call` \/ 2/,
      errorCode: "type_error",
    },
    {
      name: "InvalidRetryDelayAttempt",
      command: "check",
      source: `module probe.InvalidRetryDelayAttempt.
import terlan.angular.ng.WebTransportRetryDelay.
import terlan.angular.ng.{WebTransportRetryDelay}.
import std.core.{Option}.
import std.js.Number.{JsNumber}.
pub invalid(value: WebTransportRetryDelay): Option[JsNumber] ->
    value.call(false).
`,
      diagnostic: /no receiver method `call` \/ 1/,
      errorCode: "type_error",
    },
    {
      name: "UnknownGenericSupervisorWorkflow",
      command: "check",
      source: `module probe.UnknownGenericSupervisorWorkflow.
import probe.recipe.{ProbeWorkflow}.
import terlan.angular.ng.{WorkflowSupervisor}.
pub invalid(supervisor: WorkflowSupervisor[{primary: ProbeWorkflow}]): ProbeWorkflow ->
    supervisor.workflow("missing").
`,
      diagnostic: /no receiver method `workflow` in scope or callable field on [^\n]*\.WorkflowSupervisor/,
      errorCode: "type_error",
    },
    {
      name: "RejectedWorkflowKey",
      command: "check",
      source: `module probe.RejectedWorkflowKey.
import probe.recipe.{ProbeOtherWorkflowKey, ProbeWorkflow}.
import terlan.angular.ng.WorkflowSupervisor.{WorkflowSupervisor}.
pub invalid(supervisor: WorkflowSupervisor[{primary: ProbeWorkflow}], key: ProbeOtherWorkflowKey): ProbeWorkflow ->
    supervisor.workflow(key).
`,
      diagnostic: /no receiver method `workflow` in scope or callable field on [^\n]*\.WorkflowSupervisor/,
      errorCode: "type_error",
    },
    {
      name: "RejectedOpenWorkflowKey",
      command: "check",
      source: `module probe.RejectedOpenWorkflowKey.
import probe.recipe.ProbeWorkflow.{ProbeWorkflow}.
import terlan.angular.ng.WorkflowSupervisor.{WorkflowSupervisor}.
pub invalid(supervisor: WorkflowSupervisor[{primary: ProbeWorkflow}], key: String): ProbeWorkflow ->
    supervisor.workflow(key).
`,
      diagnostic: /no receiver method `workflow` in scope or callable field on [^\n]*\.WorkflowSupervisor/,
      errorCode: "type_error",
    },
    {
      name: "WrongSupervisorResult",
      command: "check",
      source: `module probe.WrongSupervisorResult.
import probe.recipe.{ProbeWorkflow}.
import terlan.angular.ng.{Workflow, WorkflowSupervisor}.

type WrongContract = {data: {count: Int}, state: String, commands: {step: {input: Int, output: Int}}}.

pub invalid(supervisor: WorkflowSupervisor[{primary: ProbeWorkflow}]): Workflow[WrongContract] ->
    supervisor.workflow("primary").
`,
      diagnostic: /missing required map field `count`\. Supplied fields: \{label\}/,
      errorCode: "type_error",
    },
    {
      name: "WrongSupervisorUnionResult",
      command: "check",
      source: `module probe.WrongSupervisorUnionResult.
import probe.recipe.{ProbeWorkflow, ProbeWorkflowConfig}.
import std.js.Number.{JsNumber}.
import terlan.angular.ng.{Workflow, WorkflowSupervisor}.

type OtherContract = {
    data: {count: JsNumber},
    state: String,
    commands: {step: {input: JsNumber, output: JsNumber}}
}.

pub invalid(supervisor: WorkflowSupervisor[{selected: ProbeWorkflowConfig | Workflow[OtherContract]}]): ProbeWorkflow ->
    supervisor.workflow("selected").
`,
      diagnostic: /found:[^\n]*\.Workflow\[[^\n]*\] \| [^\n]*\.Workflow\[/,
      errorCode: "type_mismatch",
    },
    {
      name: "WrongSupervisorDefaultResult",
      command: "check",
      source: `module probe.WrongSupervisorDefaultResult.
import std.js.String.{Literal}.
import std.js.Unknown.{Unknown}.
import terlan.angular.ng.{Workflow, WorkflowSupervisor}.

const BindingKey_primary = "primary".
const BindingKey_alternate = "alternate".


type KnownContract = {data: {label: String}, commands: {}, state: String}.
type Mixed = {primary: Workflow[KnownContract], alternate: Unknown}.
type Key = Literal[BindingKey_primary] | Literal[BindingKey_alternate].

pub invalid(supervisor: WorkflowSupervisor[Mixed], key: Key): Workflow[KnownContract] ->
    supervisor.workflow(key).
`,
      diagnostic: /expected:\s+#{label: Binary}\s*= found:\s+std\.js\.Object/,
      errorCode: "type_mismatch",
    },
    {
      name: "WrongStructuralWorkflowResult",
      command: "check",
      source: `module probe.WrongStructuralWorkflowResult.
import terlan.angular.ng.{Workflow, WorkflowSupervisor}.

type Definition = {id: String, initial: String, commands: {}, data: {label: String}}.
type NarrowContract = {data: {label: String}, commands: {}, state: String}.

pub narrowed(supervisor: WorkflowSupervisor[{entry: Definition}]): Workflow[NarrowContract] ->
    supervisor.workflow("entry").
`,
      diagnostic: /expected:\s+#{data: #{label: Binary}[^\n]*\s*= found:\s+[^\n]*\.WorkflowContract/,
      errorCode: "type_mismatch",
    },
    {
      name: "UnknownGenericMachinePolicyEvent",
      command: "check",
      source: `module probe.UnknownGenericMachinePolicyEvent.
import terlan.angular.ng.MachineConfig.MachineTransitionPolicy.{Context}.
pub invalid(context: Context[{label: String}, {finish: String}, String]): Unit ->
    let selected = context.as_type("unknown");
    Unit.
`,
      diagnostic: /unproven record key: `as_type` cannot use unknown as a key of #\{finish: Binary\}/,
      errorCode: "type_error",
    },
    {
      name: "InvalidMachinePolicyPayload",
      command: "check",
      source: `module probe.InvalidMachinePolicyPayload.
import probe.recipe.{ProbeMachinePolicyArgument1}.
import std.core.Option.{Option}.
pub invalid(context: ProbeMachinePolicyArgument1): Option[String] ->
    context.as_type_reset().map((event) -> event.payload()).
`,
      diagnostic: /found:\s+none \| \(some, std\.js\.Number\.JsNumber\)/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidPolicyResult",
      command: "check",
      source: `module probe.InvalidPolicyResult.
import std.js.Promise.{Promise}.
import std.js.Object.{Object as JsObject}.
import terlan.angular.ng.InjectorService.{InjectorService}.
import terlan.angular.ng.SecurityPolicy.{RequestPolicyContext, SecurityPolicyDecision}.

pub invalid(injector: InjectorService[JsObject], context: RequestPolicyContext): Promise[SecurityPolicyDecision] ->
    injector.get_security().check(context).
`,
      diagnostic: /expected: std\.js\.Promise\[.*\.SecurityPolicyDecision\]\s+= found:\s+.*\.SecurityPolicyDecision/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidCredentialOrder",
      command: "check",
      source: `module probe.InvalidCredentialOrder.

import std.js.Array.{ToArray}.
import std.core.Option.{Some}.
import std.js.Array.
import terlan.angular.ng.SecurityCredentialsConfig.{SecurityCredentialsConfig}.

pub invalid(settings: SecurityCredentialsConfig): Unit ->
    let order = (["unsupported"]).to_array().as_readonly();
    settings.set_order(Some(order)).
`,
      diagnostic: /no receiver method `set_order`/,
      errorCode: "type_error",
    },
    {
      name: "InvalidRestPatch",
      command: "check",
      source: `module probe.InvalidRestPatch.
import std.js.{Null, Promise}.
import terlan.angular.ng.{RestService}.

type Task = {title: String, done: Bool}.

pub invalid(service: RestService[Task, String]): Promise[Task | Null] ->
    service.update("42", {title: true}).
`,
      diagnostic: /unproven_implication: `update` requires .*title: Bool.* => std\.js\.Record\.Partial/,
      errorCode: "type_error",
    },
    {
      name: "InvalidWorkflowSourceStates",
      command: "check",
      source: `module probe.InvalidWorkflowSourceStates.
import probe.recipe.{ProbeWorkflowCommandContract, ProbeWorkflowContract}.
import std.js.{ReadonlyArray}.
import terlan.angular.ng.{WorkflowCommandDefinition}.
pub invalid(
    command: WorkflowCommandDefinition[ProbeWorkflowContract, ProbeWorkflowCommandContract],
    states: ReadonlyArray[Bool],
): Unit -> command.set_from_(states).
`,
      diagnostic: /no receiver method `set_from_` \/ 1[^\n]*WorkflowCommandDefinition/,
      errorCode: "type_error",
    },
    {
      name: "UnknownWorkflowSourceState",
      command: "check",
      source: `module probe.UnknownWorkflowSourceState.
import probe.recipe.{ProbeWorkflowCommandContract, ProbeWorkflowContract}.
import terlan.angular.ng.{WorkflowCommandDefinition}.
pub invalid(
    command: WorkflowCommandDefinition[ProbeWorkflowContract, ProbeWorkflowCommandContract],
): Unit -> command.set_from_("unknown").
`,
      diagnostic: /no receiver method `set_from_` \/ 1[^\n]*WorkflowCommandDefinition/,
      errorCode: "type_error",
    },
    {
      name: "UnknownWorkflowLifecycleState",
      command: "check",
      source: `module probe.UnknownWorkflowLifecycleState.
import probe.recipe.{ProbeWorkflowCommandContract, ProbeWorkflowContract}.
import terlan.angular.ng.{WorkflowCommandDefinition}.
pub invalid(
    command: WorkflowCommandDefinition[ProbeWorkflowContract, ProbeWorkflowCommandContract],
): Unit -> command.set_pending("unknown").
`,
      diagnostic: /no receiver method `set_pending` \/ 1[^\n]*WorkflowCommandDefinition/,
      errorCode: "type_error",
    },
    {
      name: "InvalidWorkflowCommandContext",
      command: "check",
      source: `module probe.InvalidWorkflowCommandContext.
import probe.recipe.{ProbeWorkflowCommandContract, ProbeWorkflowContract}.
import std.js.{Promise}.
import terlan.angular.ng.{WorkflowCommand, WorkflowCommandContext}.
pub invalid(
    handler: WorkflowCommand[ProbeWorkflowContract, ProbeWorkflowCommandContract],
    context: WorkflowCommandContext[ProbeWorkflowContract, Bool],
): String | Promise[String] -> handler.call(context).
`,
      diagnostic: /no receiver method `call` \/ 1[^\n]*WorkflowCommand/,
      errorCode: "type_error",
    },
    {
      name: "InvalidWorkflowRunInput",
      command: "check",
      source: `module probe.InvalidWorkflowRunInput.
import terlan.angular.ng.Workflow.
import probe.recipe.{ProbeWorkflowContract}.
import std.js.{Promise}.
import std.js.String.{JsString}.
import terlan.angular.ng.Workflow.{Workflow}.
import terlan.angular.ng.WorkflowResult.{WorkflowResult}.
pub invalid(workflow: Workflow[ProbeWorkflowContract]): Promise[WorkflowResult[JsString]] ->
    workflow.run("finish", true).
`,
      diagnostic: /no receiver method `run` \/ 2[^\n]*finish/,
      errorCode: "type_error",
    },
    {
      name: "InvalidWorkflowRunResult",
      command: "check",
      source: `module probe.InvalidWorkflowRunResult.
import terlan.angular.ng.Workflow.
import probe.recipe.{ProbeWorkflowContract}.
import std.js.{Promise}.
import terlan.angular.ng.Workflow.{Workflow}.
import terlan.angular.ng.WorkflowResult.{WorkflowResult}.
pub invalid(workflow: Workflow[ProbeWorkflowContract]): Promise[WorkflowResult[Bool]] ->
    workflow.run("finish", "ready").
`,
      diagnostic: /expected: Bool\s+= found:\s+Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "WorkflowRunWithoutRequiredInput",
      command: "check",
      source: `module probe.WorkflowRunWithoutRequiredInput.
import terlan.angular.ng.Workflow.
import probe.recipe.{ProbeWorkflowContract}.
import std.js.{Promise}.
import std.js.String.{JsString}.
import terlan.angular.ng.Workflow.{Workflow}.
import terlan.angular.ng.WorkflowResult.{WorkflowResult}.
pub invalid(workflow: Workflow[ProbeWorkflowContract]): Promise[WorkflowResult[JsString]] ->
    workflow.run("finish").
`,
      diagnostic: /unproven record payload: `run` requires a payload that permits JavaScript undefined/,
      errorCode: "type_error",
    },
    {
      name: "InvalidMachineMatches",
      command: "check",
      source: `module probe.InvalidMachineMatches.
import terlan.angular.ng.Machine.
import terlan.angular.ng.Machine.{Machine}.
import probe.recipe.{ProbeMachineContract}.
pub invalid(machine: Machine[ProbeMachineContract]): Bool ->
    machine.matches("unrecognized").
`,
      diagnostic: /no receiver method `matches` \/ 1[^\n]*ProbeMachineState/,
      errorCode: "type_error",
    },
    {
      name: "InvalidMachineStateResult",
      command: "check",
      source: `module probe.InvalidMachineStateResult.
import terlan.angular.ng.Machine.
import terlan.angular.ng.Machine.{Machine}.
import probe.recipe.{ProbeMachineContract}.
pub invalid(machine: Machine[ProbeMachineContract]): Bool ->
    machine.state().
`,
      diagnostic: /expected: Bool[^\n]*\n\s*= found:\s+probe\.recipe\.ProbeMachineState/,
      errorCode: "type_mismatch",
    },
    {
      name: "KeylessMachineDataAsRequired",
      command: "check",
      source: `module probe.KeylessMachineDataAsRequired.
import probe.recipe.{ProbeKeylessMachineContract}.
import std.js.Object.{Object as JsObject}.
import terlan.angular.ng.{MachineConfig}.
pub invalid(config: MachineConfig[ProbeKeylessMachineContract]): JsObject ->
    config.data().
`,
      diagnostic: /found:.*std\.js\.Undefined/,
      errorCode: "type_mismatch",
    },
    {
      name: "IncompleteMachineContract",
      command: "check",
      source: `module probe.IncompleteMachineContract.
import terlan.angular.ng.Machine.
import terlan.angular.ng.Machine.{Machine}.
import probe.recipe.{ProbeMachineState}.
pub invalid(machine: Machine[{state: ProbeMachineState}]): ProbeMachineState ->
    machine.state().
`,
      diagnostic: /unproven_implication: `state` requires field `data`/,
      errorCode: "type_error",
    },
    {
      name: "InvalidDirectiveResult",
      command: "check",
      source: `module probe.InvalidDirectiveResult.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule): NgModule ->
    NgModule.directive(app, "badDirective", () -> "not a valid directive").
`,
      diagnostic: /expected: .*VariadicFunction[^\n]*\n\s*= found:\s+\(\) -> Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidWorkflowInput",
      command: "check",
      source: `module probe.InvalidWorkflowInput.
import probe.recipe.RunProbeWorkflow.
import terlan.angular.literals.RunProbeWorkflowCommand.
import probe.recipe.ProbeWorkflow.{ProbeWorkflow}.
pub invalid(workflow: ProbeWorkflow): Unit ->
    RunProbeWorkflow.invoke(workflow, RunProbeWorkflowCommand.finish(), true);
    Unit.
`,
      diagnostic: /expected: .*\b(?:Binary|JsString)\b[^\n]*\n\s*= found:\s+Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidWorkflowReceiver",
      command: "check",
      source: `module probe.InvalidWorkflowReceiver.
import probe.recipe.RunProbeOptionalWorkflow.
import terlan.angular.literals.RunProbeOptionalWorkflowCommand.
import std.core.Option.{None}.
import probe.recipe.ProbeWorkflow.{ProbeWorkflow}.
pub invalid(workflow: ProbeWorkflow): Unit ->
    RunProbeOptionalWorkflow.invoke(workflow, RunProbeOptionalWorkflowCommand.finish(), None);
    Unit.
`,
      diagnostic: /expected: none \| \(some, Bool\)\n\s*= found:\s+Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidWorkflowTransitionCallback",
      command: "check",
      source: `module probe.InvalidWorkflowTransitionCallback.
import probe.recipe.ProbeWorkflowState.
import terlan.angular.records.ProbePendingTransition.{construct}.
import std.core.Option.{Some}.
import probe.recipe.ProbePendingTransition.{ProbePendingTransition as Pending}.
pub invalid(): Pending ->
    construct(ProbeWorkflowState.running(), Some((wrong: Int) -> Unit)).
`,
      diagnostic: /expected: .*WorkflowLifecycleContext[^\n]*\n\s*= found:\s+\(some, \(Int\) -> Unit\)/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidWorkflowRegistrationContract",
      command: "check",
      source: `module probe.InvalidWorkflowRegistrationContract.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
import probe.recipe.ProbeWorkflowConfig.{ProbeWorkflowConfig}.
type OtherContract = {state: String, data: {label: String}, commands: {finish: {input: Bool, output: String}}}.
pub invalid(app: NgModule, config: ProbeWorkflowConfig): NgModule ->
    NgModule.workflow_overload_2[OtherContract](app, "wrong", config).
`,
      diagnostic: /expected: [^\n]*WorkflowConfig\[[^\n]*input: Bool[^\n]*\n\s*= found:\s+[^\n]*\.WorkflowConfig\[[^\n]*input: Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidStructuralWorkflowRegistration",
      source: `module probe.InvalidStructuralWorkflowRegistration.
import std.js.Record.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule): NgModule ->
    let command = {from: "idle", pending: 42, success: "done", failure: "failed"};
    let definition = {initial: "idle", commands: Record.from_entries([{"finish", command}])};
    app.workflow("invalid", definition).
`,
      diagnostic: /unproven_implication: `workflow`[^\n]*NamedWorkflowDefinition/,
      errorCode: "type_error",
    },
    {
      name: "InvalidSupervisorConfiguration",
      command: "check",
      source: `module probe.InvalidSupervisorConfiguration.
import probe.recipe.ProbeSupervisorConfig.
import probe.recipe.{ProbeOptionalWorkflow, ProbeSupervisorConfig, ProbeWorkflowConfig}.
pub invalid(primary: ProbeOptionalWorkflow, secondary: ProbeWorkflowConfig): ProbeSupervisorConfig ->
    ProbeSupervisorConfig.without_persistence("invalid", {primary: primary, secondary: secondary}).
`,
      diagnostic: /expected: (?:Binary|JsString)[^\n]*\n\s*= found:\s+none \| \(some, Bool\)/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidEventListenerContext",
      command: "check",
      source: `module probe.InvalidEventListenerContext.
import probe.recipe.SubscribeToProbeEvent.
import probe.recipe.{ProbeEventListener}.
import terlan.angular.ng.{EventBusService}.
pub invalid(bus: EventBusService, listener: ProbeEventListener): (() -> Bool) ->
    SubscribeToProbeEvent.invoke(bus, "probe", listener, false).
`,
      diagnostic: /expected: [^\n]*(?:ProbeEventContext|label)[^\n]*\n\s*= found:\s+Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "UninferredEventListenerContext",
      command: "check",
      source: `module probe.UninferredEventListenerContext.
import terlan.angular.ng.EventBusService.
import probe.recipe.{ProbeEventListener}.
import terlan.angular.ng.{EventBusService}.
pub invalid[T](bus: EventBusService, listener: ProbeEventListener, context: T): (() -> Bool) ->
    EventBusService.subscribe_overload_2(bus, "probe", listener, context).
`,
      diagnostic: /expected: generic parameter `T` to remain independent,\n\s*= found:\s+#\{label: Binary\}/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidOpenMachineEventPayload",
      command: "check",
      source: `module probe.InvalidOpenMachineEventPayload.
import probe.recipe.ProbeOpenMachine.
import probe.recipe.ProbeOpenMachine.{ProbeOpenMachine}.
pub invalid(machine: ProbeOpenMachine, event: String): Bool ->
    ProbeOpenMachine.can(machine, event, "wrong payload").
`,
      diagnostic: /expected:\s+Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidMachineEventPayload",
      command: "check",
      source: `module probe.InvalidMachineEventPayload.
import probe.recipe.ProbeMachine.
import probe.recipe.{ProbeMachine, ProbeMachineResult}.
pub invalid(instance: ProbeMachine): ProbeMachineResult ->
    ProbeMachine.send_finish(instance, true).
`,
      diagnostic: /expected: .*\b(?:Binary|JsString)\b[^\n]*\n\s*= found:\s+Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidMachineGuardMutation",
      command: "check",
      source: `module probe.InvalidMachineGuardMutation.
import probe.recipe.bindings.ProbeMachineConfigStatesDoneOnFinishGuardArgument1Data.
import probe.recipe.bindings.{ProbeMachineConfigStatesDoneOnFinishGuardArgument1Data as GuardData}.
pub invalid(data: GuardData): Unit ->
    data.set_label("changed").
`,
      diagnostic: /(?:field access requires struct receiver, found |no receiver method `set_label`[^\n]*)probe\.recipe\.bindings\.ProbeMachineConfigStatesDoneOnFinishGuardArgument1Data/,
      errorCode: "type_error",
    },
    {
      name: "InvalidWorkflowCommand",
      command: "check",
      source: `module probe.InvalidWorkflowCommand.
import std.core.Option.{None}.
import std.js.Record.
import terlan.angular.records.NamedWorkflowDefinition.
pub invalid(): Unit ->
    let commands = Record.from_entries([{"finish", "not a command"}]);
    NamedWorkflowDefinition.construct(None, "idle", None, commands, None, None, None);
    Unit.
`,
      diagnostic: /expected: terlan\.angular\.records\.NamedWorkflowDefinitionCommands\n\s*= found:\s+Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidWorkflowKeys",
      command: "check",
      source: `module probe.InvalidWorkflowKeys.
import terlan.angular.ng.Workflow.
import std.js.{Promise, Undefined}.
import std.js.String.{Literal}.
import terlan.angular.ng.{Workflow, WorkflowResult}.

const BindingKey_finish = "finish".
const BindingKey_notify = "notify".
const BindingKey_missing = "missing".


type Contract = {
    data: {label: String},
    commands: {finish: {input: Bool | Undefined, output: String}, notify: {input: String, output: Bool}},
    state: String
}.
type Command = Literal[BindingKey_finish] | Literal[BindingKey_notify].
type InvalidCommand = Literal[BindingKey_finish] | Literal[BindingKey_missing].

pub unknown(workflow: Workflow[Contract], command: InvalidCommand, input: Bool): Promise[WorkflowResult[String | Bool]] ->
    workflow.run(command, input).

pub narrowed(workflow: Workflow[Contract], command: Command, input: Bool): Promise[WorkflowResult[String]] ->
    workflow.run(command, input).

type MixedContract = {
    data: {label: String},
    commands: {finish: Bool, notify: {input: String, output: Bool}},
    state: String
}.

pub narrowed_fallback(workflow: Workflow[MixedContract], command: Command): Promise[WorkflowResult[String]] ->
    workflow.run(command).
`,
      diagnostic: /no receiver method `run` \/ 2 for [^\n]*Workflow\[.*error\[type_mismatch\].*= found:\s+Binary \| Bool.*error\[type_mismatch\].*= found:\s+std\.js\.Unknown/s,
      errorCode: "type_error",
    },
    {
      name: "InvalidAppComponentState",
      command: "check",
      source: `module probe.InvalidAppComponentState.
import std.core.Option.{None, Some}.
import terlan.angular.ng.AppComponentOptions.
pub invalid(): Unit ->
    AppComponentOptions.construct[Int](None, None, Some(7), None, None, None, None, None);
    Unit.
`,
      diagnostic: /expected a non-primitive JavaScript object.*ObjectLike\[Int\]/,
      errorCode: "type_error",
    },
    {
      name: "InvalidElementFactoryState",
      command: "check",
      source: `module probe.InvalidElementFactoryState.
import terlan.angular.runtime.WebComponent.{define_angular_element}.
import terlan.angular.ng.AngularElementOptions.{AngularElementOptions}.
import terlan.angular.ng.AngularElementDefinition.{AngularElementDefinition}.
pub invalid(options: AngularElementOptions[Int]): AngularElementDefinition ->
    define_angular_element("invalid-element", options).
`,
      diagnostic: /expected a non-primitive JavaScript object.*ObjectLike\[Int\]/,
      errorCode: "type_error",
    },
    {
      name: "InvalidCurrencyStyle",
      command: "check",
      source: `module probe.InvalidCurrencyStyle.

import terlan.angular.ng.CurrencyFilterOptions.
import terlan.angular.ng.CurrencyFilterOptions.{CurrencyFilterOptions}.

pub invalid(options: CurrencyFilterOptions): String ->
    options.style().
`,
      diagnostic: /no receiver method `style` in scope or callable field on [^\n]*\.CurrencyFilterOptions/,
      errorCode: "type_error",
    },
    {
      name: "InvalidStorageTarget",
      command: "check",
      source: `module probe.InvalidStorageTarget.

import terlan.angular.ng.{InjectorService, StorageService}.

import probe.recipe.{ProbeStorageLike}.
import std.js.Object.{Object as JsObject}.
import terlan.angular.ng.InjectorService.{InjectorService}.

pub invalid(injector: InjectorService[JsObject], storage: ProbeStorageLike): Bool ->
    injector.get_storage().call(true, "invalid", storage).
`,
      diagnostic: /no receiver method `call` \/ 3[^\n]*StorageService/,
      errorCode: "type_error",
    },
    {
      name: "InvalidNominalStorageTarget",
      command: "check",
      source: `module probe.InvalidNominalStorageTarget.

import terlan.angular.ng.{InjectorService, StorageService}.

import probe.recipe.{ProbeNominalStringKeys, ProbeStorageLike}.
import std.js.Object.{Object as JsObject}.
import terlan.angular.ng.InjectorService.{InjectorService}.

pub invalid(injector: InjectorService[JsObject], target: ProbeNominalStringKeys, backend: ProbeStorageLike): ProbeNominalStringKeys ->
    injector.get_storage().call(target, "nominal", backend).
`,
      diagnostic: /no receiver method `call` \/ 3[^\n]*StorageService/,
      errorCode: "type_error",
    },
    {
      name: "InvalidStoragePortablePayload",
      command: "check",
      source: `module probe.InvalidStoragePortablePayload.

import terlan.angular.ng.{InjectorService, StorageService}.

import probe.recipe.{ProbePropertyKeys, ProbeStorageLike}.
import std.core.Option.{Option}.
import std.js.Object.{Object as JsObject}.
import terlan.angular.ng.InjectorService.{InjectorService}.

type Target = ProbePropertyKeys[Option[String]].

pub invalid(injector: InjectorService[JsObject], target: Target, backend: ProbeStorageLike): Target ->
    injector.get_storage().call(target, "option", backend).
`,
      diagnostic: /unproven record payload[^\n]*requires a raw JavaScript payload/,
      errorCode: "type_error",
    },
    {
      name: "InvalidStoragePatch",
      command: "check",
      source: `module probe.InvalidStoragePatch.

import std.js.Record.
import std.js.Record.{Partial}.

type Counter = { title: String, revision: Int }.
type WrongPatch = { revision: String }.

pub invalid(value: String): Partial[Counter] ->
    Record.partial[WrongPatch, Counter]({revision: value}).
`,
      diagnostic: /unproven_implication: `std\.js\.Record\.partial`/,
      errorCode: "type_error",
    },
    {
      name: "InvalidViewRestArgument",
      command: "check",
      source: `module probe.InvalidViewRestArgument.

import std.js.Array.{ToArray}.
import std.js.Array.
import terlan.angular.ng.Angular.
import std.js.Dom.HTMLElement.{HTMLElement}.
import std.js.Unknown.{Unknown}.
import terlan.angular.ng.Angular.{Angular}.
pub invalid(runtime: Angular, unknown: Unknown): HTMLElement ->
    runtime.view().tag("section", Array.as_readonly(([unknown]).to_array())).
`,
      diagnostic: /expected:[^\n]*ProgrammaticViewChild[^\n]*\n\s*= found:\s+std\.js\.Unknown/,
      errorCode: "type_mismatch",
    },
    {
      name: "WrongViewTagResult",
      command: "check",
      source: `module probe.WrongViewTagResult.

import std.js.Array.
import terlan.angular.ng.Angular.
import terlan.angular.interfaces.ProgrammaticViewChild.{ProgrammaticViewChild}.
import std.js.Dom.{HTMLButtonElement}.
import terlan.angular.ng.Angular.{Angular}.
pub wrong(runtime: Angular): HTMLButtonElement ->
    runtime.view().tag("div", Array.as_readonly(Array[ProgrammaticViewChild]())).
`,
      diagnostic: /found:\s+std\.js\.Dom\.HTMLDivElement/,
      errorCode: "type_mismatch",
    },
    {
      name: "WrongViewTagNamespace",
      command: "check",
      source: `module probe.WrongViewTagNamespace.

import std.js.Array.
import terlan.angular.ng.Angular.
import terlan.angular.interfaces.ProgrammaticViewChild.{ProgrammaticViewChild}.
import terlan.angular.ng.Angular.{Angular}.
import std.js.Dom.{SVGCircleElement}.
pub wrong(runtime: Angular): SVGCircleElement ->
    runtime.view().tag_ns("http://www.w3.org/1998/Math/MathML", "circle", Array.as_readonly(Array[ProgrammaticViewChild]())).
`,
      diagnostic: /tag_ns.*AngularView|field access requires struct receiver.*AngularView/,
      errorCode: "type_error",
    },
    {
      name: "WrongExportedTagResult",
      command: "check",
      source: `module probe.WrongExportedTagResult.

import std.js.Array.
import terlan.angular.Exports.{tag as exported_tag}.
import terlan.angular.interfaces.ProgrammaticViewChild.{ProgrammaticViewChild}.
import std.js.Dom.{HTMLButtonElement}.
pub wrong(): HTMLButtonElement ->
    exported_tag("div", Array.as_readonly(Array[ProgrammaticViewChild]())).
`,
      diagnostic: /found:\s+std\.js\.Dom\.HTMLDivElement/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidModelState",
      command: "check",
      source: `module probe.InvalidModelState.

import std.js.Array.{ToArray}.
import std.js.Array.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule): NgModule -> NgModule.model(app, "invalid", (["not a record"]).to_array()).
`,
      diagnostic: /expected a string-keyed JavaScript record.*std\.js\.Array/,
      errorCode: "type_error",
    },
    {
      name: "InvalidModelFactoryState",
      command: "check",
      source: `module probe.InvalidModelFactoryState.

import std.js.Array.{ToArray}.
import std.js.Array.
import std.js.Callable.{from_nullary_function}.
import terlan.angular.interfaces.AnnotatedFactory.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
type State = {title: String, ready: Bool}.
pub invalid(app: NgModule, value: Dynamic): NgModule ->
    let annotated = AnnotatedFactory.pack((["probeLabel"]).to_array(), from_nullary_function(() -> value));
    NgModule.model[State](app, "invalid", annotated).
`,
      diagnostic: /expected: [^\n]*AnnotatedFactory\[[^\n]*#\{title: Binary, ready: Bool\}\]\]\n\s*= found:\s+[^\n]*AnnotatedFactory\[[^\n]*NeverArguments, Dynamic\]\]/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidFilterCallArguments",
      command: "check",
      source: `module probe.InvalidFilterCallArguments.
import terlan.angular.ng.FilterFn.
import std.js.Unknown.{Unknown}.
import terlan.angular.ng.FilterFn.{FilterFn}.
pub invalid(filter: FilterFn): Unknown -> filter.call("not an argument array").
`,
      diagnostic: /expected: std\.js\.Array\[T\d+\]\n\s*= found:\s+Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidFilterCallResult",
      command: "check",
      source: `module probe.InvalidFilterCallResult.

import std.js.Array.{ToArray}.
import std.js.Array.
import terlan.angular.ng.FilterFn.
import terlan.angular.ng.FilterFn.{FilterFn}.
pub invalid(filter: FilterFn): String -> filter.call((["value"]).to_array()).
`,
      diagnostic: /expected: Binary[^\n]*\n\s+= found:\s+std\.js\.Unknown/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidFilterFactory",
      command: "check",
      source: `module probe.InvalidFilterFactory.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule): NgModule -> app.filter("invalid", () -> "a string is not a filter").
`,
      diagnostic: /no receiver method `filter` \/ 2 .*candidates: .*\.NgModule/,
      errorCode: "type_error",
    },
    {
      name: "InvalidCredentialPayload",
      command: "check",
      source: `module probe.InvalidCredentialPayload.
import terlan.angular.ng.NativeCredentialResult.
import terlan.angular.ng.NativeCredentialResult.{NativeCredentialResult}.
pub invalid(credential: NativeCredentialResult): String -> credential.password().
`,
      diagnostic: /no receiver method `password` \/ 0/,
      errorCode: "type_error",
    },
    {
      name: "InvalidNativeNavigationMethod",
      command: "check",
      source: `module probe.InvalidNativeNavigationMethod.
import terlan.angular.literals.NativeNavigationBridgeChangeMethod.{NativeNavigationBridgeChangeMethod}.
pub invalid(): NativeNavigationBridgeChangeMethod -> "unknown".
`,
      diagnostic: /expected: terlan\.angular\.literals\.NativeNavigationBridgeChangeMethod/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidCapabilityParameter",
      command: "check",
      source: `module probe.InvalidCapabilityParameter.
import terlan.angular.ng.NativeCapabilityMethodMap.
import terlan.angular.ng.NativeCapabilityMethodMap.{NativeCapabilityMethodMap}.
pub invalid(table: NativeCapabilityMethodMap): Bool ->
    let platform = table.platform();
    platform.status.parameters.
`,
      diagnostic: /expected: Bool[^\n]*\n\s+= found:\s+std\.js\.Undefined/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidSharedNativeMethod",
      command: "check",
      source: `module probe.InvalidSharedNativeMethod.
import terlan.angular.ng.{NativeCapabilityResult}.

const BindingKey_files = "files".
const BindingKey_media = "media".
const BindingKey_upload = "upload".

type Invalid = NativeCapabilityResult[BindingKey_files | BindingKey_media, BindingKey_upload].
`,
      diagnostic: /unproven_implication: `NativeCapabilityResult` requires upload => std\.js\.StringKeys/,
      errorCode: "type_error",
    },
    {
      name: "InvalidNativeEvent",
      command: "check",
      source: `module probe.InvalidNativeEvent.
import terlan.angular.ng.{NativeCapabilityEventPayload}.

const BindingKey_media = "media".
const BindingKey_progress = "progress".

type Invalid = NativeCapabilityEventPayload[BindingKey_media, BindingKey_progress].
`,
      diagnostic: /unproven_implication: `NativeCapabilityEventPayload` requires progress => std\.js\.StringKeys/,
      errorCode: "type_error",
    },
    {
      name: "InvalidRestSource",
      command: "check",
      source: `module probe.InvalidRestSource.
import terlan.angular.literals.RestResponseSource.{RestResponseSource}.
pub invalid(): RestResponseSource -> "local".
`,
      diagnostic: /expected: terlan\.angular\.literals\.(RestResponseSource|CacheExecutionResultSource)/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidFullscreenReceiver",
      command: "check",
      source: `module probe.InvalidFullscreenReceiver.
import std.core.Option.{Some, None}.
import probe.recipe.ProbeFullscreenProperties.
import terlan.angular.callbacks.ReceiverFunction1.
import std.js.Dom.Document.{Document}.
import std.js.Dom.Event.{Event}.
import std.js.Unknown.{Unknown}.
pub invalid(callback: (Document, Event) -> Unknown): ProbeFullscreenProperties ->
    ProbeFullscreenProperties.construct(Some(ReceiverFunction1.from_function(callback)), None).
`,
      diagnostic: /expected:[^\n]+ReceiverFunction1\[std\.js\.Dom\.Element[^\n]+\n\s+= found:\s+[^\n]+ReceiverFunction1\[std\.js\.Dom\.Document/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidDependencies",
      source: `module probe.InvalidDependencies.
import probe.Runtime.
import terlan.angular.ng.Angular.{Angular}.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(runtime: Angular): NgModule -> Runtime.create_module(runtime, "invalid", [123]).
`,
      diagnostic: /InvalidDependencies\.terl:5/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidFactory",
      source: `module probe.InvalidFactory.
import probe.Factory.
import probe.recipe.Recipe.{Recipe}.
import std.js.String.{JsString}.
pub invalid(factory: (JsString) -> Bool): Recipe -> Factory.recipe(factory).
`,
      diagnostic: /InvalidFactory\.terl:5/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidInjectableValue",
      command: "check",
      source: `module probe.InvalidInjectableValue.
import terlan.angular.ng.{Injectable}.
pub invalid(): Injectable[Bool] -> true.
`,
      diagnostic: /unproven_implication: `Injectable` requires Bool => std\.js\.Callable\.FunctionOrConstructor/,
      errorCode: "type_error",
    },
    {
      name: "InvalidInjectableSignature",
      command: "check",
      source: `module probe.InvalidInjectableSignature.

import std.js.Array.{ToArray}.
import std.js.Array.
import terlan.angular.ng.AnnotatedFactory.
import terlan.angular.ng.{Injectable}.
pub invalid(): Injectable[(String) -> Bool] ->
    AnnotatedFactory.pack((["probeLabel"]).to_array(), (flag: Bool) -> flag).
`,
      diagnostic: /expected:[^\n]*AnnotatedFactory[^\n]*Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidInjectableConstructorArgument",
      command: "check",
      source: `module probe.InvalidInjectableConstructorArgument.
import terlan.angular.ng.Injectable.
import probe.recipe.{InjectableProbeConstructor, InjectableProbeService}.
import std.core.Option.{Option}.
import terlan.angular.ng.{Injectable}.
type Constructor = InjectableProbeConstructor[InjectableProbeService].
pub invalid(value: Injectable[Constructor]): Option[InjectableProbeService] ->
    Injectable.new[Constructor](value, {true,}).
`,
      diagnostic: /expected:[^\n]*ConstructorArguments[^\n]*\n[^\n]*found:[^\n]*Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidConstructorFactory",
      source: `module probe.InvalidConstructorFactory.
import probe.Factory.
import probe.recipe.ConstructorRecipe.{ConstructorRecipe}.
import probe.recipe.State.{State}.
pub invalid(factory: (Bool) -> State): ConstructorRecipe -> Factory.constructor_recipe(factory).
`,
      diagnostic: /InvalidConstructorFactory\.terl:5/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidService",
      source: `module probe.InvalidService.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule): NgModule ->
  NgModule.service(app, "invalid", true).
`,
      diagnostic: /InvalidService\.terl:5/,
      errorCode: "type_mismatch",
    },
    {
      name: "MixedComponentOptions",
      source: `module probe.MixedComponentOptions.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule): NgModule ->
  NgModule.component(app, "invalid", {template: "text", template_url: "/view"}).
`,
      diagnostic: /MixedComponentOptions\.terl:5/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidRouteName",
      source: `module probe.InvalidRouteName.
import std.core.Option.{None}.
import ${stateDeclaration.module}.
import ${stateDeclaration.module}.{StateDeclaration}.
pub invalid(): StateDeclaration -> StateDeclaration.construct(true, None, None, None, None, None, None, None, None, None).
`,
      diagnostic: /InvalidRouteName\.terl:5/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidCachedTemplate",
      command: "check",
      source: `module probe.InvalidCachedTemplate.
import std.js.{Map}.
import terlan.angular.ng.TemplateCacheService.{TemplateCacheService}.
pub invalid(cache: TemplateCacheService): Unit ->
    Map.set(cache, "/probe.html", true);
    Unit.
`,
      diagnostic: /InvalidCachedTemplate\.terl:5/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidCustomServiceType",
      command: "check",
      source: `module probe.InvalidCustomServiceType.
import probe.recipe.ProbeInjector.
import probe.recipe.ProbeInjector.{ProbeInjector}.
pub invalid(injector: ProbeInjector): Bool -> injector.get("probeState").
`,
      diagnostic: /InvalidCustomServiceType\.terl:4/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidTerlanServiceType",
      command: "check",
      source: `module probe.InvalidTerlanServiceType.
import terlan.angular.ng.InjectorService.{InjectorService}.
pub struct LocalServices { local_state: String }.
pub invalid(injector: InjectorService[LocalServices]): Bool -> injector.get("local_state").
`,
      diagnostic: /expected:\s+Bool[^\n]*\n\s*= found:\s+Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "UnknownLookupKey",
      command: "check",
      source: `module probe.UnknownLookupKey.
import probe.recipe.ProbeFieldLookup.
import probe.recipe.ProbeFieldLookup.{ProbeFieldLookup}.
pub invalid(lookup: ProbeFieldLookup): String -> lookup.read_field("missing").
`,
      diagnostic: /unproven record key: `read_field` cannot use missing as a key of #\{label: Binary, enabled: Bool\}/,
      errorCode: "type_error",
    },
    {
      name: "UnknownGenericLookupKey",
      command: "check",
      source: `module probe.UnknownGenericLookupKey.
import probe.recipe.ProbeGenericFieldLookup.{ProbeGenericFieldLookup}.
pub struct LocalFields { label: String }.
pub invalid(lookup: ProbeGenericFieldLookup[LocalFields]): String -> lookup.read_field("missing").
`,
      diagnostic: /no receiver method `read_field` in scope or callable field on probe\.recipe\.ProbeGenericFieldLookup/,
      errorCode: "type_error",
    },
    {
      name: "ImpureGenericLookup",
      command: "check",
      source: `module probe.ImpureGenericLookup.
import probe.recipe.ProbeGenericFieldLookup.{ProbeGenericFieldLookup}.
pub struct LocalFields { label: String }.
@pure
pub invalid(lookup: ProbeGenericFieldLookup[LocalFields]): String -> lookup.read_field("label").
`,
      diagnostic: /must be pure; found effectful imported receiver method call/,
      errorCode: "type_error",
    },
    {
      name: "InvalidTypedComponentController",
      target: "js.browser",
      source: `module probe.InvalidTypedComponentController.
import terlan.angular.ng.NgModule.
import std.js.Dom.{HTMLElement}.
import terlan.angular.ng.{ComponentDefinition, NgModule, Scope}.
type WrongController = {name: Int}.
pub register(app: NgModule, definition: ComponentDefinition[WrongController, Scope, HTMLElement]): NgModule ->
    app.component("typedInvalid", definition).
`,
      diagnostic: /unproven_implication[^\n]*component[^\n]*Controller/,
      errorCode: "type_error",
    },
    {
      name: "InvalidComponentBindingMap",
      command: "check",
      source: `module probe.InvalidComponentBindingMap.
import probe.recipe.BadComponentBindings.
import probe.recipe.RegisterInferredComponent.ComponentOptions.
import std.core.Option.{None, Some}.
import probe.recipe.RecipeController.{RecipeController}.
import probe.recipe.RegisterInferredComponent.ComponentOptions.{ComponentOptions}.
import std.js.Dom.{HTMLElement}.
import std.js.Undefined.{Undefined}.
import terlan.angular.interfaces.ProgrammaticViewChild.{ProgrammaticViewChild}.
import terlan.angular.interfaces.ProgrammaticViewContext.{ProgrammaticViewContext}.
import terlan.angular.ng.Scope.{Scope}.
pub invalid(view: (ProgrammaticViewContext[RecipeController, Undefined, Scope, HTMLElement]) -> ProgrammaticViewChild, controller: () -> RecipeController): ComponentOptions ->
    ComponentOptions.from_view(None, None, None, view, controller, Some(BadComponentBindings.construct())).
`,
      diagnostic: /expected: none \| \(some, probe\.recipe\.ComponentBindings\)\n\s*= found:\s+\(some, probe\.recipe\.BadComponentBindings\)/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidScopeTargetKey",
      command: "check",
      source: `module probe.InvalidScopeTargetKey.
import terlan.angular.ng.{Scope, ScopeEvent}.
import std.js.Unknown.{Unknown}.
import terlan.angular.ng.Scope.{Scope}.
import terlan.angular.ng.ScopeEvent.{ScopeEvent}.
pub invalid(event: ScopeEvent, handler: Scope, proxy: Scope, key: Bool): Unknown ->
    Scope.get(handler, event.target_scope(), key, proxy).
`,
      diagnostic: /expected:[^\n]*std\.js\.Symbol[^\n]*\n\s*= found:\s+Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidConcreteBindingMode",
      command: "check",
      source: `module probe.InvalidConcreteBindingMode.
import probe.recipe.ProbeConcreteBindings.
import std.core.Option.{None, Some}.
import probe.recipe.ProbeConcreteBindings.{ProbeConcreteBindings}.
import terlan.angular.literals.ProbeConcreteBindingsOnDone.{ProbeConcreteBindingsOnDone}.
pub invalid(mode: ProbeConcreteBindingsOnDone): ProbeConcreteBindings ->
    ProbeConcreteBindings.construct(Some(mode), None, None).
`,
      diagnostic: /expected:[^\n]*ProbeConcreteBindingsLabel[^\n]*\n\s*= found:[^\n]*ProbeConcreteBindingsOnDone/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidViewHost",
      command: "check",
      source: `module probe.InvalidViewHost.
import std.core.Option.{map}.
import terlan.angular.ng.ComponentDefinition.
import std.core.Option.{Option}.
import std.js.Dom.{HTMLElement, SVGCircleElement}.
import std.js.Undefined.{Undefined}.
import terlan.angular.interfaces.Controller.{Controller}.
import terlan.angular.interfaces.ProgrammaticViewChild.{ProgrammaticViewChild}.
import terlan.angular.interfaces.ProgrammaticViewContext.{ProgrammaticViewContext}.
import terlan.angular.ng.ComponentDefinition.{ComponentDefinition}.
import terlan.angular.ng.Scope.{Scope}.
pub invalid(
    definition: ComponentDefinition[Controller, Scope, HTMLElement],
    context: ProgrammaticViewContext[Controller, Undefined, Scope, SVGCircleElement],
): Option[ProgrammaticViewChild] ->
    map(definition.view(), (render) -> render(context)).
`,
      diagnostic: /expected:\s+std\.js\.Dom\.HTMLElement[^\n]*\n\s*= found:\s+std\.js\.Dom\.SVGCircleElement/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidComponentViewResult",
      command: "check",
      source: `module probe.InvalidComponentViewResult.
import std.core.Option.{None}.
import ${componentOptions.module}.
import ${componentOptions.module}.{ComponentOptions}.
import std.js.Dom.{HTMLElement}.
import std.js.Undefined.{Undefined}.
import terlan.angular.interfaces.ProgrammaticViewContext.{ProgrammaticViewContext}.
import terlan.angular.ng.Controller.{Controller}.
import terlan.angular.ng.Scope.{Scope}.
pub invalid(): ComponentOptions ->
    ComponentOptions.from_view(None, None, None, None, None, ((context: ProgrammaticViewContext[Controller, Undefined, Scope, HTMLElement]) -> true)).
`,
      diagnostic: /InvalidComponentViewResult\.terl:11/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidViewChildCallback",
      command: "check",
      source: `module probe.InvalidViewChildCallback.
import terlan.angular.interfaces.ProgrammaticViewChild.
import terlan.angular.interfaces.ProgrammaticViewChild.{ProgrammaticViewChild}.
pub invalid(): ProgrammaticViewChild -> ProgrammaticViewChild.from_callback((() -> true)).
`,
      diagnostic: /InvalidViewChildCallback\.terl:4/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidForestResolver",
      source: `module probe.InvalidForestResolver.
import probe.recipe.ProbeForest.
import probe.recipe.ProbeForest.{ProbeForest}.
import std.js.Unknown.{Unknown}.
pub invalid(): ProbeForest -> ProbeForest.construct(wrong_score).
wrong_score(label: Unknown): Bool -> true.
`,
      diagnostic: /InvalidForestResolver\.terl:5/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidForestRegistration",
      source: `module probe.InvalidForestRegistration.
import terlan.angular.ng.NgModule.
import probe.recipe.RegisteredRoutes.{RegisteredRoutes}.
import terlan.angular.ng.NgModule.{NgModule}.
import terlan.angular.ng.RouterModule.{RouterModule}.
import ${stateDeclaration.module}.{StateDeclaration}.
pub invalid(app: NgModule, route: StateDeclaration): RouterModule[RegisteredRoutes] -> NgModule.router(app, route).
`,
      diagnostic: /expected:\s+probe\.recipe\.RegisteredRoutes\s*= found:\s+[^\n]*RoutesOf\[[^\n]*StateDeclaration/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidProjectedRouteReceiver",
      source: `module probe.InvalidProjectedRouteReceiver.
import terlan.angular.ng.RouterModule.
import probe.recipe.PredeclaredRoutes.{PredeclaredRoutes}.
import probe.recipe.ProjectedRoute.{ProjectedRoute}.
import probe.recipe.RegisteredRoutes.{RegisteredRoutes}.
import terlan.angular.ng.RouterModule.{RouterModule}.
pub invalid(app: RouterModule[RegisteredRoutes], route: ProjectedRoute): RouterModule[PredeclaredRoutes] -> RouterModule.router(app, route).
`,
      diagnostic: /no checked TypeScript method application/,
      errorCode: "type_error",
    },
    {
      name: "InvalidProjectedRouteParameter",
      source: `module probe.InvalidProjectedRouteParameter.
import terlan.angular.ng.RouterModule.
import probe.recipe.PredeclaredRoutes.{PredeclaredRoutes}.
import probe.recipe.WrongProjectedParam.{WrongProjectedParam}.
import terlan.angular.ng.RouterModule.{RouterModule}.
pub invalid(app: RouterModule[PredeclaredRoutes], route: WrongProjectedParam): RouterModule[PredeclaredRoutes] -> RouterModule.router(app, route).
`,
      diagnostic: /no checked TypeScript method application/,
      errorCode: "type_error",
    },
    {
      name: "IncompatibleOpenRouteParameter",
      source: `module probe.IncompatibleOpenRouteParameter.
import terlan.angular.ng.RouterModule.
import terlan.angular.ng.RouterModule.{RouterModule}.
import terlan.angular.routing.RoutesOfDefault.{RoutesOfDefault}.
type OpenRoute = {name: String, template: String}.
type WrongRoute = {name: String, template: String, params: {id: Int}}.
type Routes = RoutesOfDefault[OpenRoute].
pub invalid(app: RouterModule[Routes], declaration: WrongRoute): RouterModule[Routes] ->
    app.router(declaration).
`,
      diagnostic: /no receiver method `router` \/ 1[^\n]*RouterModule/,
      errorCode: "type_error",
    },
    {
      name: "InvalidLazyRoutePrefix",
      source: `module probe.InvalidLazyRoutePrefix.
import probe.recipe.PredeclaredRoutes.{PredeclaredRoutes}.
import terlan.angular.ng.RouterModule.{RouterModule}.
import ${stateDeclaration.module}.{StateDeclaration}.
pub invalid(app: RouterModule[PredeclaredRoutes], route: StateDeclaration): RouterModule[PredeclaredRoutes] ->
    app.lazy_state("unknown.**", (_target, _injector) -> route).
`,
      diagnostic: /unproven record key/,
      errorCode: "type_error",
    },
    {
      name: "InvalidTypedModuleRouteMap",
      source: `module probe.InvalidTypedModuleRouteMap.
import std.core.Option.{None}.
import probe.recipe.InvalidRouteMap.{InvalidRouteMap}.
import terlan.angular.ng.Angular.{Angular}.
import terlan.angular.ng.RouterModule.{RouterModule}.
pub invalid(runtime: Angular): RouterModule[InvalidRouteMap] ->
    runtime.create_module_overload_2[InvalidRouteMap]("invalid", None, None).
`,
      diagnostic: /unproven_implication/,
      errorCode: "type_error",
    },
    {
      name: "InvalidOwnRoute",
      command: "check",
      source: `module probe.InvalidOwnRoute.
import terlan.angular.ng.{NgModule, RouterModule}.
pub invalid(app: NgModule, route: {name: Bool, template: String}): RouterModule[{}] ->
    app.router(route).
`,
      diagnostic: /no receiver method `router` \/ 1|no checked TypeScript method application/,
      errorCode: "type_error",
    },
    {
      name: "InvalidOwnRouteName",
      command: "check",
      source: `module probe.InvalidOwnRouteName.
import terlan.angular.ng.{NgModule, RouterModule}.

const BindingKey_true = "true".

pub invalid(app: NgModule, route: {name: BindingKey_true, template: String}): RouterModule[{}] ->
    app.router(route).
`,
      diagnostic: /no receiver method `router` \/ 1|no checked TypeScript method application/,
      errorCode: "type_error",
    },
    {
      name: "InvalidRouteLiteral",
      command: "check",
      source: `module probe.InvalidRouteLiteral.
import std.js.String.{Literal}.

const BindingKey_expected = "expected".

pub invalid(): {name: Literal[BindingKey_expected]} ->
    {name: "different"}.
`,
      diagnostic: /expected:[^\n]*Literal\[expected\]/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidNativeCapabilityPayload",
      command: "check",
      source: `module probe.InvalidNativeCapabilityPayload.
import std.core.Option.{Some}.
import std.js.Promise.{Promise}.
import terlan.angular.ng.{NativeClipboardWriteResult, NativeNavigationChange, NativeService}.
pub invalid(service: NativeService, payload: NativeNavigationChange): Promise[NativeClipboardWriteResult] ->
    service.call_clipboard_write_without_options(Some(payload)).
`,
      diagnostic: /no receiver method `call_clipboard_write_without_options` \/ 1/,
      errorCode: "type_error",
    },
    {
      name: "InvalidNativeCapabilityResult",
      command: "check",
      source: `module probe.InvalidNativeCapabilityResult.
import std.core.Option.{None, Some}.
import std.js.Promise.{Promise}.
import std.js.String.{Literal}.
import terlan.angular.ng.{
    NativeClipboardContent, NativeClipboardWriteParameters, NativeClipboardWriteResult, NativeService
}.

const BindingKey_clipboard = "clipboard".
const BindingKey_read = "read".

type Clipboard = Literal[BindingKey_clipboard].
type Read = Literal[BindingKey_read].
pub invalid_read(service: NativeService): Promise[NativeClipboardWriteResult] ->
    service.call("clipboard", "read").
pub invalid_write(service: NativeService, payload: NativeClipboardWriteParameters): Promise[NativeClipboardContent] ->
    service.call("clipboard", "write", Some(payload), None).
pub invalid_selected(service: NativeService, target: Clipboard, method: Read): Promise[NativeClipboardWriteResult] ->
    service.call(target, method).
`,
      diagnostic: /found:[^\n]*NativeClipboardContent/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidNativeCapabilityHandler",
      command: "check",
      source: `module probe.InvalidNativeCapabilityHandler.
import std.core.Option.{Option}.
import terlan.angular.ng.{NativeFileUploadProgress, NativeService}.
pub invalid(service: NativeService, collect: (Option[NativeFileUploadProgress]) -> Unit): () -> Unit ->
    service.on("navigation", "change", (event) -> collect(event.data())).
`,
      diagnostic: /NativeFileUploadProgress[^\n]*could not match[^\n]*NativeNavigation/,
      errorCode: "type_error",
    },
    {
      name: "InvalidNativeCapabilityUnionReply",
      command: "check",
      source: `module probe.InvalidNativeCapabilityUnionReply.
import std.js.Promise.{Promise}.
import std.js.String.{Literal}.
import terlan.angular.ng.{NativeService, NativeWindowStatus}.

const BindingKey_connectivity = "connectivity".
const BindingKey_window = "window".

type Target = Literal[BindingKey_connectivity] | Literal[BindingKey_window].
pub invalid(service: NativeService, target: Target): Promise[NativeWindowStatus] ->
    service.call(target, "status").
`,
      diagnostic: /found:[^\n]*NativeConnectivityStatus/,
      errorCode: "type_mismatch",
    },
    {
      name: "MissingInlineMachineState",
      command: "check",
      source: `module probe.MissingInlineMachineState.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule): NgModule ->
    app.machine_("invalid", {initial: "missing", states: {idle: {}}}).
`,
      diagnostic: /unproven_implication: `machine_`[^\n]*CheckMachine/,
      errorCode: "type_error",
    },
    {
      name: "MissingInlineMachineFactoryState",
      command: "check",
      source: `module probe.MissingInlineMachineFactoryState.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule): NgModule ->
    app.machine__overload_3("invalid", () -> {initial: "missing", states: {idle: {}}}).
`,
      diagnostic: /unproven_implication: `machine__overload_3`[^\n]*CheckFactoryMachine/,
      errorCode: "type_error",
    },
    {
      name: "MissingCallableMachineState",
      command: "check",
      source: `module probe.MissingCallableMachineState.
import terlan.angular.ng.MachineService.
import terlan.angular.ng.MachineService.{MachineService}.
pub invalid(machines: MachineService): Bool ->
    let _machine = machines.call({initial: "missing", states: {idle: {}}});
    true.
`,
      diagnostic: /unproven_implication: `call`[^\n]*CheckCallSignature/,
      errorCode: "type_error",
    },
    {
      name: "InvalidInlineWorkflowInput",
      command: "check",
      source: `module probe.InvalidInlineWorkflowInput.
import terlan.angular.ng.{Workflow, WorkflowService}.
import terlan.angular.ng.WorkflowService.{WorkflowService}.
pub invalid(service: WorkflowService): Bool ->
    let workflow = service.call({
        id: "typedWorkflow",
        initial: "idle",
        commands: {finish: {
            from: "idle", pending: "running", success: "done", failure: "failed",
            execute: (context: {input: String}) -> context.input
        }}
    });
    let _result = workflow.run("finish", false);
    true.
`,
      diagnostic: /no receiver method `run` \/ 2[^\n]*commands: #\{finish: #\{input: std\.js\.String\.JsString/,
      errorCode: "type_error",
    },
    {
      name: "InvalidDefinedWorkflow",
      command: "check",
      source: `module probe.InvalidDefinedWorkflow.
import terlan.angular.Exports.
pub invalid(): Bool ->
    let _definition = Exports.define_workflow_overload_2({id: false, initial: "idle", commands: {}});
    true.
`,
      diagnostic: /unproven_implication: `terlan\.angular\.Exports\.define_workflow_overload_2`[^\n]*CheckDefineWorkflow1/,
      errorCode: "type_error",
    },
    {
      name: "InvalidInlineRestCacheStatus",
      command: "check",
      source: `module probe.InvalidInlineRestCacheStatus.
import terlan.angular.ng.RestCacheStore.
import terlan.angular.ng.RestCacheStore.{RestCacheStore}.
import std.js.Promise.{Promise}.
pub invalid(store: RestCacheStore): Promise[Unit] ->
    store.set("bad-status", {data: "body", status: "wrong"}).
`,
      diagnostic: /unproven_implication: `set`[^\n]*CheckSet/,
      errorCode: "type_error",
    },
    {
      name: "InvalidInlineComponentBinding",
      command: "check",
      source: `module probe.InvalidInlineComponentBinding.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule): NgModule ->
    app.component("invalid", {
        controller: () -> {label: "text"},
        bindings: {label: "&done"},
        template: "<p></p>"
    }).
`,
      diagnostic: /unproven_implication: `component`[^\n]*CheckComponent/,
      errorCode: "type_error",
    },
    {
      name: "InvalidComponentQueryReceiver",
      command: "check",
      source: `module probe.InvalidComponentQueryReceiver.
import probe.recipe.RegisterInferredComponent.
import terlan.angular.ng.NgModule.
import probe.recipe.RegisterBadComponent.ComponentOptions.{ComponentOptions as OtherOptions}.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule, options: OtherOptions): NgModule ->
    app.component("invalid", options).
`,
      diagnostic: /unproven_implication: `component` requires probe\.recipe\.RegisterBadComponent\.ComponentOptions => std\.js\.TypeScript\.Argument/,
      errorCode: "type_error",
    },
    {
      name: "InvalidDirectiveFactoryTemplate",
      command: "check",
      source: `module probe.InvalidDirectiveFactoryTemplate.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule): NgModule ->
    app.directive("broken", () -> {template: 42}).
`,
      diagnostic: /unproven_implication: `directive`[^\n]*DirectiveFactoryResult/,
      errorCode: "type_error",
    },
    {
      name: "InvalidExplicitNativeSelector",
      command: "check",
      source: `module probe.InvalidExplicitNativeSelector.
import std.js.Promise.{Promise}.
import std.js.String.{Literal}.
import terlan.angular.ng.{NativeConnectivityStatus, NativeService}.

const BindingKey_connectivity = "connectivity".
const BindingKey_status = "status".
const BindingKey_read = "read".

type Connectivity = Literal[BindingKey_connectivity].
type Status = Literal[BindingKey_status].
type Read = Literal[BindingKey_read].
pub wrong_target(service: NativeService): Promise[NativeConnectivityStatus] ->
    service.call[Connectivity, Status]("window", "status").
pub wrong_method(service: NativeService): Promise[NativeConnectivityStatus] ->
    service.call[Connectivity, Read]("connectivity", "read").
`,
      diagnostic: /no receiver method `call` \/ 2/,
      errorCode: "type_error",
    },
    {
      name: "InvalidExplicitNativeReply",
      command: "check",
      source: `module probe.InvalidExplicitNativeReply.
import std.js.Promise.{Promise}.
import std.js.String.{Literal}.
import terlan.angular.ng.{NativeConnectivityStatus, NativeService}.

const BindingKey_connectivity = "connectivity".
const BindingKey_window = "window".
const BindingKey_status = "status".

type Target = Literal[BindingKey_connectivity] | Literal[BindingKey_window].
type Status = Literal[BindingKey_status].
pub invalid(service: NativeService): Promise[NativeConnectivityStatus] ->
    service.call[Target, Status]("connectivity", "status").
`,
      diagnostic: /found:[^\n]*NativeWindowStatus/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidExplicitNativeListener",
      command: "check",
      source: `module probe.InvalidExplicitNativeListener.
import std.core.Option.{Option}.
import std.js.String.{Literal}.
import terlan.angular.ng.{NativeNavigationChange, NativeService}.

const BindingKey_window = "window".
const BindingKey_change = "change".

type Window = Literal[BindingKey_window].
type Change = Literal[BindingKey_change].
pub invalid(service: NativeService, collect: (Option[NativeNavigationChange]) -> Unit): () -> Unit ->
    service.on[Window, Change]("window", "change", (event) -> collect(event.data())).
`,
      diagnostic: /could not match[^\n]*NativeWindowStatus/,
      errorCode: "type_error",
    },
    {
      name: "InvalidNativeCapabilityUnionPayload",
      command: "check",
      source: `module probe.InvalidNativeCapabilityUnionPayload.
import std.core.Option.{Some}.
import std.js.Promise.{Promise}.
import std.js.String.{Literal}.
import terlan.angular.ng.{NativeNavigationRouteResult, NativeService, NativeWindowStatus}.

const BindingKey_push = "push".
const BindingKey_replace = "replace".

type Method = Literal[BindingKey_push] | Literal[BindingKey_replace].
pub invalid(service: NativeService, method: Method, payload: NativeWindowStatus): Promise[NativeNavigationRouteResult] ->
    service.call("navigation", method, Some(payload)).
`,
      diagnostic: /no receiver method `call` \/ 3/,
      errorCode: "type_error",
    },
    {
      name: "InvalidNativeCapabilityUnionHandler",
      command: "check",
      source: `module probe.InvalidNativeCapabilityUnionHandler.
import std.core.Option.{Option}.
import std.js.String.{Literal}.
import terlan.angular.ng.{NativeNavigationChange, NativeService}.

const BindingKey_navigation = "navigation".
const BindingKey_window = "window".

type EventTarget = Literal[BindingKey_navigation] | Literal[BindingKey_window].
pub invalid(service: NativeService, target: EventTarget, collect: (Option[NativeNavigationChange]) -> Unit): () -> Unit ->
    service.on(target, "change", (event) -> collect(event.data())).
`,
      diagnostic: /could not match[^\n]*NativeWindowStatus/,
      errorCode: "type_error",
    },
    {
      name: "InvalidTransitionParams",
      command: "check",
      source: `module probe.InvalidTransitionParams.

import std.js.Number.{JsNumber}.
import std.js.Record.{Record}.
import std.js.Unknown.{Unknown}.
import std.js.String.{Literal}.
import terlan.angular.ng.Transition.{Transition}.

const BindingKey_terlanOwnRoute = "terlanOwnRoute".
const BindingKey_west = "west".
const BindingKey_from = "from".
const BindingKey_to = "to".


type FromParams = {id: JsNumber}.
type ToParams = {flag: Bool}.
type Routes = {terlanOwnRoute: {params: FromParams}, west: {params: ToParams}}.
type Names = {
    from: Literal[BindingKey_terlanOwnRoute],
    to: Literal[BindingKey_west]
}.

type FromKey = Literal[BindingKey_from].
type ToKey = Literal[BindingKey_to].

pub invalid(transition: Transition[Routes, Names], key: FromKey): ToParams ->
    transition.params(key).

pub invalid_mixed(transition: Transition[Routes, Names], key: FromKey | ToKey): FromParams ->
    transition.params(key).
`,
      diagnostic: /expected:[^\n]*flag: Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidInjectorKey",
      command: "check",
      source: `module probe.InvalidInjectorKey.

import std.js.Number.{JsNumber}.
import std.js.String.{Literal}.
import terlan.angular.ng.{HttpService, InjectorService}.

const BindingKey_probeLabel = "probeLabel".
const BindingKey__24_http = "$http".


type Services = {probeLabel: String}.
type CustomKey = Literal[BindingKey_probeLabel].
type StandardKey = Literal[BindingKey__24_http].

pub invalid(injector: InjectorService[Services], key: CustomKey): JsNumber ->
    injector.get(key).
`,
      diagnostic: /expected:[^\n]*JsNumber[\s\S]*found:[^\n]*Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidExistingRoute",
      command: "check",
      source: `module probe.InvalidExistingRoute.
import std.js.Number.{JsNumber}.
import terlan.angular.ng.RouterModule.{RouterModule}.
type Routes = {terlanOwnRoute: {params: {id: JsNumber}}}.
pub invalid(app: RouterModule[Routes]): RouterModule[Routes] ->
    app.router({name: "extraRoute", template: ""}).
`,
      diagnostic: /no receiver method `router` \/ 1|no checked TypeScript method application/,
      errorCode: "type_error",
    },
    {
      name: "InvalidRouterResult",
      source: `module probe.InvalidRouterResult.
import terlan.angular.ng.NgModule.
import probe.recipe.PredeclaredRoutes.{PredeclaredRoutes}.
import probe.recipe.ProbeForest.{ProbeForest}.
import terlan.angular.ng.NgModule.{NgModule}.
import terlan.angular.ng.RouterModule.{RouterModule}.
pub invalid(app: NgModule, route: ProbeForest): RouterModule[PredeclaredRoutes] ->
    NgModule.router[ProbeForest, RouterModule[PredeclaredRoutes]](app, route).
`,
      diagnostic: /no checked TypeScript method application/,
      errorCode: "type_error",
    },
    {
      name: "InvalidDynamicRouterDeclaration",
      source: `module probe.InvalidDynamicRouterDeclaration.
import terlan.angular.ng.NgModule.
import probe.recipe.RegisteredRoutes.{RegisteredRoutes}.
import probe.recipe.ProbeForest.{ProbeForest}.
import terlan.angular.ng.NgModule.{NgModule}.
import terlan.angular.ng.RouterModule.{RouterModule}.
pub invalid(app: NgModule, route: Dynamic): RouterModule[RegisteredRoutes] ->
    NgModule.router[ProbeForest, RouterModule[RegisteredRoutes]](app, route).
`,
      diagnostic: /expected checked TypeScript receiver and input/,
      errorCode: "type_error",
    },
    {
      name: "InvalidRouterConfig",
      source: `module probe.InvalidRouterConfig.
import std.core.Option.{Some}.
import ${configMap.module}.
import ${configMap.module}.{AngularConfigMap}.
pub invalid(config: AngularConfigMap): Unit -> AngularConfigMap.set_router(config, Some(true)).
`,
      diagnostic: /InvalidRouterConfig\.terl:5/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidRouterParamTypes",
      source: `module probe.InvalidRouterParamTypes.
import std.core.Option.{Some}.
import std.js.Record.{Record}.
import std.js.String.{JsString}.
import ${publicRouterConfig.module}.
import ${publicRouterConfig.module}.{RouterConfig}.
pub invalid(config: RouterConfig, values: Record[JsString]): Unit -> RouterConfig.set_param_types(config, Some(values)).
`,
      diagnostic: /InvalidRouterParamTypes\.terl:7/,
      errorCode: "type_mismatch",
    },
    {
      name: "UnknownProbeRoute",
      source: `module probe.UnknownProbeRoute.
import probe.recipe.UnknownProbeRoute.{UnknownProbeRoute}.
pub invalid(): UnknownProbeRoute -> true.
`,
      diagnostic: /UnknownProbeRoute\.terl:3/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidRouteParameter",
      source: `module probe.InvalidRouteParameter.
import probe.recipe.ProbeRouteId.{ProbeRouteId}.
pub invalid(): ProbeRouteId -> true.
`,
      diagnostic: /InvalidRouteParameter\.terl:3/,
      errorCode: "type_mismatch",
    },
    {
      name: "UnbrandedRouteLabel",
      source: `module probe.UnbrandedRouteLabel.
import probe.recipe.ProbeRouteLabel.{ProbeRouteLabel}.
pub invalid(): ProbeRouteLabel -> "active".
`,
      diagnostic: /UnbrandedRouteLabel\.terl:3/,
      errorCode: "type_mismatch",
    },
    {
      name: "MismatchedRouteBrand",
      source: `module probe.MismatchedRouteBrand.
import probe.recipe.OtherProbeLabel.{OtherProbeLabel}.
import probe.recipe.ProbeRouteLabel.{ProbeRouteLabel}.
pub invalid(other: OtherProbeLabel): ProbeRouteLabel -> other.
`,
      diagnostic: /MismatchedRouteBrand\.terl:4/,
      errorCode: "type_mismatch",
    },
    {
      name: "UnnarrowedChangeValue",
      source: `module probe.UnnarrowedChangeValue.
import terlan.angular.interfaces.ChangesObject.
import std.js.String.{JsString}.
import std.js.Unknown.{Unknown}.
import terlan.angular.interfaces.ChangesObject.{ChangesObject}.
pub invalid(change: ChangesObject[Unknown]): JsString -> ChangesObject.current_value(change).
`,
      diagnostic: /UnnarrowedChangeValue\.terl:6/,
      errorCode: "type_mismatch",
    },
    {
      name: "MissingTemplateUrl",
      source: `module probe.MissingTemplateUrl.
import std.core.Option.{None}.
import ${componentOptions.module}.
import ${componentOptions.module}.{ComponentOptions}.
pub invalid(): ComponentOptions -> ComponentOptions.from_template_url(None, None, None, None, None, None, None).
`,
      diagnostic: /MissingTemplateUrl\.terl:5/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidTemplateCallback",
      source: `module probe.InvalidTemplateCallback.
import std.core.Option.{None, Some}.
import std.js.Callable.{from_nullary_function}.
import ${componentOptions.module}.
import ${componentOptions.module}.{ComponentOptions}.
pub invalid(): ComponentOptions ->
  ComponentOptions.from_template(None, None, None, None, None, Some(from_nullary_function((() -> false))), None).
`,
      diagnostic: /InvalidTemplateCallback\.terl:7/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidControllerCallback",
      source: `module probe.InvalidControllerCallback.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
bad_factory(value: Bool): Bool -> value.
pub invalid(app: NgModule): NgModule ->
  NgModule.controller(app, "invalid", bad_factory).
`,
      diagnostic: /InvalidControllerCallback\.terl:6/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidControllerAnnotationToken",
      command: "check",
      source: `module probe.InvalidControllerAnnotationToken.
import std.core.Option.{None}.
import terlan.angular.interfaces.Controller.
import terlan.angular.interfaces.Controller.{Controller}.
import terlan.angular.ng.NgModule.{NgModule}.

initialize(): Controller -> Controller.construct(None, None, None, None, None, None).
pub invalid(app: NgModule): NgModule ->
    app.controller("invalid", [42, initialize]).
`,
      diagnostic: /no receiver method `controller` \/ 2/,
      errorCode: "type_error",
    },
    {
      name: "InvalidModule",
      source: `module probe.InvalidModule.
import terlan.angular.Runtime.
import std.js.Object.{Object as JsObject}.
import terlan.angular.ng.Angular.{Angular}.
import terlan.angular.ng.InjectorService.{InjectorService}.
pub invalid(runtime: Angular): InjectorService[JsObject] -> Runtime.injector(runtime, [true]).
`,
      diagnostic: /InvalidModule\.terl:6/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidDirectiveFactory",
      source: `module probe.InvalidDirectiveFactory.
import probe.recipe.RegisterProbeDirective.
import terlan.angular.ng.NgModule.{NgModule}.
wrong(): Bool -> true.
pub invalid(app: NgModule): NgModule -> RegisterProbeDirective.invoke(app, "invalid", wrong).
`,
      diagnostic: /InvalidDirectiveFactory\.terl:5/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidProviderFactory",
      source: `module probe.InvalidProviderFactory.
import terlan.angular.ng.NgModule.
import terlan.angular.ng.NgModule.{NgModule}.
pub invalid(app: NgModule): NgModule -> NgModule.provider(app, "invalid", {get: true}).
`,
      diagnostic: /InvalidProviderFactory\.terl:4/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidRouteMapValue",
      source: `module probe.InvalidRouteMapValue.
import terlan.angular.ng.RouteMap.
import terlan.angular.ng.RouteMap.{RouteMap}.
pub invalid(routes: RouteMap): Unit -> RouteMap.set_string_index(routes, "wrong", true).
`,
      diagnostic: /InvalidRouteMapValue\.terl:4/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidValidatorCallback",
      source: `module probe.InvalidValidatorCallback.
import std.js.Unknown.
import terlan.angular.ng.ModelValidators.
import std.js.String.{JsString}.
import std.js.Unknown.{Unknown}.
import terlan.angular.ng.ModelValidators.{ModelValidators}.
wrong(): Unknown -> Unknown.from_bool(true).
pub invalid(validators: ModelValidators[JsString, JsString]): Unit ->
    ModelValidators.set_string_index(validators, "invalid", wrong).
`,
      diagnostic: /function arity mismatch: expected 2 args, found 0/,
      errorCode: "type_error",
    },
    {
      name: "InvalidIndexKey",
      source: `module probe.InvalidIndexKey.
import terlan.angular.ng.Scope.
import std.js.Unknown.{Unknown}.
import terlan.angular.ng.Scope.{Scope}.
pub invalid(scope: Scope): Unknown -> Scope.get_symbol_index(scope, "not a symbol").
`,
      diagnostic: /expected:\s+std\.js\.Symbol/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidHttpMethod",
      source: `module probe.InvalidHttpMethod.
import terlan.angular.ng.HttpMethod.{HttpMethod}.
pub invalid(): HttpMethod -> "TRACE".
`,
      diagnostic: /InvalidHttpMethod\.terl:3/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidOpenRoute",
      command: "check",
      source: `module probe.InvalidOpenRoute.

import terlan.angular.ng.StateService.

import std.core.Option.{Option}.
import terlan.angular.ng.StateService.{StateService}.

type Routes = {typedDetails: {params: {itemId: String}}}.

pub invalid(state: StateService[Routes]): Option[String] ->
    state.href("typedDetails", {itemId: false}).
`,
      diagnostic: /no receiver method `href` \/ 2[^\n]*StateService[^\n]*typedDetails/,
      errorCode: "type_error",
    },
    {
      name: "MissingOpenRouteParams",
      command: "check",
      source: `module probe.MissingOpenRouteParams.
import terlan.angular.ng.StateService.
import std.core.Option.{Option}.
import terlan.angular.ng.{StateService}.
type Routes = {typedDetails: {params: {itemId: String}}}.
pub invalid(state: StateService[Routes]): Option[String] ->
    state.href("typedDetails").
`,
      diagnostic: /requires a JavaScript record with no required fields/,
      errorCode: "type_error",
    },
    {
      name: "MissingOpenRouteParamsWithOptions",
      command: "check",
      source: `module probe.MissingOpenRouteParamsWithOptions.
import std.core.Option.{None, Some}.
import terlan.angular.ng.StateService.
import terlan.angular.ng.{StateService}.
import terlan.angular.declarations.types.router.state.interface.HrefOptions.{HrefOptions}.
type Routes = {typedDetails: {params: {itemId: String}}}.
pub invalid(state: StateService[Routes], options: HrefOptions): Option[String] ->
    state.href("typedDetails", None, Some(options)).
`,
      diagnostic: /unproven_implication: `href` requires a JavaScript record with no required fields, found #\{itemId: Binary\}/,
      errorCode: "type_error",
    },
    {
      name: "UnexpectedOpenRouteParams",
      command: "check",
      source: `module probe.UnexpectedOpenRouteParams.
import terlan.angular.ng.StateService.
import std.core.Option.{Option}.
import terlan.angular.ng.{StateService}.
type Routes = {typedHome: {}}.
pub invalid(state: StateService[Routes]): Option[String] ->
    state.href("typedHome", {unexpected: true}).
`,
      diagnostic: /no receiver method `href` \/ 2[^\n]*StateService[^\n]*typedHome/,
      errorCode: "type_error",
    },
    {
      name: "UnknownOpenRoute",
      command: "check",
      source: `module probe.UnknownOpenRoute.

import terlan.angular.ng.StateService.

import std.core.Option.{Option}.
import terlan.angular.ng.StateService.{StateService}.

type Routes = {typedDetails: {params: {itemId: String}}}.

pub invalid(state: StateService[Routes]): Option[String] ->
    state.href("unknown", {itemId: "id"}).
`,
      diagnostic: /no receiver method `href` \/ 2[^\n]*StateService[^\n]*typedDetails/,
      errorCode: "type_error",
    },
    {
      name: "UnknownProjectedRouteParam",
      command: "check",
      source: `module probe.UnknownProjectedRouteParam.
import terlan.angular.ng.ParamsOf.

const BindingKey_product = "product".
const BindingKey_unavailable = "unavailable".

type Routes = {product: {params: {id: String}}}.
pub invalid(params: ParamsOf[Routes, BindingKey_product]): String ->
    ParamsOf.get_string_index[Routes, BindingKey_product, BindingKey_unavailable](params, "unavailable").
`,
      diagnostic: /unproven record key: .*ParamsOf\.get_string_index.*unavailable/,
      errorCode: "type_error",
    },
    {
      name: "InvalidProjectedRouteWrite",
      command: "check",
      source: `module probe.InvalidProjectedRouteWrite.
import terlan.angular.ng.RoutesOfDefault.
import std.js.Number.{JsNumber}.
import std.js.Record.{Record}.

const BindingKey_product = "product".
const BindingKey__2f_products_2f__7b_id_3a_int_7d_ = "/products/{id:int}".
const BindingKey_reviews = "reviews".
const BindingKey__2f_reviews_2f__7b_verified_3a_bool_7d_ = "/reviews/{verified:bool}".
const BindingKey_product_2e_reviews = "product.reviews".

type Tree = {name: BindingKey_product, url: BindingKey__2f_products_2f__7b_id_3a_int_7d_,
    children: {{name: BindingKey_reviews, url: BindingKey__2f_reviews_2f__7b_verified_3a_bool_7d_}}}.
type Routes = RoutesOfDefault[Tree].
type Entry = {params: {id: JsNumber}, resolves: Record[Never]}.
type RouteName = BindingKey_product | BindingKey_product_2e_reviews.
pub invalid(routes: Routes, key: RouteName, entry: Entry): Unit ->
    RoutesOfDefault.set_string_index[Tree, RouteName](routes, key, entry).
`,
      diagnostic: /expected: std\.js\.Record\.WriteIndex/,
      errorCode: "type_mismatch",
    },
    {
      name: "ReadonlyProjectedRouteParam",
      command: "check",
      source: `module probe.ReadonlyProjectedRouteParam.
import terlan.angular.ng.ParamsOf.
import probe.recipe.{ProbeReadonlyParams}.

const BindingKey_edit = "edit".
const BindingKey_locked = "locked".

type Routes = {edit: {params: ProbeReadonlyParams}}.
pub invalid(params: ParamsOf[Routes, BindingKey_edit]): Unit ->
    ParamsOf.set_string_index[Routes, BindingKey_edit, BindingKey_locked](params, "locked", "updated").
`,
      diagnostic: /expected: std\.js\.Record\.WriteIndex/,
      errorCode: "type_mismatch",
    },
    {
      name: "WidenedReadonlyProjectedRouteParam",
      command: "check",
      source: `module probe.WidenedReadonlyProjectedRouteParam.
import terlan.angular.ng.ParamsOf.
import probe.recipe.{ProbeReadonlyParams}.

const BindingKey_edit = "edit".
const BindingKey_locked = "locked".

type Routes = {edit: {params: ProbeReadonlyParams}}.
type WritableRoutes = {edit: {params: {locked: String, edit: String}}}.
pub invalid(params: ParamsOf[Routes, BindingKey_edit]): Unit ->
    ParamsOf.set_string_index[WritableRoutes, BindingKey_edit, BindingKey_locked](params, "locked", "updated").
`,
      diagnostic: /locked is not a writable key/,
      errorCode: "type_error",
    },
    {
      name: "ReadonlyProjectedRouteResolve",
      command: "check",
      source: `module probe.ReadonlyProjectedRouteResolve.
import terlan.angular.ng.ResolvesOf.
import probe.recipe.{ProbeReadonlyResolves}.

const BindingKey_read = "read".

type Routes = {read: {resolves: ProbeReadonlyResolves}}.
pub invalid(resolves: ResolvesOf[Routes, BindingKey_read], key: String): Unit ->
    ResolvesOf.set_string_index[Routes, BindingKey_read, String](resolves, key, "updated").
`,
      diagnostic: /expected: std\.js\.Record\.WriteIndex/,
      errorCode: "type_mismatch",
    },
    {
      name: "UnknownTransitionRoute",
      command: "check",
      source: `module probe.UnknownTransitionRoute.
import terlan.angular.ng.{RouteContract, TransitionRouteContract}.
type Routes = {typedHome: RouteContract, typedDetails: RouteContract}.
pub invalid(target: TransitionRouteContract[Routes]): Unit ->
    target.set_to("typo").
`,
      diagnostic: /unproven record key: `set_to` cannot use typo/,
      errorCode: "type_error",
    },
    {
      name: "ForeignTransitionRoute",
      command: "check",
      source: `module probe.ForeignTransitionRoute.
import terlan.angular.ng.{RouteContract, TransitionRouteContract}.
type Routes = {typedHome: RouteContract, typedDetails: RouteContract}.
type OtherRoutes = {other: RouteContract}.
pub invalid(target: TransitionRouteContract[Routes], source: TransitionRouteContract[OtherRoutes]): Unit ->
    target.set_to(source.from_()).
`,
      diagnostic: /unproven record key: `set_to` cannot use std\.js\.StringKeys\[#\{other:/,
      errorCode: "type_error",
    },
    {
      name: "InvalidDefaultRouteReceiver",
      command: "check",
      source: `module probe.InvalidDefaultRouteReceiver.
import std.core.Option.{None}.
import terlan.angular.ng.StateServiceDefault.
import terlan.angular.ng.{StateService}.
pub invalid(state: StateService[{details: {params: {id: String}}}]): Option[String] ->
    state.href("details", None, None).
`,
      diagnostic: /unproven_implication: `href` requires a JavaScript record with no required fields, found #\{id: Binary\}/,
      errorCode: "type_error",
    },
    {
      name: "InvalidRouteFallbackName",
      command: "check",
      source: `module probe.InvalidRouteFallbackName.
import std.core.Option.{None}.
import terlan.angular.ng.StateService.
import terlan.angular.ng.{StateService}.
type Routes = {typedDetails: {params: {itemId: String}}}.
pub invalid(state: StateService[Routes], name: String): Option[String] ->
    state.href(name, None, None).
`,
      diagnostic: /unproven_implication: `href`[^\n]*CheckHref/,
      errorCode: "type_error",
    },
    {
      name: "InvalidAbstractRouteMapName",
      command: "check",
      source: `module probe.InvalidAbstractRouteMapName.
import std.core.Option.{None}.
import terlan.angular.ng.StateService.
import terlan.angular.ng.{StateService}.
pub invalid[RouteMap](state: StateService[RouteMap], name: String): Option[String] ->
    state.href(name, None, None).
`,
      diagnostic: /unproven_implication: `href`[^\n]*CheckHref/,
      errorCode: "type_error",
    },
    {
      name: "MissingTypedRouteParams",
      command: "check",
      source: `module probe.MissingTypedRouteParams.
import std.core.Option.{None}.
import probe.recipe.ProbeTypedState.
import probe.recipe.{ProbeTypedState}.
pub invalid(state: ProbeTypedState): Option[String] ->
    state.href("typedDetails").
`,
      diagnostic: /unproven_implication: `href`[^\n]*CheckHref[^\n]*typed_details/,
      errorCode: "type_error",
    },
    {
      name: "UnknownProjectedParamsKey",
      command: "check",
      source: `module probe.UnknownProjectedParamsKey.
import terlan.angular.ng.{ParamsOf}.

const BindingKey_home = "home".
const BindingKey_unknown = "unknown".

type Routes = {home: {}}.
type Invalid = ParamsOf[Routes, BindingKey_home | BindingKey_unknown].
`,
      diagnostic: /unproven_implication: `ParamsOf` requires [^\n]*unknown[^\n]* => std\.js\.StringKeys/,
      errorCode: "type_error",
    },
    {
      name: "InvalidProjectedRouteTree",
      command: "check",
      source: `module probe.InvalidProjectedRouteTree.
import terlan.angular.ng.{RoutesOfDefault}.
type Invalid = RoutesOfDefault[{name: Bool}].
`,
      diagnostic: /unproven_implication: `RoutesOfDefault` requires [^\n]*name: Bool[^\n]* => std\.js\.TypeScript\.Argument/,
      errorCode: "type_error",
    },
    {
      name: "InvalidProjectedParamsMap",
      command: "check",
      source: `module probe.InvalidProjectedParamsMap.
import terlan.angular.ng.{ParamsOf}.

const BindingKey_home = "home".

type Invalid = ParamsOf[{home: {params: Bool}}, BindingKey_home].
`,
      diagnostic: /unproven_implication: `ParamsOf` requires [^\n]*params: Bool[^\n]* => std\.js\.Record/,
      errorCode: "type_error",
    },
    {
      name: "WrongProjectedParamsPayload",
      command: "check",
      source: `module probe.WrongProjectedParamsPayload.
import terlan.angular.ng.{ParamsOf}.

const BindingKey_details = "details".

type Routes = {details: {params: {itemId: String}}}.
pub invalid(): ParamsOf[Routes, BindingKey_details] ->
    {itemId: false}.
`,
      diagnostic: /found:\s+#\{itemId: Bool\}/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidTypedRouteParam",
      command: "check",
      source: `module probe.InvalidTypedRouteParam.
import probe.recipe.ProbeTypedStateTypedDetailsParams.
import probe.recipe.{ProbeTypedStateTypedDetailsParams}.
pub invalid(): ProbeTypedStateTypedDetailsParams ->
    ProbeTypedStateTypedDetailsParams.construct(true).
`,
      diagnostic: /expected:.*Binary[^\n]*\n\s*= found:\s+Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidDeferredControllerFlag",
      command: "check",
      source: `module probe.InvalidDeferredControllerFlag.
import std.core.Option.{None}.
import std.js.Undefined.
import terlan.angular.ng.ControllerService.
pub invalid(service: ControllerService): Unit ->
    ControllerService.call_with_later(service, "deferredProbeController", Undefined.value(), false, None);
    Unit.
`,
      diagnostic: /expected:.*BooleanTrue[^\n]*\n\s*= found:\s+Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidComponentControllerTuple",
      command: "check",
      source: `module probe.InvalidComponentControllerTuple.

import std.js.Array.{ToArray}.
import std.js.Array.
import terlan.angular.tuples.RestTail.
import std.js.String.{JsString}.
import terlan.angular.interfaces.{Controller, ControllerConstructor}.
import terlan.angular.tuples.RestTail.{RestTail}.
pub invalid(): RestTail[JsString, ControllerConstructor[Controller]] ->
    RestTail.pack[JsString, ControllerConstructor[Controller]](
        (["probeLabel"]).to_array(), "not a controller",
    ).
`,
      diagnostic: /expected:.*VariadicFunction.*Controller[^\n]*\n\s*= found:\s+Binary/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidBooleanLiteral",
      command: "check",
      source: `module probe.InvalidBooleanLiteral.
import terlan.angular.literals.{BooleanTrue}.
pub invalid(): BooleanTrue -> false.
`,
      diagnostic: /expected:.*BooleanTrue[^\n]*\n\s*= found:\s+Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidReadonlyDictionaryWrite",
      command: "check",
      source: `module probe.InvalidReadonlyDictionaryWrite.
import terlan.angular.records.ReadonlyDictionary.
import terlan.angular.records.{ReadonlyDictionary}.
pub invalid(values: ReadonlyDictionary[String]): Unit ->
    values.set_string_index("authorization", "changed").
`,
      diagnostic: /no receiver method `set_string_index` in scope or callable field on terlan\.angular\.records\.ReadonlyDictionary/,
      errorCode: "type_error",
    },
    {
      name: "InvalidReadonlyWorkflowData",
      command: "check",
      source: `module probe.InvalidReadonlyWorkflowData.
import probe.recipe.{ProbeOptionalWorkflowDataContext, ProbeWorkflowExecuteContext}.
import std.core.Option.{Option}.
pub unknown_key(context: ProbeWorkflowExecuteContext): String ->
    context.data().get("misspelled").
pub unknown_optional_key(context: ProbeOptionalWorkflowDataContext): Option[Bool] ->
    context.data().get_optional("misspelled").
pub write(context: ProbeWorkflowExecuteContext): Unit ->
    context.data().put("label", "changed").
`,
      diagnostic: /unproven record key: `get` cannot use misspelled as a key of #\{label: Binary\}[\s\S]*unproven record key: `get_optional` cannot use misspelled as a key[\s\S]*no receiver method `put` \/ 2 for std\.js\.ReadonlyRecord/,
      errorCode: "type_error",
    },
    {
      name: "InvalidAriaConfigKey",
      command: "check",
      source: `module probe.InvalidAriaConfigKey.
import terlan.angular.ng.{AriaService}.
pub invalid(service: AriaService): Bool ->
    service.config("ariaHiddne").
`,
      diagnostic: /unproven record key: `config` cannot use ariaHiddne as a key of [^\n]*\.AriaConfig/,
      errorCode: "type_error",
    },
    {
      name: "InvalidSwapMode",
      source: `module probe.InvalidSwapMode.
import terlan.angular.ng.{SwapMode}.
pub invalid(): SwapMode -> "unsupported-swap".
`,
      diagnostic: /InvalidSwapMode\.terl:3/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidCloneCallback",
      target: "js.browser",
      source: `module probe.InvalidCloneCallback.
import std.core.Option.{None, Some}.
import std.js.Unknown.
import terlan.angular.ng.LinkFn.
import std.js.Array.{Array}.
import std.js.Dom.{ChildNode, Element, Node}.
import terlan.angular.ng.LinkFn.{LinkFn}.
import terlan.angular.ng.Scope.{Scope}.
pub invalid(link: LinkFn, scope: Scope): Array[Node] | ChildNode | Element | Node ->
    LinkFn.call(link, scope, Some((clone: Bool, linked_scope: Bool) -> Unknown.from_bool(true)), None).
`,
      diagnostic: /found:\s+\(some, \(Bool, Bool\) -> std\.js\.Unknown\)/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidWorkerModelSnapshot",
      command: "check",
      source: `module probe.InvalidWorkerModelSnapshot.

import std.core.Option.{None}.
import terlan.angular.ng.WorkerModelMessage.
import terlan.angular.ng.WorkerModelMessage.{WorkerModelMessage}.

pub invalid(): WorkerModelMessage[Bool] ->
    WorkerModelMessage.from_type_angular_ts_worker_model_snapshot("worker-state", true, None).
`,
      diagnostic: /expected a string-keyed JavaScript record.*StringKeyed\[Bool\]/,
      errorCode: "type_error",
    },
    {
      name: "InvalidWorkerRestartOptions",
      target: "js.browser",
      source: `module probe.InvalidWorkerRestartOptions.
import std.core.Option.{None, Some}.
import std.js.Number.
import terlan.angular.ng.WorkerConfig.
import std.js.Unknown.{Unknown}.
import terlan.angular.ng.WorkerConfig.{WorkerConfig}.
pub invalid(): WorkerConfig[Unknown] ->
    WorkerConfig.from_restart_false[Unknown](None, None, None, None, Some(Number.from_float(5.0))).
`,
      diagnostic: /has no public function `from_restart_false\/5`/,
      errorCode: "type_error",
    },
    {
      name: "InvalidClickEvent",
      target: "js.browser",
      source: `module probe.InvalidClickEvent.
import probe.recipe.ProbeButtonProperties.
import probe.recipe.ProbeButtonProperties.{ProbeButtonProperties}.
import std.js.Dom.{KeyboardEvent}.
import std.js.Unknown.{Unknown}.
pub invalid(listener: (KeyboardEvent) -> Unknown): ProbeButtonProperties ->
    ProbeButtonProperties.with_onclick(listener).
`,
      diagnostic: /expected: [^\n]*std\.js\.Dom\.PointerEvent[^\n]*\n\s*= found:\s+\(std\.js\.Dom\.KeyboardEvent\)/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidAttributeValue",
      target: "js.browser",
      source: `module probe.InvalidAttributeValue.
import terlan.angular.ProgrammaticViewAttributes.
import terlan.angular.ProgrammaticViewAttributes.{ProgrammaticViewAttributes}.
pub invalid(): ProgrammaticViewAttributes ->
    ProgrammaticViewAttributes.from_entries([{"data-state", (value: Bool) -> value}]).
`,
      diagnostic: /found:[^\n]*\(Bool\) -> Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidDomPropertyValue",
      target: "js.browser",
      source: `module probe.InvalidDomPropertyValue.
import probe.recipe.ProbeConcreteButtonProperties.
import probe.recipe.ProbeConcreteButtonProperties.{ProbeConcreteButtonProperties}.
pub invalid(): ProbeConcreteButtonProperties ->
    ProbeConcreteButtonProperties.with_disabled("disabled").
`,
      diagnostic: /expected:[^\n]*Bool[^\n]*\n\s*= found:\s+(Binary|String)/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidDomNumericLiteral",
      target: "js.browser",
      source: `module probe.InvalidDomNumericLiteral.
import terlan.angular.literals.Number2.
import terlan.angular.ng.ProgrammaticViewProperties.
import terlan.angular.ng.ProgrammaticViewProperties.{ProgrammaticViewProperties}.
pub invalid(): ProgrammaticViewProperties ->
    ProgrammaticViewProperties.with_element_node(Number2.value()).
`,
      diagnostic: /expected:[^\n]*Number1[^\n]*\n\s*= found:[^\n]*Number2/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidTemplateIndexValue",
      target: "js.browser",
      source: `module probe.InvalidTemplateIndexValue.
import terlan.angular.ng.ProgrammaticViewProperties.
import terlan.angular.ng.ProgrammaticViewProperties.{ProgrammaticViewProperties}.
import std.js.Dom.{HTMLElement}.
pub invalid(properties: ProgrammaticViewProperties, element: HTMLElement): Unit ->
    ProgrammaticViewProperties.set_data_index(properties, "state", element).
`,
      diagnostic: /found:[^\n]*std\.js\.Dom\.HTMLElement/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidTagElement",
      target: "js.browser",
      source: `module probe.InvalidTagElement.

import std.core.Option.{None}.
import std.js.Array.
import terlan.angular.ng.{Angular, ProgrammaticViewTag, ProgrammaticViewTags}.
import std.js.Dom.{SVGCircleElement}.
import terlan.angular.interfaces.ProgrammaticViewChild.{ProgrammaticViewChild}.
import terlan.angular.ng.Angular.{Angular}.
pub invalid(runtime: Angular): SVGCircleElement ->
    runtime.tags().div_().call(None, Array.as_readonly(Array[ProgrammaticViewChild]())).
`,
      diagnostic: /expected:\s+std\.js\.Dom\.SVGCircleElement[^\n]*\n\s*= found:\s+std\.js\.Dom\.HTMLDivElement/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidWasmSource",
      target: "js.browser",
      source: `module probe.InvalidWasmSource.
import std.core.Option.{None}.
import terlan.angular.ng.WasmLoadOptions.
import terlan.angular.ng.WasmLoadOptions.{WasmLoadOptions}.
pub invalid(): WasmLoadOptions ->
    WasmLoadOptions.construct(true, None, None, None).
`,
      diagnostic: /expected: [^\n]*std\.js\.Dom\.WebAssembly\.Module[^\n]*\n\s*= found:\s+Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidWasmImportValue",
      target: "js.browser",
      source: `module probe.InvalidWasmImportValue.
import std.js.Record.
import std.js.Dom.WebAssembly.{ImportValue, ModuleImports}.
pub invalid(): ModuleImports ->
    Record.from_entries[ImportValue]([{"bias", true}]).
`,
      diagnostic: /expected: [^\n]*std\.js\.Number\.JsNumber[^\n]*\n\s*= found:\s+Bool/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidLookupResult",
      source: `module probe.InvalidLookupResult.
import terlan.angular.ng.InjectorService.
import std.js.Object.{Object as JsObject}.
import terlan.angular.ng.InjectorService.{InjectorService}.
pub invalid(injector: InjectorService[JsObject]): Bool ->
    InjectorService.get_sse(injector).
`,
      diagnostic: /found:\s+\(Binary, std\.js\.Undefined \| \S+\.SseConfig\) -> \S+\.SseConnection/,
      errorCode: "type_mismatch",
    },
    {
      name: "InvalidCallable",
      source: `module probe.InvalidCallable.

import std.js.Array.
import terlan.angular.interfaces.AnnotatedFactory.
import std.js.String.{JsString}.
import terlan.angular.interfaces.AnnotatedFactory.{AnnotatedFactory}.
pub invalid(): AnnotatedFactory[Bool] -> AnnotatedFactory.pack(Array[JsString](), true).
`,
      diagnostic: /expected checked JavaScript callable/,
      errorCode: "type_error",
    },
    {
      name: "InvalidDynamicCallable",
      source: `module probe.InvalidDynamicCallable.

import std.js.Array.
import terlan.angular.interfaces.AnnotatedFactory.
import std.js.String.{JsString}.
import terlan.angular.interfaces.AnnotatedFactory.{AnnotatedFactory}.
pub invalid(factory: Dynamic): AnnotatedFactory[() -> Bool] ->
    AnnotatedFactory.pack[() -> Bool](Array[JsString](), factory).
`,
      diagnostic: /expected checked JavaScript callable, found Dynamic/,
      errorCode: "type_error",
    },
    {
      name: "InvalidCallableReference",
      source: `module probe.InvalidCallableReference.
import terlan.angular.interfaces.AnnotatedFactory.{pack}.
pub invalid(): Dynamic -> pack.
`,
      diagnostic: /requires a checked callable specialization/,
      errorCode: "type_error",
    },
  ];
}

const runtimeImports = `<script type="importmap">{
  "imports": {
    "@angular-wave/angular.ts": "/runtime/angular-ts.esm.js",
    "@angular-wave/angular.ts/runtime": "/runtime/runtime/index.js",
    "@angular-wave/angular.ts/runtime/web-component": "/runtime/runtime/web-component.js"
  }
}</script>`;

const compositionHtml = `<!doctype html><html><head>${runtimeImports}</head><body>
<script type="module">
import { webComponentModule } from '@angular-wave/angular.ts/runtime/web-component';
import { angular_element_options, composition_options, create_element, define_element, element_modules, runtime_directives, runtime_filters, runtime_module_callbacks, runtime_modules, runtime_providers, runtime_services, start_composed_runtime, web_component_registrar } from '/compiled/js/modules/probe/AppComponent.js';
const moduleCallbacks = runtime_module_callbacks();
const moduleOptions = { modules: moduleCallbacks };
const providers = {
  compositionClassProvider: class {
    get() { return 'class provider'; }
  },
  compositionFunctionProvider: () => ({ get() { return 'function provider'; } }),
};
function compositionSuffix({ label }) {
  return { label: label + ' works' };
}
const services = [
  { compositionLabel: () => ({ label: 'Typed composition' }) },
  { compositionSuffix: ['compositionLabel', compositionSuffix] },
];
const filters = {
  compositionFilter: ['compositionSuffix', ({ label }) => (value) => value + ' ' + label],
};
const filterList = [filters];
const directives = [
  { compositionPlain: () => ({
    restrict: 'A',
    link(_scope, element) { element.setAttribute('data-composition-plain', 'linked'); },
  }) },
  { compositionLabeled: ['compositionClassProvider', (label) => ({
    restrict: 'A',
    link(_scope, element) { element.textContent = label; },
  })] },
];
for (const [read, input, expected] of [
  [runtime_modules, moduleOptions, moduleCallbacks],
  [element_modules, moduleOptions, moduleCallbacks],
  [runtime_providers, { providers }, providers],
  [runtime_services, { services }, services],
  [runtime_services, { services: services[0] }, services[0]],
  [runtime_filters, { filters }, filters],
  [runtime_filters, { filters: filterList }, filterList],
  [runtime_directives, { directives }, directives],
  [runtime_directives, { directives: directives[0] }, directives[0]],
]) {
  const observed = read(input);
  if (read({}) !== 'none' || observed[0] !== 'some' || observed[1] !== expected) {
    throw new Error('generated composition getter changed an option or collection identity');
  }
}
const compositionInput = { modules: moduleCallbacks, providers, services, filters, directives };
const builtComposition = composition_options(compositionInput);
const builtElement = angular_element_options(compositionInput);
for (const options of [builtComposition, builtElement]) {
  if (options.subapp !== true || Object.hasOwn(options, 'name') || Object.hasOwn(options, 'requires') ||
      Object.entries(compositionInput).some(([key, value]) => options[key] !== value)) {
    throw new Error('generated composition constructor changed the option fields or collection identity');
  }
}
if (!builtElement.component?.template) throw new Error('element constructor omitted the required component');
const composedRuntime = start_composed_runtime(builtComposition);
const compositionRoot = document.createElement('div');
const compositionTarget = document.createElement('span');
compositionTarget.setAttribute('composition-plain', '');
compositionTarget.setAttribute('composition-labeled', '');
compositionRoot.append(compositionTarget);
const compositionInjector = composedRuntime.bootstrap(compositionRoot, ['ng']);
if (composedRuntime.getModule('terlanCompositionProbe').name !== 'terlanCompositionProbe' ||
    compositionInjector.get('compositionClassProvider') !== 'class provider' ||
    compositionInjector.get('compositionFunctionProvider') !== 'function provider' ||
    compositionInjector.get('$filter')('compositionFilter')('Yes') !== 'Yes Typed composition works' ||
    compositionTarget.getAttribute('data-composition-plain') !== 'linked' ||
    compositionTarget.textContent !== 'class provider') {
  throw new Error('Angular did not use the generated composition registrations');
}
const tag = 'terlan-standalone-element';
for (const [name, factory] of [[tag, define_element], ['terlan-element-alias', create_element]]) {
  const definition = factory(name, builtElement);
  if (definition.name !== name || definition.element !== customElements.get(name)) {
    throw new Error('the generated custom-element factory did not register its declared element');
  }
}
if (web_component_registrar() !== webComponentModule) {
  throw new Error('the generated value getter changed the module registrar identity');
}
document.body.append(document.createElement(tag));
window.compositionReady = true;
</script></body></html>`;

const html = `<!doctype html><html><head>${runtimeImports}</head><body><div id="app"><terlan-probe probe-input="Initial"></terlan-probe><terlan-url-probe></terlan-url-probe><terlan-view-probe></terlan-view-probe><terlan-event-probe></terlan-event-probe><terlan-fullscreen-probe></terlan-fullscreen-probe><terlan-attrs-probe></terlan-attrs-probe><terlan-inferred-view heading="From a checked binding"></terlan-inferred-view><div id="terlan-class-probe" ng-class="probeClasses"></div><input id="terlan-model-probe" ng-model="probeModel"><a ng-state="'terlanProbeRoute'">Open probe route</a><ng-view></ng-view>
<button id="terlan-swap-trigger" ng-sse="/probe-realtime-swap">Apply swap</button>
<div id="terlan-swap-target"><span>Initial realtime value</span></div>
<p id="terlan-plain-filter">{{ 'example' | terlanPlain }}</p>
<p id="terlan-labeled-filter">{{ 'example' | terlanLabeled }}</p>
<p id="terlan-routed-filter">{{ 17 | terlanRouted }}</p>
<terlan-probe-app enabled></terlan-probe-app>
<terlan-default-app></terlan-default-app>
</div>
<script type="module">
import { angular, AngularRuntime, nativeCapabilities } from '/runtime/angular-ts.esm.js';
import { createNativeService } from '/runtime/services/native/native.js';
import { platform_status_input, progress, shared_method, typed_upload_parameters, typed_upload_result, upload_method, upload_params } from '/compiled/js/modules/probe/NativeIndexes.js';
import { did_route, dynamic_call, is_password_credential, lookup_credential, pop as pop_native_navigation, read as read_clipboard, read_http, selected_read, watch as watch_native_navigation, watch_union, watch_url as watch_native_url, write as write_clipboard } from '/compiled/js/modules/probe/NativeCapabilities.js';
import { route as native_route, route_optional as native_route_optional, selected_status, status as native_status, status_options } from '/compiled/js/modules/probe/NativeReplies.js';
import { listen as listen_native_explicitly, selected as call_native_explicitly, widened as call_native_with_explicit_union } from '/compiled/js/modules/probe/NativeExplicitKeys.js';
import { construct_injectable, injectable_annotation, injectable_callback, injectable_class, injectable_constructor, injectable_constructor_annotation, injectable_variadic_annotation } from '/compiled/js/modules/probe/Injectables.js';
import { createAngular as createCanvasRuntime } from '/runtime/runtime/index.js';
import { htmlCanvasModule } from '/runtime/runtime/html-canvas.js';
import { element_attribute, element_injector, element_scope, launch } from '/compiled/js/modules/probe/BrowserStart.js';
import { attach, close_events, create_app, create_dependency, destroy_app, get_app, module_name, open_events, view } from '/compiled/js/modules/probe/Controller.js';
import { constructor_recipe, controller_factory, create, forward_recipe, generic_recipe, inline_options, recipe, register_callback, register_constructor, register_controller, register_events, register_inline_component, register_recipe, register_routed_callback, register_url_component } from '/compiled/js/modules/probe/Factory.js';
import { invoke_filter, invoke_filter_value, new_provider, register_filters, register_providers, register_routed_filter } from '/compiled/js/modules/probe/Factory.js';
import { call_controller, call_provider, new_controller, new_provider as new_union_provider } from '/compiled/js/modules/probe/GuardedFactories.js';
import { annotated_filter, call_directive, call_filter, inject_filter, read_directive_annotation, read_filter_annotation, register_filters as register_factory_unions } from '/compiled/js/modules/probe/FactoryUnions.js';
import { configured_currency, currency_options } from '/compiled/js/modules/probe/CurrencyFiltering.js';
import { counter_view, numeric_value, readonly_value, restore_counter, restore_counter_with_callbacks, restore_counter_without_serializer, restore_indexed, restore_numeric, restore_readonly, restore_symbolic, symbol_value } from '/compiled/js/modules/probe/PersistentStorage.js';
import { forward_model, model_snapshot, register_dictionary_model, register_models, register_routed_model, restore_model, restore_model_with_none, restore_sync_target } from '/compiled/js/modules/probe/ModelRegistration.js';
import { register_routed_workflow, register_workflows } from '/compiled/js/modules/probe/WorkflowRegistration.js';
import { register as register_structural_workflows, register_routed as register_structural_routed_workflow } from '/compiled/js/modules/probe/StructuralWorkflowRegistration.js';
import { cancel_workflow_finish, configure_lifecycle, definition_from, execute_definition, lifecycle_success, lifecycle_transitions, run_finish, run_keyed, run_keyed_without_input, run_optional, set_definition_from, set_definition_idle, workflow_can_finish, workflow_contract_view, workflow_result_status, workflow_snapshot_view, workflow_view } from '/compiled/js/modules/probe/WorkflowInvocation.js';
import { run_defined as run_defined_workflow, run_inline as run_inline_workflow } from '/compiled/js/modules/probe/InlineWorkflow.js';
import { run_exact, run_fallback_flag, run_fallback_omitted, run_fallback_value, run_flag, run_incomplete, run_message, run_omitted } from '/compiled/js/modules/probe/WorkflowKeys.js';
import { pending_callback, pending_record, pending_state, register_routed_workflow as register_typed_routed_workflow, register_workflow, workflow_command_label, workflow_note, workflow_optional_fields } from '/compiled/js/modules/probe/WorkflowTransition.js';
import { alternate_workflow, configuration_view, create_with_adapter, create_with_indexeddb, create_with_indexeddb_config, create_without_storage, lookup_keys, persist as persist_supervisor, primary_workflow, readonly_workflow_by_name, ready as supervisor_ready, recover as recover_supervisor, register_supervisors, secondary_workflow, selected_workflow, snapshot as supervisor_snapshot, snapshot_view as supervisor_view, workflow_by_key, workflow_by_name } from '/compiled/js/modules/probe/WorkflowSupervisor.js';
import {
  default_by_name, default_for_mixed_keys, default_slot_state, explicit_dictionary_workflow,
  explicit_optional_workflow, explicit_widened_workflow, explicit_workflow_from_key,
  incomplete_workflow, migrate_workflow, optional_workflow_slot, qualified_optional_workflow,
  qualified_widened_workflow, optional_workflow_from_key, structural_workflow,
  structural_workflow_with_callback, structural_workflow_with_command, structural_workflow_with_data,
} from '/compiled/js/modules/probe/WorkflowSupervisorDefaults.js';
import { as_number as retry_number, call_retries, call_with_error, call_with_undefined, connect as connect_transport, from_callback as callback_retry_delay, from_number as numeric_retry_delay, read_delay } from '/compiled/js/modules/probe/WebTransportRetry.js';
import { consume_stream_json_lines, consume_stream_text, read_stream_if_bytes, read_stream_json_lines, read_stream_lines, read_stream_text, stream_value_label } from '/compiled/js/modules/probe/Stream.js';
import { destination_name, entering_criteria, has_redirect, no_redirect, on_destination, on_transition, redirect_name, redirect_target, redirect_target_name, state_name as hook_state_name, to_criteria, transition_service } from '/compiled/js/modules/probe/RouterHooks.js';
import { has_error_boundary, native_error_fields, native_error_record, native_error_without_details, native_reply_error, read_native_capability, read_upload_header, upload_headers } from '/compiled/js/modules/probe/OptionalRecords.js';
import { read_swap, text_swap_message } from '/compiled/js/modules/probe/RealtimeProtocol.js';
import { files_capability, install_policy, reset_policy } from '/compiled/js/modules/probe/EventPolicy.js';
import { default_state, navigate as navigate_default, prefetch as prefetch_default, route_href } from '/compiled/js/modules/probe/DefaultRouting.js';
import { create_open_module, detail_payload, filter_payload, get_open_module, go_by_declaration, go_open_details, go_open_home, go_open_home_with_options, href_by_declaration, href_open_details, href_open_details_with_option, href_open_filter_absolute, href_open_home, href_open_home_absolute, open_route_score, prefetch_by_declaration, prefetch_open_details, prefetch_open_home, prefetch_open_home_with_options } from '/compiled/js/modules/probe/OpenTypedRoutes.js';
import {
  flag_text, quoted_flag, register as register_own_route, register_qualified, register_selected,
  route_url as own_route_url,
} from '/compiled/js/modules/probe/OwnRoute.js';
import {
  append_readonly, append_route, register as register_route_forest, register_named, register_readonly,
  route_urls as route_forest_urls,
} from '/compiled/js/modules/probe/RouteForest.js';
import {
  custom as lookup_custom_service, either as lookup_known_service, standard as lookup_http_service,
  storage_label as lookup_storage_label, dictionary_either, dictionary_literal,
  dictionary_module_name, dictionary_name, refined_http, refined_http_base, refined_http_tag,
  generic_labels,
  explicit_dictionary, explicit_http, explicit_inapplicable_key, explicit_module,
  explicit_service_fallback, explicit_widened,
  imported_module_name, qualified_http, qualified_module_name, supplied_module_name,
  read_absent, read_common, read_either, read_optional, read_present,
  mixed_builtin, nullable_builtin, optional_builtin, undefined_builtin, union_builtin,
} from '/compiled/js/modules/probe/InjectorKeys.js';
import { echo_nullish, explicit_null, null_service, omitted_null, optional_service, required_null, required_undefined, undefined_service } from '/compiled/js/modules/probe/NullishOnly.js';
import {
  broad_params, computed_key, default_params, from_key, from_params, mixed_key, to_key, to_params,
} from '/compiled/js/modules/probe/TransitionParams.js';
import { derived_score, flag_params, flag_value, home_param, href_product, product_id, product_params, product_term, product_title, read_frozen_resolve, read_locked, replace_product, replace_selected, review_params, route_product_id, search_param, write_edit, write_resolve } from '/compiled/js/modules/probe/ProjectedRoutes.js';
import { go_details, href_computed, href_details, href_details_explicit_option, href_filter, href_home, href_without_filter, prefetch_details, route_endpoints, select_home, typed_state } from '/compiled/js/modules/probe/TypedRouting.js';
import { injected_scope_attributes, injected_tokens, runtime_scope_attributes, runtime_tokens, token_names } from '/compiled/js/modules/probe/Tokens.js';
import { create_machine, create_state_inferred_machine, keyless_machine_config_data, machine_can_finish, machine_can_key, machine_config, machine_config_data, machine_config_has_hooks, machine_config_view, machine_contract_view, machine_matches_state, machine_policy, machine_result_view, machine_send_finish, machine_send_key, machine_snapshot_view, policy_payloads, register_machine, register_state_inferred_machines, step_state_inferred_machine } from '/compiled/js/modules/probe/MachineExecution.js';
import { register as register_inline_machines, register_factories as register_inline_machine_factories, register_routed as register_routed_inline_machine, register_routed_factory as register_routed_inline_machine_factory, run_callable, run_callable_qualified, run_callable_selected, run_callable_without_data } from '/compiled/js/modules/probe/InlineMachineRegistration.js';
import { generic_machine_policy, generic_open_machine_policy, read_generic_machine_policy, read_generic_open_machine_policy } from '/compiled/js/modules/probe/MachineExecution.js';
import { advance_open_machine, advance_open_optional_machine, advance_with_omitted_payload, create_open_machine, create_open_optional_machine } from '/compiled/js/modules/probe/OpenMachineExecution.js';
import { aria_token, canvas_mode_record, canvas_modes, clear_credential_order, credential_order, credential_settings, read_aria, read_cookie_expires, request_credentials, request_without_credentials, scroll_disabled, scroll_hash, set_bearer_first, set_canvas_webgl } from '/compiled/js/modules/probe/BrowserOptions.js';
import { state_name, watch as watch_state_changes } from '/compiled/js/modules/probe/StateChanges.js';
import { call_with_context, publish, subscribe, subscribe_once, subscribe_once_with_context, subscribe_with_context, unsubscribe, unsubscribe_with_context } from '/compiled/js/modules/probe/EventBus.js';
import { call_web_component_input, coerce_web_component_input, configure_web_components, create_element_scope, default_component_template, element_scope_views, register_app_component, web_component_defaults } from '/compiled/js/modules/probe/AppComponent.js';
import { configure_probe_router, create_typed_dependency, get_typed_dependency, has_aux_probe_route, has_cached_probe_template, has_nested_probe_route, has_probe_route, has_projected_route, has_service, injector_service, install_route, matches_route_label, probe_route_forest, probe_state_label, register_probe_forest, register_route_with_computed_map, register_typed_lazy_dependency, registered_events, registered_events_by_name, route_label_text, routed_module_name, sse_service, start_injector, tree_has_one_child, visit_nested_probe_route, visit_projected_route } from '/compiled/js/modules/probe/Runtime.js';
import { broadcast_probe_event, emit_probe_event, invoke_probe_listener, invoke_probe_validator, new_probe_scope, on_probe_event, parse_probe_model, read_probe_value, set_probe_value, stop_probe_listener, watch_probe_value } from '/compiled/js/modules/probe/Runtime.js';
import { read_probe_event_target, update_probe_event_target } from '/compiled/js/modules/probe/Runtime.js';
import { expected_probe_response, probe_response_summary, request_probe_response } from '/compiled/js/modules/probe/Runtime.js';
import { cache_task, empty_rest_patch, forward_rest_patch, rename_rest_task, request_rest_probe, rest_probe_summary, task_service } from '/compiled/js/modules/probe/Rest.js';
import { check_context, check_navigation, check_request, decision_summary, request_with_credentials, target_summary } from '/compiled/js/modules/probe/PolicyDictionary.js';
import { empty_events, open_settings_result, platform_events, platform_status_parameters, platform_status_result } from '/compiled/js/modules/probe/Capability.js';
import { accepted_flag, blocked_location, bridge_event, bridge_snapshot, cancellation_from_map, cancellation_reason, checked_password, completed_bridge, credential_kind, credential_output, fallback_credential, navigation_change, navigation_url, outcome_flags, password_result, password_text, platform_event, routed_pop } from '/compiled/js/modules/probe/CapabilityResult.js';
import { CachedRestBackend, HttpRestBackend } from '/runtime/services/rest/rest.js';
import { read_probe_indexes, write_probe_indexes } from '/compiled/js/modules/probe/Runtime.js';
import { close_registered_by_local_map, local_state_label, probe_generic_lookup_fields, probe_lookup_fields } from '/compiled/js/modules/probe/Runtime.js';
import { install_probe_validator, pass_class_value, probe_class_flags, probe_validator, publish_probe_classes } from '/compiled/js/modules/probe/Runtime.js';
import { lookup_probe_route, make_probe_route_contract, probe_route_fields, probe_route_map } from '/compiled/js/modules/probe/Runtime.js';
import { call_fullscreen_handler, child_nodes_option, default_id_present, deferred_controller_snapshot, dynamic_attribute_button, fullscreen_button, literal_node_options, lookup_programmatic_tag, programmatic_attributes, programmatic_button, programmatic_children, programmatic_disabled_button, programmatic_literal_properties, programmatic_role_button, programmatic_tags, register_inferred_component, register_programmatic_component, render_component_view, render_default_view, render_open_view, rendering_modes, standalone_definitions } from '/compiled/js/modules/probe/ViewChild.js';
import { button_disabled, create as create_variadic_view, create_dynamic, create_exported, create_input, create_with_attributes as create_variadic_attributes } from '/compiled/js/modules/probe/VariadicView.js';
import { circle as create_namespaced_circle, path as create_namespaced_path, math as render_namespaced_math } from '/compiled/js/modules/probe/NamespacedTag.js';
import { create as render_keyed_view } from '/compiled/js/modules/probe/KeyedView.js';
import { concrete_bindings, definition_bindings, has_definition_controller, read_programmatic_child, register_concrete_definition, render_definition_view } from '/compiled/js/modules/probe/ViewChild.js';
import { definition as typed_component_definition, register as register_typed_component, register_routed as register_typed_routed_component } from '/compiled/js/modules/probe/TypedComponentRegistration.js';
import { register as register_component_overload, register_explicit as register_explicit_component_overload, register_named as register_named_component_overload } from '/compiled/js/modules/probe/ComponentOverloads.js';
import { register as register_inferred_component_receiver } from '/compiled/js/modules/probe/InferredComponentReceiver.js';
import { register as register_inline_component_options, register_routed as register_inline_routed_component_options } from '/compiled/js/modules/probe/InlineComponentOptions.js';
import { call_directive_factory, evaluate_probe, has_directive_controller, link_probe, link_probe_with_clone, note_probe_link, probe_pre, register_probe_directives, register_routed_directive } from '/compiled/js/modules/probe/Compile.js';
import { register as register_directive_shapes, register_routed as register_routed_directive_shape } from '/compiled/js/modules/probe/DirectiveFactoryShapes.js';
import { call_link, call_link_typed, call_link_with_tail, call_link_with_undefined } from '/compiled/js/modules/probe/DirectiveLink.js';
const events = [];
const changes = [];
const appComponentEvents = [];
const appComponentHost = document.querySelector('terlan-probe-app');
for (const event of ['terlan-connected', 'enabled', 'terlan-cleanup', 'terlan-disconnected']) {
  appComponentHost.addEventListener(event, () => appComponentEvents.push(event));
}
const dependency = create_typed_dependency(angular, 'terlanProbeDependency');
if (routed_module_name(dependency) !== 'terlanProbeDependency') throw new Error('typed module name changed');
if (get_typed_dependency(angular, 'terlanProbeDependency') !== dependency) throw new Error('typed module lookup changed identity');
const openModule = create_open_module(angular, 'terlanOpenRoutes');
if (routed_module_name(openModule) !== 'terlanOpenRoutes' ||
    get_open_module(angular, 'terlanOpenRoutes') !== openModule) {
  throw new Error('module creation or lookup with Terlan routes changed identity');
}
if (register_typed_lazy_dependency(dependency, {
  name: 'projectedRoute.lazy', url: '/lazy', template: '<p>Lazy route</p>',
}) !== dependency) throw new Error('typed lazy registration changed module identity');
dependency.constant('probeLabel', 'Terlan lifecycle works');
if (register_routed_directive(dependency) !== dependency) throw new Error('routed directive registration changed module identity');
const app = create_app(angular);
app.value('probeDictionaryModule', app);
app.value('probeExplicitEnabled', false);
app.value('probeExplicitOther', 'probeExplicitEnabled');
app.value('probeMaybe', undefined);
app.value('probeMaybePresent', 'present');
app.value('probeNullOnly', null);
app.value('probeUndefinedOnly', undefined);
app.value('probeOptionalNull', null);
app.value('probeOptionalFlag', false);
app.value('probeShared', 'shared');
app.factory('probeExplicitHttp', ['$http', (service) => service]);
app.decorator('$http', ['$delegate', (service) => Object.assign(service, {
  probeTag: 'extended HTTP service', probeFlag: true,
})]);
for (const key of ['local', 'session', 'cookie', 'custom']) {
  app.constant(key, key + ' storage');
}
if (quoted_flag() !== 'true' || flag_text() !== 'true') throw new Error('exact strings changed representation');
if (register_own_route(app) !== app) throw new Error('the Terlan route changed module identity');
for (const [tag, register] of [['Qualified', register_qualified], ['Selected', register_selected]]) {
  const module = angular.createModule('terlanOwnRoute' + tag, ['ng']);
  if (register(module) !== module) throw new Error('the Terlan route changed module identity for ' + tag);
}
if (register_route_forest(app) !== app) throw new Error('the route forest changed module identity');
const openRouteName = 'terlanOpenRoute';
const openRouteForest = Object.freeze([
  {name: 'terlanOpenNorth', template: '<p>North</p>'},
  {name: 'terlanOpenSouth', template: '<p>South</p>'},
]);
const typedRouter = register_named(app, openRouteName);
if (typedRouter !== app || register_readonly(app, openRouteForest) !== app) {
  throw new Error('the open route registration changed module identity');
}
const appendedRoute = {name: 'terlanAppendedRoute', template: '<p>Appended</p>'};
const appendedForest = Object.freeze([{name: 'terlanAppendedForest', template: '<p>Appended forest</p>'}]);
if (append_route(typedRouter, appendedRoute) !== app || append_readonly(typedRouter, appendedForest) !== app) {
  throw new Error('appending to a typed route map changed module identity');
}
const directiveHooks = {pre: note_probe_link};
const directiveDefinition = { link: note_probe_link };
if (call_directive_factory(() => directiveDefinition) !== directiveDefinition || call_directive_factory(() => note_probe_link) !== note_probe_link) {
  throw new Error('generated directive factory call changed the returned object or function identity');
}
const directiveControllers = ['registeredController', class {}, () => ({}), ['probeLabel', () => ({})]];
if (has_directive_controller(directiveDefinition)
    || directiveControllers.some((controller) => !has_directive_controller({controller}))) {
  throw new Error('generated directive controller getter changed presence');
}
if (register_probe_directives(app) !== app) throw new Error('directive registration changed the module identity');
if (get_app(angular) !== app) throw new Error('module identity changed');
for (const annotated of [recipe(create), constructor_recipe(create), generic_recipe(create), forward_recipe(create)]) {
  if (annotated.length !== 2 || annotated[0] !== 'probeLabel' || annotated[1] !== create) throw new Error('factory annotation changed');
}
class ProbeConstructed {
  constructor() { this.ready = true; }
}
class InjectableProbe {
  static $inject = ['probeLabel'];
  constructor(label) { this.label = label; }
}
if (injectable_callback()('direct').label !== 'direct' ||
    injectable_constructor(InjectableProbe) !== InjectableProbe ||
    injectable_class(InjectableProbe) !== InjectableProbe) {
  throw new Error('generated Injectable changed a callable or constructor');
}
const directInjectable = construct_injectable(InjectableProbe, 'typed constructor');
if (directInjectable[0] !== 'some' || !(directInjectable[1] instanceof InjectableProbe) ||
    directInjectable[1].label !== 'typed constructor' ||
    construct_injectable(injectable_constructor_annotation(InjectableProbe), 'annotation') !== 'none') {
  throw new Error('generated Injectable constructor changed the instance or selected an annotation');
}
app.factory('probeInjectableCallback', injectable_annotation());
app.factory('probeInjectableConstructor', injectable_constructor_annotation(InjectableProbe));
app.factory('probeInjectableVariadic', injectable_variadic_annotation(label => new InjectableProbe(label)));
app.service('probeInjectableClass', injectable_class(InjectableProbe));
if (register_recipe(app, create) !== app || register_callback(app) !== app || register_constructor(app, ProbeConstructed) !== app) {
  throw new Error('service registration changed the module identity');
}
class ProbeProvider {
  get() { return 'JavaScript provider'; }
}
class ArgumentProvider {
  constructor(...args) { this.args = args; }
  get() { return this.args; }
}
const providerArgument = { label: 'preserved provider argument' };
const instance = new_provider(ArgumentProvider, ['label', providerArgument, undefined]);
if (!(instance instanceof ArgumentProvider) || instance.get().length !== 3
    || instance.get()[0] !== 'label' || instance.get()[1] !== providerArgument
    || instance.get()[2] !== undefined) {
  throw new Error('generated provider construction changed the argument list');
}
if (register_providers(app, ProbeProvider) !== app) throw new Error('provider registration changed the module identity');
class /* checked constructor */ GuardedController {
  constructor(label) { this.label = label; }
}
const guardedController = new_controller(GuardedController, ['constructed']);
const guardedCallback = call_controller(label => ({ label }), ['called']);
const undefinedCallback = call_controller(() => undefined, []);
const guardedProvider = new_union_provider(ProbeProvider, []);
const calledProvider = call_provider(label => ({ get: () => label }), ['provider factory']);
let ambiguousInvocations = 0;
function AmbiguousController() { ambiguousInvocations += 1; }
if (guardedController[0] !== 'some' || !(guardedController[1] instanceof GuardedController) ||
    guardedController[1].label !== 'constructed' || guardedCallback[0] !== 'some' ||
    guardedCallback[1].label !== 'called' || undefinedCallback[0] !== 'some' ||
    undefinedCallback[1] !== undefined || guardedProvider[0] !== 'some' ||
    !(guardedProvider[1] instanceof ProbeProvider) || calledProvider[0] !== 'some' ||
    calledProvider[1].get() !== 'provider factory' ||
    call_controller(GuardedController, []) !== 'none' ||
    call_controller(AmbiguousController, []) !== 'none' ||
    new_controller(AmbiguousController, []) !== 'none' || ambiguousInvocations !== 0 ||
    new_controller(GuardedController.bind(null), []) !== 'none' ||
    call_provider(['token', label => ({ get: () => label })], []) !== 'none' ||
    new_union_provider({ get: () => 'provider object' }, []) !== 'none') {
  throw new Error('guarded factory invocation changed a value or selected an ambiguous union arm');
}
if (register_filters(app) !== app) throw new Error('filter registration changed the module identity');
const unionFactoryArgs = [];
const unionFilter = value => 'direct ' + value;
const unionDirectFactory = (...args) => { unionFactoryArgs.push(args); return unionFilter; };
unionDirectFactory.call = () => { throw new Error('used an overridden factory call property'); };
const unionFactoryLabels = [];
const unionAnnotatedFactory = annotated_filter('terlanFactoryLabel', label => {
  unionFactoryLabels.push(label);
  return value => label + ' ' + value;
});
if (register_factory_unions(app, unionDirectFactory, unionAnnotatedFactory) !== app) {
  throw new Error('generated filter factory registration changed module identity');
}
const defaultMarkup = '<p>Default app component template</p>';
const webDefaults = web_component_defaults(defaultMarkup);
const templateOption = default_component_template(webDefaults);
if (webDefaults.defaults.isolate !== false || Object.keys(webDefaults.defaults).length !== 2 ||
    templateOption[0] !== 'some' || templateOption[1] !== defaultMarkup ||
    default_component_template({}) !== 'none' || default_component_template({defaults: {}}) !== 'none' ||
    configure_web_components(app, webDefaults) !== app) {
  throw new Error('generated web-component defaults changed the configuration contract');
}
app.appComponent('terlan-default-app', {});
if (register_app_component(app) !== app) throw new Error('app component registration changed the module identity');
const inputMarker = { label: 'registered input' };
for (const [converter, input, expected] of [
  [Boolean, 0, false],
  [Number, '42', 42],
  [String, false, 'false'],
  [(value) => value, inputMarker, inputMarker],
  [(value) => value, undefined, undefined],
]) {
  const result = coerce_web_component_input({ type: converter }, input);
  if (result[0] !== 'some' || result[1] !== expected) {
    throw new Error('generated web component input coercion changed the result');
  }
  const direct = call_web_component_input(converter, input);
  if (direct[0] !== 'some' || direct[1] !== expected) {
    throw new Error('guarded web component input coercion changed the result');
  }
}
if (coerce_web_component_input({}, inputMarker) !== 'none') {
  throw new Error('generated web component input coercion changed an omitted converter');
}
if (call_web_component_input({ type: () => { throw new Error('called a configuration field'); } }, inputMarker) !== 'none') {
  throw new Error('guarded web component input coercion called the configuration object');
}
if (register_models(app, 'literal model') !== app || register_dictionary_model(app) !== app ||
    forward_model(app, 'terlanForwardedModel', {title: 'forwarded'}) !== app) {
  throw new Error('model registration changed the module identity');
}
const attached = view('test');
if (attach(attached, () => {}, () => {}) !== attached) throw new Error('controller identity changed');
const makeController = controller_factory(() => {}, () => {}, () => {});
if (makeController({ label: '' }) !== undefined) throw new Error('absent controller result changed');
const sampleController = makeController({ label: 'sample' });
if (sampleController.name !== 'sample' || Object.keys(sampleController).sort().join(',') !== 'name,onChanges,onDestroy,onInit') {
  throw new Error('controller record keys changed');
}
if (register_controller(app, () => events.push('init'), () => events.push('destroy'), (text, first) => changes.push([text, first])) !== app) {
  throw new Error('controller registration changed the module identity');
}
const nativePlatform = Object.freeze({ platform: 'probe', sdk: 1, package: 'probe.app', darkMode: false });
const nativeOpen = Object.freeze({ opened: true });
const nativeMethods = {
  platform: { status: { parameters: undefined, result: nativePlatform } },
  notifications: { 'open-settings': { parameters: undefined, result: nativeOpen } },
};
const nativeEvents = Object.freeze({});
const uploadParameters = Object.freeze({ uri: 'file:///device', url: '/upload' });
const uploadResult = Object.freeze({ status: 201, body: null, name: 'upload', type: 'text/plain' });
const uploadProgress = Object.freeze({ uploadId: 'one', sent: 8, total: 12 });
if (upload_method() !== 'upload' || shared_method('status') !== 'status' ||
    upload_params({ parameters: uploadParameters, result: uploadResult }) !== uploadParameters ||
    typed_upload_parameters(uploadParameters) !== uploadParameters ||
    typed_upload_result(uploadResult) !== uploadResult ||
    progress(uploadProgress) !== uploadProgress || platform_status_input(undefined) !== undefined) {
  throw new Error('generated native capability aliases changed the selected host values');
}
if (platform_status_parameters(nativeMethods) !== undefined ||
    platform_status_result(nativeMethods) !== nativePlatform ||
    open_settings_result(nativeMethods) !== nativeOpen ||
    platform_events({ platform: nativeEvents }) !== nativeEvents ||
    Reflect.ownKeys(empty_events()).length !== 0) {
  throw new Error('native capability bindings changed the host values');
}
{
  const requests = [];
  const service = createNativeService(window, {
    bridge: { postMessage: message => requests.push(JSON.parse(message)) },
  });
  const content = { text: 'from host' };
  const reading = read_clipboard(service, { id: 'terlan-read' });
  service.receive({ id: requests[0]?.id, ok: true, result: content });
  if (requests[0]?.target !== 'clipboard' || requests[0]?.method !== 'read' ||
      requests[0]?.id !== 'terlan-read' || Object.hasOwn(requests[0], 'params') ||
      await reading !== content) {
    throw new Error('the typed clipboard read changed the native request or result');
  }
  const reply = { written: true };
  const writing = write_clipboard(service, { text: 'from Terlan' });
  service.receive({ id: requests[1]?.id, ok: true, result: reply });
  if (requests[1]?.target !== 'clipboard' || requests[1]?.method !== 'write' ||
      requests[1]?.params?.text !== 'from Terlan' || await writing !== reply) {
    throw new Error('the typed clipboard write changed the native request or result');
  }
  const received = [];
  const unwatch = watch_native_navigation(service, event => received.push(event.data));
  const change = { source: 'platform', url: '/settings' };
  service.receive({ target: 'navigation', event: 'change', data: change });
  unwatch();
  service.receive({ target: 'navigation', event: 'change', data: { url: '/ignored' } });
  if (received.length !== 1 || received[0] !== change) {
    throw new Error('the typed native navigation subscription changed delivery or cleanup');
  }
  const urls = [];
  const stopWatchingUrl = watch_native_url(service, url => urls.push(url));
  service.receive({ target: 'navigation', event: 'change', data: change });
  service.receive({ target: 'navigation', event: 'change' });
  stopWatchingUrl();
  service.receive({ target: 'navigation', event: 'change', data: change });
  if (urls.length !== 2 || urls[0]?.[0] !== 'some' || urls[0]?.[1] !== '/settings' ||
      urls[1] !== 'none' || read_http({ data: 'response' }) !== 'response') {
    throw new Error('the contextual native callback did not use the typed event accessors');
  }
  const windowStatus = {
    width: 800, height: 600, widthClass: 'medium', heightClass: 'medium', orientation: 'landscape',
    safeArea: { top: 0, right: 0, bottom: 0, left: 0 }, displayFeatures: [],
  };
  const targets = ['navigation', 'window'];
  const payloads = [change, windowStatus];
  for (const [index, target] of targets.entries()) {
    const seen = [];
    const stop = watch_union(service, target, event => seen.push(event));
    service.receive({ target: targets[1 - index], event: 'change', data: payloads[1 - index] });
    service.receive({ target, event: 'change', data: payloads[index] });
    service.receive({ target, event: 'change' });
    stop();
    if (seen.length !== 2 || seen[0]?.[0] !== 'some' || seen[0]?.[1] !== payloads[index] || seen[1] !== 'none') {
      throw new Error('the contextual native callback changed the union target or payload');
    }
  }
  const credential = { type: 'password', id: 'example', password: 'fixture' };
  const lookingUpCredential = lookup_credential(service);
  service.receive({ id: requests[2]?.id, ok: true, result: credential });
  const credentialResult = await lookingUpCredential;
  if (requests[2]?.target !== 'credentials' || requests[2]?.method !== 'get' ||
      credentialResult !== credential || !is_password_credential(credentialResult)) {
    throw new Error('the typed credential lookup changed the declared record union');
  }
  const navigation = { routed: false, method: 'pop', location: null, previousLocation: null, canPop: false, modal: false };
  const popping = pop_native_navigation(service);
  service.receive({ id: requests[3]?.id, ok: true, result: navigation });
  const navigationResult = await popping;
  if (requests[3]?.target !== 'navigation' || requests[3]?.method !== 'pop' ||
      navigationResult !== navigation || did_route(navigationResult)) {
    throw new Error('the typed navigation result changed the declared record union');
  }
  const evaluation = [];
  const selecting = selected_read(
    () => { evaluation.push('receiver'); return service; },
    () => { evaluation.push('target'); return 'clipboard'; },
    () => { evaluation.push('method'); return 'read'; },
    () => { evaluation.push('options'); return { id: 'terlan-selected' }; },
  );
  service.receive({ id: requests[4]?.id, ok: true, result: content });
  if (evaluation.join(',') !== 'receiver,target,method,options' ||
      requests[4]?.target !== 'clipboard' || requests[4]?.method !== 'read' ||
      requests[4]?.id !== 'terlan-selected' || await selecting !== content) {
    throw new Error('the exact key expressions changed evaluation order or request data');
  }
  const fallback = dynamic_call(service, 'fixture', 'lookup');
  const value = { extra: true };
  service.receive({ id: requests[5]?.id, ok: true, result: value });
  if (requests[5]?.target !== 'fixture' || requests[5]?.method !== 'lookup' || await fallback !== value) {
    throw new Error('the generic string overload changed its runtime behavior');
  }
  const connectivity = { connected: true, validated: true, metered: false };
  for (const [target, result] of [['connectivity', connectivity], ['window', windowStatus]]) {
    for (const [request, method, id] of [
      [() => native_status(service, target), 'status'],
      [() => status_options(service, target, { id: target + '-status' }), 'status', target + '-status'],
      [() => selected_status(service, target, 'watch'), 'watch'],
    ]) {
      const count = requests.length;
      const reply = request();
      const sent = requests.at(-1);
      if (requests.length !== count + 1 || sent.target !== target || sent.method !== method ||
          Object.hasOwn(sent, 'params') || (id !== undefined && sent.id !== id)) {
        throw new Error('the typed native request changed the selected target, method, or options');
      }
      service.receive({ id: sent.id, ok: true, result });
      if (await reply !== result) {
        throw new Error('the typed native return union changed the JavaScript value');
      }
    }
  }
  const call = service.call;
  const payload = { url: '/details' };
  let rawPayload;
  service.call = function (target, method, params, options) {
    rawPayload = params;
    return call.call(this, target, method, params, options);
  };
  for (const [method, run, expected] of [
    ['push', () => native_route(service, 'push', payload), payload],
    ['replace', () => native_route_optional(service, 'replace', ['some', payload]), payload],
    ['replace', () => native_route_optional(service, 'replace', 'none'), undefined],
  ]) {
    const pending = run();
    const sent = requests.at(-1);
    if (sent.target !== 'navigation' || sent.method !== method || rawPayload !== expected ||
        Object.hasOwn(sent, 'params') !== (expected !== undefined) ||
        (expected && sent.params.url !== expected.url)) {
      throw new Error('the typed optional payload changed the JavaScript request');
    }
    const result = { routed: true, method, phase: 'accepted', transaction: 1,
      url: '/details', action: 'advance', transition: null };
    service.receive({ id: sent.id, ok: true, result });
    if (await pending !== result) throw new Error('the typed request changed the native result');
  }
  service.call = call;
  const count = requests.length;
  const explicitEvaluation = [];
  const exactReply = call_native_explicitly(
    () => { explicitEvaluation.push('receiver'); return service; },
    () => { explicitEvaluation.push('target'); return 'connectivity'; },
    () => { explicitEvaluation.push('method'); return 'status'; },
  );
  const widenedReply = call_native_with_explicit_union(service);
  const explicitRequests = requests.slice(count);
  if (explicitRequests.length !== 2 || explicitEvaluation.join(',') !== 'receiver,target,method' ||
      explicitRequests.some(({ target, method }) => target !== 'connectivity' || method !== 'status')) {
    throw new Error('explicit native type arguments changed request selection or evaluation');
  }
  for (const request of explicitRequests) {
    service.receive({ id: request.id, ok: true, result: connectivity });
  }
  if (await exactReply !== connectivity || await widenedReply !== connectivity) {
    throw new Error('explicit native type arguments changed the reply value');
  }
  const explicitEvents = [];
  const stopExplicit = listen_native_explicitly(service, payload => explicitEvents.push(payload));
  service.receive({ target: 'navigation', event: 'change', data: change });
  service.receive({ target: 'window', event: 'change', data: windowStatus });
  stopExplicit();
  service.receive({ target: 'window', event: 'change', data: windowStatus });
  if (explicitEvents.length !== 1 || explicitEvents[0]?.[0] !== 'some' || explicitEvents[0]?.[1] !== windowStatus) {
    throw new Error('explicit native event type arguments changed payload delivery or cleanup');
  }
  service.dispose();
}
const bridge = completed_bridge();
const [bridgePhase, bridgeMethod, bridgeFrom, bridgeUrl] = bridge_snapshot(bridge);
if (bridge.phase !== 'completed' || bridge.source !== 'bridge' || bridge.transaction !== 17 ||
    bridge.method !== 'deep-link' || bridge.from !== null || bridge.url !== '/target' ||
    bridgePhase !== 'completed' || bridgeMethod !== 'deep-link' || bridgeFrom !== 'none' ||
    bridgeUrl[0] !== 'some' || bridgeUrl[1] !== '/target' ||
    navigation_change({ navigation: { change: bridge } }) !== bridge) {
  throw new Error('navigation result binding changed the record or its common fields');
}
const acceptedPop = { routed: true, method: 'pop', phase: 'accepted', transaction: 18, from: null, url: '/previous' };
const blockedPop = { routed: false, method: 'pop', location: null, previousLocation: '/earlier', canPop: false, modal: false };
if (routed_pop({ navigation: { pop: { parameters: undefined, result: acceptedPop } } }) !== true ||
    routed_pop({ navigation: { pop: { parameters: undefined, result: blockedPop } } }) !== false) {
  throw new Error('navigation map changed the pop result discriminant');
}
const [cleared, routeAccepted] = outcome_flags({
  credentials: { clear: { parameters: undefined, result: { cleared: true } } },
  navigation: { push: {
    parameters: { url: '/target' },
    result: { routed: true, method: 'push', phase: 'accepted', transaction: 19, url: '/target', action: 'advance', transition: 'none' },
  } },
});
if (cleared !== true || routeAccepted !== true || accepted_flag() !== true) {
  throw new Error('the generated boolean singleton binding changed the native flags');
}
const cancelled = { ...bridge, phase: 'cancelled', reason: 'failed' };
if (cancellation_reason(cancelled)[1] !== 'failed' || cancellation_reason(bridge) !== 'none' ||
    blocked_location(blockedPop)[1] !== '/earlier' || blocked_location(acceptedPop) !== 'none') {
  throw new Error('navigation result narrowing changed the variant-specific fields');
}
for (const source of ['android', 'harmonyos']) {
  const platform = { source, phase: 'completed', method: 'pop', from: null, url: null };
  const narrowed = platform_event(platform);
  if (narrowed[0] !== 'some' || narrowed[1] !== platform || bridge_event(platform) !== 'none' ||
      navigation_url(platform) !== 'none' || cancellation_from_map({ navigation: { change: platform } }) !== 'none') {
    throw new Error('composed navigation narrowing changed the native platform arm');
  }
}
const narrowedBridge = bridge_event(bridge);
if (narrowedBridge[0] !== 'some' || narrowedBridge[1] !== bridge || platform_event(bridge) !== 'none' ||
    navigation_url(bridge)[1] !== '/target' ||
    cancellation_from_map({ navigation: { change: cancelled } })[1] !== 'failed') {
  throw new Error('composed navigation narrowing changed the native bridge arm');
}
const password = password_result('fixture-id', 'fixture-value');
const fallback = fallback_credential('password');
if (credential_kind(password) !== 'password' || password.id !== 'fixture-id' || password.password !== 'fixture-value' ||
    credential_kind(fallback) !== 'password' || Reflect.ownKeys(fallback).join(',') !== 'type' ||
    credential_output({ credentials: { get: { parameters: {}, result: fallback } } }) !== fallback) {
  throw new Error('credential result binding changed the named or overlapping string cases');
}
const checked = checked_password(password);
if (checked[0] !== 'some' || checked[1] !== password || password_text(password)[1] !== 'fixture-value' ||
    checked_password(fallback) !== 'none' ||
    checked_password({ type: 'password', id: 3, password: 'fixture-value' }) !== 'none' ||
    password_text({ type: 'public-key', id: 'fixture-id', password: 'fixture-value' }) !== 'none') {
  throw new Error('credential result narrowing accepted an invalid branch or changed object identity');
}
const template = '<p>{{viewModel.name}}</p><button ng-click="viewModel.name = viewModel.name + &apos; updated&apos;">Update</button>';
const options = inline_options(template);
if (Object.keys(options).sort().join(',') !== 'bindings,controller,controllerAs,replace,template' || options.bindings.probeInput !== '@' || typeof options.template !== 'function' || options.template() !== template) {
  throw new Error('component option keys changed');
}
if (register_inline_component(app, template) !== app || register_url_component(app, '/component-template') !== app) {
  throw new Error('component registration changed the module identity');
}
const viewNode = document.createElement('strong');
viewNode.textContent = ' from a node';
const viewCount = 9007199254740993n;
const [generatedDiv, generatedCircle, generatedRow] = programmatic_tags(angular);
if (generatedDiv.localName !== 'div' || generatedDiv.textContent !== 'Generated tag' ||
    generatedCircle.localName !== 'circle' || generatedCircle.namespaceURI !== 'http://www.w3.org/2000/svg' ||
    generatedRow.localName !== 'mrow' || generatedRow.namespaceURI !== 'http://www.w3.org/1998/Math/MathML') {
  throw new Error('generated tag factories changed HTML, SVG, or MathML nodes');
}
const exportedTag = create_exported();
const dynamicTag = create_dynamic(angular, 'terlan-dynamic-tag');
if (!(exportedTag instanceof HTMLButtonElement) || exportedTag.textContent !== 'compiled export' ||
    !(create_input() instanceof HTMLInputElement) || button_disabled(angular) !== false ||
    dynamicTag.localName !== 'terlan-dynamic-tag' || dynamicTag.textContent !== 'dynamic tag') {
  throw new Error('generated tag bindings changed the concrete element or its children');
}
const directCircle = create_namespaced_circle(angular);
const directPath = create_namespaced_path();
if (!(directCircle instanceof SVGCircleElement) || !(directPath instanceof SVGPathElement) ||
    directCircle.namespaceURI !== 'http://www.w3.org/2000/svg' ||
    directPath.namespaceURI !== 'http://www.w3.org/2000/svg') {
  throw new Error('generated namespaced bindings changed the SVG element type');
}
document.getElementById('app').append(
  document.createElement('terlan-variadic-reader'),
  document.createElement('terlan-variadic-attrs'),
  document.createElement('terlan-namespaced-math'),
  document.createElement('terlan-keyed-view'),
);
app.component('terlanVariadicReader', {
  view: () => create_variadic_view(angular, () => angular.rootScope.probePhase ?? 'queued'),
});
app.component('terlanVariadicAttrs', {
  view: () => create_variadic_attributes(angular, () => angular.rootScope.probePhase ?? 'queued'),
});
app.component('terlanNamespacedMath', {
  view: () => render_namespaced_math(() => angular.rootScope.probePhase ?? 'queued'),
});
app.component('terlanKeyedView', {
  view: () => render_keyed_view(angular, () => angular.rootScope.probeItems ?? []),
});
const keyedViewNodes = () => [...document.querySelectorAll('terlan-keyed-view span')];
const customTag = lookup_programmatic_tag(angular, 'urn:probe:custom');
const customNode = customTag('custom');
if (customNode.namespaceURI !== 'urn:probe:custom' || customNode.localName !== 'sample') {
  throw new Error('generated tag lookup changed the custom namespace');
}
const children = programmatic_children(viewNode, viewCount);
if (children[1] !== null || !Array.isArray(children[2]) || children[2][0]() !== viewCount || children[2][1] !== undefined || children[2][2] !== viewNode) {
  throw new Error('generated view child bindings changed JavaScript values');
}
const childValues = [viewNode, children, null, undefined, viewCount];
let childReads = 0;
for (const value of childValues) {
  const read = read_programmatic_child(() => { childReads++; return value; });
  if (read[0] !== 'some' || read[1] !== value || read_programmatic_child(value) !== 'none') {
    throw new Error('generated child reader changed the JavaScript value');
  }
}
if (childReads !== childValues.length) {
  throw new Error('generated child reader changed the callback invocation count');
}
let renderedHost;
if (register_programmatic_component(app, "terlanViewProbe", viewNode, viewCount, host => { renderedHost = host; }) !== app) {
  throw new Error('programmatic component registration changed the module identity');
}
const defaultViewHost = document.createElement('terlan-default-view-probe');
document.getElementById('app').append(defaultViewHost);
app.component('terlanDefaultViewProbe', {
  view: context => {
    const hostName = ({host}) => host.localName;
    const rendered = render_open_view(hostName, context);
    if (render_default_view(hostName, context) !== rendered) {
      throw new Error('the default and open view callbacks returned different host names');
    }
    return rendered;
  },
});
const eventTypes = [];
const typedButton = programmatic_button(angular, () => 'Inherited property', pointer => eventTypes.push(pointer));
if (register_programmatic_component(app, "terlanEventProbe", typedButton, 0n, () => {}) !== app) {
  throw new Error('event component registration changed the module identity');
}
const fullscreenEvents = [];
const fullscreenButton = fullscreen_button(angular, (receiver, event) => fullscreenEvents.push([receiver, event]));
register_programmatic_component(app, "terlanFullscreenProbe", fullscreenButton, 0n, () => {});
const attrsButton = programmatic_attributes(angular, 'data-phase', () => angular.rootScope.probePhase ?? 'queued');
if (register_programmatic_component(app, "terlanAttrsProbe", attrsButton, 0n, () => {}) !== app) {
  throw new Error('attribute component registration changed the module identity');
}
const literalButton = programmatic_literal_properties(angular, 'probeLiteral');
if (literalButton.probeLiteral !== true || literalButton.hasAttribute('probeLiteral')) {
  throw new Error('generated literal properties changed the DOM property target');
}
const disabledButton = programmatic_disabled_button(angular);
if (disabledButton.localName !== 'button' || !disabledButton.disabled ||
    default_id_present({}) || !default_id_present({ id: null }) || !default_id_present({ id: 'present' })) {
  throw new Error('generated DOM field bindings changed Boolean or optional property behavior');
}
const [literalNode, readLiteralNode, unwrappedNodeKind] = literal_node_options();
if (literalNode.ELEMENT_NODE !== Node.ELEMENT_NODE || readLiteralNode.ELEMENT_NODE() !== Node.ELEMENT_NODE ||
    unwrappedNodeKind !== Node.ELEMENT_NODE) {
  throw new Error('generated numeric literal bindings changed the JavaScript value');
}
const [dynamicButton, dataRoundTrip] = dynamic_attribute_button(angular, 'build-state', 'ready');
if (!dataRoundTrip || dynamicButton.getAttribute('data-build-state') !== 'ready' ||
    dynamicButton.getAttribute('aria-label') !== 'Dynamic view control') {
  throw new Error('generated template indexes changed the view attributes');
}
const hostRole = programmatic_role_button(angular, 'switch');
const parentNode = document.createElement('div');
parentNode.textContent = 'Child node';
const childNodes = parentNode.childNodes;
const [nodeOptions, hasChildNodes] = child_nodes_option(childNodes);
if (hostRole.getAttribute('role') !== 'switch' || nodeOptions.childNodes !== childNodes || !hasChildNodes) {
  throw new Error('generated role or childNodes bindings changed the native DOM values');
}
if (register_inferred_component(app) !== app) throw new Error('inferred component registration changed the module identity');
function DeferredProbeController() {
  this.label = 'initialized by Angular';
}
DeferredProbeController.scopeName = 'generated controller';
app.controller('deferredProbeController', DeferredProbeController);
const standaloneDefinitions = standalone_definitions();
if (register_concrete_definition(app) !== app) throw new Error('concrete component registration changed the module identity');
const concreteHost = document.createElement('terlan-concrete-definition');
concreteHost.setAttribute('heading', 'Generated typed component definition');
document.getElementById('app').append(concreteHost);
if (register_typed_component(app) !== app || register_typed_routed_component(typedRouter) !== app) {
  throw new Error('typed component registration changed the module identity');
}
const overloadArgumentOrder = [];
if (register_component_overload(app, 'terlanComponentOverload', typed_component_definition()) !== app ||
    register_explicit_component_overload(app, 'terlanExplicitComponentOverload', typed_component_definition()) !== app ||
    register_named_component_overload(typedRouter, () => {
      overloadArgumentOrder.push('options');
      return typed_component_definition();
    }, () => {
      overloadArgumentOrder.push('name');
      return 'terlanNamedComponentOverload';
    }) !== app || overloadArgumentOrder.join(',') !== 'options,name') {
  throw new Error('component overload selection changed the module identity or evaluation order');
}
const typedComponentTags = [
  'terlan-typed-definition', 'terlan-typed-routed-definition', 'terlan-component-overload',
  'terlan-explicit-component-overload', 'terlan-named-component-overload',
];
for (const tag of typedComponentTags) {
  document.getElementById('app').append(document.createElement(tag));
}
if (register_inferred_component_receiver(app) !== app) {
  throw new Error('the checked component specialization changed the module identity');
}
const inferredBinding = document.createElement('terlan-inferred-binding');
inferredBinding.setAttribute('heading', 'Generated controller binding');
document.getElementById('app').append(inferredBinding);
if (register_inline_component_options(app) !== app || register_inline_routed_component_options(typedRouter) !== app) {
  throw new Error('inline component registration changed the module identity');
}
for (const tag of ['terlan-inline-component', 'terlan-inline-unbound-component', 'terlan-inline-routed-component']) {
  const element = document.createElement(tag);
  element.setAttribute('heading', 'Inline controller binding');
  document.getElementById('app').append(element);
}
const concreteBindings = concrete_bindings('@heading', '&done');
const whitespaceBindings = concrete_bindings(' \\nlabel@heading', '\\tdone&done');
if (Object.keys(concreteBindings).join(',') !== 'label,onDone' ||
    concreteBindings.label !== '@heading' || concreteBindings.onDone !== '&done' ||
    whitespaceBindings.label !== ' \\nlabel@heading' || whitespaceBindings.onDone !== '\\tdone&done' ||
    Object.keys(concrete_bindings('&done', 'unprefixed&done')).length !== 0) {
  throw new Error('the generated binding constructor accepted an invalid mode or changed a valid one');
}
const readBindings = definition_bindings({ bindings: concreteBindings });
if (definition_bindings({}) !== 'none' || readBindings[0] !== 'some' || readBindings[1] !== concreteBindings) {
  throw new Error('the open component getter changed the optional binding map');
}
for (const [index, key, name, tag] of [
  [0, 'controller,view', 'terlanStandaloneView', 'terlan-standalone-view'],
  [1, 'template', 'terlanStandaloneInline', 'terlan-standalone-inline'],
  [2, 'templateUrl', 'terlanStandaloneExternal', 'terlan-standalone-external'],
]) {
  const definition = standaloneDefinitions[index];
  const modes = rendering_modes(definition);
  const expectedModes = [index === 0, index === 1, index === 2, index === 0];
  if (Object.keys(definition).join(',') !== key || modes.some((mode, slot) => mode !== expectedModes[slot])) {
    throw new Error('standalone component definition changed its rendering mode');
  }
  if (has_definition_controller(definition) !== (index === 0)) {
    throw new Error('the open definition getter changed controller presence');
  }
  if (index === 0 && (!Array.isArray(definition.controller) || definition.controller.length !== 2 ||
      definition.controller[0] !== 'probeLabel' || typeof definition.controller[1] !== 'function')) {
    throw new Error('the controller tuple changed its native arguments');
  }
  document.getElementById('app').append(document.createElement(tag));
  app.component(name, definition);
}
const forwardedViewHost = document.createElement('terlan-forwarded-view');
document.getElementById('app').append(forwardedViewHost);
let forwardedContext;
let forwardedNode;
const forwardedOptions = {
  controller: () => ({ name: 'forwarded', label: 'View from a generated callback' }),
  view: context => {
    if (context !== forwardedContext || context.host !== forwardedViewHost) throw new Error('the callback context changed');
    forwardedNode = document.createTextNode(context.controller.label);
    return forwardedNode;
  },
};
app.component('terlanForwardedView', {
  controller: forwardedOptions.controller,
  view: context => {
    forwardedContext = context;
    if (render_component_view({}, context) !== 'none') throw new Error('an absent view callback returned a value');
    const result = render_component_view(forwardedOptions, context);
    if (result[0] !== 'some' || result[1] !== forwardedNode) throw new Error('the callback result changed');
    if (render_definition_view({}, context) !== 'none') throw new Error('a definition with no view returned a value');
    const definitionResult = render_definition_view(forwardedOptions, context);
    if (definitionResult[0] !== 'some' || definitionResult[1] !== forwardedNode) {
      throw new Error('the generic definition view changed its result');
    }
    return definitionResult[1];
  },
});
if (register_events(app, { params: { registered: 'terlan' }, maxRetries: 0 }) !== app) {
  throw new Error('SSE registration changed the module identity');
}
if (install_route(app) !== app) throw new Error('route configuration changed the module identity');
const forest = probe_route_forest(Promise.resolve.bind(Promise));
if (forest.length !== 2 || forest[0].name !== 'typedAux' || !tree_has_one_child(forest[1])) {
  throw new Error('generated route forest did not retain its literal shape');
}
const scoreFactory = forest[1].children[0].resolve.score;
if (!Array.isArray(scoreFactory) || scoreFactory.length !== 2 || scoreFactory[0] !== 'probeLabel' || typeof scoreFactory[1] !== 'function') {
  throw new Error('generated route resolve lost its dependency annotation');
}
if (!matches_route_label('active') || matches_route_label(40)) throw new Error('route label predicate accepted the wrong domain');
if (configure_probe_router(app, /yes|no/, /[a-z]+/) !== app) {
  throw new Error('typed router configuration changed the module identity');
}
const routed = register_probe_forest(app, forest);
if (routed_module_name(routed) !== module_name(app)) throw new Error('projected router module name changed');
if (register_route_with_computed_map(app) !== module_name(app)) throw new Error('computed route map changed the module name');
if (register_routed_callback(routed) !== app) throw new Error('projected service registration changed the module identity');
if (register_routed_filter(routed) !== app) throw new Error('projected filter registration changed the module identity');
if (register_routed_model(routed) !== app) throw new Error('projected model registration changed the module identity');
if (register_workflows(app) !== app || register_routed_workflow(routed) !== app) {
  throw new Error('generated workflow registration changed the module identity');
}
if (register_structural_workflows(app) !== app || register_structural_routed_workflow(routed) !== app) {
  throw new Error('structural workflow registration changed the module identity');
}
if (register_directive_shapes(app) !== app || register_routed_directive_shape(routed) !== app) {
  throw new Error('structural directive registration changed the module identity');
}
const transitionCalls = [];
const transitionDefinitions = new Map();
const transitions = [
  ['terlanWorkflowLiteral', pending_state(), 'direct'],
  ['terlanWorkflowRecord', pending_record(), 'factory'],
  ['terlanWorkflowEcho', pending_callback((input, label) => { transitionCalls.push([input, label]); }), 'annotated'],
  ['terlanWorkflowRoutedConfig', pending_state(), 'routed'],
];
if (transitions[0][1] !== 'running' || 'update' in transitions[1][1] || typeof transitions[2][1].update !== 'function') {
  throw new Error('generated transitions changed the JavaScript shape');
}
for (const [name, pending, mode] of transitions) {
  const arrayFrom = mode === 'factory';
  const execute = arrayFrom ? input => Promise.resolve(input) : input => input;
  const [registered, config] = mode === 'routed'
    ? register_typed_routed_workflow(routed, name, pending, execute)
    : register_workflow(app, name, pending, execute, arrayFrom, mode);
  transitionDefinitions.set(name, config);
  const {finish} = config.commands;
  const expectedFrom = arrayFrom ? ['idle'] : 'idle';
  if (registered !== app || config.id !== name || config.data.label !== name || finish.pending !== pending ||
      JSON.stringify(finish.from) !== JSON.stringify(expectedFrom) || 'retry' in finish) {
    throw new Error('generated workflow constructor changed the command configuration');
  }
}
app.workflow('terlanWorkflowOptionalEcho', {
  initial: 'idle',
  data: { label: 'optional' },
  commands: { finish: {
    from: 'idle', pending: 'running', success: 'idle', failure: 'idle',
    execute({input}) { return input === undefined ? 'absent' : String(input); },
  } },
});
if (register_machine(app) !== app || register_state_inferred_machines(app) !== app) {
  throw new Error('generated machine registration changed the Angular module');
}
if (register_inline_machines(app) !== app || register_routed_inline_machine(typedRouter) !== typedRouter) {
  throw new Error('inline machine registration changed the Angular module');
}
if (register_inline_machine_factories(app) !== app ||
    register_routed_inline_machine_factory(typedRouter) !== typedRouter) {
  throw new Error('inline machine factory registration changed the Angular module');
}
const root = document.getElementById('app');
const injector = launch(angular, root, module_name(app));
{
  const scope = injector.get('$rootScope');
  const primary = () => { throw new Error('called the transclusion function instead of forwarding it'); };
  const tail = () => { throw new Error('called the optional transclusion function'); };
  const calls = [];
  function pair(seenScope, seenElement) {
    calls.push([seenScope, seenElement]);
    return 9;
  }
  const three = (...args) => { calls.push(args); };
  const four = (...args) => { calls.push(args); };
  if (call_link(pair, scope, root, primary) !== 'unit' ||
      call_link(three, scope, root, primary) !== 'unit' ||
      call_link_with_tail(four, scope, root, primary, tail) !== 'unit' ||
      call_link_with_undefined(four, scope, root, primary) !== 'unit' ||
      call_link_typed(three, scope, root, primary) !== 'unit') {
    throw new Error('generated directive link operation failed to discard a void result');
  }
  const expected = [[scope, root], [scope, root, primary], [scope, root, primary, tail],
    [scope, root, primary, undefined], [scope, root, primary]];
  if (calls.length !== expected.length || calls.some((args, i) =>
      args.length !== expected[i].length || args.some((arg, j) => arg !== expected[i][j]))) {
    throw new Error('generated directive link operation changed argument order, identity, or omission');
  }
}
if (read_aria(injector, 'ariaHidden') !== true ||
    read_aria(injector, 'ariaCurrentToken') !== 'page' || aria_token(injector) !== 'page') {
  throw new Error('generated ARIA config lookup changed the selected value');
}
const currencyOptions = currency_options('EUR');
const formattedCurrency = injector.get('$filter')('currency')(1234.5, 'en-US', currencyOptions).replace(/\\s/g, ' ');
if (configured_currency(currencyOptions) !== 'EUR' || Object.hasOwn(currencyOptions, 'style') ||
    formattedCurrency !== 'EUR 1234.50') {
  throw new Error('generated currency options changed the locale-aware filter result');
}
const storageKey = 'terlanCounterProbe';
try {
  const counter = restore_counter(injector, localStorage, storageKey);
  const initialCounter = counter_view(counter);
  counter.title = 'persisted';
  counter.revision = 2;
  const savedCounter = JSON.parse(localStorage.getItem(storageKey));
  const restoredCounter = counter_view(restore_counter(injector, localStorage, storageKey));
  if (JSON.stringify([initialCounter, savedCounter, restoredCounter]) !==
      JSON.stringify([['initial', 0], {title: 'persisted', revision: 2}, ['persisted', 2]])) {
    throw new Error('generated storage call changed the record type or lost persisted state');
  }
  localStorage.setItem(storageKey, 'serialized-not-json');
  const custom = restore_counter_with_callbacks(injector, localStorage, storageKey);
  if (custom.title !== 'initial' || custom.revision !== 21) {
    throw new Error('generated storage callback changed the partial update');
  }
  custom.title = 'custom';
  if (localStorage.getItem(storageKey) !== 'custom') {
    throw new Error('generated storage callback changed the serializer');
  }
  const defaultSerializer = restore_counter_without_serializer(injector, localStorage, storageKey);
  defaultSerializer.revision = 44;
  const defaultSerialized = JSON.parse(localStorage.getItem(storageKey));
  if (defaultSerialized.title !== 'initial' || defaultSerialized.revision !== 44) {
    throw new Error('omitting the storage serializer changed the Angular default');
  }
  const readonlyTarget = {label: 'initial'};
  localStorage.setItem(storageKey, JSON.stringify({label: 'restored'}));
  const restoredReadonly = restore_readonly(injector, readonlyTarget, localStorage, storageKey);
  if (readonlyTarget.label !== 'restored' || readonly_value(restoredReadonly, 'label') !== 'restored' ||
      readonly_value(restoredReadonly, 'missing') !== undefined) {
    throw new Error('generated storage call lost the readonly dictionary shape');
  }
  const symbolKey = Symbol('terlanStorageProbe');
  localStorage.setItem(storageKey, JSON.stringify({7: 'restored number'}));
  const indexedTarget = { [symbolKey]: 'host symbol' };
  const indexed = restore_indexed(injector, indexedTarget, localStorage, storageKey);
  if (numeric_value(indexed, 7) !== 'restored number' || numeric_value(indexed, 9) !== undefined ||
      symbol_value(indexed, symbolKey) !== 'host symbol' ||
      restore_numeric(injector, {}, localStorage, storageKey)[7] !== 'restored number' ||
      restore_symbolic(injector, {[symbolKey]: 'host symbol'}, localStorage, storageKey)[symbolKey] !== 'host symbol') {
    throw new Error('generated storage call lost numeric or symbol keys');
  }
} finally {
  localStorage.removeItem(storageKey);
}
if (JSON.stringify(deferred_controller_snapshot(injector)) !==
    JSON.stringify(['generated controller', 'initialized by Angular', 'initialized by Angular'])) {
  throw new Error('the generated deferred controller changed the initialized instance');
}
const tokens = runtime_tokens(angular);
if (tokens !== angular.tokens || injected_tokens(injector) !== tokens ||
    JSON.stringify(token_names(tokens)) !== JSON.stringify(['$scope', '$state'])) {
  throw new Error('generated token getters changed the table identity or token names');
}
const expectedAttributes = JSON.stringify(angular.ScopeElement.observedAttributes);
if (JSON.stringify(runtime_scope_attributes(angular)) !== expectedAttributes ||
    JSON.stringify(injected_scope_attributes(injector)) !== expectedAttributes) {
  throw new Error('generated class getters changed the native observed attributes');
}
const hostAngular = window.angular;
const canvasRuntime = createCanvasRuntime({modules: [htmlCanvasModule]});
window.angular = hostAngular;
const canvasInjector = canvasRuntime.injector(['ng']);
const nativeCanvasModes = canvasInjector.get('$htmlCanvas').support.modes;
if (JSON.stringify(canvas_mode_record()) !== JSON.stringify({'2d': true, webgl: false, webgpu: true})) {
  throw new Error('generated canvas mode construction changed a native key');
}
if (JSON.stringify(canvas_modes(canvasInjector)) !==
    JSON.stringify([nativeCanvasModes['2d'], nativeCanvasModes.webgl, nativeCanvasModes.webgpu])) {
  throw new Error('generated canvas modes changed a native support key');
}
const originalWebgl = nativeCanvasModes.webgl;
try {
  set_canvas_webgl(canvasInjector, !originalWebgl);
  if (nativeCanvasModes.webgl === originalWebgl) throw new Error('generated canvas setter changed the wrong field');
} finally {
  set_canvas_webgl(canvasInjector, originalWebgl);
}
const scrollConfig = {};
scroll_hash(scrollConfig);
if (scrollConfig.scroll !== 'hash') throw new Error('generated router scroll setter changed a literal value');
scroll_disabled(scrollConfig);
if (scrollConfig.scroll !== false) throw new Error('generated router scroll setter changed a Boolean value');
{
  const numericDelay = numeric_retry_delay(0);
  const calls = [];
  const failure = new Error('transport retry');
  const callback = (...args) => { calls.push(args); return 0; };
  const callbackDelay = callback_retry_delay(callback);
  const isSome = (value, expected) => value[0] === 'some' && value[1] === expected;
  if (callbackDelay !== callback || !isSome(read_delay({retryDelay: callback}), callback) ||
      !isSome(read_delay({retryDelay: numericDelay}), 0) || read_delay({}) !== 'none' ||
      !isSome(retry_number(numericDelay), 0) || retry_number(callbackDelay) !== 'none' ||
      call_retries(numericDelay, 2) !== 'none' ||
      !isSome(call_retries(callbackDelay, 2), 0) ||
      !isSome(call_with_error(callbackDelay, 3, failure), 0) ||
      !isSome(call_with_undefined(callbackDelay, 4), 0) ||
      calls.length !== 3 || calls[0].length !== 1 || calls[0][0] !== 2 ||
      calls[1].length !== 2 || calls[1][0] !== 3 || calls[1][1] !== failure ||
      calls[2].length !== 2 || calls[2][0] !== 4 || calls[2][1] !== undefined) {
    throw new Error('generated retry binding changed a number, callback, or optional argument');
  }

  const originalTransport = Object.getOwnPropertyDescriptor(globalThis, 'WebTransport');
  const opens = [];
  class TestTransport {
    constructor(url) {
      this.ready = Promise.resolve();
      this.closed = new Promise((resolve, reject) => { this.finish = resolve; this.fail = reject; });
      opens.push({url, instance: this});
    }
    close() { this.finish(); }
  }
  Object.defineProperty(globalThis, 'WebTransport', {value: TestTransport, configurable: true});
  try {
    const service = injector.get('$webTransport');
    for (const retryDelay of [numericDelay, callbackDelay]) {
      let notify;
      const reconnected = new Promise(resolve => { notify = resolve; });
      const url = 'https://transport.test:8443/path';
      const before = opens.length;
      const connection = connect_transport(service, url, {retryDelay, reconnect: true, maxRetries: 1, onReconnect: notify});
      await connection.ready;
      connection.transport.fail(failure);
      const event = await reconnected;
      if (event.connection !== connection || event.error !== failure || event.attempt !== 1 ||
          opens.length !== before + 2 || opens[before + 1].url !== url ||
          opens[before + 1].instance !== connection.transport) {
        throw new Error('generated retry configuration changed Angular WebTransport reconnect');
      }
      connection.close();
      await connection.closed;
    }
    if (calls.length !== 4 || calls[3].length !== 2 || calls[3][0] !== 1 || calls[3][1] !== failure) {
      throw new Error('Angular retry callback did not receive the original error');
    }
  } finally {
    if (originalTransport) Object.defineProperty(globalThis, 'WebTransport', originalTransport);
    else delete globalThis.WebTransport;
  }
}
const newPrimaryWorkflow = () => injector.get('$workflow')(transitionDefinitions.get('terlanWorkflowLiteral'));
const secondaryDefinition = transitionDefinitions.get('terlanWorkflowRecord');
const supervisorFactory = injector.get('$workflowSupervisor');
const checkedSupervisorFactory = (id, primary, stored, autoPersist, autoRecover) => config => {
  const [readId, workflows, hasStorage, persistFlag, recoverFlag] = configuration_view(config);
  if (readId !== id || workflows.primary !== primary || workflows.secondary !== secondaryDefinition ||
      hasStorage !== stored ||
      JSON.stringify([persistFlag, recoverFlag]) !== JSON.stringify([autoPersist, autoRecover])) {
    throw new Error('generated supervisor configuration getters changed the values for ' + id);
  }
  return supervisorFactory(config);
};
const primaryWorkflow = newPrimaryWorkflow();
const supervisor = create_without_storage(
  checkedSupervisorFactory('terlanSupervisor', primaryWorkflow, false, 'none', 'none'),
  'terlanSupervisor', primaryWorkflow, secondaryDefinition,
);
const secondaryWorkflow = secondary_workflow(supervisor);
if (primary_workflow(supervisor) !== primaryWorkflow || secondary_workflow(supervisor) !== secondaryWorkflow) {
  throw new Error('generated workflow supervisor lookups changed an instance identity');
}
const alternateWorkflow = injector.get('$workflow')({
  id: 'terlanAlternateWorkflow', initial: 'idle', data: {count: 42},
  commands: {step: {from: 'idle', pending: 'running', success: 'idle', failure: 'idle', execute: ({input}) => input}},
});
const mixedSupervisor = supervisorFactory({
  id: 'terlanMixedSupervisor', workflows: {primary: primaryWorkflow, alternate: alternateWorkflow},
});
if (alternate_workflow(mixedSupervisor) !== alternateWorkflow || alternate_workflow(mixedSupervisor).data.count !== 42) {
  throw new Error('generated workflow lookup lost the selected workflow contract');
}
const [primaryKey, alternateKey] = lookup_keys();
if (primaryKey !== 'primary' || alternateKey !== 'alternate' ||
    workflow_by_key(mixedSupervisor, primaryKey) !== primaryWorkflow ||
    workflow_by_key(mixedSupervisor, alternateKey) !== alternateWorkflow) {
  throw new Error('generated workflow lookup changed the runtime key or selected instance');
}
if (default_by_name(mixedSupervisor, primaryKey) !== primaryWorkflow ||
    default_by_name(mixedSupervisor, alternateKey) !== alternateWorkflow ||
    default_for_mixed_keys(mixedSupervisor, primaryKey) !== primaryWorkflow ||
    default_for_mixed_keys(mixedSupervisor, alternateKey) !== alternateWorkflow ||
    default_slot_state(mixedSupervisor) !== alternateWorkflow.state) {
  throw new Error('generated workflow lookup changed the instance selected through the default type');
}
let workflowKeyReads = 0;
const explicitWorkflow = explicit_workflow_from_key(mixedSupervisor, () => {
  workflowKeyReads++;
  return alternateKey;
});
if (explicit_widened_workflow(mixedSupervisor) !== primaryWorkflow ||
    qualified_widened_workflow(mixedSupervisor) !== primaryWorkflow ||
    explicitWorkflow !== alternateWorkflow || workflowKeyReads !== 1 ||
    explicit_dictionary_workflow(mixedSupervisor, primaryKey) !== primaryWorkflow) {
  throw new Error('explicit workflow key types changed the chosen instance or key evaluation');
}
const optionalSupervisor = supervisorFactory({
  id: 'terlanOptionalSupervisor',
  workflows: {entry: {id: 'entry', initial: 'idle', data: {label: 'optional'}, commands: {}}},
});
const workflowFromOptionalSlot = optional_workflow_slot(optionalSupervisor);
let selectedWorkflowKeyReads = 0;
const selectedWorkflowFromSlot = optional_workflow_from_key(optionalSupervisor, () => {
  selectedWorkflowKeyReads++;
  return 'entry';
});
if (workflowFromOptionalSlot !== optionalSupervisor.workflow('entry') ||
    explicit_optional_workflow(optionalSupervisor) !== workflowFromOptionalSlot ||
    qualified_optional_workflow(optionalSupervisor) !== workflowFromOptionalSlot ||
    selectedWorkflowFromSlot !== workflowFromOptionalSlot || selectedWorkflowKeyReads !== 1 ||
    workflowFromOptionalSlot.data.label !== 'optional') {
  throw new Error('generated optional workflow lookup changed the selected instance');
}
const supervisorWithoutEntry = supervisorFactory({
  id: 'terlanSupervisorWithoutEntry',
  workflows: {other: {id: 'other', initial: 'idle', commands: {}}},
});
let missingWorkflowSlot;
try {
  optional_workflow_slot(supervisorWithoutEntry);
} catch (error) {
  missingWorkflowSlot = String(error).includes('entry');
}
if (!missingWorkflowSlot) throw new Error('optional workflow lookup changed the unknown entry error');
for (const [name, lookup] of [
  ['bare', structural_workflow],
  ['data', structural_workflow_with_data],
  ['incomplete', incomplete_workflow],
]) {
  const definition = {id: name, initial: 'idle', commands: {}, tag: name};
  if (name !== 'bare') definition.data = {label: name};
  const structuralSupervisor = supervisorFactory({
    id: name + '-supervisor', workflows: {entry: definition},
  });
  const selected = lookup(structuralSupervisor);
  if (selected !== structuralSupervisor.workflow('entry') ||
      selected.state !== 'idle' || selected.data.label !== definition.data?.label) {
    throw new Error('generated workflow lookup changed the structural definition result');
  }
}
const structuralStep = {from: 'idle', pending: 'running', success: 'idle', failure: 'idle'};
for (const [name, lookup, step, expected] of [
  ['command', structural_workflow_with_command, structuralStep, undefined],
  ['callback', structural_workflow_with_callback,
    {...structuralStep, execute: ({input}) => input ? 'accepted' : 'rejected'}, 'accepted'],
]) {
  const structuralSupervisor = supervisorFactory({
    id: name + '-supervisor',
    workflows: {entry: {id: name, initial: 'idle', commands: {step}}},
  });
  const selected = lookup(structuralSupervisor);
  const result = await selected.run('step', true);
  if (selected !== structuralSupervisor.workflow('entry') ||
      !result.ok || result.output !== expected || selected.state !== 'idle') {
    throw new Error('generated workflow lookup changed the structural command result');
  }
}
const migrationSupervisor = supervisorFactory({
  id: 'migration-supervisor',
  workflows: {entry: {
    id: 'migration',
    initial: 'idle',
    data: {label: 'before'},
    commands: {},
    migrateSnapshot: (legacy) => ({
      version: 1,
      id: 'migration',
      state: 'idle',
      data: {label: legacy.label},
      diagnostics: [],
      history: [],
    }),
  }},
});
const migratedWorkflow = migrate_workflow(migrationSupervisor, {version: 0, label: 'after'});
if (migratedWorkflow !== migrationSupervisor.workflow('entry') ||
    migratedWorkflow.state !== 'idle' || migratedWorkflow.data.label !== 'after') {
  throw new Error('generated workflow lookup changed the snapshot migration result');
}
const definitionSupervisor = supervisorFactory({
  id: 'terlanDefinitionSlot', workflows: {selected: secondaryDefinition},
});
const instanceSupervisor = supervisorFactory({
  id: 'terlanInstanceSlot', workflows: {selected: alternateWorkflow},
});
if (selected_workflow(definitionSupervisor) !== definitionSupervisor.workflow('selected') ||
    selected_workflow(definitionSupervisor).data.label !== 'terlanWorkflowRecord' ||
    selected_workflow(instanceSupervisor) !== alternateWorkflow ||
    workflow_by_name(definitionSupervisor, 'selected') !== definitionSupervisor.workflow('selected') ||
    readonly_workflow_by_name(instanceSupervisor, 'selected') !== alternateWorkflow) {
  throw new Error('generated workflow lookup lost a union branch or changed instance identity');
}
try {
  workflow_by_name(instanceSupervisor, 'unregistered');
  throw new Error('generated lookup should report an unknown name');
} catch (error) {
  if (!/unregistered/.test(error.message)) throw error;
}
const beforeSupervisor = supervisor_snapshot(supervisor);
const initialSupervisor = supervisor_view(beforeSupervisor);
await run_finish(primaryWorkflow, 'supervised input');
const afterSupervisor = supervisor_view(supervisor_snapshot(supervisor));
await run_finish(secondaryWorkflow, 'supervised configuration');
const persistedSupervisor = supervisor_view(await persist_supervisor(supervisor));
if (JSON.stringify([
  initialSupervisor, supervisor_view(beforeSupervisor), afterSupervisor, persistedSupervisor,
]) !== JSON.stringify([
  ['terlanSupervisor', 'idle', 'terlanWorkflowLiteral', 'idle', 'terlanWorkflowRecord'],
  ['terlanSupervisor', 'idle', 'terlanWorkflowLiteral', 'idle', 'terlanWorkflowRecord'],
  ['terlanSupervisor', 'done', 'terlanWorkflowLiteral', 'idle', 'terlanWorkflowRecord'],
  ['terlanSupervisor', 'done', 'terlanWorkflowLiteral', 'done', 'terlanWorkflowRecord'],
]) || await supervisor_ready(supervisor) !== undefined || await recover_supervisor(supervisor) !== undefined) {
  throw new Error('generated workflow supervisor bindings changed the snapshot or persistence result');
}
const storedSupervisors = new Map();
const storageAdapter = {
  async save(id, snapshot) { storedSupervisors.set(id, structuredClone(snapshot)); },
  async load(id) { return structuredClone(storedSupervisors.get(id)); },
};
const supervisorStorage = [
  ['terlanIndexedSupervisor', (id, workflow, recover) =>
    create_with_indexeddb(checkedSupervisorFactory(id, workflow, true, 'none', ['some', recover]),
      id, workflow, secondaryDefinition, recover)],
  ['terlanConfiguredSupervisor', (id, workflow, recover) =>
    create_with_indexeddb_config(checkedSupervisorFactory(id, workflow, true, ['some', false], ['some', recover]),
      id, workflow, secondaryDefinition, {
        type: 'indexeddb', database: 'terlan-configured-workflows', store: 'snapshots',
      }, recover)],
  ['terlanAdapterSupervisor', (id, workflow, recover) =>
    create_with_adapter(checkedSupervisorFactory(id, workflow, true, 'none', ['some', recover]),
      id, workflow, secondaryDefinition, storageAdapter, recover)],
];
for (const [id, createSupervisor] of supervisorStorage) {
  const original = createSupervisor(id, newPrimaryWorkflow(), false);
  await run_finish(primary_workflow(original), 'persisted primary');
  await run_finish(secondary_workflow(original), 'persisted definition');
  const persisted = await persist_supervisor(original);
  const restored = createSupervisor(id, newPrimaryWorkflow(), true);
  const recovered = await supervisor_ready(restored);
  const expected = JSON.stringify([id, 'done', 'terlanWorkflowLiteral', 'done', 'terlanWorkflowRecord']);
  if (JSON.stringify(supervisor_view(persisted)) !== expected ||
      recovered === undefined || JSON.stringify(supervisor_view(recovered)) !== expected ||
      JSON.stringify(supervisor_view(supervisor_snapshot(restored))) !== expected) {
    throw new Error('generated supervisor storage configuration failed for ' + id);
  }
}
const streamService = injector.get('$stream');
const byteStream = (value) => new ReadableStream({
  start(controller) {
    for (const byte of new TextEncoder().encode(value)) {
      controller.enqueue(new Uint8Array([byte]));
    }
    controller.close();
  },
});
const streamText = 'α\\r\\nβ';
const textChunks = [];
await consume_stream_text(streamService, byteStream(streamText), (chunk) => { textChunks.push(chunk); });
if (textChunks.join('') !== streamText || await read_stream_text(streamService, byteStream(streamText)) !== streamText) {
  throw new Error('generated stream text bindings changed the decoded text');
}
const guardedStream = read_stream_if_bytes(streamService, byteStream(streamText));
if (guardedStream[0] !== 'some' || await guardedStream[1] !== streamText ||
    read_stream_if_bytes(streamService, { getReader() {} }) !== 'none') {
  throw new Error('generated stream predicate narrowed an unexpected value');
}
const streamLineCallbacks = [];
const streamLines = await read_stream_lines(streamService, byteStream('α|β'), '|', (line) => { streamLineCallbacks.push(line); });
if (JSON.stringify([streamLines, streamLineCallbacks]) !== JSON.stringify([['α', 'β'], ['α', 'β']])) {
  throw new Error('generated stream line bindings changed the lines or callbacks');
}
const streamJson = '{"label":"α"}\\n\\n{"label":"β"}\\n';
const streamValues = await read_stream_json_lines(streamService, byteStream(streamJson), { ignoreEmpty: true });
const streamJsonCallbacks = [];
await consume_stream_json_lines(streamService, byteStream(streamJson), {
  ignoreEmpty: true,
  onValue(item) { streamJsonCallbacks.push(stream_value_label(item)); },
});
if (JSON.stringify([streamValues.map(stream_value_label), streamJsonCallbacks]) !== JSON.stringify([['α', 'β'], ['α', 'β']])) {
  throw new Error('generated stream JSON bindings changed the values or callbacks');
}
const supervisorRuntime = new AngularRuntime(true);
const supervisorModule = supervisorRuntime.createModule('terlanSupervisorRegistrations', ['ng']);
const registeredPrimary = newPrimaryWorkflow();
if (register_supervisors(supervisorModule, registeredPrimary, secondaryDefinition) !== supervisorModule) {
  throw new Error('generated workflow supervisor registration changed the module identity');
}
const supervisorInjector = start_injector(supervisorRuntime, module_name(supervisorModule), () => {});
for (const [name, id] of [
  ['terlanSupervisorDirect', 'terlanSupervisorDirect'],
  ['terlanSupervisorFactory', 'terlanSupervisorConfigured'],
  ['terlanSupervisorAnnotated', 'terlanSupervisorAnnotated'],
]) {
  const registered = supervisorInjector.get(name);
  if (registered !== supervisorInjector.get(name) || primary_workflow(registered) !== registeredPrimary ||
      JSON.stringify(supervisor_view(supervisor_snapshot(registered))) !==
        JSON.stringify([id, 'idle', 'terlanWorkflowLiteral', 'idle', 'terlanWorkflowRecord'])) {
    throw new Error('generated workflow supervisor registration failed for ' + name);
  }
}
for (const [name, label] of [
  ['terlanPlainWorkflow', 'Plain workflow'],
  ['terlanFactoryWorkflow', 'Factory workflow'],
  ['terlanAnnotatedWorkflow', 'Annotated workflow'],
  ['terlanRoutedWorkflow', 'Routed workflow'],
]) {
  const workflow = injector.get(name);
  const [beforeState, beforeLabel] = workflow_view(workflow);
  if (!workflow_can_finish(workflow)) {
    throw new Error('generated workflow command check rejected an available command for ' + name);
  }
  const execution = run_keyed(workflow, label);
  const [pendingState, pendingLabel] = workflow_snapshot_view(workflow);
  const result = await execution;
  const [afterState, afterLabel] = workflow_snapshot_view(workflow);
  if (beforeState !== 'idle' || beforeLabel !== label || pendingState !== 'running' || pendingLabel !== label ||
      result.status !== 'completed' || result.output !== label ||
      afterState !== 'done' || afterLabel !== label) {
    throw new Error('generated workflow registration changed the command callback or transition for ' + name);
  }
  if (JSON.stringify(workflow_contract_view(workflow)) !== JSON.stringify(['done', label, 'done', label])) {
    throw new Error('generated workflow contract getters returned the wrong state or data for ' + name);
  }
  if (workflow_can_finish(workflow)) {
    throw new Error('generated workflow command check accepted a completed command for ' + name);
  }
}
const cancellable = injector.get('$workflow')({
  id: 'terlanCancellableWorkflow',
  initial: 'idle',
  data: {label: 'cancellable'},
  commands: {
    finish: {
      from: 'idle',
      pending: 'running',
      execute: () => new Promise(() => {}),
      success: 'done',
      failure: 'failed',
    },
  },
});
const pendingCancellation = run_finish(cancellable, 'pending');
if (cancel_workflow_finish(cancellable) !== 1 || cancel_workflow_finish(cancellable) !== 0 ||
    workflow_result_status(await pendingCancellation) !== 'cancelled') {
  throw new Error('generated workflow cancellation did not cancel the named command');
}
const readonlyWorkflow = injector.get('$workflow')({
  id: 'terlanReadonlyWorkflow',
  initial: 'idle',
  data: {label: 'readonly command data'},
  commands: {finish: {
    from: 'idle', pending: 'running', success: 'done', failure: 'failed',
    execute: workflow_command_label,
  }},
});
const readonlyResult = await run_finish(readonlyWorkflow, 'unused');
if (readonlyResult.output !== 'readonly command data') {
  throw new Error('generated readonly workflow context changed the command data');
}
for (const [id, data, expected] of [
  ['present', {note: '', enabled: false, reason: null}, [['some', ''], ['some', false], ['some', null], '']],
  ['absent', {}, ['none', 'none', 'none', 'missing']],
  ['undefined', {note: undefined}, ['none', 'none', 'none', 'missing']],
]) {
  const workflow = injector.get('$workflow')({
    id, initial: 'idle', data,
    commands: {finish: {
      from: 'idle', pending: 'running', success: 'done', failure: 'failed',
      execute(context) {
        return JSON.stringify([...workflow_optional_fields(context), workflow_note(context)]);
      },
    }},
  });
  if ((await run_finish(workflow, 'unused')).output !== JSON.stringify(expected)) {
    throw new Error('generated readonly workflow changed optional data for ' + id);
  }
}
const pendingCommandOutput = Promise.resolve('asynchronous output');
for (const [id, output] of [['sync', ''], ['async', pendingCommandOutput]]) {
  const base = {from: 'done', pending: 'idle', success: 'idle', failure: 'idle', cancelled: 'done'};
  const from = id === 'sync' ? 'idle' : ['done', 'idle'];
  if (id === 'sync') {
    set_definition_idle(base);
  } else {
    set_definition_from(base, from);
  }
  if (definition_from(base) !== from || base.from !== from) {
    throw new Error('generated workflow state property changed its value or array identity');
  }
  let lifecycleResult;
  configure_lifecycle(base, 'done', context => { lifecycleResult = lifecycle_success(context); });
  const [pending, success, failure, cancelled, timeout] = lifecycle_transitions(base);
  if (pending !== 'running' || success !== base.success || success.to !== 'done' ||
      failure !== 'failed' || cancelled !== 'none' || base.cancelled !== undefined ||
      timeout[0] !== 'some' || timeout[1] !== 'done' || base.timeout !== 'done') {
    throw new Error('generated workflow lifecycle bindings changed a transition or its presence');
  }
  let suppliedContext;
  const definition = {...base, execute(context) {
    suppliedContext = context;
    return output;
  }};
  const workflow = injector.get('$workflow')({
    id: 'typed-command-' + id, initial: 'idle', data: {label: 'ready'},
    commands: {finish: {...base, execute(context) {
      const value = execute_definition(definition, context);
      if (value[0] !== 'some' || value[1] !== output || suppliedContext !== context ||
          execute_definition(base, context) !== 'none') {
        throw new Error('generated workflow command changed the context, result, or presence');
      }
      return value[1];
    }}},
  });
  const result = await run_finish(workflow, 'callback input');
  if (!result.ok || result.output !== await output || suppliedContext.input !== 'callback input' ||
      lifecycleResult?.[0] !== 'callback input' || lifecycleResult?.[1] !== result.output ||
      workflow.state !== 'done') {
    throw new Error('Angular did not use the generated workflow command call');
  }
}
for (const name of [
  'terlanStructuralWorkflow', 'terlanStructuralWorkflowFactory',
  'terlanStructuralWorkflowAnnotated', 'terlanStructuralWorkflowRouted',
]) {
  const workflow = injector.get(name);
  const result = await workflow.run('finish');
  if (!result.ok || result.output !== 'structural result' || workflow.state !== 'done') {
    throw new Error('structural workflow did not finish: ' + name);
  }
}
for (const [name] of transitions) {
  const workflow = injector.get(name);
  const execution = run_finish(workflow, 'typed input');
  const [pendingState] = workflow_snapshot_view(workflow);
  const echo = await execution;
  const [finalState] = workflow_snapshot_view(workflow);
  if (!echo.ok || workflow_result_status(echo) !== 'completed' ||
      echo.output !== 'typed input' || pendingState !== 'running' || finalState !== 'done') {
    throw new Error('generated workflow transition or command failed for ' + name);
  }
}
if (JSON.stringify(transitionCalls) !== JSON.stringify([['typed input', 'terlanWorkflowEcho']])) {
  throw new Error('generated transition callback received the wrong context');
}
const optionalWorkflow = injector.get('terlanWorkflowOptionalEcho');
const [inlineWorkflowLabel, inlineWorkflowCanFinish, inlineWorkflowPending] = run_inline_workflow(injector, 'typed command');
const inlineWorkflowResult = await inlineWorkflowPending;
if (inlineWorkflowLabel !== 'inline workflow' || !inlineWorkflowCanFinish || !inlineWorkflowResult.ok
    || inlineWorkflowResult.status !== 'completed' || inlineWorkflowResult.output !== 'typed command') {
  throw new Error('generated workflow call lost the inferred data or command contract');
}
const [definedWorkflowId, definedWorkflowPending] = run_defined_workflow(injector, 'typed export');
const definedWorkflowResult = await definedWorkflowPending;
if (definedWorkflowId !== 'terlanDefinedWorkflow' || !definedWorkflowResult.ok
    || definedWorkflowResult.status !== 'completed' || definedWorkflowResult.output !== 'typed export') {
  throw new Error('generated defineWorkflow export lost one of the returned type views');
}
const omittedInput = await run_keyed_without_input(optionalWorkflow, 'finish');
if (!omittedInput.ok || omittedInput.output !== 'absent') {
  throw new Error('generated workflow receiver did not omit the optional input');
}
for (const [input, expected] of [['none', 'absent'], [['some', false], 'false'], [['some', true], 'true']]) {
  const result = await run_optional(optionalWorkflow, input);
  if (!result.ok || result.output !== expected) throw new Error('generated workflow call changed the optional input');
}
{
  const workflow = injector.get('$workflow')({
    id: 'terlanKeyedWorkflow',
    initial: 'idle',
    data: { label: 'keyed workflow' },
    commands: {
      finish: {
        from: 'idle', pending: 'running', success: 'idle', failure: 'idle',
        execute({input}) { return input === undefined ? 'omitted' : String(input); },
      },
      notify: {
        from: 'idle', pending: 'running', success: 'idle', failure: 'idle',
        execute({input}) { return input === 'confirmed'; },
      },
    },
  });
  const originalRun = workflow.run;
  const received = [];
  workflow.run = function (...args) {
    received.push(args);
    return originalRun.apply(this, args);
  };
  for (const [run, args, expected] of [
    [run_flag, ['finish', false], 'false'],
    [run_message, ['notify', 'confirmed'], true],
    [run_omitted, ['finish'], 'omitted'],
    [run_exact, ['finish', true], 'true'],
  ]) {
    const result = await run(workflow, ...args);
    if (!result.ok || result.output !== expected ||
        JSON.stringify(received.at(-1)) !== JSON.stringify(args)) {
      throw new Error('generated workflow receiver changed the selected command, input, or result');
    }
  }
}
{
  const omitted = { value: 0 };
  const supplied = { value: 42 };
  const command = {
    from: 'idle', pending: 'running', success: 'idle', failure: 'idle',
    execute({input}) { return input === undefined ? omitted : input; },
  };
  const workflow = injector.get('$workflow')({
    id: 'terlanConditionalWorkflow',
    initial: 'idle',
    data: { label: 'conditional' },
    commands: { finish: command, incomplete: command, typed: command },
  });
  const originalRun = workflow.run;
  const received = [];
  workflow.run = function (...args) {
    received.push(args);
    return originalRun.apply(this, args);
  };
  for (const [call, key, expectedArgs, expectedOutput] of [
    [() => run_fallback_omitted(workflow), 'finish', [], omitted],
    [() => run_fallback_flag(workflow, false), 'finish', [false], false],
    [() => run_fallback_value(workflow, 'typed', supplied), 'typed', [supplied], supplied],
    [() => run_incomplete(workflow, supplied), 'incomplete', [supplied], supplied],
  ]) {
    const result = await call();
    const [actualKey, ...actualArgs] = received.at(-1);
    if (!result.ok || result.output !== expectedOutput || actualKey !== key ||
        actualArgs.length !== expectedArgs.length ||
        actualArgs.some((value, index) => value !== expectedArgs[index])) {
      throw new Error('generated workflow fallback changed the command, argument, or result');
    }
  }
}
const machineConfig = machine_config();
if (JSON.stringify([
  machine_config_view(machineConfig),
  machine_config_view({ ...machineConfig, id: 'named machine', meta: { source: 'browser' } }),
]) !== JSON.stringify([['none', 'idle', false], [['some', 'named machine'], 'idle', true]])) {
  throw new Error('generated machine configuration getters changed declared values');
}
const {data: initialMachineData, ...keylessMachineConfig} = machineConfig;
const emptyMachineData = {};
if (machine_config_data(machineConfig) !== initialMachineData ||
    keyless_machine_config_data(keylessMachineConfig) !== undefined ||
    keyless_machine_config_data({ ...keylessMachineConfig, data: emptyMachineData }) !== emptyMachineData) {
  throw new Error('generated machine configuration data changed presence or identity');
}
const machineHookCalls = [];
const machineWithHooks = {
  ...machineConfig,
  hooks: {transition(context) { machineHookCalls.push([context.type, context.from, context.to, context.payload]); }},
};
if (machine_config_has_hooks(machineConfig) || !machine_config_has_hooks(machineWithHooks)) {
  throw new Error('generated machine configuration hook getter changed presence');
}
const hookedMachine = injector.get('$machine')(machineWithHooks);
machine_send_key(hookedMachine, 'Terlan payload');
if (JSON.stringify(machineHookCalls) !== JSON.stringify([['finish', 'idle', 'done', 'Terlan payload']])) {
  throw new Error('Angular did not run the machine configuration hook');
}
const policyPayloads = [];
const policyMachineConfig = {
  id: 'terlanPolicyMachine',
  initial: 'idle',
  data: {label: 'ready'},
  states: {idle: {on: {finish: {to: 'done'}, reset: {to: 'done'}}}, done: {}},
  policy: machine_policy(context => { policyPayloads.push(policy_payloads(context)); }),
};
const policyMachine = injector.get('$machine')(policyMachineConfig);
const policyReset = policyMachine.send('reset', 0);
const policyBlocked = policyMachine.send('finish', '');
const policyAllowed = policyMachine.send('finish', 'proceed');
if (policyReset.status !== 'policy-denied' || policyBlocked.status !== 'policy-denied' ||
    !policyAllowed.ok || policyMachine.state !== 'done' ||
    JSON.stringify(policyPayloads) !== JSON.stringify([
      ['none', ['some', 0]],
      [['some', ''], 'none'],
      [['some', 'proceed'], 'none'],
    ])) {
  throw new Error('generated policy changed an event payload or transition decision');
}
const genericPolicyPayloads = [];
const finitePolicyConfig = {
  ...policyMachineConfig,
  id: 'terlanGenericPolicyMachine',
  policy: generic_machine_policy((finish, reset) => { genericPolicyPayloads.push([finish, reset]); }),
};
const finitePolicy = read_generic_machine_policy(finitePolicyConfig);
if (finitePolicy[0] !== 'some' || finitePolicy[1] !== finitePolicyConfig.policy ||
    read_generic_machine_policy({...finitePolicyConfig, policy: undefined}) !== 'none') {
  throw new Error('generated generic policy getter changed callback identity or presence');
}
const finitePolicyMachine = injector.get('$machine')(finitePolicyConfig);
if (finitePolicyMachine.send('reset', 0).status !== 'policy-denied' ||
    finitePolicyMachine.send('finish', '').status !== 'policy-denied' ||
    !finitePolicyMachine.send('finish', 'proceed').ok || finitePolicyMachine.state !== 'done' ||
    JSON.stringify(genericPolicyPayloads) !== JSON.stringify(policyPayloads)) {
  throw new Error('generated generic policy changed a finite event payload or decision');
}
const openPolicyPayloads = [];
const openPolicyConfig = {
  ...policyMachineConfig,
  id: 'terlanGenericOpenPolicyMachine',
  states: {idle: {on: {step: {to: 'done'}, other: {to: 'done'}}}, done: {}},
  policy: generic_open_machine_policy('step', value => { openPolicyPayloads.push(value); }),
};
const openPolicy = read_generic_open_machine_policy(openPolicyConfig);
const openPolicyMachine = injector.get('$machine')(openPolicyConfig);
if (openPolicy[0] !== 'some' || openPolicy[1] !== openPolicyConfig.policy ||
    !openPolicyMachine.can('other', 8) || !openPolicyMachine.send('step', 0).ok ||
    openPolicyMachine.state !== 'done' ||
    JSON.stringify(openPolicyPayloads) !== JSON.stringify(['none', ['some', 0]])) {
  throw new Error('generated generic policy changed an open dictionary payload or decision');
}
const probeMachine = create_machine(injector);
const registeredMachine = injector.get('terlanMachine');
const factoryMachine = injector.get('terlanMachineFactory');
if (registeredMachine === factoryMachine ||
    JSON.stringify([machine_snapshot_view(registeredMachine), machine_snapshot_view(factoryMachine)]) !==
      JSON.stringify([['idle', 'waiting'], ['idle', 'waiting']])) {
  throw new Error('generated machine registrations changed the initial state or instance identity');
}
const machineReadouts = [
  machine_snapshot_view(probeMachine),
  machine_can_finish(probeMachine, 'denied'),
  machine_result_view(machine_send_finish(probeMachine, 'denied')),
  machine_snapshot_view(probeMachine),
  machine_can_key(probeMachine, 'Terlan payload'),
  machine_result_view(machine_send_key(probeMachine, 'Terlan payload')),
  machine_snapshot_view(probeMachine),
  machine_can_finish(probeMachine, 'wrong timing'),
  machine_result_view(machine_send_finish(probeMachine, 'wrong timing')),
];
if (JSON.stringify(machineReadouts) !== JSON.stringify([
  ['idle', 'waiting'], false, [false, 'idle', 'idle', 'guard-denied', false, true],
  ['idle', 'waiting'], true, [true, 'idle', 'done', 'transitioned', true, false],
  ['done', 'Terlan payload'], false, [false, 'done', 'done', 'missing-transition', false, true],
])) {
  throw new Error('generated machine bindings changed the event, snapshot, or result');
}
if (JSON.stringify(machine_contract_view(probeMachine)) !== JSON.stringify(['done', 'Terlan payload', 'done', 'Terlan payload'])) {
  throw new Error('generated machine contract getters returned the wrong state or data');
}
if (!machine_matches_state(probeMachine, 'done') || machine_matches_state(probeMachine, 'idle')) {
  throw new Error('generated machine state comparison returned the wrong result');
}
if (JSON.stringify(run_callable(injector)) !== JSON.stringify(['inline callable', true])
    || JSON.stringify(run_callable_without_data(injector)) !== JSON.stringify([true, true, true])
    || JSON.stringify(run_callable_qualified(injector)) !== JSON.stringify(['qualified', true])
    || JSON.stringify(run_callable_selected(injector)) !== JSON.stringify([true, true])) {
  throw new Error('direct calls to the generated machine service did not preserve the inferred contract');
}
for (const [instance, label] of [
  [create_state_inferred_machine(injector), 'inferred'],
  [injector.get('terlanInferredDirect'), 'direct'],
  [injector.get('terlanInferredFactory'), 'factory'],
  [injector.get('terlanInferredAnnotated'), 'annotated'],
  [injector.get('terlanInlineMachine'), 'inline'],
  [injector.get('terlanRoutedInlineMachine'), 'routed inline'],
  [injector.get('terlanInlineMachineFactory'), 'inline factory'],
  [injector.get('terlanInlineAnnotatedMachineFactory'), 'inline annotated factory'],
]) {
  if (JSON.stringify(step_state_inferred_machine(instance)) !== JSON.stringify([true, 'idle', 'done', label])) {
    throw new Error('the generated inferred config or event did not run for ' + label);
  }
}
for (const name of ['terlanInlineDefaultMachine', 'terlanRoutedInlineMachineFactory']) {
  const instance = injector.get(name);
  if (instance.state !== 'idle' || !instance.send('finish').ok || instance.state !== 'done') {
    throw new Error('inline machine registration did not apply the default data type for ' + name);
  }
}
for (const event of ['approve', 'continue']) {
  const instance = create_open_machine(injector, event);
  const readouts = [
    advance_open_machine(instance, 'unregistered', true),
    advance_open_machine(instance, event, false),
    advance_open_machine(instance, event, true),
    advance_open_optional_machine(create_open_optional_machine(injector, event), event, 'none'),
    advance_open_optional_machine(create_open_optional_machine(injector, event), event, ['some', false]),
    advance_with_omitted_payload(create_open_optional_machine(injector, event), event),
  ];
  if (JSON.stringify(readouts) !== JSON.stringify([
    [false, false, 'idle', 'waiting'],
    [false, false, 'idle', 'waiting'],
    [true, true, 'done', 'true'],
    [true, true, 'done', 'omitted'],
    [true, true, 'done', 'false'],
    [true, true, 'done', 'omitted'],
  ])) {
    throw new Error('the generated open event table or payload did not reach Angular');
  }
}
const scopeHost = document.createElement('div');
root.append(scopeHost);
const [attachedScope, attachedState] = create_element_scope(injector, scopeHost);
if (attachedScope !== attachedState || attachedScope !== angular.getScope(scopeHost) ||
    attachedState.heading !== 'Terlan child scope' || attachedState.enabled !== true) {
  throw new Error('generated child scope lost object identity or state');
}
attachedScope.destroy();
scopeHost.remove();
for (const [name, title, ready] of [
  ['terlanRecordModel', 'literal model', true],
  ['terlanFactoryModel', 'literal model', false],
  ['terlanAnnotatedModel', 'Terlan lifecycle works', false],
  ['terlanRoutedModel', 'routed', false],
]) {
  const received = model_snapshot(angular, name);
  if (received.title !== title || received.ready !== ready || angular.getModel(name) !== injector.get(name)) {
    throw new Error('generated model registration changed the state or proxy identity for ' + name);
  }
}
const recordModel = injector.get('terlanRecordModel');
restore_model(angular, 'terlanRecordModel', 'restored model');
const modelWrites = [];
const hostModel = {
  restore(state, options) { modelWrites.push([this === hostModel, arguments.length, state.title, options]); },
};
restore_model({getModel: () => hostModel}, 'model', 'omitted');
restore_model_with_none(hostModel, 'explicit None');
if (modelWrites.length !== 2 ||
    !modelWrites.every(([sameReceiver, arity, title, options], index) =>
      sameReceiver && arity === index + 1 &&
      title === ['omitted', 'explicit None'][index] && options === undefined)) {
  throw new Error('generated model restore changed optional argument presence or receiver');
}
if (recordModel.title !== 'restored model' || recordModel.ready !== false ||
    injector.get('terlanDictionaryModel').snapshot().title !== 'dictionary' ||
    injector.get('terlanForwardedModel').snapshot().title !== 'forwarded') {
  throw new Error('generated model operations changed record state');
}
const pendingRestore = Promise.resolve(null);
const syncTarget = { pending: pendingRestore, restore() { return this.pending; } };
const restored = restore_sync_target(syncTarget);
if (restore_sync_target({}) !== 'none' || restore_sync_target({ restore: () => null }) !== 'none' ||
    restored[0] !== 'some' || restored[1] !== pendingRestore || await restored[1] !== null) {
  throw new Error('generated model restore changed optional invocation or raw promise values');
}
const filterResult = invoke_filter(injector, 'terlanPlain', 'compiled', ' suffix');
if (filterResult[0] !== 'some' || filterResult[1] !== 'compiled suffix') {
  throw new Error('generated filter call changed the lookup or argument order');
}
const filterArguments = [];
const filterToken = Object.freeze({ value: true });
const hostFilter = (...args) => { filterArguments.push(args); return filterToken; };
hostFilter.call = () => { throw new Error('used an overridden call property'); };
if (invoke_filter_value(hostFilter, 'mixed', false) !== filterToken || filterArguments.length !== 1 ||
    filterArguments[0].length !== 2 || filterArguments[0][0] !== 'mixed' || filterArguments[0][1] !== false) {
  throw new Error('generated filter call changed mixed arguments or result identity');
}
{
  const isSome = (value, expected) => value[0] === 'some' && value[1] === expected;
  if (!isSome(call_filter(unionDirectFactory, 'mixed', false), unionFilter) ||
      call_filter(unionAnnotatedFactory, 'ignored', true) !== 'none' ||
      read_filter_annotation(unionDirectFactory) !== 'none' ||
      !isSome(read_filter_annotation(unionAnnotatedFactory), unionAnnotatedFactory) ||
      JSON.stringify(unionFactoryArgs) !== JSON.stringify([['mixed', false]])) {
    throw new Error('generated filter factory changed array identity, variadic arguments, or result identity');
  }

  const registered = injector.get('$filter');
  if (registered('terlanDirectFactory') !== unionFilter ||
      registered('terlanAnnotatedFactory')('result') !== 'typed injection result' ||
      inject_filter(injector, unionDirectFactory) !== unionFilter ||
      inject_filter(injector, unionAnnotatedFactory)('explicit') !== 'typed injection explicit' ||
      JSON.stringify(unionFactoryArgs.slice(1)) !== JSON.stringify([[], []]) ||
      JSON.stringify(unionFactoryLabels) !== JSON.stringify(['typed injection', 'typed injection'])) {
    throw new Error('Angular registration or generated injector invocation changed factory injection');
  }

  let directiveCalls = 0;
  const directive = () => { directiveCalls++; return {restrict: 'A'}; };
  const annotation = ['terlanFactoryLabel', directive];
  if (!call_directive(directive) || call_directive(annotation) ||
      read_directive_annotation(directive) !== 'none' ||
      !isSome(read_directive_annotation(annotation), annotation) || directiveCalls !== 1) {
    throw new Error('generated generic directive factory changed callable or array behavior');
  }
}
const eventButton = root.querySelector('terlan-event-probe button');
if (eventButton !== typedButton || eventButton.textContent !== 'Typed event' ||
    eventButton.getAttribute('aria-label') !== 'Generated control' || eventButton.getAttribute('data-state') !== 'ready') {
  throw new Error('programmatic properties changed the rendered button');
}
eventButton.dispatchEvent(new PointerEvent('click', { bubbles: true, pointerType: 'pen' }));
if (eventTypes.length !== 1 || eventTypes[0] !== 'pen') throw new Error('generated event properties changed the typed pointer event');
const fullscreenChange = new Event('fullscreenchange');
const fullscreenError = new Event('fullscreenerror');
fullscreenButton.dispatchEvent(fullscreenChange);
fullscreenButton.dispatchEvent(fullscreenError);
if (root.querySelector('terlan-fullscreen-probe button') !== fullscreenButton || fullscreenEvents.length !== 2 ||
    fullscreenEvents[0][0] !== fullscreenButton || fullscreenEvents[0][1] !== fullscreenChange ||
    fullscreenEvents[1][0] !== fullscreenButton || fullscreenEvents[1][1] !== fullscreenError) {
  throw new Error('a fullscreen listener lost its element receiver or event');
}
const nativeHandler = function (event) { return this === fullscreenButton && event === fullscreenChange; };
nativeHandler.call = () => { throw new Error('used an overridden call property'); };
if (call_fullscreen_handler(nativeHandler, fullscreenButton, fullscreenChange) !== true) {
  throw new Error('generated receiver invocation changed the callback result');
}
if (root.querySelector('terlan-attrs-probe button') !== attrsButton || attrsButton.getAttribute('aria-label') !== 'Reactive control') {
  throw new Error('generated attribute group changed the rendered button');
}
const probeElement = document.querySelector('terlan-probe');
const rootScope = element_scope(angular, root);
if (element_injector(angular, probeElement) !== injector || rootScope?.[0] !== 'some' || rootScope[1] !== angular.rootScope) {
  throw new Error('generated lookups changed the injector or scope identity');
}
if (element_scope(angular, document.createElement('div')) !== 'none') {
  throw new Error('generated scope lookup changed the absent result');
}
const preLink = probe_pre(directiveHooks);
if (preLink?.[0] !== 'some' || preLink[1] !== note_probe_link || probe_pre({}) !== 'none') {
  throw new Error('generated directive hooks changed callback identity or absence');
}
if (evaluate_probe(injector, {answer: 2}, {extra: 40}, undefined) !== 42) {
  throw new Error('generated parse binding changed expression inputs or result');
}
for (const markup of [
  '<span id="terlan-linked-probe" terlan-link-probe>{{terlanLinked}}</span>',
  '<span id="terlan-annotated-link" terlan-annotated-link>{{terlanAnnotated}}</span>',
  '<span id="terlan-routed-link" terlan-routed-link>{{terlanRouted}}</span>',
  '<terlan-panel></terlan-panel>',
  '<terlan-restricted-panel></terlan-restricted-panel>',
  '<terlan-labelled-panel></terlan-labelled-panel>',
  '<terlan-routed-panel></terlan-routed-panel>',
  '<span id="terlan-compiled-link" terlan-compile-probe data-probe-label="Read during compile">{{terlanCompiled}}</span>',
]) {
  const linkedProbe = link_probe(injector, rootScope[1], markup);
  root.append(...(Array.isArray(linkedProbe) ? linkedProbe : [linkedProbe]));
}
const clone = link_probe_with_clone(injector, rootScope[1], '<span id="terlan-clone-probe">Cloned by Angular</span>');
if (clone.id !== 'terlan-clone-probe' || clone !== rootScope[1].terlanClone || rootScope[1] !== rootScope[1].terlanCloneScope) {
  throw new Error('generated clone callback changed the DOM node or scope identity');
}
const model = angular.getController(document.getElementById('terlan-model-probe'), 'ngModel');
install_probe_validator(model);
if (probe_validator(model, 'terlan') !== model.validators.terlan || probe_validator(model, 'missing') !== undefined) {
  throw new Error('the generated validator map changed callback identity or absence');
}
const [classMap, classValues] = publish_probe_classes(rootScope[1]);
const [activeClass, nullClass, undefinedClass] = probe_class_flags(classMap);
if (activeClass !== true || nullClass !== null || undefinedClass !== undefined) {
  throw new Error('the generated class map changed raw property values');
}
if (classValues.length !== 4 || classValues[0] !== 'terlan-list' || classValues[1] !== classMap ||
    classValues[2] !== null || classValues[3] !== undefined) {
  throw new Error('the generated class array changed its identity or raw elements');
}
for (const value of ['terlan-single', classMap, classValues, null, undefined]) {
  const writes = [];
  const host = { value, read: () => value, write: input => writes.push(input) };
  if (pass_class_value(host) !== value || writes.length !== 1 || writes[0] !== value) {
    throw new Error('the generated class alias changed a raw JavaScript value');
  }
}
const validator = value => value === 'valid';
if (!invoke_probe_validator(validator, 'valid') || invoke_probe_validator(validator, 7)) {
  throw new Error('the generated callback type changed direct invocation');
}
const listenerCalls = [];
if (!invoke_probe_listener((...args) => { listenerCalls.push(args); })
    || listenerCalls.length !== 1 || listenerCalls[0][0] !== true || listenerCalls[0][1] !== undefined) {
  throw new Error('a void listener did not produce Unit after one call');
}
const modelParser = text => text.length ? text : undefined;
if (parse_probe_model(modelParser, '') !== undefined || parse_probe_model(modelParser, 'none') !== 'none') {
  throw new Error('the model parser changed its JavaScript result');
}
const watched = [];
set_probe_value(rootScope[1], 'initial');
const watchCleanup = watch_probe_value(rootScope[1], (value, target) => {
  if (!target || typeof target !== 'object') throw new Error('the watch listener lost its source target');
  watched.push(value);
});
if (watchCleanup?.[0] !== 'some' || watched.join(',') !== 'initial' || read_probe_value(rootScope[1]) !== 'none') {
  throw new Error('generated watch changed its listener or optional return');
}
set_probe_value(rootScope[1], 'updated');
await new Promise(resolve => setTimeout(resolve, 0));
if (watched.join(',') !== 'initial,updated' || !stop_probe_listener(watchCleanup[1])) {
  throw new Error('generated watch lost its update or cleanup effect');
}
set_probe_value(rootScope[1], 'after cleanup');
await new Promise(resolve => setTimeout(resolve, 0));
if (watched.join(',') !== 'initial,updated') throw new Error('the generated cleanup left the watcher active');
const childScope = new_probe_scope(rootScope[1]);
const key = Symbol('probe');
const otherKey = Symbol('probe');
if (read_probe_indexes(childScope, key).some(value => value !== undefined)
    || write_probe_indexes(childScope, key, true) !== 'unit'
    || !read_probe_indexes(childScope, key).every(value => value === true)
    || read_probe_indexes(childScope, otherKey)[2] !== undefined
    || childScope['23'] !== true || childScope.probeIndex !== true) {
  throw new Error('generated index access changed key identity or bypassed the scope proxy');
}
const seenEvents = [];
const stopRoot = on_probe_event(rootScope[1], args => seenEvents.push(['root', args]));
const stopChild = on_probe_event(childScope, args => seenEvents.push(['child', args]));
const payload = ['event payload', { id: 7 }, false];
const emitted = emit_probe_event(childScope, payload);
const broadcast = broadcast_probe_event(rootScope[1], payload);
const scopeHandler = childScope._handler;
if (read_probe_event_target(emitted, scopeHandler, childScope, 'probeIndex') !== true ||
    read_probe_event_target(emitted, scopeHandler, childScope, 23) !== true ||
    read_probe_event_target(emitted, scopeHandler, childScope, key) !== true ||
    read_probe_event_target(emitted, scopeHandler, childScope, otherKey) !== undefined) {
  throw new Error('the generated scope-target getter changed key identity');
}
const targetUpdate = update_probe_event_target(emitted, scopeHandler, childScope, 'updated target');
if (targetUpdate[0] !== true || targetUpdate[1] !== 'updated target' || targetUpdate[2] !== true ||
    targetUpdate[3] !== false || Object.hasOwn(emitted.targetScope, 'terlanScopeTarget')) {
  throw new Error('the generated scope-target operations changed the event target or current scope');
}
if (seenEvents.map(([scope]) => scope).join(',') !== 'child,root,root,child') {
  throw new Error('generated emit or broadcast changed the propagation order');
}
for (const [index, [, args]] of seenEvents.entries()) {
  const event = index < 2 ? emitted : broadcast;
  if (args.length !== payload.length + 1 || args[0] !== event || event.name !== 'probePulse'
      || !payload.every((value, slot) => args[slot + 1] === value)) {
    throw new Error('generated scope listener changed the event or payload');
  }
}
if (!stop_probe_listener(stopChild) || !stop_probe_listener(stopRoot)) {
  throw new Error('scope event cleanup did not return Unit');
}
emit_probe_event(childScope, []);
if (seenEvents.length !== 4) throw new Error('scope event cleanup left a listener active');
if (element_attribute(angular, probeElement, 'probeInput') !== 'Initial' || element_attribute(angular, probeElement, 'missingAttribute') !== '') {
  throw new Error('generated normalized attribute lookup changed present or absent values');
}
if (renderedHost !== document.querySelector('terlan-view-probe') || renderedHost.querySelector('strong') !== viewNode) {
  throw new Error('programmatic view changed host or child node identity');
}
if (defaultViewHost.textContent !== defaultViewHost.localName) {
  throw new Error('the generated view callback did not render the host element name');
}
if (!has_probe_route(injector)) throw new Error('route registration was not visible in the state registry');
const registry = injector.get('$stateRegistry');
for (const name of [openRouteName, ...[...openRouteForest, appendedRoute, ...appendedForest].map(route => route.name)]) {
  if (registry.getState(name)?.name !== name) throw new Error('open route was not registered: ' + name);
}
const registryChanges = [];
const stopRegistryChanges = watch_state_changes(registry, (event, states) => {
  registryChanges.push([event, states.map(state_name)]);
});
registry.register({name: 'terlanRegistryProbe'});
registry.deregister('terlanRegistryProbe');
stopRegistryChanges();
registry.register({name: 'terlanRegistryAfterCleanup'});
registry.deregister('terlanRegistryAfterCleanup');
if (JSON.stringify(registryChanges) !== JSON.stringify([
  ['registered', ['terlanRegistryProbe']],
  ['deregistered', ['terlanRegistryProbe']],
])) {
  throw new Error('the generated state registry callback changed an event or lost its cleanup');
}
const routeParams = { id: 44 };
const routeContract = make_probe_route_contract(routeParams);
const routeMap = probe_route_map(routeContract);
const [params, resolves] = probe_route_fields(routeContract);
if (routeContract.params !== routeParams || Object.hasOwn(routeContract, 'resolves')
    || routeMap.terlanProbeRoute !== routeContract
    || lookup_probe_route(routeMap, 'terlanProbeRoute') !== routeContract
    || lookup_probe_route(routeMap, 'missing') !== undefined
    || params?.[0] !== 'some' || params[1] !== routeParams || resolves !== 'none') {
  throw new Error('generated route records changed identity or optional fields');
}
if (!has_cached_probe_template(injector)) throw new Error('typed template cache lookup lost the route template');
if (probe_state_label(injector) !== 'Terlan lifecycle works') throw new Error('typed custom injector lookup lost the service value');
const http = injector.get('$http');
if (lookup_custom_service(injector, 'probeLabel') !== 'Terlan lifecycle works' ||
    lookup_http_service(injector, '$http') !== http ||
    lookup_known_service(injector, '$http') !== http ||
    lookup_known_service(injector, 'probeLabel') !== 'Terlan lifecycle works' ||
    dictionary_name(injector, 'probeLabel') !== 'Terlan lifecycle works' ||
    dictionary_literal(injector) !== 'Terlan lifecycle works' ||
    dictionary_either(injector, 'probeLabel') !== 'Terlan lifecycle works' ||
    dictionary_either(injector, '$http') !== http ||
    dictionary_module_name(injector, 'probeDictionaryModule') !== app.name ||
    generic_labels(injector, 'probeFunctionProvider').join('|') !== 'Terlan callback|Terlan callback|Terlan callback' ||
    refined_http(injector) !== http ||
    refined_http_base(injector) !== http ||
    refined_http_tag(injector, '$http') !== 'extended HTTP service' ||
    lookup_storage_label(injector, 'local') !== 'local storage' ||
    lookup_storage_label(injector, 'session') !== 'session storage') {
  throw new Error('a typed injector key changed the resolved service');
}
if (explicit_http(injector) !== http ||
    explicit_widened(injector) !== false ||
    explicit_dictionary(injector) !== false ||
    explicit_service_fallback(injector, 'probeExplicitHttp') !== http ||
    explicit_inapplicable_key(injector) !== 'probeExplicitEnabled' ||
    explicit_module(injector) !== app.name) {
  throw new Error('an explicit injector type argument changed the resolved service');
}
let suppliedKeyReads = 0;
const suppliedModuleName = supplied_module_name(injector, () => {
  suppliedKeyReads++;
  return 'probeDictionaryModule';
});
if (qualified_module_name(injector, 'probeDictionaryModule') !== app.name ||
    imported_module_name(injector, 'probeDictionaryModule') !== app.name ||
    suppliedModuleName !== app.name || suppliedKeyReads !== 1 ||
    qualified_http(injector) !== http) {
  throw new Error('a qualified or selected injector call changed the service or key evaluation');
}
if (read_optional(injector) !== undefined || read_present(injector) !== 'present' ||
    read_either(injector, 'probeMaybe') !== undefined || read_either(injector, 'probeOptionalFlag') !== false ||
    read_common(injector) !== 'shared') {
  throw new Error('typed optional injector keys changed the JavaScript service values');
}
let missingService;
try {
  read_absent(injector);
} catch (error) {
  missingService = String(error).includes('probeMaybeMissing');
}
if (!missingService) throw new Error('optional injector lookup changed the unregistered service error');
const builtinLookups = [
  ...optional_builtin(injector, '$http'), undefined_builtin(injector), nullable_builtin(injector),
  union_builtin(injector), mixed_builtin(injector),
];
if (builtinLookups.some((service) => service !== http || service.probeTag !== 'extended HTTP service' || !service.probeFlag)) {
  throw new Error('typed built-in service intersections changed the JavaScript service');
}
const nullishCalls = [];
const nullishHost = {
  requiredNull(value) { nullishCalls.push(this === nullishHost && value === null); return value; },
  requiredUndefined(value) { nullishCalls.push(this === nullishHost && value === undefined); return value; },
  echo(value) { nullishCalls.push(this === nullishHost); return value; },
  optionalNull(value) { nullishCalls.push(this === nullishHost); return value; },
};
if (null_service(injector) !== null || undefined_service(injector) !== undefined ||
    optional_service(injector) !== null || required_null(nullishHost) !== null ||
    required_undefined(nullishHost) !== undefined || echo_nullish(nullishHost, null) !== null ||
    echo_nullish(nullishHost, undefined) !== undefined || omitted_null(nullishHost) !== undefined ||
    explicit_null(nullishHost) !== null || nullishCalls.length !== 6 || !nullishCalls.every(Boolean)) {
  throw new Error('generated nullish-only types changed a value or its receiver');
}
if (local_state_label(injector) !== 'Terlan lifecycle works') throw new Error('Terlan service map changed the registered state');
const lookup = {
  values: { label: 'typed lookup', enabled: true },
  readField(key) { return this.values[key]; },
};
const [lookupLabel, lookupEnabled] = probe_lookup_fields(lookup);
if (lookupLabel !== 'typed lookup' || lookupEnabled !== true) {
  throw new Error('closed typed lookup changed the method receiver or key');
}
const [genericLookupLabel, genericLookupEnabled] = probe_generic_lookup_fields(lookup);
if (genericLookupLabel !== 'typed lookup' || genericLookupEnabled !== true) {
  throw new Error('generic typed lookup changed the method receiver or key');
}
if (!has_nested_probe_route(injector) || !has_aux_probe_route(injector)) throw new Error('generated routes did not register');
if (!has_projected_route(injector)) throw new Error('typed dependency route did not register');
const state = injector.get('$state');
for (const [enabled, encoded] of [[true, 'yes'], [false, 'no']]) {
  const href = state.href('typedTree.details', { id: 44, enabled, label: 'active' });
  if (!href?.includes('/details/44/' + encoded + '/active')) {
    throw new Error('Terlan route encoder produced an unexpected URL: ' + href);
  }
}
if (injector !== angular.currentInjector || injector_service(injector) !== injector || !has_service(injector, 'probeState')) {
  throw new Error('bootstrap injector identity changed');
}
if (injector.get('probeCallback').label !== 'Terlan callback' || !(injector.get('probeConstructed') instanceof ProbeConstructed)) {
  throw new Error('service registration changed the callback or constructor');
}
const injectableLabel = injector.get('probeLabel');
if (injector.get('probeInjectableCallback').label !== injectableLabel ||
    injector.get('probeInjectableConstructor').label !== injectableLabel ||
    injector.get('probeInjectableVariadic').label !== injectableLabel ||
    injector.get('probeInjectableClass').label !== injectableLabel) {
  throw new Error('Angular injected different values through generated Injectable bindings');
}
if (injector.get('probeObjectProvider') !== 'Terlan lifecycle works'
    || injector.get('probeFunctionProvider').label !== 'Terlan callback'
    || injector.get('probeConstructorProvider') !== 'JavaScript provider') {
  throw new Error('generated provider registration changed an injected result');
}
if (injector.get('probeRoutedCallback').label !== 'Terlan callback') throw new Error('projected service is missing from the injector');
const standaloneRuntime = new AngularRuntime(true);
create_dependency(standaloneRuntime);
const standaloneApp = create_app(standaloneRuntime);
register_callback(standaloneApp);
let configured = 0;
const standalone = start_injector(standaloneRuntime, module_name(standaloneApp), () => { configured += 1; });
if (configured !== 1 || standalone === injector || !has_service(standalone, 'probeCallback')) {
  throw new Error('standalone injector did not load its modules');
}
let connection;
let registeredConnection;
async function readEventBus(bus) {
  const topic = 'terlan-event-fixture';
  const context = {label: 'bound listener'};
  const payload = {label: 'event payload'};
  const observed = {plain: [], once: [], bound: [], boundOnce: []};
  const receive = (key, expected) => (receiver, args) => {
    const [first, ...rest] = args;
    observed[key].push([receiver === expected, args.length ? first === payload : null, rest]);
    return payload;
  };
  const plain = subscribe(bus, topic, receive('plain', undefined));
  subscribe_once(bus, topic, receive('once', undefined));
  subscribe_once_with_context(bus, topic, context, receive('boundOnce', context));
  const [bound, stop] = subscribe_with_context(bus, topic, context, receive('bound', context));
  const direct = call_with_context(bound, context, []) === payload;
  const first = publish(bus, topic, [payload, false, true]);
  await new Promise((resolve) => setTimeout(resolve, 0));
  const second = publish(bus, topic, []);
  await new Promise((resolve) => setTimeout(resolve, 0));
  const removals = [unsubscribe(bus, topic, plain), unsubscribe(bus, topic, plain), stop(), stop()];
  const separateTopic = 'terlan-context-unsubscribe';
  const [separate] = subscribe_with_context(bus, separateTopic, context, receive('bound', context));
  const contextualRemovals = [
    unsubscribe_with_context(bus, separateTopic, separate, {...context}),
    unsubscribe_with_context(bus, separateTopic, separate, context),
    unsubscribe_with_context(bus, separateTopic, separate, context),
  ];
  return { direct, observed, removals, contextualRemovals, publications: [first, second, publish(bus, topic, [])] };
}
window.probe = {
  events,
  changes,
  appComponentEvents,
  realtimeSwapMessage: () => {
    const message = text_swap_message('<em>Typed realtime swap</em>');
    const swap = read_swap(message);
    if (swap[0] !== 'some' || swap[1] !== 'textContent' || read_swap({}) !== 'none' ||
        message.target !== '#terlan-swap-target' || Object.hasOwn(message, 'data')) {
      throw new Error('generated realtime protocol bindings changed the swap value or payload shape');
    }
    document.getElementById('terlan-swap-trigger').addEventListener('ng:sse:swapped', event => {
      event.detail.source.close();
    }, { once: true });
    return message;
  },
  appComponentScopeMatches: () => {
    const [scope, state] = element_scope_views(appComponentHost);
    return scope === state && scope === appComponentHost.scope && state.heading === 'Terlan custom element';
  },
  moduleName: module_name(app),
  setProbePhase: (phase) => { angular.rootScope.probePhase = phase; },
  setProbeItems: (items) => { angular.rootScope.probeItems = items; },
  keyedViewNodes,
  readHttp: async () => ({
    actual: probe_response_summary(await request_probe_response(injector)),
    expected: expected_probe_response(),
  }),
  readEventBus: () => readEventBus(injector.get('$eventBus')),
  readBrowserOptions: async () => {
    const originalFetch = window.fetch;
    let fetchCredentials;
    window.fetch = function(input, options) {
      fetchCredentials = options?.credentials ?? input?.credentials;
      return originalFetch.call(this, input, options);
    };
    try {
      const expires = new Date('2035-01-01');
      const expiry = read_cookie_expires({expires});
      const response = await request_without_credentials(injector, '/probe-http');
      return [expiry[1] === expires, read_cookie_expires({}), request_credentials(response), fetchCredentials];
    } finally {
      window.fetch = originalFetch;
    }
  },
  readCredentialOrder: async () => {
    const {
      applySecurityConfiguration, createSecurityPolicy, createSecurityRuntimeConfiguration,
    } = await import('/runtime/services/security/security.js');
    const settings = credential_settings();
    const check = () => {
      const configuration = createSecurityRuntimeConfiguration();
      applySecurityConfiguration(configuration, {credentials: settings});
      return createSecurityPolicy(configuration, () => location.href).check({
        operation: 'request', transport: 'http', method: 'GET', url: 'https://terlan.test/',
      });
    };
    const cookieOrder = credential_order(settings);
    const cookieFirst = check();
    set_bearer_first(settings);
    const bearerOrder = credential_order(settings);
    const bearerFirst = check();
    const sameArray = bearerOrder[1] === settings.order;
    clear_credential_order(settings);
    return [cookieOrder, cookieFirst, bearerOrder, bearerFirst, sameArray, credential_order(settings)];
  },
  readSecurityPolicy: async () => {
    const request = request_with_credentials(location.href);
    const navigation = {
      operation: 'navigation',
      to: {params: {id: '42'}},
      routePolicy: {authenticated: true, permissions: [], redirectTo: 'login', states: []},
    };
    const admitted = {...navigation, routePolicy: {...navigation.routePolicy, public: true}};
    const sync = check_request(injector, request);
    const promise = check_navigation(injector, navigation);
    const unionSync = check_context(injector, request);
    const unionAsync = check_context(injector, admitted);
    return [
      [sync instanceof Promise, promise instanceof Promise, unionSync instanceof Promise, unionAsync instanceof Promise],
      decision_summary(sync),
      decision_summary(await promise),
      decision_summary(unionSync),
      decision_summary(await unionAsync),
      decision_summary({type: 'allow', meta: {source: 'fixture'}}),
      target_summary(navigation),
      target_summary({...navigation, to: {name: 'detail'}}),
      target_summary({...navigation, to: {params: {}}}),
    ];
  },
  readRest: async () => {
    const task = { title: 'Inline cached task', done: false };
    let stored;
    await cache_task({
      async set(key, response) {
        if (key !== 'inline-task') throw new Error('inline cache changed the key');
        stored = response;
      },
    }, 'inline-task', task);
    if (stored?.data !== task) throw new Error('inline cache replaced the payload');
    const cache = new Map();
    const network = new HttpRestBackend(injector.get('$http'));
    const backend = new CachedRestBackend({ network, cache, strategy: 'cache-first' });
    const networkResponse = rest_probe_summary(await request_rest_probe(backend));
    const cachedResponse = rest_probe_summary(await request_rest_probe(backend));
    cache.set(cache.keys().next().value, { data: 'Cached body only' });
    const bodyOnly = rest_probe_summary(await request_rest_probe(backend));
    const uncachedResponse = rest_probe_summary(await request_rest_probe(network));
    return [networkResponse, cachedResponse, bodyOnly, uncachedResponse];
  },
  updateRest: async () => {
    const service = task_service(injector);
    return [
      await rename_rest_task(service, '42', 'Renamed task'),
      await forward_rest_patch(service, '42', {done: true}),
      await empty_rest_patch(service, 'absent'),
    ];
  },
  visitNested: (id, enabled, label, highlight) => visit_nested_probe_route(injector, id, enabled, label, highlight),
  visitProjected: (id) => visit_projected_route(injector, id),
  projectedId: () => state.params.id,
  visitTypedLazy: async (id) => {
    await state.go('projectedRoute.lazy', {id});
    return state.current.name;
  },
  nestedParams: () => {
    const name = state.current?.name;
    const label = name === 'typedTree.details' ? route_label_text(state.params.label) : undefined;
    return [name, state.params.id, state.params.enabled, label, state.params.highlight];
  },
  verifyRouterHooks: async () => {
    const allowed = 'terlanHookAllowed';
    const blocked = 'terlanHookBlocked';
    const allowedState = registry.register({ name: allowed, template: '<p>Allowed</p>' });
    registry.register({ name: blocked, template: '<p>Blocked</p>' });
    const transitions = transition_service(injector);
    if (transitions !== injector.get('$transitions')) {
      throw new Error('generated transition service lookup changed injector identity');
    }
    const attempted = [];
    const entered = [];
    const nativeEntries = [];
    const destinationMatch = to_criteria(blocked);
    const criteria = entering_criteria(allowed);
    if (destinationMatch.to !== blocked || criteria.entering !== allowed ||
        Object.keys(destinationMatch).length !== 1 || Object.keys(criteria).length !== 1) {
      throw new Error('generated transition criteria changed the matched or absent fields');
    }
    const stopGuard = on_transition(transitions, destinationMatch, transition => {
      attempted.push(destination_name(transition));
      return false;
    });
    const stopNative = transitions.onEnter(criteria, (_, destination) => {
      nativeEntries.push(destination);
      return true;
    });
    const stopObserver = on_destination(transitions, criteria, (_, destination) => {
      entered.push([destination, hook_state_name(destination)]);
      return true;
    });
    const navigate = name => state.go(name, {}, { location: false });
    await navigate(allowed);
    try { await navigate(blocked); } catch {}
    if (state.current.name !== allowed || attempted.length !== 1 || attempted[0] !== blocked ||
        entered.length !== 1 || nativeEntries.length !== 1 ||
        entered[0][0] !== nativeEntries[0] || entered[0][1] !== allowed) {
      throw new Error('generated transition hooks changed the matched route, cancellation, or state identity');
    }
    if (stopGuard() !== 'unit' || stopObserver() !== 'unit') {
      throw new Error('generated transition cleanup did not return Terlan Unit');
    }
    await navigate(blocked);
    if (state.current.name !== blocked) throw new Error('a deregistered hook still blocked its route');
    await navigate(allowed);
    stopNative();
    if (attempted.length !== 1 || entered.length !== 1 || nativeEntries.length !== 2) {
      throw new Error('generated transition cleanup left a hook active');
    }

    const target = redirect_target(allowed);
    const readName = redirect_target_name(target);
    if (Object.keys(target).join() !== 'state' || target.state !== allowed ||
        readName[0] !== 'some' || readName[1] !== allowed) {
      throw new Error('generated redirect target changed the state or omitted params field');
    }
    let redirectCalls = 0;
    const redirect = async () => {
      redirectCalls++;
      return target;
    };
    const redirectState = registry.register({ name: 'terlanRedirectRecord', redirectTo: redirect });
    if (!has_redirect(redirectState) || has_redirect(allowedState)) {
      throw new Error('generated redirect getter changed presence');
    }
    registry.register({ name: 'terlanRedirectName', redirectTo: redirect_name(blocked) });
    registry.register({ name: 'terlanRedirectUnchanged', redirectTo: no_redirect });
    for (const [from, to] of [
      ['terlanRedirectRecord', allowed],
      ['terlanRedirectName', blocked],
      ['terlanRedirectUnchanged', 'terlanRedirectUnchanged'],
    ]) {
      await navigate(from);
      if (state.current.name !== to) throw new Error('generated redirect result changed the destination');
    }
    if (redirectCalls !== 1) throw new Error('the generated redirect record was not used exactly once');
  },
  verifyDefaultRouting: async () => {
    const name = 'terlanDefaultRoute';
    registry.register({ name, url: '/terlan-default-route', template: '<p>Default route visited</p>' });
    const router = default_state(injector);
    if (router !== state) throw new Error('generated default route binding changed injector identity');
    const before = state.current?.name;
    const href = route_href(router, name);
    if (href[0] !== 'some' || !href[1].includes('/terlan-default-route')) {
      throw new Error('generated route href changed the URL');
    }
    await prefetch_default(router, name);
    if (state.current?.name !== before) throw new Error('prefetch navigated');
    const pending = Promise.resolve(undefined);
    if (navigate_default({ go: () => pending }, name) !== pending) {
      throw new Error('generated promise view replaced the host value');
    }
    await navigate_default(router, name);
    if (state.current.name !== name) throw new Error('generated navigation did not run');
  },
  verifyTypedRouting: async () => {
    registry.register({ name: 'typedDetails', url: '/typed-details/{itemId}', template: '<p>Typed route visited</p>' });
    registry.register({ name: 'typedFilter', url: '/typed-filter?term' });
    registry.register({ name: 'typedHome', url: '/typed-home', template: '<p>Typed home visited</p>' });
    const router = typed_state(injector);
    if (router !== state) throw new Error('generated typed injector lookup changed the state service');
    const home = router.getState('typedHome');
    if (home?.name !== 'typedHome') throw new Error('the typed home declaration is missing');
    const calls = [];
    const host = {
      href(name, params, options) {
        if (this !== host) throw new Error('typed href changed the JavaScript receiver');
        calls.push([name, arguments.length, params?.itemId, options, params]);
        return '/host';
      },
    };
    href_without_filter(host);
    href_details(host, 'omitted');
    href_details_explicit_option(host, 'explicit');
    if (calls.length !== 3
        || calls[0][0] !== 'typedFilter' || calls[0][1] !== 1
        || calls[1][0] !== 'typedDetails' || calls[1][1] !== 2 || calls[1][2] !== 'omitted'
        || calls[2][0] !== 'typedDetails' || calls[2][1] !== 3 || calls[2][2] !== 'explicit'
        || calls[2][3] !== undefined) {
      throw new Error('typed href changed which arguments reach JavaScript');
    }
    calls.length = 0;
    href_open_home(host);
    href_open_details(host, 'omitted');
    href_open_details_with_option(host, 'explicit');
    if (calls.length !== 3
        || calls[0][0] !== 'typedHome' || calls[0][1] !== 1
        || calls[1][0] !== 'typedDetails' || calls[1][1] !== 2 || calls[1][2] !== 'omitted'
        || calls[2][0] !== 'typedDetails' || calls[2][1] !== 3 || calls[2][2] !== 'explicit'
        || calls[2][3] !== undefined) {
      throw new Error('indexed href changed which arguments reach JavaScript');
    }
    calls.length = 0;
    href_by_declaration(host, home);
    if (calls.length !== 1 || calls[0][0] !== home || calls[0][1] !== 1) {
      throw new Error('href by declaration changed the state object or argument count');
    }
    calls.length = 0;
    const emptyParams = {};
    href_open_home_absolute(host, 'none');
    href_open_home_absolute(host, ['some', emptyParams]);
    if (calls.length !== 2 || calls.some(call =>
        call[0] !== 'typedHome' || call[1] !== 3 || call[3]?.absolute !== true) ||
        calls[0][4] !== undefined || calls[1][4] !== emptyParams) {
      throw new Error('typed href changed the params slot or supplied options');
    }
    const absoluteHome = href_open_home_absolute(router, 'none');
    if (absoluteHome[0] !== 'some' || !absoluteHome[1].startsWith(window.location.origin) ||
        !absoluteHome[1].endsWith('/typed-home')) {
      throw new Error('typed href did not use the supplied options');
    }
    for (const [params, expected] of [
      ['none', '/typed-filter'],
      [['some', {term: 'active'}], '/typed-filter?term=active'],
    ]) {
      const href = href_open_filter_absolute(router, params);
      if (href[0] !== 'some' || !href[1].startsWith(window.location.origin) || !href[1].endsWith(expected)) {
        throw new Error('typed href did not preserve the optional query and options');
      }
    }
    for (const [href, expected] of [
      [href_by_declaration(router, home), '/typed-home'],
      [href_open_home(router), '/typed-home'],
      [href_open_details(router, 'id-43'), '/typed-details/id-43'],
      [href_details(router, 'id-42'), '/typed-details/id-42'],
      [href_filter(router, ['some', 'active']), '/typed-filter?term=active'],
      [href_filter(router, 'none'), '/typed-filter'],
      [href_without_filter(router), '/typed-filter'],
      [href_home(router), '/typed-home'],
      [href_computed(state, 17), '/projected-route/17'],
    ]) {
      if (href[0] !== 'some' || !href[1].endsWith(expected)) {
        throw new Error('generated typed href differs from ' + expected + ': ' + JSON.stringify(href));
      }
    }
    await go_by_declaration(router, home);
    if (state.current?.name !== 'typedHome') throw new Error('navigation by declaration did not run');
    await prefetch_details(router, 'id-42');
    if (state.current?.name !== 'typedHome') throw new Error('typed prefetch navigated');
    let routeContract;
    const removeHook = transition_service(injector).onSuccess({}, transition => {
      routeContract = {from: transition.from().name, to: transition.to().name};
    });
    try {
      await go_details(router, 'id-42');
    } finally {
      removeHook();
    }
    if (state.current?.name !== 'typedDetails' || state.params.itemId !== 'id-42') {
      throw new Error('generated typed navigation changed the route or parameter');
    }
    const [from, to] = route_endpoints(routeContract);
    if (from !== 'typedHome' || to !== 'typedDetails' ||
        select_home(routeContract) !== 'typedHome' || routeContract.to !== 'typedHome') {
      throw new Error('generated transition route contract changed the endpoint values');
    }
    await prefetch_by_declaration(router, home);
    if (state.current?.name !== 'typedDetails') throw new Error('prefetch by declaration navigated');
  },
  verifyOpenTypedRouting: async () => {
    const router = typed_state(injector);
    registry.register({ name: 'product', url: '/products/{id:int}?term' });
    const product = href_product(state, 42);
    if (product[0] !== 'some' || !product[1].endsWith('/products/42') ||
        product_params(42).id !== 42 || product_title({title: 'Product'}) !== 'Product' ||
        review_params(true).verified !== true || flag_value(flag_params(false)) !== false ||
        derived_score({score: 42}) !== 42) {
      throw new Error('generated RoutesOf changed a route key, parameter, or resolve');
    }
    if (route_product_id({product: {params: product_params(42)}}) !== 42 ||
        product_id(product_params(42)) !== 42 ||
        product_term(product_params(42)) !== undefined ||
        product_term({id: 42, term: 'books'}) !== 'books' ||
        product_term(Object.create({id: 42, term: 'books'})) !== 'books' ||
        home_param({}, 'unavailable') !== undefined ||
        home_param({}, 'toString') !== undefined ||
        search_param(Object.create({inherited: 'outside the dictionary'}), 'inherited') !== undefined ||
        search_param({toString: 'own entry'}, 'toString') !== 'own entry') {
      throw new Error('generated route index changed a required or optional field');
    }
    const routes = {product: {params: product_params(42), resolves: {title: 'Product'}}};
    const replacement = {params: product_params(43), resolves: {title: 'Replacement'}};
    const shared = {params: {id: 44, verified: true}, resolves: {title: 'Shared'}};
    if (replace_product(routes, replacement) !== 'unit' || routes.product !== replacement ||
        replace_selected(routes, 'product.reviews', shared) !== 'unit' ||
        routes['product.reviews'] !== shared || route_product_id(routes) !== 43) {
      throw new Error('generated route write changed the key, entry identity, or result');
    }
    const params = {locked: 'fixed', edit: 'previous'};
    const values = {};
    const originalPrototype = Object.getPrototypeOf(values);
    if (read_locked(params) !== 'fixed' || write_edit(params, 'updated') !== 'unit' ||
        params.edit !== 'updated' || params.locked !== 'fixed' ||
        write_resolve(values, '__proto__', 'own entry') !== 'unit' ||
        !Object.hasOwn(values, '__proto__') || Object.getPrototypeOf(values) !== originalPrototype ||
        read_frozen_resolve(Object.freeze(values), '__proto__') !== 'own entry') {
      throw new Error('generated parameter or resolve access changed the declared field');
    }
    if (detail_payload('id-42').itemId !== 'id-42' || filter_payload('search').term !== 'search') {
      throw new Error('generated route parameter union changed a payload');
    }
    if (open_route_score({score: 42}) !== 42) {
      throw new Error('generated resolve projection changed the score');
    }
    await prefetch_open_home(router);
    await prefetch_open_home_with_options(router);
    await prefetch_open_details(router, 'id-43');
    if (state.current?.name !== 'typedDetails' || state.params.itemId !== 'id-42') {
      throw new Error('indexed prefetch navigated');
    }
    await go_open_details(router, 'id-43');
    if (state.current?.name !== 'typedDetails' || state.params.itemId !== 'id-43') {
      throw new Error('indexed navigation changed the route or parameter');
    }
    await go_open_home(router);
    if (state.current?.name !== 'typedHome') {
      throw new Error('indexed navigation with omitted params did not reach the route');
    }
    await go_open_details(router, 'id-43');
    const currentUrl = window.location.href;
    await go_open_home_with_options(router);
    if (state.current?.name !== 'typedHome' || window.location.href !== currentUrl) {
      throw new Error('typed navigation did not preserve the URL when location was disabled');
    }
    const ownUrl = own_route_url(state, 42);
    if (ownUrl[0] !== 'some' || !ownUrl[1].endsWith('/own/42')) {
      throw new Error('the Terlan-authored route changed its parameter encoding');
    }
    await state.go('terlanOwnRoute', {id: 42});
    if (state.current?.name !== 'terlanOwnRoute' || state.params.id !== 42) {
      throw new Error('Angular did not enter the route declared in Terlan');
    }
    const [east, west] = route_forest_urls(state, 42, true);
    if (east[0] !== 'some' || !east[1].endsWith('/east/42') ||
        west[0] !== 'some' || !west[1].includes('/west/')) {
      throw new Error('the inline route forest changed its parameter encoding');
    }
    let inspectedTransition = false;
    const removeTransitionProbe = injector.get('$transitions').onBefore({to: 'west'}, transition => {
      if (from_params(transition).id !== 42 ||
          broad_params(transition, 'from').id !== 42 ||
          to_params(transition).flag !== true ||
          default_params(transition).flag !== true) {
        throw new Error('typed transition parameters changed the source or destination');
      }
      if (from_key(transition, 'from').id !== 42 ||
          to_key(transition, 'to').flag !== true ||
          mixed_key(transition, 'from').id !== 42 ||
          mixed_key(transition, 'to').flag !== true) {
        throw new Error('a typed selector changed the transition parameters');
      }
      const evaluation = [];
      const computed = computed_key(
        () => { evaluation.push('transition'); return transition; },
        () => { evaluation.push('selector'); return 'from'; },
      );
      if (computed.id !== 42 || evaluation.join(',') !== 'transition,selector') {
        throw new Error('a computed selector changed argument evaluation');
      }
      inspectedTransition = true;
    });
    try {
      await state.go('west', {flag: true});
    } finally {
      removeTransitionProbe();
    }
    if (!inspectedTransition) throw new Error('Angular did not run the typed transition probe');
    await go_open_home(router);
  },
  verifyEventPolicy: async () => {
    const target = files_capability();
    if (target !== 'files' || !Object.hasOwn(nativeCapabilities, target)) {
      throw new Error('generated capability key differs from the Angular runtime');
    }
    const bus = injector.get('$eventBus');
    const delivered = [];
    const stopBlocked = bus.subscribe('policy-blocked', arg => delivered.push(arg));
    const stopAllowed = bus.subscribe('policy-allowed', arg => delivered.push(arg));
    try {
      install_policy(bus);
      bus.publish('policy-blocked', 'blocked');
      bus.publish('policy-allowed', 'allowed');
      await new Promise(resolve => setTimeout(resolve, 0));
      if (delivered.length !== 1 || delivered[0] !== 'allowed') {
        throw new Error('Angular ignored the generated delivery policy');
      }
      reset_policy(bus);
      bus.publish('policy-blocked', 'restored');
      await new Promise(resolve => setTimeout(resolve, 0));
      if (delivered.length !== 2 || delivered[1] !== 'restored') {
        throw new Error('generated policy reset failed');
      }
    } finally {
      reset_policy(bus);
      stopBlocked();
      stopAllowed();
    }
  },
  verifyOptionalRecords: async () => {
    const headers = Object.freeze({ authorization: 'fixture' });
    const upload = { headers };
    const headerView = upload_headers(upload);
    const presentHeader = read_upload_header(upload, 'authorization');
    const missingHeader = read_upload_header(upload, 'missing');
    if (headerView[0] !== 'some' || headerView[1] !== headers || upload_headers({}) !== 'none' ||
        presentHeader[0] !== 'some' || presentHeader[1] !== 'fixture' ||
        missingHeader[0] !== 'some' || missingHeader[1] !== undefined ||
        read_upload_header({}, 'authorization') !== 'none') {
      throw new Error('generated readonly dictionaries changed property absence, lookup, or identity');
    }
    const originalEnvironment = window.angularNativeEnvironment;
    const methods = Object.freeze(['upload', 'get']);
    window.angularNativeEnvironment = { capabilities: Object.freeze({ files: methods }) };
    const nativeService = createNativeService(window);
    try {
      if (read_native_capability(nativeService, 'files') !== methods ||
          read_native_capability(nativeService, 'missing') !== undefined) {
        throw new Error('generated native capabilities changed lookup or identity');
      }
    } finally {
      nativeService.dispose();
      window.angularNativeEnvironment = originalEnvironment;
    }
    const details = { retryable: true };
    const error = native_error_record('busy', 'Native request failed', details);
    const structured = native_reply_error({ id: '1', ok: false, error });
    const [code, message, diagnostic] = native_error_fields(error);
    if (structured[0] !== 'some' || structured[1] !== error || code !== 'busy' ||
        message !== 'Native request failed' || diagnostic[0] !== 'some' || diagnostic[1] !== details) {
      throw new Error('generated native replies changed the structured error');
    }
    const plain = native_reply_error({ id: '2', ok: false, error: 'unavailable' });
    const omitted = native_error_without_details('unknown', 'No diagnostic');
    if (plain[0] !== 'some' || plain[1] !== 'unavailable' || Object.hasOwn(omitted, 'details') ||
        native_error_fields(omitted)[2] !== 'none' || native_reply_error({ id: '3', ok: true }) !== 'none') {
      throw new Error('generated native replies changed the string or absent error');
    }

    const recovery = 'terlanBoundaryRecovery';
    const failing = 'terlanBoundaryFailure';
    const config = { errorBoundary: redirect_target(recovery) };
    if (!has_error_boundary(config) || has_error_boundary({})) {
      throw new Error('generated router config changed error boundary presence');
    }
    registry.register({ name: recovery, template: '<p>Boundary</p>' });
    registry.register({
      name: failing,
      policy: { transition: config },
      resolve: { payload: () => Promise.reject(new Error('expected resolver failure')) },
    });
    const previousHandler = state._defaultErrorHandler;
    state._defaultErrorHandler = () => {};
    try {
      try { await state.go(failing, {}, { location: false }); } catch {}
      const deadline = performance.now() + 2500;
      while (state.current.name !== recovery && performance.now() < deadline) {
        await new Promise(requestAnimationFrame);
      }
      if (state.current.name !== recovery) throw new Error('Angular did not use the generated boundary target');
    } finally {
      state._defaultErrorHandler = previousHandler;
    }
  },
  open: () => { connection = open_events(sse_service(injector), '/events'); },
  close: () => close_events(connection),
  openRegistered: () => {
    registeredConnection = registered_events(injector);
    if (registeredConnection !== registered_events_by_name(injector, 'probeRegisteredSse')) throw new Error('custom lookup changed service identity');
  },
  closeRegistered: () => close_registered_by_local_map(injector),
  destroy: () => destroy_app(angular),
};
</script></body></html>`;

async function verifyPlatformBindings(page) {
  const html = `<!doctype html><main id="app"></main><script type="module">
import { Angular } from '/runtime/angular.js';
import { wasmModule } from '/runtime/runtime/wasm.js';
import { bind_wasm_model, bind_wasm_scope, connect_probe_worker, load_wasm_options, probe_wasm_handles, probe_worker_config_defaults, read_abi_buffer, read_instance_exports, read_wasm_imports, register_probe_service_worker, register_probe_wasm, register_probe_worker, register_wasm_options, wasm_options_with_bias } from '/compiled.js';
const angular = new Angular();
const app = angular.createModule('platformProbe', [wasmModule(angular).name]);
app.model('probeWasmModel', {count: 1});
if (register_probe_service_worker(app) !== app) throw new Error('service worker registration changed module identity');
if (register_probe_worker(app) !== app) throw new Error('worker registration changed module identity');
const [disabled, omitted] = probe_worker_config_defaults();
if (disabled.restart !== false || Object.keys(disabled).length !== 1 || Object.keys(omitted).length !== 0) {
  throw new Error('worker config did not preserve false or omit absent fields');
}
const bytes = await (await fetch('/probe-math.wasm')).arrayBuffer();
const math = await WebAssembly.compile(bytes);
if (register_probe_wasm(app, 'probeCompiledWasm', math) !== app || register_probe_wasm(app, 'probeByteWasm', bytes) !== app) {
  throw new Error('Wasm registration changed module identity');
}
const biasBytes = await (await fetch('/probe-bias.wasm')).arrayBuffer();
const biasModule = await WebAssembly.compile(biasBytes);
const biasOptions = wasm_options_with_bias(biasModule, 19);
const suppliedImports = read_wasm_imports(biasOptions);
if (suppliedImports[0] !== 'some' || suppliedImports[1] !== biasOptions.imports ||
    biasOptions.imports.env.bias !== 19 || register_wasm_options(app, 'probeImportedBias', biasOptions) !== app) {
  throw new Error('generated Wasm load options changed the import object');
}
const injector = angular.bootstrap(document.getElementById('app'), [app.name]);
injector.get('$serviceWorker');
const importedBias = await injector.get('probeImportedBias').ready;
const directBias = await load_wasm_options(injector.get('$wasm'), wasm_options_with_bias(biasBytes, 31)).ready;
if (importedBias.instance.exports.read_bias() !== 19 || directBias.instance.exports.read_bias() !== 31 ||
    read_instance_exports(importedBias.instance) !== importedBias.instance.exports) {
  throw new Error('the Wasm guest did not receive its typed import value');
}
const biasGlobal = new WebAssembly.Global({value: 'i32'}, 47);
const globalOptions = wasm_options_with_bias(biasModule, biasGlobal);
const globalBias = await load_wasm_options(injector.get('$wasm'), globalOptions).ready;
if (globalOptions.imports.env.bias !== biasGlobal || globalBias.instance.exports.read_bias() !== 47) {
  throw new Error('generated Wasm imports changed the native global');
}
const nativeMemory = new WebAssembly.Memory({initial: 1});
const abi = {memory: nativeMemory, ng_abi_version: () => 1, ng_abi_alloc: () => 0, ng_abi_free: () => {}};
if (read_abi_buffer(abi) !== nativeMemory.buffer ||
    read_abi_buffer({...abi, memory: {buffer: nativeMemory.buffer}}) !== nativeMemory.buffer) {
  throw new Error('the generated ABI memory view changed the native buffer');
}
for (const [name, input] of [['probeCompiledWasm', math], ['probeByteWasm', bytes]]) {
  const resource = await injector.get(name).ready;
  const [source, module, instance] = probe_wasm_handles(resource);
  if (source !== input || module !== resource.module || instance !== resource.instance || instance.exports.add(6, 7) !== 13) {
    throw new Error('generated Wasm bindings changed source, module, instance, or result');
  }
  if (name === 'probeCompiledWasm' && module !== input) throw new Error('compiled Wasm module identity changed');
  const scope = injector.get('$rootScope');
  const model = injector.get('probeWasmModel');
  for (const [bind, target] of [[bind_wasm_scope, scope], [bind_wasm_model, model]]) {
    const failure = await bind(resource, target).then(() => undefined, (error) => error);
    if (failure?.code !== 'unsupported-abi' || failure.source !== input || failure.stage !== 'bind') {
      throw new Error('generated Wasm bind changed the runtime error for a guest without the reactive ABI');
    }
  }
}
function ping(worker) {
  return new Promise((resolve, reject) => {
    worker.onError(reject);
    worker.onMessage((decoded) => {
      worker.terminate();
      resolve(decoded);
    });
    worker.post('ping');
  });
}
window.dedicatedWorkerResult = await Promise.all([
  ping(injector.get('terlanWorker')),
  ping(connect_probe_worker(injector.get('$worker'))),
]);
const modelWorker = injector.get('$worker')('/probe-model-worker.js');
const modelTarget = modelWorker.model('terlan-worker-state');
try {
  window.workerModelResult = await new Promise((resolve, reject) => {
    const snapshots = [];
    modelWorker.onError(reject);
    const stop = modelTarget.receive((snapshot, options) => {
      snapshots.push([snapshot.label, options?.origin ?? null]);
      if (snapshots.length === 1) {
        modelTarget.write({label: 'updated'}, {keys: ['label'], snapshotVersion: 1});
      } else {
        stop();
        resolve(snapshots);
      }
    });
  });
} finally {
  modelWorker.terminate();
}
</script>`;
  // A WebAssembly module that exports add(i32, i32) -> i32.
  const mathModule = Uint8Array.of(
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
    0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
    0x03, 0x02, 0x01, 0x00,
    0x07, 0x07, 0x01, 0x03, 0x61, 0x64, 0x64, 0x00, 0x00,
    0x0a, 0x09, 0x01, 0x07, 0x00, 0x20, 0x00, 0x20, 0x01, 0x6a, 0x0b,
  );
  // Imports the immutable i32 global env.bias and returns it from read_bias().
  const biasModule = Uint8Array.of(
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
    0x01, 0x05, 0x01, 0x60, 0x00, 0x01, 0x7f,
    0x02, 0x0d, 0x01, 0x03, 0x65, 0x6e, 0x76, 0x04, 0x62, 0x69, 0x61, 0x73, 0x03, 0x7f, 0x00,
    0x03, 0x02, 0x01, 0x00,
    0x07, 0x0d, 0x01, 0x09, 0x72, 0x65, 0x61, 0x64, 0x5f, 0x62, 0x69, 0x61, 0x73, 0x00, 0x00,
    0x0a, 0x06, 0x01, 0x04, 0x00, 0x23, 0x00, 0x0b,
  );
  const resources = new Map([
    ["/", ["text/html", html]],
    ["/compiled.js", ["text/javascript", readFileSync(path.join(compiled, "js/modules/probe/Compile.js"))]],
    ["/probe-worker.js", ["text/javascript", 'self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));']],
    ["/probe-dedicated-worker.js", ["text/javascript", 'self.onmessage = event => self.postMessage(self.name + ":" + event.data);']],
    ["/worker-model-messages.js", ["text/javascript", readFileSync(path.join(compiled, "js/modules/probe/WorkerModelMessages.js"))]],
    ["/probe-model-worker.js", ["text/javascript", `
import { worker_message_kind, worker_model_reply } from '/worker-model-messages.js';
self.onmessage = ({ data }) => {
  const kind = worker_message_kind(data);
  if (kind !== 'angular-ts:worker:model:subscribe' && kind !== 'angular-ts:worker:model:update') {
    throw new Error('unexpected worker model message ' + kind);
  }
  const reply = worker_model_reply(data);
  if (Object.hasOwn(reply, 'options') !== (kind === 'angular-ts:worker:model:update')) {
    throw new Error('generated reply changed restore option presence');
  }
  self.postMessage(reply);
};
`]],
    ["/probe-math.wasm", ["application/wasm", mathModule]],
    ["/probe-bias.wasm", ["application/wasm", biasModule]],
  ]);
  const runtimeDist = path.join(runtimeRoot, "dist");
  const server = createServer((request, response) => {
    let resource = resources.get(request.url);
    if (!resource && request.url.startsWith("/runtime/")) {
      const source = path.resolve(runtimeDist, request.url.slice("/runtime/".length));
      if (source.startsWith(`${runtimeDist}${path.sep}`) && source.endsWith(".js")) {
        try {
          resource = ["text/javascript", readFileSync(source)];
        } catch {
          return response.writeHead(404).end();
        }
      }
    }
    if (!resource) return response.writeHead(404).end();
    const [contentType, body] = resource;
    response.setHeader("Content-Type", contentType);
    response.end(body);
  });
  try {
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(() => window.dedicatedWorkerResult !== undefined, undefined, { timeout: 15000 });
    assert.deepEqual(await page.evaluate(() => window.dedicatedWorkerResult), [true, true]);
    await page.waitForFunction(() => window.workerModelResult !== undefined, undefined, { timeout: 15000 });
    assert.deepEqual(await page.evaluate(() => window.workerModelResult), [["ready", null], ["updated", "worker"]]);
    await page.waitForFunction(async () => {
      const registration = await navigator.serviceWorker.getRegistration("/worker-scope/");
      return registration?.scope === `${location.origin}/worker-scope/`
        && registration.updateViaCache === "none"
        && registration.active?.scriptURL === `${location.origin}/probe-worker.js`;
    }, undefined, { timeout: 15000 });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

before(prepareFixtures);
after(() => rmSync(workspace, { recursive: true, force: true }));

for (const [name, browserType] of Object.entries({
  chromium,
  firefox,
  webkit,
})) {
  test(
    `compiled Terlan creates Angular modules and runs lifecycle in ${name}`,
    { timeout: 90000 },
    async () => {
      const browser = await browserType.launch({ headless: true });
      try {
        const page = await browser.newPage();
        const errors = [];
        let cachedTemplateRequests = 0;
        let restRequests = 0;
        const restUpdates = [];
        let realtimePayload;
        page.on("pageerror", (error) => errors.push(error.stack ?? error.message));
        await page.route("http://terlan.test/**", async (route) => {
          const url = new URL(route.request().url());
          if (url.pathname === "/")
            return route.fulfill({ contentType: "text/html", body: html });
          if (url.pathname === "/composition")
            return route.fulfill({ contentType: "text/html", body: compositionHtml });
          if (url.pathname === "/component-template")
            return route.fulfill({ contentType: "text/html", body: "<p>External Terlan template</p>" });
          if (url.pathname === "/standalone-template")
            return route.fulfill({ contentType: "text/html", body: "<p>Standalone external template</p>" });
          if (url.pathname === "/probe-http")
            return route.fulfill({ contentType: "text/plain", body: "Response from AngularTS" });
          if (url.pathname === "/probe-rest") {
            restRequests++;
            return route.fulfill({ contentType: "text/plain", body: "REST response from AngularTS" });
          }
          if (url.pathname.startsWith("/probe-rest-task/")) {
            const request = route.request();
            restUpdates.push([request.method(), url.pathname, request.postDataJSON()]);
            if (url.pathname.endsWith("/absent")) {
              return route.fulfill({ contentType: "application/json", body: "null" });
            }
            return route.fulfill({ json: { title: "Updated on server", done: false } });
          }
          if (url.pathname === "/cached-probe-route.html") {
            cachedTemplateRequests++;
            return route.abort();
          }
          if (url.pathname === "/events" || url.pathname === "/registered-events")
            return route.fulfill({
              contentType: "text/event-stream",
              body: "data: connected\n\n",
            });
          if (url.pathname === "/probe-realtime-swap")
            return route.fulfill({
              contentType: "text/event-stream",
              body: `data: ${JSON.stringify(realtimePayload)}\n\n`,
            });
          const root = url.pathname.startsWith("/runtime/")
            ? path.join(runtimeRoot, "dist")
            : compiled;
          const relative = decodeURIComponent(
            url.pathname.replace(/^\/(?:runtime|compiled)\//, ""),
          );
          const file = path.resolve(root, relative);
          if (!file.startsWith(`${root}${path.sep}`))
            return route.abort("blockedbyclient");
          await route.fulfill({ path: file });
        });
        await page.goto("http://terlan.test/");
        await page
          .waitForFunction(() => window.probe !== undefined, undefined, { timeout: 15000 })
          .catch((error) => {
            if (errors.length) throw new Error(errors.join("\n"), { cause: error });
            throw error;
          });
        assert.equal(
          await page.evaluate(() => window.probe.moduleName),
          "terlanProbeApp",
        );
        assert.equal(
          await page.locator("terlan-probe p").textContent(),
          "Terlan lifecycle works",
        );
        assert.equal(
          await page.locator("terlan-url-probe p").textContent(),
          "External Terlan template",
        );
        assert.equal(
          await page.locator("terlan-view-probe").textContent(),
          "Terlan view 9007199254740993 from a node",
        );
        assert.equal(await page.locator("terlan-inferred-view").textContent(), "From a checked binding");
        assert.equal(await page.locator("terlan-concrete-definition p").textContent(), "Generated typed component definition");
        for (const tag of [
          "terlan-typed-definition", "terlan-typed-routed-definition", "terlan-component-overload",
          "terlan-explicit-component-overload", "terlan-named-component-overload",
        ]) {
          assert.equal(await page.locator(`${tag} p`).textContent(), "Generated typed registration");
        }
        assert.equal(await page.locator("terlan-inferred-binding p").textContent(), "Generated controller binding");
        assert.equal(await page.locator("terlan-inline-component p").textContent(), "Inline controller binding");
        assert.equal(await page.locator("terlan-inline-unbound-component p").textContent(), "Controller default");
        assert.equal(await page.locator("terlan-inline-routed-component p").textContent(), "Inline controller binding");
        assert.equal(await page.locator("terlan-forwarded-view").textContent(), "View from a generated callback");
        assert.equal(await page.locator("terlan-standalone-view").textContent(), "Terlan lifecycle works");
        assert.equal(await page.locator("terlan-standalone-inline p").textContent(), "Standalone inline template");
        assert.equal(await page.locator("terlan-standalone-external p").textContent(), "Standalone external template");
        await page.waitForFunction(() => document.getElementById("terlan-linked-probe")?.textContent === "Terlan directive linked");
        await page.waitForFunction(() => document.querySelector("terlan-event-probe button")?.title === "Inherited property");
        const attrsButton = page.locator("terlan-attrs-probe button");
        assert.equal(await attrsButton.textContent(), "Typed attributes");
        await page.waitForFunction(() => document.querySelector("terlan-attrs-probe button")?.getAttribute("data-phase") === "queued");
        await page.waitForFunction(() =>
          document.querySelector("terlan-variadic-reader section")?.textContent === "checked queued" &&
          document.querySelector("terlan-variadic-attrs button")?.getAttribute("aria-label") === "queued");
        const math = page.locator("terlan-namespaced-math mrow");
        await page.waitForFunction(() =>
          document.querySelector("terlan-namespaced-math mrow")?.textContent === "queued");
        assert.equal(await math.evaluate((node) => node.namespaceURI), "http://www.w3.org/1998/Math/MathML");
        assert.equal(await page.locator("terlan-variadic-attrs button").textContent(), "checked attribute");
        await page.evaluate(() => window.probe.setProbePhase("ready"));
        await page.waitForFunction(() => document.querySelector("terlan-attrs-probe button")?.getAttribute("data-phase") === "ready");
        await page.waitForFunction(() =>
          document.querySelector("terlan-variadic-reader section")?.textContent === "checked ready" &&
          document.querySelector("terlan-variadic-attrs button")?.getAttribute("aria-label") === "ready");
        await page.waitForFunction(() =>
          document.querySelector("terlan-namespaced-math mrow")?.textContent === "ready");
        await page.evaluate(() => window.probe.setProbeItems([
          { id: "a", label: "One" },
          { id: "b", label: "Two" },
        ]));
        await page.waitForFunction(() => window.probe.keyedViewNodes()
          .map((node) => node.textContent).join(",") === "One,Two");
        const originalKeyedNodes = await page.evaluateHandle(() => window.probe.keyedViewNodes());
        await page.evaluate(() => window.probe.setProbeItems([
          { id: "b", label: "Two changed" },
          { id: "a", label: "One changed" },
        ]));
        await page.waitForFunction(() => window.probe.keyedViewNodes()
          .map((node) => node.textContent).join(",") === "Two changed,One changed");
        assert.equal(await page.evaluate(([first, second]) => {
          const [movedSecond, movedFirst] = window.probe.keyedViewNodes();
          return movedSecond === second && movedFirst === first;
        }, originalKeyedNodes), true);
        assert.equal(await page.locator("#terlan-annotated-link").textContent(), "Terlan lifecycle works");
        assert.equal(await page.locator("#terlan-routed-link").textContent(), "Routed directive linked");
        for (const [tag, content] of [
          ["terlan-panel", "Generated directive"],
          ["terlan-restricted-panel", "Restricted directive"],
          ["terlan-labelled-panel", "Terlan lifecycle works"],
          ["terlan-routed-panel", "Routed directive"],
        ]) {
          assert.equal((await page.locator(tag).textContent())?.trim(), content);
        }
        assert.equal(await page.locator("#terlan-plain-filter").textContent(), "example!");
        assert.equal(await page.locator("#terlan-labeled-filter").textContent(), "Terlan lifecycle works - example");
        assert.equal(await page.locator("#terlan-routed-filter").textContent(), "unknown!");
        const appComponent = page.locator("terlan-probe-app");
        await appComponent.getByText("Terlan custom element", { exact: true }).waitFor();
        await page.locator("terlan-default-app").getByText("Default app component template", { exact: true }).waitFor();
        assert.equal(await appComponent.locator("span").textContent(), "true");
        assert.equal(await page.evaluate(() => window.probe.appComponentScopeMatches()), true);
        await appComponent.evaluate((element) => element.removeAttribute("enabled"));
        await appComponent.getByText("false", { exact: true }).waitFor();
        await appComponent.evaluate((element) => element.remove());
        await page.waitForFunction(() => window.probe.appComponentEvents.includes("terlan-disconnected"));
        assert.deepEqual(await page.evaluate(() => window.probe.appComponentEvents), [
          "terlan-connected", "enabled", "terlan-cleanup", "terlan-disconnected",
        ]);
        assert.equal(await page.locator("#terlan-compiled-link").textContent(), "Read during compile");
        await page.locator("#terlan-class-probe.terlan-active.terlan-list").waitFor({ state: "attached" });
        assert.equal(await page.locator("#terlan-class-probe.terlan-null, #terlan-class-probe.terlan-undefined").count(), 0);
        realtimePayload = await page.evaluate(() => window.probe.realtimeSwapMessage());
        await page.locator("#terlan-swap-trigger").click();
        await page.getByText("<em>Typed realtime swap</em>", { exact: true }).waitFor();
        assert.equal(await page.locator("#terlan-swap-target em").count(), 0);
        await page.locator("#terlan-model-probe").fill("invalid");
        await page.locator("#terlan-model-probe.ng-invalid-terlan").waitFor();
        await page.locator("#terlan-model-probe").fill("valid");
        await page.locator("#terlan-model-probe.ng-valid-terlan").waitFor();
        assert.deepEqual(await page.evaluate(() => window.probe.events), [
          "init",
        ]);
        assert.deepEqual(await page.evaluate(() => window.probe.changes[0]), ["Initial", true]);
        assert.deepEqual(await page.evaluate(() => window.probe.readHttp()), {
          actual: ["GET", "complete", "Response from AngularTS"],
          expected: ["GET", "complete"],
        });
        assert.deepEqual(await page.evaluate(() => window.probe.readBrowserOptions()), [true, "none", "omit", "omit"]);
        assert.deepEqual(await page.evaluate(() => window.probe.readCredentialOrder()), [
          ["some", ["cookie", "bearer"]],
          {type: "allow", credentials: {withCredentials: true}},
          ["some", ["bearer", "cookie"]],
          {type: "allow", credentials: {headers: {Authorization: "Bearer fixture-token"}}},
          true,
          "none",
        ]);
        assert.deepEqual(await page.evaluate(() => window.probe.readSecurityPolicy()), [
          [false, true, false, true],
          [false, ["some", 401], "none", "none"],
          [false, "none", ["some", "login"], "none"],
          [false, ["some", 401], "none", "none"],
          [true, "none", "none", "none"],
          [true, "none", "none", ["some", "fixture"]],
          ["42", "none"],
          ["missing", ["some", "detail"]],
          [undefined, "none"],
        ]);
        assert.deepEqual(await page.evaluate(() => window.probe.readEventBus()), {
          direct: true,
          observed: {
            plain: [[true, true, [false, true]], [true, null, []]],
            once: [[true, true, [false, true]]],
            bound: [[true, null, []], [true, true, [false, true]], [true, null, []]],
            boundOnce: [[true, true, [false, true]]],
          },
          removals: [true, false, true, false],
          contextualRemovals: [false, true, false],
          publications: [true, true, false],
        });
        assert.deepEqual(await page.evaluate(() => window.probe.readRest()), [
          ["REST response from AngularTS", ["some", "network"], ["some", 200], ["some", "complete"]],
          ["REST response from AngularTS", ["some", "cache"], ["some", 200], ["some", "complete"]],
          ["Cached body only", ["some", "cache"], "none", "none"],
          ["REST response from AngularTS", "none", ["some", 200], ["some", "complete"]],
        ]);
        assert.equal(restRequests, 2);
        assert.deepEqual(await page.evaluate(() => window.probe.updateRest()), [
          { title: "Updated on server", done: false },
          { title: "Updated on server", done: false },
          null,
        ]);
        assert.deepEqual(restUpdates, [
          ["PUT", "/probe-rest-task/42", {title: "Renamed task"}],
          ["PUT", "/probe-rest-task/42", {done: true}],
          ["PUT", "/probe-rest-task/absent", {}],
        ]);
        await page.locator("terlan-probe").evaluate((element) => element.setAttribute("probe-input", "Updated"));
        await page.waitForFunction(() => window.probe.changes.some(([text]) => text === "Updated"));
        assert.equal(await page.evaluate(() => typeof window.probe.changes.find(([text]) => text === "Updated")[1]), "boolean");
        await page.getByRole("button", { name: "Update" }).click();
        await page.waitForFunction(
          () =>
            document.querySelector("terlan-probe p").textContent ===
            "Terlan lifecycle works updated",
        );
        await page.getByRole("link", { name: "Open probe route" }).click();
        await page.getByRole("heading", { name: "Route from Terlan" }).waitFor();
        assert.equal(cachedTemplateRequests, 0);
        await page.evaluate(() => window.probe.visitNested(42, true, "active", true));
        await page.waitForFunction(() => {
          const [name, id, enabled, label, highlight] = window.probe.nestedParams();
          return name === "typedTree.details" && id === 42 && enabled === true && label === "active" && highlight === true;
        });
        await page.getByRole("heading", { name: "Score 7" }).waitFor();
        await page.evaluate(() => window.probe.visitNested(43, false, "archived", false));
        await page.waitForFunction(() => {
          const [name, id, enabled, label, highlight] = window.probe.nestedParams();
          return name === "typedTree.details" && id === 43 && enabled === false && label === "archived" && highlight === undefined;
        });
        await page.evaluate(() => window.probe.visitProjected(17));
        await page.getByRole("heading", { name: "Route on a typed module" }).waitFor();
        assert.equal(await page.evaluate(() => window.probe.projectedId()), 17);
        assert.equal(await page.evaluate(() => window.probe.visitTypedLazy(17)), "projectedRoute.lazy");
        const [response] = await Promise.all([
          page.waitForResponse("http://terlan.test/events", { timeout: 15000 }),
          page.evaluate(() => window.probe.open()),
        ]);
        assert.ok(response.ok());
        await page.evaluate(() => window.probe.close());
        const [registeredResponse] = await Promise.all([
          page.waitForResponse("http://terlan.test/registered-events?registered=terlan", { timeout: 15000 }),
          page.evaluate(() => window.probe.openRegistered()),
        ]);
        assert.ok(registeredResponse.ok());
        await page.evaluate(() => window.probe.closeRegistered());
        await page.evaluate(() => window.probe.verifyRouterHooks());
        await page.evaluate(() => window.probe.verifyOptionalRecords());
        await page.evaluate(() => window.probe.verifyEventPolicy());
        await page.evaluate(() => window.probe.verifyDefaultRouting());
        await page.getByText("Default route visited", { exact: true }).waitFor();
        await page.evaluate(() => window.probe.verifyTypedRouting());
        await page.getByText("Typed route visited", { exact: true }).waitFor();
        await page.evaluate(() => window.probe.verifyOpenTypedRouting());
        await page.getByText("Typed home visited", { exact: true }).waitFor();
        await page.evaluate(() => window.probe.destroy());
        assert.deepEqual(await page.evaluate(() => window.probe.events), [
          "init",
          "destroy",
        ]);
        await page.goto("http://terlan.test/composition");
        await page.waitForFunction(() => window.compositionReady === true, undefined, { timeout: 15000 })
          .catch((error) => {
            if (errors.length) throw new Error(errors.join("\n"), { cause: error });
            throw error;
          });
        await page.getByText("Terlan custom element", { exact: true }).waitFor();
        await verifyPlatformBindings(page);
        assert.deepEqual(errors, []);
      } finally {
        await browser.close();
      }
    },
  );
}

test("the compiler rejects invalid AngularTS binding calls", async (t) => {
  for (const { name, command = "build", target = "js.browser", source, diagnostic, errorCode } of buildInvalidCases()) {
    await t.test(name, () => {
      const invalid = path.join(consumer, `${name}.terl`);
      writeFileSync(invalid, source);
      const args = [command, invalid, "--cache-dir", path.join(workspace, "cache")];
      if (command === "build") {
        args.push("--target", target, "--out-dir", path.join(workspace, name));
      }
      const rejected = runCompiler(args, consumer);
      assert.equal(rejected.status, 1, `${rejected.stdout}\n${rejected.stderr}`);
      assert.ok(rejected.stderr.includes(`error[${errorCode}]`), rejected.stderr);
      assert.match(rejected.stderr, diagnostic);
    });
  }
});
