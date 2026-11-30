# AngularTS Terlan integration coverage

## Scope

The public AngularTS `ng` namespace in `@types/namespace.d.ts` is the type-level
source of truth. Resolved public declarations, including inherited members and
referenced parameter/result types, are the member-level source of truth.
The checked-in Terlan sources come from those declarations. The integration
verifies generation, type checking and JavaScript execution with a Todo app
and a fixture that exercises additional binding shapes.

| Area | Angular surface | Current status |
| --- | --- | --- |
| Runtime | Module creation/retrieval, bootstrap, injector creation, model/scope/controller/injector lookup, runtime invocation, version and runtime composition | Generated typed overloads create and retrieve modules with a checked route-map type. Browser tests exercise bootstrap, standalone injector creation, scope and injector lookup, normalized attributes, and typed runtime composition with module callbacks, providers, services, filters and directives. Terlan calls the generated `create_angular` and `define_angular_element` functions through the published ESM entry points |
| Dependency injection | Typed tokens, built-in service tokens, typed injector lookup and injectable factories | Generated fixed-key lookups cover built-in services and custom keys declared in concrete injector aliases. `AnnotatedFactory.pack` checks the factory signature and preserves token order. Generic token values and open key-dependent lookup remain incomplete |
| Module registration | Constants, config/run blocks, components, directives, controllers, services, factories, values, providers, decorators, animations, filters, routers, REST, WASM, workers, stores, realtime transports and web components; all current public NgModule members | Typed service, filter, named controller, and provider registration. Browser tests cover object, factory, and constructor providers. Inline-template and template URL component registration use the declared default controller type |
| Components and directives | Typed controllers, inputs/outputs, binding modes, template/template URL, require and transclusion, compile/link/pre/post callbacks, validation and forms | Generated constructors register inline, external, and programmatic views. `NgModule.component` and `RouterModule.component` infer factory controller types and check binding modes from inline options. A concrete overload alias can also retain the inferred controller type in a programmatic view. The browser fixture applies a generated class map and runs a Terlan validator through a model controller |
| Lifecycle | Init, changes, checking, destruction, post-link and after-render callbacks with receiver identity and cleanup | Generated controller records accept init, changes, destroy, post-link, and after-render callbacks. The browser fixture exercises init, typed input changes, and destroy |
| Scopes and models | Typed state, reactive shared models, updates, watches, events, teardown and form-control callbacks | Generated bindings cover string, number, and symbol indexes, proxy traps, scope event targets, watches, and events. Browser tests exercise scoped state reads and writes, notifications, event propagation, and deregistration |
| Built-in services | Compile, controller, HTTP, templates, parsing/interpolation, filters, logs, exceptions, events, location, scrolling, animation, cookies, storage and other public service types | The browser fixture calls generated `$compile` and `$parse` bindings on Angular's injector. It links a directive and evaluates an expression with locals. It also makes a typed HTTP request and reads its body, request method, and transport status |
| Routing | Route declarations, parameters/resolves, state, transitions, registry and router configuration | Terlan builds custom parameter definitions and calls `NgModule.router` and `RouterModule.router` directly. It can register a Terlan record and derive its route map from the TypeScript declaration at the call site. Browser tests cover navigation, parameter encoding and decoding, and a typed async resolve with an injected dependency |
| Extended APIs | Machines/workflows, REST resources, SSE/WebSocket/WebTransport, workers/WASM, programmatic views, web components and platform-facing public shapes | The browser fixture exercises typed SSE registration and dedicated workers through `NgModule.worker` and a generated specialization of Angular's `$worker` call signature. It constructs state-inferred machine configs for standalone and named creation and builds string-keyed transition tables with typed required and optional payloads. It also registers a native service worker with typed scope, script type, and cache options. The REST, WebSocket, WebTransport and WASM registration signatures generate. Broader authoring and runtime coverage remain incomplete |
| Distribution | Runtime and declaration version alignment, reproducible generated source, documented consumer build | Checked-in snapshot under `generated/` with a regeneration check |
| Validation | Freshness, negative type checks and browser tests of Terlan-authored applications | Fresh generation, standalone fixture, and Todo browser checks |

## Coverage rules

1. Every public namespace type needs an explicit Terlan mapping and status.
   Inherited members, callbacks, overloads, optionality, generics, config shapes
   and referenced public types are part of that mapping.
2. A generated filename or module header does not establish coverage. Core
   types such as Angular, NgModule, Scope, InjectorService and HttpService must
   expose their typed operations. An alias to `Dynamic` does not meet that rule.
3. Intentional dynamic interoperability must be tied to a genuinely dynamic
   upstream contract and documented individually. Missing import resolution or
   unsupported types must not silently become a successful coverage result.
4. Angular API contracts come from upstream declarations. Shared TypeScript
   parsing, type resolution and JavaScript interop belong in the compiler and
   standard library. The integration supplies version alignment, examples and tests.
5. Unsupported APIs remain visible gaps. Type and member checks must detect
   newly exported symbols, declaration changes and removed members. A lifecycle-only test
   cannot serve as the full integration acceptance gate.
6. The inventory records operations declared on union members. If the TypeScript
   checker requires narrowing, coverage requires a checked projection and reports
   any unconditional binding separately.

## Acceptance evidence

- Fresh generation reproduces the checked-in binding source from the selected
  AngularTS declarations.
- The compiler type-checks a Terlan consumer against fresh bindings and emits
  JavaScript that calls the matching Angular runtime.
- The generator resolves the declared readonly injection token object.
  `Angular.tokens` and `AngularService.tokens` expose the same type.
  The browser checks that both return the original table and preserve
  the exact `$scope` and `$state` values.
- The declaration graph resolves the `typeof ScopeElement` class value on
  `Angular` and `AngularService`. The generated class binding exposes the
  static `observedAttributes` getter and respects the abstract declaration.
  The browser checks the getter through the Angular runtime and injector.
- Canvas support retains the finite `"2d"`, `webgl`, and `webgpu` keys in
  its generated record. The browser checks construction, reads, and writes
  through the AngularTS canvas service. The generated router scroll binding
  also preserves the declared string alternatives alongside Boolean and
  options values.
- The generated `AriaService.config` method derives its return type from the
  selected `AriaConfig` key. The browser checks Boolean and string-literal
  results for a runtime-selected key. The compiler rejects a misspelled key.
- The generated `WorkflowResult.status` getter exposes the exact status
  choices from both result branches. The browser uses the getter on completed
  and cancelled commands.
- The generated `WorkflowCommandContext.data` getter exposes a shallow
  readonly view of the original JavaScript object. `get` reads required
  fields and `get_optional` reads declared fields that may be undefined.
  Browser tests preserve false, empty strings, and null and return `None`
  for missing or undefined values. The compiler rejects unknown keys and
  writes through the view.
- Wasm load options use the generated `WebAssembly.Imports` dictionary
  from TypeScript's standard library. The browser checks that the guest
  reads a supplied global through module registration and direct service
  loading. The compiler checks that `WasmService.load` callers satisfy the
  declared `WebAssembly.Exports` bound.
- WebAssembly export values retain the standard default type argument for
  `Global`. A generated view of `Pick<WebAssembly.Memory, "buffer">`
  exposes the readonly buffer and preserves its identity for native memory
  and for an object that supplies just that property.
- Native capability results preserve TypeScript `true` as an exact type and
  the original JavaScript boolean value. The compiler rejects `false` in
  a position that requires `true`. A union of both literals accepts any boolean.
- The generator exposes the optional programmatic view on `ComponentDefault`
  and on a declaration that supplies a concrete controller. The callback's
  controller and host element stay typed. The browser checks absence and
  verifies that forwarding the original Angular context returns the same DOM
  node to Angular.
- The standalone `ComponentDefinitionDefault` constructors preserve the
  three rendering alternatives. The browser checks the generated getter for
  each rendering field, the omission of the other fields, and the rendered
  output for a programmatic view, inline template, and external template.
- Inline TypeScript dependency tuples generate a typed pack operation.
  A programmatic component passes an ordinary Terlan factory as the
  final tuple member. Angular injects the named value into the factory,
  and the view reads it from the controller. The compiler rejects a string
  in the factory slot.
- The generated `$controller` lookup exposes both call declarations. The
  exact `true` overload returns the callable initializer and preserves its
  typed instance before and after initialization. The required locals slot
  accepts the native JavaScript `undefined` value. A negative check rejects
  `false` for the deferred overload.
- Generated filter registration preserves the callback returned by a variadic
  factory. Angular renders filters registered with a plain Terlan factory and
  an annotated factory that receives an injected label. The fixture also
  registers a filter through the generic routed module receiver. A negative
  type check rejects a factory that returns a string.
- Terlan retrieves the registered function through the generated `$filter`
  lookup and invokes it with a native argument array. The browser checks
  that the call spreads values in order and preserves object identity.
  Negative type checks reject a scalar argument and an unchecked string result.
- Generated model operations preserve the bound on the state type. Terlan
  registers a record, a JavaScript dictionary, a plain factory, and an injected
  factory, and also registers state on a routed module. The browser checks the
  typed snapshot and restore operations and the shared proxy identity.
  Negative type checks reject array state and unchecked factory results.
  An optional sync-target restore method returns `None` when absent and
  preserves the receiver, promise identity, and raw nullable promise values.
- Generated app-component registration preserves the declared object bound and
  the complete options record. The browser renders Terlan-authored state, checks
  native Boolean attribute coercion, and exercises connect, attribute change,
  cleanup, and disconnect callbacks. The generated `Scope & T` binding presents
  the same JavaScript object through both its Angular scope contract and its
  declared state type. The fixture verifies both views on a registered element
  and a child scope created through the generated `$webComponent` lookup.
  A negative check rejects scalar state.
- Generated composition and custom element option constructors preserve
  readonly module callback arrays and provider, service, filter and directive
  registries. Angular calls a Terlan module registrar, constructs both provider
  forms, resolves annotated services and filters, and links a plain and an
  annotated directive. The fixture verifies collection identity and omission of
  absent fields. The same generated options reach the ESM runtime and custom
  element factories through compiled Terlan calls. The browser also checks
  the custom element factory alias and the identity of the exported module
  callback. Todo obtains the exported Angular singleton through Terlan.
- The Angular compiler calls a Terlan clone callback through the generated
  `LinkFn` binding. The browser checks that it receives the original scope
  and cloned node. A negative build checks the callback parameter types.
- The generator preserves the tagged `WorkerModelMessage[T]` variants and
  requires a string-keyed JavaScript record when constructing them. A dedicated
  worker uses the generated bindings to read Angular's subscribe and update
  messages, narrow the update to a typed snapshot, and send a snapshot back
  to Angular. The browser checks both omitted and supplied restore options.
- The generated `StateService[Routes]` operations accept a route name and
  its matching Terlan record for `href`, `prefetch`, and `go`. The conditional
  overloads accept state declarations and state objects even when the route
  map is a Terlan type parameter. Browser tests verify URL construction,
  prefetch without navigation, navigation by declaration, and decoded route parameters. The
  compiler rejects arbitrary strings on the conditional overload for a typed
  route map. Routes with no required parameters accept an explicit `None`
  before the options argument and pass JavaScript `undefined` in that slot.
  Required route parameters still need a record. Payloads that require
  JavaScript conversion use concrete route specializations.
- The generator derives `CurrencyFilterOptions` from the pinned
  `Intl.NumberFormatOptions` declaration and its currency-display registry.
  The browser passes the generated record to Angular's currency filter and
  checks the result, including the selected currency and grouping behavior.
- The generated `$storage` lookup obtains the generic persistent proxy
  factory through its TypeScript `typeof` declaration. A browser fixture
  passes a typed Terlan record, persists changes to local storage, and reads
  the original record fields after restore. It exercises custom serialization,
  deserialization into a typed partial record, the default serializer, a
  readonly dictionary, and numeric and symbol keys. The generated call's
  `RawValue` bound requires values with a direct JavaScript representation.
- Angular's `ng-class` directive consumes a readonly class array built in
  Terlan. The generated `ClassValue` alias preserves strings, maps, array
  identity, `null`, and `undefined` across JavaScript calls.
- A TypeScript alias whose values are `null`, `undefined`, or their union
  generates the corresponding raw JavaScript types. The browser checks those
  results through Angular's injector and through generated method parameters
  and results. The compiler rejects using an undefined service as `Null`.
- Inline readonly dictionaries expose typed string-key lookups. Native
  capabilities and upload headers preserve object identity, missing keys, and
  optional property absence. The compiler rejects an index write.
- Closed aliases preserve bounded string type arguments through generated
  literal types. A Terlan delivery policy lets one event through and drops
  another. The browser also reads a generated key of the native capability map.
- The generator derives `SwapMode` from the keys of Angular's declared
  constant. A generated realtime message constructor supplies `textContent`
  to `ng-sse`. The browser checks that Angular displays the payload as text
  at the specified target. A negative build rejects an undeclared mode.
- The default AngularTS directive overload generates receiver methods on
  `NgModule` and `RouterModule`. The browser exercises plain and annotated
  Terlan factories, checks injected values, and verifies that calling a typed
  directive factory preserves the identity of its returned object or callback.
  Controller-specific inference remains partial.
- The generated directive controller getter preserves registered names,
  constructors, callbacks, dependency-token arrays, and optional absence.
  The controller instance keeps its own fields and the Angular lifecycle
  fields through the TypeScript intersection.
- The bounded AngularTS workflow definition overload generates receiver methods
  on `NgModule` and `RouterModule`. Terlan registers a direct definition, a
  plain factory, an annotated factory, and a definition on a routed module.
  The browser invokes each registered command and verifies the Terlan
  callback result and an object-form pending transition followed by the
  successful state change. The generated `Workflow.run` receiver method
  derives the input and promise result from the command key. The browser
  verifies exact and union-valued command names, both result types, and
  omission when the declared input admits `undefined`. The compiler rejects
  a command outside the declared map and a return type that excludes one
  possible result. A mixed command map exercises the TypeScript conditional
  fallback to `unknown`. The browser checks omitted input, false, and an
  object passed and returned by identity. A concrete specialization also verifies an optional boolean
  through Terlan's `Option` type and distinguishes `None` from `false` and
  `true`. Terlan reads the exact state type and the typed
  data record from the workflow and its snapshots. The browser checks those
  reads before, during, and after a command. A transition derived from the
  concrete config generates a state literal and an object constructor with
  an optional update callback. Terlan constructs the complete config and
  its required command fields using generated constructors. Terlan passes it
  to the contract-indexed receiver overload as a direct config, a plain
  factory, an annotated factory, and a config on a routed module. Angular runs
  the transition forms, executes commands returning values and promises, and
  calls the Terlan update with the typed input and workflow data. Compiler
  checks reject a boolean input for a string command, a workflow receiver or
  registration config with an incompatible contract, and an incompatible
  update callback. Command input and output types that require JavaScript
  conversions still use concrete specializations.
- A concrete workflow supervisor declaration generates receiver bindings for
  `snapshot`, `ready`, `persist`, and `recover`. Terlan reads the exact
  state and data types for both a workflow instance and a workflow
  configuration in the supervisor map. It looks up both entries through
  generated receiver methods and verifies their JavaScript instance identity.
  The browser checks that commands change the current snapshot while an earlier
  snapshot retains its values. The same declarations generate typed
  supervisor creation and named registration through public receiver methods.
  The browser exercises direct, plain-factory, and annotated-factory
  registrations through the injector.
  Separate configs exercise creation without storage, IndexedDB by name,
  an explicit IndexedDB config, and a custom adapter. The browser verifies
  that all three storage modes save and recover the typed snapshot.
  Generated configuration getters read the ID, workflow map, storage choice,
  and both optional flags. The browser verifies workflow identity and
  distinguishes an absent flag from an explicit `false`.
  A negative compile rejects a workflow with a different command contract.
  A literal workflow key whose field accepts either a configuration or a
  workflow instance projects both possible workflow contracts. The browser
  verifies both paths, and the compiler rejects treating their result as a
  single contract.
  A variable with a generated finite string type can select any of the
  declared workflow keys. Terlan projects the union of the corresponding
  contracts and rejects a key type with an undeclared name.
  An explicit key type controls the same projection. A key union preserves
  every selected contract even when the call supplies a literal key. The
  browser verifies the selected instance and a single evaluation of a
  computed key. A closed workflow map rejects an explicit `String` domain.
  Module-qualified calls and selected imports use the same key constraint
  and result projection. The compiler verifies that the module exposes
  the receiver type before using its generated lookup.
  String-indexed workflow maps accept ordinary string variables and preserve
  the element's projected contracts. The browser also checks Angular's
  unknown-name exception. Maps with `unknown` values use the published
  default workflow contract. A key union containing an `unknown` entry
  also uses that default because TypeScript evaluates the indexed value
  before the conditional result. The browser checks the selected instance
  and its state. The compiler rejects treating a default result as a
  workflow with required application fields. Plain definitions retain
  the constraint inferred by TypeScript, including definitions with
  workflow data, commands, and command callbacks. An entry missing
  required definition fields uses the default workflow contract. A
  migration callback with a typed snapshot result supplies the data
  and exact string state of its workflow contract. The browser restores
  a legacy snapshot through the selected workflow and verifies its
  identity, state and migrated data.
- The binder resolves the default argument of `Uint8Array` from the bundled
  TypeScript declarations. Terlan passes `ReadableStream[Uint8Array[ArrayBuffer]]`
  to the generated stream receiver methods. Chromium, Firefox, and WebKit
  exercise text that spans UTF-8 chunks, a custom line separator, and typed
  JSON lines with callbacks. The same default resolves the WebTransport
  buffer input union, `sendDatagram`, `sendStream`, the datagram payload and
  the transform callback. The generated `is_readable_stream` receiver returns
  the original stream in `Some` when Angular's type predicate succeeds. The
  browser reads that stream and checks that a plain object yields `None`.
- The default transition contract resolves its computed string keys and keeps
  the JavaScript field names `from` and `to`. Generated bindings expose
  transition and state hooks. Generated match criteria omit unselected fields.
  The browser verifies typed injector lookup, route cancellation, callback
  argument identity, and deregistration that returns Terlan `Unit`.
- A redirect result union has a generated constructor for its object branch.
  The browser reads the optional state name and checks that the constructor
  omits absent parameters. It exercises an async redirect returning that
  object, a string redirect, and a callback returning JavaScript `undefined`.
- The router error boundary reuses the generated redirect target. The browser
  verifies that Angular follows it after a resolver fails. Native replies
  preserve string and structured errors, including optional diagnostic details.
- The generator specializes the declared default `StateService` arguments.
  Terlan uses the generated injector lookup, builds an href, and prefetches
  before navigation. The transition retains its native promise identity and
  typed result. The default overload is rejected for a custom route map.
- A concrete TypeScript route map generates `go`, `prefetch`, and `href`
  receiver operations for each declared route, including routes computed
  by `RoutesOf`. Calls such as `state.href("typedDetails", params)`
  select the generated signature from the route name and check its remaining
  arguments. Shortened signatures preserve the JavaScript argument count.
  An explicit `None` sends an `undefined` argument. The browser fixture gets
  the original state service through the generated typed injector binding and
  exercises required arguments, optional
  fields, and a route without parameters. Generated constructors
  preserve JavaScript field names and omit absent properties. The compiler
  rejects missing required arguments and incompatible field types. An explicit
  method specialization for an unknown route is skipped.
- A concrete TypeScript machine contract generates the typed `can_finish`
  and `send_finish` receiver methods for the declared `finish` event. Terlan
  constructs the config, state records, data, and transition through the
  generated bindings and creates the machine through `$machine`. It also
  registers a direct config and a factory with `NgModule.machine`. The guard
  reads a read-only view, and the update writes the typed data field. The
  browser checks guard rejection, the successful transition, the changed
  snapshot, and result narrowing. Negative type checks reject a boolean
  payload and mutation through the guard view.
- The generated named machine overload infers the data and state types from
  an inline config. The browser resolves and advances machines registered on
  both ordinary and routed modules. It exercises direct configs, plain
  factories, and dependency-annotated factories, including omitted data.
  The compiler rejects an initial state that is missing from the supplied map.
- The generated `MachineService.call` overloads infer the result from an inline
  configuration with or without data. The browser exercises receiver calls,
  qualified calls and selected imports. It reads a typed data field, checks
  the initial state, and advances a machine created without data.
- The generated `WorkflowService.call` overload infers data, states, command
  names, and command input and output from an inline definition. The browser
  runs a Terlan callback through the resulting Angular workflow. The compiler
  rejects a Boolean input for the inferred string command.
- The generated ESM binding for `defineWorkflow` retains the checked workflow
  config and the original definition as two typed views. The browser passes the
  returned value directly to `$workflow`, executes a command, and reads the
  definition's ID. The compiler rejects an invalid ID type and conflicting
  inference from intersection operands.
- A string-keyed machine contract generates a typed transition dictionary and
  receiver methods that accept runtime event names. The browser checks unknown
  events and guard rejection, then uses the typed update callback to distinguish
  an omitted payload from `false`. A compiler check rejects a string payload
  for the Boolean contract.
- Angular's HTTP bindings preserve the browser's `RequestCredentials` values.
  The browser fixture supplies `omit` from Terlan and checks the response
  config and the Fetch option. The cookie expiry getter preserves the identity
  of the JavaScript `Date` and returns `None` for an absent expiry.
- The generated state-registry callback preserves `registered` and
  `deregistered` as a checked string type. The browser fixture reads the typed
  state names and verifies that the returned cleanup stops notifications.
- Generated event-bus listeners preserve their JavaScript receiver and deliver
  rest arguments in order as a typed array. The browser fixture checks plain,
  one-shot, and context-bound subscriptions, direct invocation, and cleanup.
  The contextual overloads infer the context from the context argument and
  check the listener against it. Negative checks reject an incompatible
  context and a listener as the sole source for context inference.
- Terlan builds a REST request and calls the Angular cache backend through the
  generated `RestBackend` binding. The browser checks network and cache source
  values and metadata inherited through `Partial<HttpResponse<T>>`. Terlan
  passes the generated string converters directly to `Option.map`. A cached
  response with only a payload leaves the HTTP metadata absent, and the HTTP
  backend's response leaves the cache source absent. A negative type check
  rejects a source string outside the declared set.
- The generated `RestCacheStore.set` binding infers the payload type from an
  inline response. The browser checks payload identity at the storage
  boundary. A compiler check rejects incompatible inherited HTTP metadata.
- The generated `RestService.update` receiver accepts a typed subset of the
  entity fields. The browser checks the exact PUT payload for field updates
  and an empty patch, the complete response entity, and a JSON null result.
  The compiler rejects a field of the wrong type.
- Generated credentials configuration bindings preserve the exact allowed
  elements of the readonly preference array. Angular uses its sequence
  to choose credentials in the browser. The test also checks array identity,
  a `None` read after clearing the preference, and compiler rejection of an
  undeclared choice.
- The generated security policy receiver preserves the synchronous request,
  asynchronous navigation, and mixed-context overloads. The context types,
  decision types, and request constructor are available through
  `terlan.angular.ng.SecurityPolicy`. The browser calls the constructor,
  checks allow, deny, and redirect decisions, and reads readonly policy
  metadata and navigation parameters. A string fallback through `Option.with_default`
  applies when the parameter dictionary is absent. An existing empty
  dictionary returns JavaScript `undefined` for the missing key. The
  compiler rejects treating a request decision as a promise.
- Generated native capability table bindings preserve raw `undefined` in a
  nested method contract and read the exact `open-settings` key. The browser
  fixture passes JavaScript records through these generated operations and
  checks object identity. It also verifies the generated empty event record.
- Generated native capability aliases resolve method and event names from
  capability keys and infer their contracts, parameters, results, and event
  payloads. A union of capabilities exposes only the keys shared by every
  member. The compiler rejects method and event keys outside that set.
- Generated `NativeService.call` and `NativeService.on` bindings apply those
  contracts to receiver calls with exact or union-valued keys. The browser
  fixtures verify request options, supplied and omitted payloads, reply
  identity, event delivery, and unsubscription. The compiler rejects a
  payload of the wrong type and a result annotation that excludes a possible
  reply.
- Every declared entry in the native capability method and event maps has
  a generated binding. The browser exercises navigation results with raw
  `null`, checked strings and typed common fields. It also checks that the
  broad credential branch can carry the same tag as a specific branch and
  keeps its original record shape. Generated narrowing exposes a cancelled
  navigation's `reason`, an unrouted pop's `previous_location`, and the
  specific password credential fields. The browser checks that valid
  narrowing preserves identity and that overlapping tags with missing or
  wrong-typed fields return `None`.
- The native navigation event combines the named bridge and platform unions.
  Generated narrowing uses their disjoint `source` values, so both arms can
  have phase `completed`. The browser verifies the common nullable `url`
  getter, identity of both arms, and a cancellation read through the event map.
- Generated worker configurations preserve the restart discriminant and omit
  absent options. The browser checks that real dedicated workers receive their
  configured names and run Terlan decoders.
- Terlan registers both a compiled WebAssembly module and raw module bytes.
  The browser checks the generated resource getters, source identity, and
  the result of calling the instantiated module.
- Terlan creates HTML, SVG, and MathML nodes through the generated tag
  factories. The browser also checks the open namespace lookup and verifies
  that a button rendered by Angular dispatches a pointer event into Terlan.
  A constructor derived from a TypeScript property selection combines the
  typed event handler, a reactive inherited DOM property, and static `aria-*`
  and `data-*` attributes in one options record. `view().attrs(...)` accepts
  an open dictionary of typed attribute values. The browser checks that an
  attribute built with a runtime key updates when its reader's scope state
  changes. `view().props(...)` assigns a literal DOM property. Other view
  helpers remain incomplete.
- Generated concrete view-property bindings follow DOM inheritance. The
  default `Element` binding exposes `id` and `className`, while a concrete
  `HTMLButtonElement` alias can construct a `disabled` option. The browser
  checks that it creates a disabled button and that an explicit `null` stays
  present in the generated `id` getter. The fullscreen event callbacks
  receive the original `Element` as their first Terlan argument, followed
  by the original `Event`. A negative check rejects a callback that expects
  a `Document` receiver.
- A generated `childNodes` option preserves the identity and type of a live
  DOM `NodeListOf<ChildNode>`. Equivalent inherited and explicit `role`
  declarations produce one binding, which the browser fixture uses to render
  a button with `role="switch"`.
- Concrete view options support typed `aria-*` and `data-*` indexes. The
  browser fixture constructs an empty options record, reads a missing key,
  then writes and reads a runtime-selected attribute before rendering the view.
- DOM constants retain their numeric singleton types in generated options.
  The browser compares a literal and a callback result with `Node.ELEMENT_NODE`.
  A negative build rejects an `ATTRIBUTE_NODE` value for that property.
- The Todo app compiles against the checked-in bindings and exercises task
  creation, completion and archiving in Chromium, Firefox and WebKit.
- Negative compilation checks reject mismatched dependency and callback types.

## Diagnostic inventory

`make coverage` resolves the public `ng` namespace directly from the pinned
AngularTS declarations. The report checks the runtime version and declaration
hashes, counts public properties and methods including inherited and mapped
members, and records call signatures, constructors, and index signatures.
It records transparent Terlan function types as directly callable and marks
known gaps in JavaScript return conversion as partial. Operations with fewer
generated bindings than declared overloads are also marked partial. Compiler
skips remain part of the coverage gate.

The generated `ControllerConstructor` and `ProviderDefinition` bindings can
call a nonconstructible function or instantiate a recognizable JavaScript
class. These operations return `Option` and count as partial coverage.
Ordinary functions and opaque wrappers can have ambiguous roles in these
unions and produce `None`. A controller callback that returns JavaScript
`undefined` produces `Some(undefined)`.

The generated `Injectable.new` binding projects the instance type from
the supplied constructor signature. For a union of signatures it accepts
arguments valid for every possible constructor. The class check makes this
operation partial as well. The integration fixture constructs a service
with an ordinary Terlan string and rejects a boolean in the same slot.

AngularTS 0.37.0 exposes typed `NgModule.service` through the generated
`NamedServiceInjectable` branches. The generator verifies concrete route
applications for the direct routing bindings. The browser fixture writes and
reads generated `RouteContract` objects through `RouteMap` and checks optional
property omission and JavaScript object identity. See [COMPILER_BLOCKERS.md](COMPILER_BLOCKERS.md).
