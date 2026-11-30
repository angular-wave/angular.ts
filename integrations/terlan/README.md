# Angular.ts for Terlan

AngularTS publishes the `.d.ts` files that define this integration. `terlc`
uses Oxc to parse them and generates the Terlan binding source checked in under
[`generated/`](generated/). Application code imports those bindings. `terlc`
type-checks the application and uses Oxc to emit JavaScript calls to AngularTS.
The checked-in binding modules expose their public declarations in `.terl`
sources. A distribution that needs separate `.terli` contracts can generate
them in its output directory by enabling `emit_interfaces` in the binding
input manifest.
See [COVERAGE.md](COVERAGE.md) and [COMPILER_BLOCKERS.md](COMPILER_BLOCKERS.md)
for supported declaration shapes and remaining gaps.

## Build and verify

Run `make release-build types` from the AngularTS repository root. From this
integration directory, regenerate the sources and verify the compiler and app.

```sh
make bindings TERLC=/path/to/terlc
make check TERLC=/path/to/terlc
```

`make bindings-check` regenerates into a temporary directory and compares the
complete output with the checked-in snapshot. `make check` runs that check,
compiles a consumer against fresh generation, builds the Todo app against the
checked-in bindings, and runs both against AngularTS in Chromium, Firefox and
WebKit. AngularTS 0.37.0 is the integration test baseline. The compiler checks
that invalid dependency and factory callback types fail compilation. Chromium,
Firefox and WebKit exercise module creation and lookup, bootstrap, standalone
injector creation, rendered interaction, lifecycle, teardown and a callable SSE
service. Terlan registers a plain callback, an annotated factory, and a
constructor supplied by the fixture through the generated `NgModule.service`
operation. It also registers and renders components with an inline template
callback and a template URL through `NgModule.component`. The fixture registers
an injected controller through `NgModule.controller` and exercises its init and
destroy callbacks. It reads typed `onChanges` records on initial render and
after an input update. It also registers an SSE connection with an annotated
configuration callback and opens it through the compiled injector lookup.
The fixture constructs a typed state, registers it with Angular's state
registry and navigates to its rendered template.

## Todo app

[`examples/basic_app`](examples/basic_app/) uses the generated module, model,
controller, component, scope and bootstrap operations. It passes an inline
options record to `app.component` and ordinary strings to the bindings.
Terlan reads the Angular singleton through a generated
package export, and the HTML loader supplies the mount element. The generated
factory packer accepts the Terlan `initialize` function directly. An AngularTS
model owns the reactive browser view of the Todo list. Generated `$http`
bindings synchronize that model with the Terlan server over JSON.

```sh
make todo-app TERLC=/path/to/terlc
/path/to/terlc serve build/todo-server/_build/web --host 127.0.0.1
```

Open `/assets/index.html` at the HTTPS address printed by the server. The local
example uses an internal certificate so browsers can use secure session cookies.
The Terlan Todo API stores a snapshot per HTTP session. `GET /api/todos` reads
the snapshot and `PUT /api/todos` replaces it with a JSON object containing an
`items` array. Each item has a nonempty `task` and a Boolean `done` field.
The API uses the native worker supplied with the Terlan toolchain.

`make coverage` compares the public AngularTS declaration inventory with
freshly generated bindings and compiler skips. `make coverage-check` requires
complete coverage. `make check` verifies the declaration-to-browser flow above.

Consumers may select an installed runtime using `--runtime-root`; declaration
hashes and the selected runtime version are recorded in the generated binding manifest.
The runtime and its declarations always come from the same directory:

```sh
node tool/bindings.mjs --compiler /path/to/terlc \
  --runtime-root /app/node_modules/@angular-wave/angular.ts \
  --out /app/_build/bindings/angular
```

Set `TERLAN_JS_BINDING_MANIFESTS` to the generated
`std/js/manifests/std_js_bindings.json` when compiling package or application
sources. `make build` emits the shared `Lifecycle` and `Runtime` modules under
`build/compiled` and the browser `Bootstrap` module under `build/browser`.

The generated `terlan.angular.Exports`, `terlan.angular.runtime.Composition`
and `terlan.angular.runtime.WebComponent` modules use AngularTS's published
ESM entry points. They expose checked functions, callable aliases and value
getters. For an unbundled browser build, map the emitted package
specifiers to the corresponding runtime files with an import map. The
integration browser fixture shows this setup.

Declare the integration root as a local `[dependencies]` path for
`terlan.angular.Lifecycle` and `terlan.angular.Runtime`. Declare
`integrations/terlan/browser` as a path dependency for
`terlan.angular.Bootstrap` in browser builds. Changes staged
under this integration run the compilation and three-browser test in the
repository's pre-commit hook; `TERLC` must select a compiler with manifest input
support.

The `compatibility` target retains the two idempotent fixes needed by installed
0.32.0 runtimes. Current Angular.ts source already contains these fixes; the
compiler and applications do not own their implementation.
