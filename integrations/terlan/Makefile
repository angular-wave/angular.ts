TERLC ?= terlc
NODE ?= node
RUNTIME_ROOT ?= $(abspath ../..)
BUILD_DIR ?= build
BINDINGS_DIR ?= generated
BINDINGS := $(abspath $(BINDINGS_DIR))
BINDING_MANIFEST := $(BINDINGS)/std/js/manifests/std_js_bindings.json

.PHONY: bindings bindings-check build build-browser todo todo-api todo-app check compatibility coverage coverage-check parity-check

bindings:
	$(NODE) tool/bindings.mjs --compiler "$(TERLC)" --runtime-root "$(RUNTIME_ROOT)" --out "$(BINDINGS)" --replace

bindings-check:
	$(NODE) tool/bindings.mjs --compiler "$(TERLC)" --runtime-root "$(RUNTIME_ROOT)" --out "$(BINDINGS)" --check

build: build-browser
	TERLAN_JS_BINDING_MANIFESTS="$(BINDING_MANIFEST)" $(TERLC) build src --target js.browser --out-dir "$(BUILD_DIR)/compiled" --declarations

build-browser:
	TERLAN_JS_BINDING_MANIFESTS="$(BINDING_MANIFEST)" $(TERLC) build browser --target js.browser --out-dir "$(BUILD_DIR)/browser" --declarations

todo:
	TERLAN_JS_BINDING_MANIFESTS="$(BINDING_MANIFEST)" $(TERLC) build examples/basic_app --target js.browser --out-dir "$(BUILD_DIR)/todo"
	cp examples/basic_app/index.html examples/basic_app/todo.html "$(BUILD_DIR)/todo/"
	cp "$(RUNTIME_ROOT)/dist/angular-ts.esm.js" "$(BUILD_DIR)/todo/"

todo-api:
	mkdir -p "$(BUILD_DIR)/todo-server/assets"
	cp examples/basic_app/server/terlan.toml "$(BUILD_DIR)/todo-server/"
	cp -R examples/basic_app/server/src "$(BUILD_DIR)/todo-server/"
	$(TERLC) build "$(BUILD_DIR)/todo-server" --target js.browser --out-dir "$(BUILD_DIR)/todo-server/_build"

todo-app: todo
	mkdir -p "$(BUILD_DIR)/todo-server/assets"
	cp -R "$(BUILD_DIR)/todo/." "$(BUILD_DIR)/todo-server/assets/"
	$(MAKE) todo-api

check: bindings-check
	TERLC="$(TERLC)" ANGULAR_RUNTIME_ROOT="$(RUNTIME_ROOT)" ANGULAR_TERLAN_BINDINGS="$(BINDINGS)" $(NODE) --test tests/coverage.test.mjs tests/integration.test.mjs tests/todo.test.mjs

coverage:
	@$(NODE) tool/coverage.mjs --compiler "$(TERLC)" --runtime-root "$(RUNTIME_ROOT)"

coverage-check:
	@$(NODE) tool/coverage.mjs --compiler "$(TERLC)" --runtime-root "$(RUNTIME_ROOT)" --check

parity-check: coverage-check

compatibility:
	TERLAN_ANGULAR_RUNTIME_ROOT="$(RUNTIME_ROOT)" $(TERLC) test tools/src/terlan/angular/tools/AngularCompatibilityTest.terl --target terlan-vm
