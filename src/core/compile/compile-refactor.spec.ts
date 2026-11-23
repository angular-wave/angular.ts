/// <reference types="jasmine" />
import { Angular } from "../../angular.ts";
import { dealoc } from "../../shared/dom.ts";
import { wait } from "../../shared/test-utils.ts";
import { CompileAttributeState } from "./compile.ts";

interface RefactorScope extends ng.Scope {
  original: string;
  replacement: string;
  observedTitle?: string;
  hidden: boolean;
  label: string;
}

describe("compiler refactor regressions", () => {
  let angular: Angular;
  let host: HTMLDivElement;
  let scope: RefactorScope;
  let compile: ng.CompileService;
  let errors: unknown[];
  let failingPhase: "pre" | "post" | undefined;
  let failure: Error;
  let calls: string[];

  beforeEach(() => {
    angular = new Angular();
    host = document.createElement("div");
    document.body.appendChild(host);
    errors = [];
    failingPhase = undefined;
    failure = new Error("link failed");
    calls = [];

    angular
      .createModule("compileRefactorTests", [])
      .factory("$exceptionHandler", () => (error: unknown): void => {
        errors.push(error);
      })
      .directive("refactorProbe", () => ({
        compile() {
          const links = {
            _linkCtx: {},
            pre(): void {
              calls.push("pre");
              if (failingPhase === "pre") throw failure;
            },
            post(): void {
              calls.push("post");
              if (failingPhase === "post") throw failure;
            },
          };

          return links;
        },
      }));

    const injector = angular.bootstrap(host, ["compileRefactorTests"]);

    scope = injector.get("$rootScope") as RefactorScope;
    compile = injector.get("$compile");
    scope.original = "original";
    scope.replacement = "replacement";
    scope.hidden = false;
    scope.label = "linked child";
  });

  afterEach(() => {
    angular._composition.destroy();
    dealoc(host);
    host.remove();
  });

  it("falls back to the normalized attribute when source-name metadata is absent", async () => {
    const element = document.createElement("div");

    element.setAttribute("ng-attr-title", "{{original}}");
    host.appendChild(element);

    const link = compile(element);
    const originalName = spyOn(
      CompileAttributeState.prototype,
      "getOriginalName",
    ).and.returnValue(undefined);

    element.setAttribute("title", "{{replacement}}");
    link(scope);
    await wait();

    expect(originalName).toHaveBeenCalledWith("title");
    expect(element.title).toBe("replacement");
    expect(errors).toEqual([]);
  });

  it("preserves a preceding observer when a property binding creates attribute state", async () => {
    const element = document.createElement("div");

    element.setAttribute("ng-observe-title", "observedTitle");
    element.setAttribute("title", "initial");
    element.setAttribute("ng-prop-hidden", "hidden");
    host.appendChild(element);
    compile(element)(scope);
    await wait();

    expect(scope.observedTitle).toBe("initial");
    expect(element.hidden).toBeFalse();

    element.title = "updated";
    await wait();

    expect(scope.observedTitle).toBe("updated");
    expect(errors).toEqual([]);
  });

  for (const phase of ["pre", "post"] as const) {
    it(`reports simple ${phase}-link errors without skipping the remaining link work`, async () => {
      failingPhase = phase;
      failure = new Error(`${phase}-link failed`);

      const element = document.createElement("div");

      element.setAttribute("refactor-probe", "");
      element.textContent = "{{label}}";
      host.appendChild(element);
      compile(element)(scope);
      await wait();

      expect(calls).toEqual(["pre", "post"]);
      expect(element.textContent).toBe("linked child");
      expect(errors).toEqual([failure]);
    });
  }
});
