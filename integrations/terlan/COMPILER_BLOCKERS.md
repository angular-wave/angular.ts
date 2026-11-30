# Compiler prerequisites for full Angular integration

## Declaration graph: original failure resolved

The original November 23, 2026 report was verified against compiler checkout
`e25e00d45` and AngularTS 0.37.0. Imported public aliases became `Dynamic` and
`NgModule.name` was missing.

Compiler commit `d4ae16eba`, pushed to `main`, now follows relative declaration imports,
named/default/namespace imports, named/star re-exports and supported inheritance.
It exposes supported public instance members through aliases while preserving
source identity and generic callback/method parameters. Private/protected
members are excluded. Transitive declaration files are hashed into the emitted
input manifest and validated when that manifest is reused.

The original probe now typechecks, compiles to JavaScript and returns the
expected module name when executed. The `JsString` return type is an alias
for `String`, so the probe returns it directly. The generated getter is also
exercised against a real Angular module in the existing
Chromium, Firefox and WebKit integration tests; all three pass.

Compiler validation was local: 57 TypeScript binding tests passed. No full
compiler suite was run. There are no handwritten duplicate Angular declarations
or runtime shims in this fix.

## Typed service and router registration

The original Battleship report used AngularTS 0.32.0 and reproduced the same
missing `NgModule.service/3` operation on 0.37.0. The 0.37.0 bindings now
generate the operation from `NamedServiceInjectable`. Its parameter covers
opaque variadic constructor and callback references and the two annotated
callback alternatives. The argument domain distinguishes TypeScript's
`any[]` and `never[]` rest signatures.

The declaration graph can specialize both branches of Angular's
`FactoryFunction` from known signatures. The constructor branch projects the
constructor's argument tuple and instance type. The open `Injectable<T>`
binding now preserves its callable-or-constructor constraint, its annotated
factory, and its constructor-specific alternatives. Generated constructor
signatures supply the factory arguments for fixed signatures and the
supported open variadic domains. Open factory projection for optional
parameters and typed rest parameters remains incomplete. The compiler generates
`AnnotatedFactory.pack` from Angular's declaration and requires a checked
callable for the tuple's final slot. The operation retains the factory's
signature and packs it after the string tokens. AngularTS 0.37.0's browser
fixture registers a Terlan callback, an annotated Terlan factory, and a
constructor supplied by the JavaScript host. All registrations call the
generated `NgModule.service`. A typed Terlan function enters the variadic
callback domain through `std.js.Callable.from_function`. The Battleship
registration probe typechecks with its installed AngularTS 0.37.0 bindings.

`NgModule.provider` and `RouterModule.provider` generate from the full
`ProviderDefinition` union. The object alternative retains the JavaScript
`get` property and its injectable factory type. The browser fixture registers
an object with a dependency-annotated `get`, a Terlan factory, and a
JavaScript class through the generated receiver operation. Angular's injector
resolves all three.

The unconstrained `Angular.module` overload for 0.32.0 now generates as
`Angular.module_`. The open route-map overload remains incomplete. Current
AngularTS uses `createModule` and `getModule` for module creation and
retrieval.

## Generated state registration

The declaration generator can construct property-only interfaces with known
inherited fields. Its `StateDeclaration.construct` binding keeps the required
state name and supported optional fields such as `url` and `template`. The
constructor reports partial coverage for unsupported optional fields.
The browser fixture registers a state through `$stateRegistry`, retrieves it
through the generated lookup and navigates to its rendered template.
`RouterModuleDeclaration.construct` also accepts typed readonly child arrays.
The fixture uses a generated `ProbeForest.construct` for its exact readonly
forest. The constructor supplies the literal names, URLs, templates, and
children from the declaration. It also supplies the dependency token that
precedes the Terlan score callback. The callback uses the host's
`Promise.resolve`. Compiled Terlan calls `NgModule.router`
to register the forest and reads both registered routes.
The generator now follows the `Omit` inside `RouterModule` and exposes its
supported methods with the declared route-map parameter. Projected methods
keep their original result types. Compiled Terlan reads the module name and
registers an injectable service on the `RouterModule` returned by Angular in
the browser.

The generator resolves the computed keys in `AngularConfigMap`, including the
local `$router` constant and the imported service tokens. It evaluates
`AngularConfigFor<"$router">` to the declared `RouterConfig`. The fixture uses
typed setters and `NgModule.config` from Terlan, then navigates with an
uppercase URL prefix to verify case-insensitive routing.

The generator evaluates indexed mapped copies, finite string-keyed `Record`,
and `Partial` when the source fields are known. These operations cover part of
the type computation in `RoutesOf`. The generator also composes concrete
route-name templates and resolves string captures in conditional types. The
fixture uses a captured key to compile and run the typed `firstChange` read
from a mapped copy of Angular's `ChangesObject`. It also evaluates the
upstream `RoutesOf` for a readonly tuple of route trees. Angular's empty-tuple
base case preserves the combined route map when recursion finishes. The
generated type accepts both `terlanProbeRoute` and `typedTree.details`, and
the unqualified `details` produces `Never`. The compiler can infer fields
from known object shapes, split readonly tuples, and form mapped records
with concrete string keys.
The generated `ng.RoutesOf` binds Angular's public tree declaration. The
`terlan.angular.routing.RoutesOf` binding uses the exported declaration that
also accepts forests. Both have `RoutesOfDefault` aliases that apply the
declared default parameter types. The compiler uses the TypeScript declaration
program stored in the generated binding manifest to derive route maps from
Terlan records and tuples or generated TypeScript trees and forests.
The generated router bindings also carry the declaration program for the
method itself. The compiler checks a Terlan declaration record against the
published parameter constraints and computes the return type at the call
site. A browser fixture registers a Terlan record directly and navigates
using its inferred integer parameter. Compiler checks reject an invalid
route name and a declaration that adds an unknown route to a typed module.
The generated router bindings preserve TypeScript's `const` modifier.
Terlan infers the exact name and URL from quoted strings in the inline record.
Receiver calls, qualified calls, and selected function imports pass the record
to Angular as an ordinary JavaScript object. Inline lists of route records
retain each entry's distinct type and pass to Angular as JavaScript arrays.

The generated `Transition.params` overloads replay the declaration's indexed
return type for `"from"` and `"to"`. The zero-argument call uses the optional
destination overload and calls the JavaScript method with zero arguments.
An expression with an exact selector type keeps the same result and is
evaluated once. A variable that can hold either selector follows the general
string overload. The integration fixture reads both typed parameter records
in a live transition and verifies the evaluation order of the selector call.

`ParamsOf` now resolves built-in URL parameter types, explicit overrides, and
array declarations for literal routes. The browser fixture navigates through
the generated location binding and checks Angular's decoded integer path
parameter and Boolean query parameter, including an absent query value.
Custom decoder definitions contribute their return type to `ParamsOf`, and
predicate-only definitions contribute the type narrowed by `is`.
The generated `ng.ParamsOf` and `ng.ResolvesOf` aliases also work directly
with Terlan-authored or generated route maps and unions of literal route
keys. Terlan checks each key and applies the TypeScript conditional to the
selected entries together.
`ResolvesOf` evaluates callback results, dependency-annotated tuples,
object-style `resolveFn` and `data`, and known promise types. The AngularTS
declaration uses `unknown[]` for the tuple prefix so a dependency token can
precede the callback. The browser fixture constructs its custom parameter
definitions through a generated `PartialParamTypeDefinition.construct` and
sets them through `RouterConfig.set_param_types`. The definitions include a
Boolean predicate, encoder and decoder and a predicate-only label type branded
with `unique symbol`. The JavaScript harness supplies regular expressions and
the promise resolver. The generated navigation input carries the label brand,
and the fixture uses `as_string` to build URLs and check the decoded label.
The fixture renders the numeric result of an async resolve after AngularTS
injects the declared dependency into the Terlan callback. Compile-fail checks
reject an incorrectly typed parameter record, ordinary strings in branded
positions and a different brand.

The generator checks the named `ProbeForest` declaration against the upstream
bound and derives the receiver, input, and result for the direct call. Terlan
infers `RouterModule[RegisteredRoutes]` from the generated entry. The path ID
and async resolve types derive from the same TypeScript result. A second call
uses an opaque map type generated for a route whose result has no named alias.
The generator rejects a numeric route name, and Terlan rejects an ordinary
state declaration and an explicitly mismatched result. Angular's empty
parameter record for parameterless URLs keeps those routes within the
route-map bound. Direct routing currently uses named literal declarations
from the binding inputs.

Terlan supplies the route-map type directly to the generated
`Angular.create_module_overload_2` and `Angular.get_module_overload_2` bindings.
The bindings retain the upstream `RouteMap` constraint. The compiler checks
the entries of a record declared in Terlan or generated from TypeScript,
including the optional `params` and `resolves` dictionaries. The fixture
creates and retrieves the same module using a route map declared in Terlan.
It also uses a generated route map for a dependency module and navigates to
its integer-parameter URL. The direct `RouterModule.router` call
uses a generated application entry to check the new route against the
receiver's map and preserve the map in the result. The generator evaluates the upstream
`Extract`, `Exclude`, mapped keys, and indexed parameter and resolve types.
An unknown route name or a conflicting parameter
type reduces the input to `never`, which prevents generating an invocation.

## Bootstrap and standalone injector creation

AngularTS 0.37.0's `bootstrap` and `injector` operations now bind from the
upstream declarations. Their module lists can contain names, bare callbacks,
and annotated factories. The injector result retains the declared default
object type. `terlan.angular.Bootstrap` provides the browser entry point and
`terlan.angular.Runtime` provides standalone injector creation in shared
JavaScript builds. The compiler follows the inherited service-map
intersection and generates fixed-key lookup operations such as
`InjectorService.get_sse` from the indexed return type. A concrete application
alias of `InjectorService<Services>` adds typed lookups for the declared custom
keys and retains the built-in lookups. Receiver calls such as
`injector.get("$controller")` and `injector.get("probeState")` select those
generated signatures from a string literal and infer the service type. A
token variable with an exact string type selects the same service. A union
of exact token types produces the corresponding union of service types.
Generated TypeScript string unions can serve as token types too.
An injector typed with a string-indexed service map also selects the map's
value type for a runtime string and for a literal custom token. A union
of a custom token and a built-in token preserves both result types. The
selected service type is available to a chained receiver call.
When a custom map declares a required field for a built-in token, the
lookup returns the intersection of the built-in service and that field.
The browser reads a typed extension on Angular's decorated HTTP service
and checks that the lookup returns the original service object.
An explicit method type argument can select a known key, a union of keys
or the string index. Terlan uses the supplied domain to compute the
result. If the argument or its key domain rules out the indexed overload,
the declared generic fallback uses the supplied result type.
Module-qualified calls and selected function imports use the same checked
service type as receiver calls. These forms also preserve a generic
string-indexed map's value type inside a reusable Terlan function. The browser
fixture reads a field from a registered service through all three forms and
checks that a function used as a key expression runs once.
Generated service maps retain TypeScript optional fields for indexed lookup.
A declared optional string service returns `String | Undefined`. A key that
is shared by every arm of a service-map union retains the possible values
from each arm. The browser fixture checks registered values, explicit
`undefined`, and Angular's error for an unregistered service.
For a built-in key, the compiler intersects the fixed service with a custom
field, including an optional field. Null and undefined are eliminated when
the fixed service is non-nullable. A union of custom service maps preserves
the applicable result for each arm. The browser checks the original service
object and the compiler rejects a return type that drops a union arm.
The browser fixture exercises both built-in and custom tokens. It also
passes an ordinary runtime string through the declared generic fallback. A declaration with only a constrained lookup
also supports ordinary literal receiver calls. The fixture reads two fields of
different types through the same method, and an unknown key fails typechecking.
A service map can also be defined as a Terlan struct and passed as the type
argument to `InjectorService`. The generated manifest identifies the record
argument in the TypeScript indexed return. A known public field supplies the
return type, including for a chained call such as
`injector.get("probeRegisteredSse").close()`. This also works for a generic
lookup whose TypeScript declaration has only the constrained overload. The
compiler proves the key against the receiver's concrete record before emitting
the JavaScript method call.
The generator resolves the template cache's `Map<string, string>` alias to
`std.js.Map` and emits `InjectorService.get_template_cache`. The fixture
populates the cache through an injected Terlan callback, reads it through the
generated lookup, and renders a route from the cached template without a fetch.
The `terlc check` regression rejects writing a Boolean to the cache even when
the setter's return value is discarded.

## Runtime element lookups

The declaration graph follows `typeof` from a required property to the
referenced function declaration. This generates controller, injector, scope,
normalized-attribute, and error-formatting operations on `Angular` and
`AngularService`. The browser fixture checks the original scope and injector
identities and reads a present and an absent normalized attribute. Angular's
`getScope` declaration includes `undefined` for unscoped elements, and the
generated lookup returns `Option[Scope]`. The browser fixture checks both
branches. The compiler also resolves inline import types. The component
fixture exercises one in an indexed access to `ComponentDefinition`. Angular's
tag factories still require open mapped types and callable object intersections.

The generated `$compile` and `$parse` lookups preserve callable results and
their optional inputs. The browser fixture compiles markup, links it with
Angular's scope and a Terlan callback, and evaluates an expression with a
context and locals. The fixture calls the generated `NgModule.directive` and
`RouterModule.directive` default overloads with plain and dependency-annotated
factories. `DirectiveFactoryFn.call()` returns the original directive object or
link function. The compile-hook object recipe still uses a binding generated
from a concrete TypeScript specialization. Its hook reads the template element
before returning a link callback. Open inference for directive definitions
remains incomplete.

## Scope and model indexes, watchers, and events

Generated receiver operations read and write the string, number, and symbol
indexes declared on `Scope` and inherited by `Model`. The browser fixture
checks writes to an Angular scope proxy, numeric property-key conversion,
symbol identity, and the result of reading a missing key.

The generator resolves `PropertyKey` from the pinned TypeScript library.
`Scope` and `Model` expose the declared `get`, `set`, and `delete_property`
operations on a typed scope target. The scope event binding preserves its
target and optional current scope. The browser fixture reads all three key
domains from a real event target and checks a write and deletion through the
scope handler.

`Record<string, V>` aliases expose typed index operations on the same
JavaScript record. The browser fixture builds a `ClassMap`, registers a
Terlan function in a real `NgModelController.validators` map, and verifies
the resulting classes and input validity. `RestOptions` inherits its string
index from its TypeScript record base.
`RouteMap` preserves the generated `RouteContract` object at each key. The
public constructor accepts optional dictionaries for `params` and `resolves`.
It omits absent properties and preserves the identity of supplied JavaScript
dictionaries.

The declaration graph retains `ListenerFn` from its indexed method signature.
Its second callback argument includes raw JavaScript `undefined` as declared.
`watch` returns `Option[() -> Unit]` and the generated JavaScript adapts the
cleanup callback's `void` result to Terlan `Unit`. The browser fixture registers
a watcher, checks an initial value and an update, deregisters it from compiled
Terlan, and verifies that later changes leave it inactive. A read without a
listener returns `None`.
The browser fixture calls a JavaScript `ListenerFn` directly through its
generated type and observes Terlan `Unit` after one invocation. The generated
`ModelParser` callback type preserves a parsed value or raw `undefined`.

`on` preserves the listener's `unknown[]` rest signature and returns a
deregistration function. The fixture registers listeners from Terlan,
exercises upward `emit` and downward `broadcast`, and verifies the callback
arguments and deregistration in the browser.

## Typed configuration callbacks

Result-typed variadic callback references let the declaration generator retain
the configuration alternatives in AngularTS 0.37.0's `NgModule.sse`,
`NgModule.websocket`, `NgModule.webTransport`, `NgModule.rest` and
`NgModule.wasm`. The browser fixture registers an SSE service with an
annotated callback in Terlan and verifies that Angular applies its returned
configuration when it opens the connection.

## Named controller registration

`NgModule.controller` now keeps the constructor, bare callback, and annotated
factory alternatives from AngularTS 0.37.0. The generated `Controller`
constructor preserves the JavaScript lifecycle property names. A typed
controller callback can return a controller or JavaScript `undefined`, using
`UndefinedOr[Controller]` as the return type of an ordinary Terlan function.
The generated `onChanges`
argument uses a string-keyed record of changes. Its unknown values can be
narrowed with JavaScript type checks. The TypeScript declaration exposes the
runtime's Boolean `firstChange` property. The browser fixture reads it and
the narrowed `currentValue` through the generated bindings.

## Component options

The declaration graph resolves the shared fields in AngularTS 0.37.0's
`ComponentDefinition` and preserves its distinct rendering alternatives.
The default-controller overload now exposes `NgModule.component`. Typed
constructors build the inline-template and template URL options, preserve
keys such as `controllerAs` and `templateUrl`, and omit absent properties.
The browser fixture registers and renders both variants from Terlan. The
inline template accepts a function with a checked JavaScript string result.
The declaration parser now follows the indexed method signature used by
`ProgrammaticView` and retains its callback types. The default-controller
component overload now generates `ComponentOptions.from_view` with the
declared context and recursive `ProgrammaticViewChild` result. The compiler
proves the `HTMLElement` bound using the pinned browser declarations and
preserves `undefined` in the context's type arguments. The browser fixture
registers its programmatic component in Terlan, checks the host element
supplied to the callback, and renders nested arrays, callbacks, nullish
values, an exact bigint, and the original DOM node.

An application can name a concrete `NgModule.component` overload in its
TypeScript declarations. For a factory recipe, the generated options retain
the inferred controller in the view context and accept the checked literal
binding map. The Terlan fixture reads the bound controller property in the
view, and a negative fixture rejects an expression binding on a string
property.

Terlan can also pass inline options to `NgModule.component` and
`RouterModule.component`. The compiler infers the controller and binding types
from the record, checks the original TypeScript constraints, and accepts a
controller record with only app-specific fields. The Todo app uses inline
options for its named controller and external template.

The generator produces `terlan.angular.ng.ComponentDefault` from Angular's
declared defaults. It also resolves `Component<ControllerType>` when an
application supplies a concrete controller type in its TypeScript declarations.
Both views expose the optional callback with the appropriate controller in
its context. The compiler checks the bound against inherited controller
properties. The browser fixture checks callback absence and verifies the
identity of the supplied context and returned DOM node.

The standalone `ComponentDefinitionDefault` binding and concrete
`ComponentDefinition<ControllerType>` applications now generate separate
constructors for the three rendering forms. The constructors omit the
fields forbidden by each declaration arm. The read operations preserve the
optional view, inline template, and template URL, including the named
annotation type inside the non-null template URL declaration. The browser
fixture registers and renders all three definitions built in Terlan.

The open `ComponentDefinition` and `Component` bindings expose the optional
binding map as `ControllerBindings[ControllerType]`. They also expose the
optional controller and programmatic view. The generator proves the callback
bounds from the receiver declaration and preserves the controller, scope, and
element arguments. Re-exports retain their source bounds and defaults.
A checked `NgModule.component` specialization consumes the same named
concrete definition as its generated constructors. The browser fixture
checks module and binding map identity and calls the open view with Angular's
original context.

The default component constructors and the standalone definition getter
preserve the declaration's inline dependency tuple. The generated pack
operation keeps the dependency names and the constructor or factory in
their JavaScript positions. The browser fixture passes a Terlan factory
directly to the packer and renders the injected controller value.

Angular's deferred controller call now generates a typed operation. The
initializer is a callable JavaScript object with its declared instance
getter and optional override argument. Its instance and constructor metadata
are available through the generated `terlan.angular.records` modules. The
ordinary controller call still exposes its declared `unknown` result.

A concrete definition takes the controller-dependent binding map directly.
An application can name the map with
`NonNullable<ConcreteDefinition["bindings"]>`. The generator emits an
optional field for each controller property and a checked `from_string`
operation for its declared binding modes. The browser fixture registers a
generated map, renders a bound attribute, and checks that a callable
`&` binding is rejected for a string property.

Standalone open bounded callback aliases remain incomplete.

Direct calls through a generated view reject incompatible context types.
`Option.map` also rejects an incompatible context in an unannotated
lambda. Call checking derives the lambda parameter from the optional
callback's type. The integration includes a negative check with an SVG
element supplied to an HTML component view.

## Remaining compiler coverage

Full Angular integration is still blocked by declaration shapes outside the
currently supported surface:

- Unresolved conditional, indexed, intersection, mapped and type-query/operator forms used
  by Angular registration, dependency injection, service and configuration APIs.
- Constrained generic methods beyond closed required-field shapes.
- Callable types with complex constraints and receiver callbacks with optional
  or variadic parameters. Fixed-arity callbacks with an explicit JavaScript
  `this` receiver expose typed adapters.
- Concrete constructor interfaces and aliases can have typed `new` operations.
  Known abstract signatures participate in constructor type projections.
  Class static members and class-side imports still require compiler support.
- Generic default arguments that rely on unsupported operators or host types.
- Runtime exports outside the configured ESM entry points and values whose
  JavaScript representation requires an unsupported adapter.
- Non-relative package imports and implicit platform declarations outside the
  bundled DOM inventory and supplied local declaration graph.

`make coverage` reports missing and partial operations from fresh generation.
The contract-indexed `MachineService` call generates with its contract bound.
Concrete machine contract aliases generate `Machine.can` and `Machine.send`
receiver methods for each checked event key. The public `MachineSendResult`
binding preserves the state type in `from` and `to` and narrows on `ok`.
A concrete contract generates config and state constructors, including typed
transition alternatives and a read-only guard context. The integration fixture
constructs the machine in Terlan and checks the guard, update, and snapshots
through the Angular runtime. For a closed state map, the generator can
evaluate the state-inferred service result and retain its exact states, data,
and event payloads. Both the standalone service and named registration can
construct inferred configs from Terlan. The generator checks the concrete
state map against the computed input, applies generic defaults inside the
alias bound, and requires the declared data, initial state, and state map.
It marks the constructor as partial because it uses the checked concrete
state-map type. The fixture creates machines with the standalone service and
with direct, factory, and annotated-factory registration. It sends the
inferred `finish` event, omits its optional payload, and rejects a query for
an undeclared event. Concrete string-keyed event contracts generate dynamic
transition tables and typed `can` and `send` methods. The fixture builds the
table with runtime-selected keys and checks unknown events, denied guards, and
the difference between an omitted payload and `false`. The generic machine,
workflow, and snapshot bindings retain each contract's exact state and data
types through chained receiver calls. The generated `Machine.matches` method
checks its argument against the receiver contract's state type. The generic
`Machine.can` and `Machine.send` methods resolve a literal or string index
against the receiver's event map. Generated arities permit omission when
the selected raw payload admits JavaScript `undefined`. Portable payloads
that need JavaScript argument conversion still use concrete bindings.
Instantiation queries on callable interfaces preserve the selected
signature's type arguments, optional parameters, and return type. The
browser fixture invokes a specialization of Angular's `$worker` service and
checks the decoded Boolean reply from a dedicated worker.
The generic workflow binding checks command names for `can` and
`cancel_command` against the receiver contract's command map. The generated
`cancel()` operation preserves the call without a command name.
The bounded workflow definition overload generates on `NgModule` and
`RouterModule`. Declaration-local optional symbol keys participate in
TypeScript inference and omission without becoming JavaScript string keys.
A checked method query can generate `Workflow.run` for a concrete contract
and command, including its tuple of input arguments. The generic receiver
also projects the input and output types from `TContract["commands"]` for
exact and union-valued command names with raw JavaScript payloads. When an
entry known to the compiler lacks the required command fields, the declared
conditional selects JavaScript `Unknown` and permits omitted or raw inputs.
The guard applies to the whole selected command union.
The generated command accepts the imported concrete `Workflow` alias,
including contracts with an optional input. The compiler resolves aliases
inside the receiver's type arguments in their declaring module.
Concrete aliases for `Workflow` and `WorkflowSnapshot` also expose the
contract's exact state and data getters. A concrete `WorkflowConfig` alias
generates a constructor with the contract's state, data, and command map.
Its transition target preserves the state literal and generates an object
constructor with an optional, typed update method. A closed command definition
also generates a constructor that requires all mandatory fields and accepts a
callback returning a typed value or a promise of that value. The generated
contract-indexed receiver overload preserves the required contract fields and
accepts the constructed config on `NgModule` and `RouterModule`. The compiler
checks the relation between the two config types because the declaration only
makes `id` optional. Browser checks include direct configs and both factory
forms. Open field access on a dependent config still requires a concrete type
application. The contract-indexed `$workflow` service also accepts the
constructed config and returns a workflow with the same contract.

The binding manifest reports `coverage.complete: false` and
`coverage.skipped_declarations`. The direct declaration CLI also warns that
bindings are incomplete. These outputs must not be treated as full package
parity merely because generation succeeds. The existing Node generator wrapper
returns the input manifest; consumers should inspect the emitted binding
manifest for coverage status.

## Reproduce with the current compiler

Rebuild `terlc`, `terlan-vm` and `terlan-native-worker` together in the compiler
repository before compatibility checks:

```sh
cargo build -p terlan --bin terlc --bin terlan-vm --bin terlan-native-worker
```

From `integrations/terlan`, generate into a new directory and check the probe:

```sh
bindings_dir=$(mktemp -d /tmp/angular-terlan-parity.XXXXXX)
node tool/bindings.mjs \
  --compiler /home/anatoly/Applications/terlan/terlan/target/debug/terlc \
  --runtime-root ../.. \
  --out "$bindings_dir"

export TERLAN_JS_BINDING_MANIFESTS="$bindings_dir/std/js/manifests/std_js_bindings.json"
/home/anatoly/Applications/terlan/terlan/target/debug/terlc check \
  probes/terlan/angular/probes/ModuleMembers.terl \
  --cache-dir "$bindings_dir/cache"
/home/anatoly/Applications/terlan/terlan/target/debug/terlc build \
  probes/terlan/angular/probes/ModuleMembers.terl \
  --target js.shared --out-dir "$bindings_dir/compiled" \
  --cache-dir "$bindings_dir/cache"

TERLC=/home/anatoly/Applications/terlan/terlan/target/debug/terlc make check
```

The last check verifies module creation and lookup, bootstrap, standalone
injector creation, component registration, lifecycle, rendered interaction,
state registration, nested routes, and callable SSE.
