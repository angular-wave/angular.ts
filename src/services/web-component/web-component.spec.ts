/// <reference types="jasmine" />
import { Angular } from "../../angular.ts";
import { dealoc, getScope } from "../../shared/dom.ts";
import { wait } from "../../shared/test-utils.ts";
import { defined, instance } from "../../shared/test-fixtures.spec.ts";
import { createScope, Scope } from "../../core/scope/scope.ts";
import {
  createWebComponentRuntimeState,
  createWebComponentService,
  destroyWebComponentRuntimeState,
  ScopeElement,
} from "./web-component.ts";

let nextId = 0;

describe("$webComponent", () => {
  let app: HTMLElement;

  beforeEach(() => {
    app = defined(document.getElementById("app"));
    app.innerHTML = "";
  });

  afterEach(() => {
    dealoc(app);
  });

  it("creates scoped custom elements that inherit parent scope", async () => {
    const tagName = nextTagName("scope-card");

    const moduleName = nextModuleName();

    const angular = new Angular();

    angular.createModule(moduleName, []).appComponent(tagName, {
      shadow: true,
      scope: {
        local: "ready",
      },
      inputs: {
        active: Boolean,
        count: Number,
        title: String,
      },
      template: "<p>{{title}}/{{shared}}/{{count}}/{{active}}/{{local}}</p>",
    });

    const rootScope = angular.bootstrap(app, [moduleName]).get("$rootScope");
    rootScope.shared = "root";

    const element = document.createElement(tagName);

    element.setAttribute("active", "");
    element.setAttribute("count", "2");
    element.setAttribute("title", "hello");
    app.appendChild(element);

    await wait();
    await wait();

    const elementScope = defined(getScope(element));

    expect(defined(elementScope.parent).id).toBe(rootScope.id);
    expect(defined(element.shadowRoot).textContent).toContain(
      "hello/root/2/true/ready",
    );

    if (
      !("count" in element) ||
      typeof element.count !== "number" ||
      !("active" in element) ||
      typeof element.active !== "boolean"
    ) {
      throw new TypeError(
        "Expected initialized numeric and boolean component inputs",
      );
    }
    element.title = "bye";
    element.count = 3;
    element.active = false;

    await wait();

    expect(defined(element.shadowRoot).textContent).toContain(
      "bye/root/3/false/ready",
    );

    rootScope.shared = "next";

    await wait();

    expect(defined(element.shadowRoot).textContent).toContain(
      "bye/next/3/false/ready",
    );
  });

  it("supports service-level element scopes for hand-written elements", () => {
    const angular = new Angular();

    const host = document.createElement("section");

    app.appendChild(host);

    angular.bootstrap(app, []).invoke([
      "$webComponent",
      "$rootScope",
      ($webComponent: ng.WebComponentService, $rootScope: ng.Scope) => {
        const scope = $webComponent.createElementScope(host, {
          title: "manual",
        });

        expect(scope.title).toBe("manual");
        expect(defined(scope.parent).id).toBe($rootScope.id);
        expect(getScope(host)).toBe(scope);
      },
    ]);
  });

  it("creates detached isolate element scopes with the root as parent", () => {
    const angular = new Angular();

    angular.bootstrap(app, []).invoke([
      "$webComponent",
      "$rootScope",
      ($webComponent: ng.WebComponentService, $rootScope: ng.Scope) => {
        const host = document.createElement("section");
        const scope = $webComponent.createElementScope(
          host,
          { title: "isolated" },
          { isolate: true },
        );

        expect(scope.title).toBe("isolated");
        expect(defined(scope.parent).id).toBe($rootScope.id);
      },
    ]);
  });

  it("applies typed app-wide defaults to app components", async () => {
    const tagName = nextTagName("default-shadow-card");
    const moduleName = nextModuleName();
    const angular = new Angular();

    angular
      .createModule(moduleName, [])
      .config({
        $webComponent: {
          defaults: {
            shadow: true,
          },
        },
      })
      .appComponent(tagName, {
        scope: { title: "configured" },
        template: "<span>{{title}}</span>",
      });

    angular.bootstrap(app, [moduleName]);

    const element = document.createElement(tagName);

    app.appendChild(element);
    await wait();
    await wait();

    expect(element.shadowRoot?.textContent).toContain("configured");
  });

  it("reports detached lifecycle callback failures", async () => {
    const tagName = nextTagName("failing-lifecycle-card");
    const moduleName = nextModuleName();
    const angular = new Angular();
    const callbackError = new Error("connected failed");
    const exceptions: unknown[] = [];

    angular
      .createModule(moduleName, [])
      .config({
        $exceptionHandler: {
          // @ts-expect-error Exercise recovery after a deliberately non-throwing error reporter.
          handler: (error: unknown) => {
            exceptions.push(error);
          },
        },
      })
      .appComponent(tagName, {
        template: "<span>connected</span>",
        connected(): undefined {
          throw callbackError;
        },
      });

    angular.bootstrap(app, [moduleName]);
    const element = document.createElement(tagName);

    app.appendChild(element);
    await wait();
    await wait();

    expect(exceptions).toEqual([callbackError]);
    expect(element.textContent).toContain("connected");
  });

  it("reports input and teardown callback failures while completing teardown", async () => {
    const tagName = nextTagName("failing-teardown-card");
    const moduleName = nextModuleName();
    const angular = new Angular();
    const cleanupError = new Error("cleanup failed");
    const disconnectedError = new Error("disconnected failed");
    const attributeError = new Error("attribute failed");
    const exceptions: unknown[] = [];

    angular
      .createModule(moduleName, [])
      .config({
        $exceptionHandler: {
          // @ts-expect-error Exercise recovery after a deliberately non-throwing error reporter.
          handler: (error: unknown) => {
            exceptions.push(error);
          },
        },
      })
      .appComponent(tagName, {
        inputs: { title: String },
        connected() {
          return () => {
            throw cleanupError;
          };
        },
        disconnected() {
          throw disconnectedError;
        },
        attributeChanged() {
          throw attributeError;
        },
      });

    angular.bootstrap(app, [moduleName]);
    const element = document.createElement(tagName);

    app.appendChild(element);
    await wait();
    element.setAttribute("title", "changed");
    const scope = defined(getScope(element));
    element.remove();
    await wait();
    await wait();

    expect(exceptions).toEqual([
      attributeError,
      cleanupError,
      disconnectedError,
    ]);
    expect(instance(scope._handler, Scope)._destroyed).toBeTrue();
  });

  it("releases runtime-owned custom element state during teardown", async () => {
    const tagName = nextTagName("runtime-owned-card");
    const angular = new Angular();
    const injector = angular.bootstrap(app, []);
    const rootScope = injector.get("$rootScope");
    const compile = injector.get("$compile");

    const state = createWebComponentRuntimeState();
    const service = createWebComponentService(
      injector,
      rootScope,
      compile,
      state,
      (error) => {
        throw error;
      },
    );
    const events: string[] = [];

    service.defineAppComponent(tagName, {
      shadow: true,
      inputs: { title: String },
      template: "<span>runtime owned</span>",
      connected() {
        return () => events.push("cleanup");
      },
      disconnected() {
        events.push("disconnected");
      },
    });

    const element = document.createElement(tagName);

    app.appendChild(element);
    await wait();
    await wait();

    const scope = defined(getScope(element));

    destroyWebComponentRuntimeState(state);
    destroyWebComponentRuntimeState(state);

    expect(events).toEqual(["cleanup", "disconnected"]);
    expect(instance(scope._handler, Scope)._destroyed).toBeTrue();
    expect(defined(element.shadowRoot).textContent).toBe("");
    expect(() =>
      service.createElementScope(document.createElement("div")),
    ).toThrowError("Cannot use $webComponent after runtime teardown");

    element.setAttribute("title", "stale");
    element.remove();
    app.appendChild(element);
    await wait();

    expect(instance(element, ScopeElement).scope).toBe(scope);
    expect(state.hosts.has(element)).toBeFalse();
  });

  it("cancels pending disconnect teardown during runtime destruction", async () => {
    const tagName = nextTagName("pending-destroy-card");
    const angular = new Angular();
    const injector = angular.bootstrap(app, []);
    const rootScope = injector.get("$rootScope");
    const compile = injector.get("$compile");

    const state = createWebComponentRuntimeState();
    const service = createWebComponentService(
      injector,
      rootScope,
      compile,
      state,
      (error) => {
        throw error;
      },
    );

    service.defineAppComponent(tagName, { template: "ready" });
    const element = document.createElement(tagName);
    app.appendChild(element);
    await wait();

    element.remove();
    destroyWebComponentRuntimeState(state);

    expect(state.hosts.size).toBe(0);
  });

  it("ignores scopes that were already destroyed during runtime teardown", () => {
    const state = createWebComponentRuntimeState();
    const destroyedScope = createScope();
    destroyedScope.destroy();
    state.scopes.add(destroyedScope);

    destroyWebComponentRuntimeState(state);

    expect(state.scopes.size).toBe(0);
  });

  it("destroys active scopes that are not connected to a host", () => {
    const state = createWebComponentRuntimeState();
    const scope = createScope();
    const destroy = spyOn(scope, "destroy").and.callThrough();

    state.scopes.add(scope);
    destroyWebComponentRuntimeState(state);

    expect(destroy).toHaveBeenCalledTimes(1);
    expect<number>(destroy.calls.argsFor(0).length).toBe(0);
    expect(instance(scope._handler, Scope)._destroyed).toBeTrue();
  });

  it("destroys the owned scope after disconnect", async () => {
    const tagName = nextTagName("destroy-card");

    const moduleName = nextModuleName();

    const angular = new Angular();

    const events: string[] = [];

    angular.createModule(moduleName, []).appComponent(tagName, {
      scope: {
        title: "cleanup",
      },
      template: "<span>{{title}}</span>",
      connected({ scope }) {
        scope.on("$destroy", () => {
          events.push("destroy");
        });

        return () => {
          events.push("cleanup");
        };
      },
      disconnected() {
        events.push("disconnected");
      },
    });

    angular.bootstrap(app, [moduleName]);

    const element = document.createElement(tagName);

    app.appendChild(element);

    await wait();
    await wait();

    const scope = defined(getScope(element));

    expect(instance(scope._handler, Scope)._destroyed).toBe(false);

    element.remove();

    await wait(10);

    expect(events).toEqual(["cleanup", "disconnected", "destroy"]);
    expect(instance(scope._handler, Scope)._destroyed).toBe(true);
  });

  it("reuses the active scope when reconnected before teardown", async () => {
    const tagName = nextTagName("reconnect-card");
    const moduleName = nextModuleName();
    const angular = new Angular();
    const firstContainer = document.createElement("div");
    const secondContainer = document.createElement("div");

    angular.createModule(moduleName, []).appComponent(tagName, {
      template: "<span>connected</span>",
    });

    app.append(firstContainer, secondContainer);
    angular.bootstrap(app, [moduleName]);

    const element = document.createElement(tagName);
    firstContainer.appendChild(element);

    await wait();

    const scope = defined(getScope(element));

    secondContainer.appendChild(element);

    await wait(10);

    expect(getScope(element)).toBe(scope);
    expect(instance(scope._handler, Scope)._destroyed).toBeFalse();
  });

  it("dispatches native DOM events from scoped components", async () => {
    const tagName = nextTagName("event-card");

    const moduleName = nextModuleName();

    const angular = new Angular();

    const events: string[] = [];

    angular.createModule(moduleName, []).appComponent(tagName, {
      shadow: true,
      scope: {
        title: "eventful",
      },
      template: `<button ng-click="publish()">{{title}}</button>`,
      connected({ dispatch, scope }): undefined {
        scope.publish = () => {
          dispatch("card-select", { title: scope.title });
        };
      },
    });

    angular.bootstrap(app, [moduleName]);

    const element = document.createElement(tagName);

    element.addEventListener("card-select", (event) => {
      const detail: unknown = instance(event, CustomEvent).detail;
      if (
        detail === null ||
        typeof detail !== "object" ||
        !("title" in detail) ||
        typeof detail.title !== "string"
      ) {
        throw new TypeError("Expected a title in the component event");
      }
      events.push(detail.title);
    });

    app.appendChild(element);

    await wait();
    await wait();

    defined(defined(element.shadowRoot).querySelector("button")).click();

    await wait();

    expect(events).toEqual(["eventful"]);
  });

  it("registers user-authored ScopeElement custom elements", async () => {
    const tagName = nextTagName("scope-element-card");

    const moduleName = nextModuleName();

    const angular = new Angular();

    const events: (string | number)[] = [];

    class StatusCard extends ScopeElement<{
      count: number;
      label?: string;
      increment?: () => void;
    }> {
      static shadow = true;
      static inputs = {
        title: String,
      };
      static scope = {
        count: 1,
      };
      static template = `
        <button ng-click="increment()">
          {{title}}/{{count}}/{{label}}
        </button>
      `;

      connected(): undefined {
        this.scope.label =
          this.injector.get<LabelService>("labelService").value;
        this.scope.increment = () => {
          this.scope.count++;
          this.dispatch("count-change", { count: this.scope.count });
        };
      }

      disconnected() {
        events.push("disconnected");
      }
    }

    class LabelService {
      value = "ready";
    }

    angular
      .createModule(moduleName, [])
      .service("labelService", LabelService)
      .webComponent(tagName, StatusCard);

    angular.bootstrap(app, [moduleName]);

    const element = instance(document.createElement(tagName), StatusCard);

    element.title = "Native";
    element.addEventListener("count-change", (event) => {
      const detail: unknown = instance(event, CustomEvent).detail;
      if (
        detail === null ||
        typeof detail !== "object" ||
        !("count" in detail) ||
        typeof detail.count !== "number"
      ) {
        throw new TypeError("Expected a numeric count in the component event");
      }
      events.push(detail.count);
    });
    app.appendChild(element);

    await wait();
    await wait();

    expect(element instanceof StatusCard).toBe(true);
    expect<ng.Scope>(element.scope).toBe(defined(getScope(element)));
    expect(element.injector.get<LabelService>("labelService").value).toBe(
      "ready",
    );
    expect(defined(element.shadowRoot).textContent).toContain("Native/1/ready");

    defined(defined(element.shadowRoot).querySelector("button")).click();

    await wait();

    expect(events).toEqual([2]);
    expect(defined(element.shadowRoot).textContent).toContain("Native/2/ready");

    element.remove();

    await wait(10);

    expect(events).toEqual([2, "disconnected"]);
  });

  it("lets ScopeElement children inherit parent scopes across shadow DOM", async () => {
    const parentTagName = nextTagName("scope-parent");
    const childTagName = nextTagName("scope-child");

    const moduleName = nextModuleName();

    const angular = new Angular();

    class ChildElement extends ScopeElement {
      static shadow = true;
      static inputs = {
        index: Number,
      };
      static template = `<span>{{items[index]}}</span>`;
    }

    class ParentElement extends ScopeElement {
      static shadow = true;
      static scope = {
        items: ["ready"],
      };
      static template = `<${childTagName} index="0"></${childTagName}>`;
    }

    angular
      .createModule(moduleName, [])
      .webComponent(childTagName, ChildElement)
      .webComponent(parentTagName, ParentElement);

    angular.bootstrap(app, [moduleName]);

    const element = instance(
      document.createElement(parentTagName),
      ParentElement,
    );

    app.appendChild(element);

    await wait();
    await wait();

    const child = instance(
      defined(element.shadowRoot).querySelector(childTagName),
      ChildElement,
    );

    expect(defined(child.scope.parent).id).toBe(element.scope.id);
    expect(defined(child.shadowRoot).textContent).toContain("ready");
  });

  it("supports declarative property and custom event bindings between ScopeElements", async () => {
    const parentTagName = nextTagName("binding-parent");
    const childTagName = nextTagName("binding-child");

    const moduleName = nextModuleName();

    const angular = new Angular();

    class ChildElement extends ScopeElement<{
      value?: string;
      select?: () => void;
    }> {
      static shadow = true;
      static inputs = {
        value: String,
      };
      static template = `<button ng-click="select()">{{value}}</button>`;

      connected(): undefined {
        this.scope.select = () => {
          this.dispatch("child-select", {
            value: `${this.scope.value}!`,
          });
        };
      }
    }

    class ParentElement extends ScopeElement<{ value: string }> {
      static shadow = true;
      static scope = {
        value: "ready",
      };
      static template = `
        <${childTagName}
          ng-prop-value="value"
          ng-on-child-select="value = $event.detail.value"
        ></${childTagName}>
      `;
    }

    angular
      .createModule(moduleName, [])
      .webComponent(childTagName, ChildElement)
      .webComponent(parentTagName, ParentElement);

    angular.bootstrap(app, [moduleName]);

    const element = instance(
      document.createElement(parentTagName),
      ParentElement,
    );

    app.appendChild(element);

    await wait();
    await wait();

    const child = instance(
      defined(element.shadowRoot).querySelector(childTagName),
      ChildElement,
    );

    expect(defined(child.shadowRoot).textContent).toContain("ready");

    element.scope.value = "updated";

    await wait();

    expect(defined(child.shadowRoot).textContent).toContain("updated");

    defined(defined(child.shadowRoot).querySelector("button")).click();

    await wait();

    expect(element.scope.value).toBe("updated!");
    expect(defined(child.shadowRoot).textContent).toContain("updated!");
  });
});

function nextTagName(prefix: string) {
  return `x-${prefix}-${++nextId}`;
}

function nextModuleName() {
  return `webComponentTest${nextId}`;
}
