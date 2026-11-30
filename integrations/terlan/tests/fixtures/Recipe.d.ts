import type { AnnotatedFactory, ChangesObject, ClassValue, Component, ComponentDefinition, FactoryFunction } from "./@types/interface.d.ts";
import type { InjectorService } from "./@types/core/di/internal-injector.d.ts";
import type { AngularConfigFor, NgModule } from "./@types/core/di/ng-module/ng-module.d.ts";
import type { Scope } from "./@types/core/scope/scope.d.ts";
import type { ParamsOf, RedirectToResult, ResolvesOf, RoutesOf } from "./@types/router/state/interface.d.ts";
import type { StateService } from "./@types/router/state/state-service.d.ts";
import type { HookMatchCriteria } from "./@types/router/transition/interface.d.ts";
import type { Transition } from "./@types/router/transition/transition.d.ts";
import type { EventBus, EventBusListener } from "./@types/services/event-bus/event-bus.d.ts";
import type { SseConnection } from "./@types/services/sse/sse.d.ts";
import type { JsonLineStreamReadOptions, LineStreamReadOptions, TextStreamReadOptions } from "./@types/services/stream/readable-stream.d.ts";
import type { ProgrammaticViewProperties } from "./@types/core/compile/programmatic-view.d.ts";
import type { Machine, MachineConfig, MachineSendResult, MachineService, MachineSnapshot } from "./@types/services/machine/machine.d.ts";
import type { WorkerService } from "./@types/services/worker/worker.d.ts";
import type { WasmAbiExports } from "./@types/services/wasm/wasm.d.ts";
import type { Workflow, WorkflowCommandContext, WorkflowConfig, WorkflowSnapshot, WorkflowSupervisor, WorkflowSupervisorConfig, WorkflowSupervisorSnapshot, WorkflowSupervisorSnapshotMap } from "./@types/services/workflow/workflow.d.ts";

export type ProbeEventContext = { label: string };
export type ProbeWasmAbiExports = WasmAbiExports;
export interface ProbeClassValueHost {
  readonly value: ClassValue;
  read(): ClassValue;
  write(value: ClassValue): void;
}
export type ProbeStreamValue = { label: string };
export type ProbeTextStreamOptions = TextStreamReadOptions;
export type ProbeLineStreamOptions = LineStreamReadOptions;
export type ProbeJsonLinesOptions = JsonLineStreamReadOptions<ProbeStreamValue>;
export type ProbeHookCriteria = HookMatchCriteria;
export type ProbeHookTransition = Transition;
export type ProbeRedirect = RedirectToResult;
export type ProbeEventListener = EventBusListener<ProbeEventContext>;
export type ProbeDefaultEventListener = EventBusListener;
declare const probeEventBus: EventBus;
export type SubscribeToProbeEvent = typeof probeEventBus.subscribe<ProbeEventContext>;

export type ProbeButtonProperties = ProgrammaticViewProperties<HTMLButtonElement> &
  Pick<ProgrammaticViewProperties<HTMLButtonElement>, "aria-label" | "data-state" | "onclick" | "title">;
export type ProbeConcreteButtonProperties = ProgrammaticViewProperties<HTMLButtonElement>;
export type ProbeFullscreenProperties = ProgrammaticViewProperties<HTMLButtonElement> &
  Pick<ProgrammaticViewProperties<HTMLButtonElement>, "onfullscreenchange" | "onfullscreenerror">;
export type State = { label: string };
export type Factory = FactoryFunction<(value: string) => State>;
export type Recipe = AnnotatedFactory<Factory>;
export type StateConstructor = new (value: string) => State;
export type ConstructorRecipe = AnnotatedFactory<FactoryFunction<StateConstructor>>;
export interface InjectableProbeService { readonly label: string; }
export type InjectableProbeConstructor<T> = new (label: string) => T;
export type ProbeServices = { probeState: State; probeRegisteredSse: SseConnection };
export type ProbeInjector = InjectorService<ProbeServices>;
export type ProbeOptionalServices = {
  probeMaybe?: string;
  probeMaybePresent?: string;
  probeMaybeMissing?: string;
  probeOptionalFlag: boolean;
};
export type ProbeServiceLeft = { probeShared?: boolean; probeOnlyLeft: string };
export type ProbeServiceRight = { probeShared: string; probeOnlyRight: number };
export type ProbeOnlyNull = null;
export type ProbeOnlyUndefined = undefined;
export type ProbeNullish = null | undefined;
export type ProbeNullishServices = {
  probeNullOnly: null;
  probeUndefinedOnly?: undefined;
  probeOptionalNull?: null;
};
export type ProbeImpossibleHttp = { $http?: undefined };
export interface ProbeNullishHost {
  requiredNull(value: null): null;
  requiredUndefined(value: undefined): undefined;
  echo(value: ProbeNullish): ProbeNullish;
  optionalNull(value?: null): ProbeNullish;
}
export type ProbeBuiltinTag = { probeTag: string };
export type ProbeBuiltinFlag = { probeFlag: boolean };
export type ProbeOptionalBuiltin = { $http?: ProbeBuiltinTag };
export type ProbeUndefinedBuiltin = { $http: ProbeBuiltinTag | undefined };
export type ProbeNullableBuiltin = { $http: ProbeBuiltinTag | null };
export type ProbeFlaggedBuiltin = { $http: ProbeBuiltinFlag };
export type ProbeFields = { label: string; enabled: boolean };
export interface ProbeFieldLookup {
  readField<Key extends keyof ProbeFields>(key: Key): ProbeFields[Key];
}
export interface ProbeGenericFieldLookup<Fields extends object> {
  readField<Key extends Extract<keyof Fields, string>>(key: Key): Fields[Key];
}
export type RecipeController = object & { name: string; label: string; onDone?: () => void };
export type ProbeViewComponent = Component<RecipeController>;
export type ProbeConcreteDefinition = ComponentDefinition<RecipeController>;
export type ProbeConcreteBindings = NonNullable<ProbeConcreteDefinition["bindings"]>;
export type ComponentFactory = () => RecipeController;
export type ComponentBindings = { label: "@heading"; onDone: "&done" };
export type BadComponentBindings = { label: "&done"; onDone: "&done" };
declare const componentModule: NgModule;
export type RegisterConcreteDefinition = typeof componentModule.component<RecipeController>;
export type RegisterInferredComponent = typeof componentModule.component<ComponentFactory, ComponentBindings>;
export type RegisterBadComponent = typeof componentModule.component<ComponentFactory, BadComponentBindings>;
export type ProbeDirectiveLink = (scope: Scope, element: HTMLElement) => void;
export type RegisterProbeDirective = typeof componentModule.directive<unknown, ProbeDirectiveLink>;
export type ProbeDirectiveObject = { compile: (element: Element) => (scope: Scope, node: HTMLElement) => void };
export type InvalidDirectiveObject = { compile: () => boolean };
export type RegisterProbeDirectiveObject = typeof componentModule.directive<unknown, ProbeDirectiveObject>;
export type RegisterInvalidDirectiveObject = typeof componentModule.directive<unknown, InvalidDirectiveObject>;
export type ProbeDirectiveChoice = ProbeDirectiveObject | ProbeDirectiveLink;
export type RegisterProbeDirectiveChoice = typeof componentModule.directive<unknown, ProbeDirectiveChoice>;
export type ControllerAlias = NonNullable<import("./@types/interface.ts").ComponentDefinition["controllerAs"]>;
export type Replacement = NonNullable<ComponentDefinition["replace"]>;

type CopyFields<T> = { [Key in keyof T]: T[Key] };
type EventField<T extends string> = T extends `changes:${infer Field}` ? Field : never;
export type FirstChange = CopyFields<ChangesObject>[EventField<"changes:firstChange">];

export type ProbeLabelValue = string & { readonly marker: unique symbol };
export type OtherProbeLabel = string & { readonly marker: unique symbol };
type ProbeParamTypes = {
  probeFlag: { decode: (raw: string) => boolean };
  probeLabel: { is(raw: unknown): raw is ProbeLabelValue };
};
type ScoreCallback = { compute(label: unknown): Promise<number> }["compute"];
export type ProbeForest = readonly [
  { name: "typedAux"; url: "/typed-aux"; template: "<p>Another generated route</p>" },
  {
    name: "typedTree";
    url: "/typed-tree";
    template: "<ng-view></ng-view>";
    children: readonly [{
      name: "details";
      url: "/details/{id:int}/{enabled:probeFlag}/{label:probeLabel}?{highlight:bool}";
      template: "<h2>Score {{$resolve.score}}</h2>";
      resolve: { score: ["probeLabel", ScoreCallback] };
    }];
  },
];
type ProbeRoutes = RoutesOf<ProbeForest, ProbeParamTypes> & RoutesOf<{ name: "terlanProbeRoute" }>;
export type RegisteredRoutes = RoutesOf<ProbeForest>;
export type NumericRoute = { name: 42 };
export type ProbeReadonlyParams = { readonly locked: string; edit: string };
export type ProbeReadonlyResolves = Readonly<Record<string, string>>;
export type ProbePropertyKeys<Value> = Record<PropertyKey, Value>;
export type ProbeNumericKeys = Record<number, string>;
export type ProbeSymbolKeys = { readonly [key: symbol]: string };
export interface ProbeNominalStringKeys { readonly [key: string]: string; }
type CheckRoute<T extends string> = T extends keyof ProbeRoutes ? boolean : never;
export type ProbeRouteRegistered = CheckRoute<"terlanProbeRoute">;
export type NestedProbeRouteRegistered = CheckRoute<"typedTree.details">;
export type UnknownProbeRoute = CheckRoute<"details">;
type DetailsParams = ParamsOf<ProbeRoutes, "typedTree.details">;
export type ProbeRouteId = ParamsOf<RegisteredRoutes, "typedTree.details">["id"];
export type ProbeRouteEnabled = DetailsParams["enabled"];
export type ProbeRouteLabel = DetailsParams["label"];
export type ProbeRouteHighlight = DetailsParams["highlight"];
export type ProbeRouteScore = ResolvesOf<RegisteredRoutes, "typedTree.details">["score"];
export type ProbeRouterConfig = AngularConfigFor<"$router">;

export type ProbeTypedState = StateService<{
  typedDetails: { params: { itemId: string } };
  typedFilter: { params: { term?: string } };
  typedHome: {};
}>;
export type ProbeRouteInjector = InjectorService<{ $state: ProbeTypedState }>;
declare const probeTypedState: ProbeTypedState;
export type ProbeTypedHomeHref = typeof probeTypedState.href<"typedHome">;
export type InvalidTypedStateHref = typeof probeTypedState.href<"typedMissing">;

export type ProjectedRoute = {
  name: "projectedRoute";
  url: "/projected-route/{id:int}";
  template: "<h2>Route on a typed module</h2>";
};
export type PredeclaredRoutes = RoutesOf<ProjectedRoute>;
export type ProbeComputedState = StateService<PredeclaredRoutes>;
export type ProjectedRouteId = ParamsOf<PredeclaredRoutes, "projectedRoute">["id"];
export type InvalidRouteMap = { projectedRoute: "invalid" };
export type UnknownProjectedRoute = { name: "unknown" };
export type WrongProjectedParam = {
  name: "projectedRoute";
  url: "/projected-route/{id:string}";
};

type OverrideParams = ParamsOf<RoutesOf<{
  name: "override";
  url: "/override/{id:int}";
  params: { id: { type: "string" }; tags: { type: "int"; array: true } };
}>, "override">;
export type OverrideRouteId = OverrideParams["id"];
export type OverrideRouteTags = OverrideParams["tags"];

export type ProbeWorkflowState = "idle" | "running" | "done" | "failed";
export type ProbeWorkflowKey = "primary" | "alternate";
export type ProbeOtherWorkflowKey = "primary" | "missing";
export type ProbeWorkflowContract = {
  data: { label: string };
  state: ProbeWorkflowState;
  commands: { finish: { input: string; output: string } };
};
export type ProbeWorkflowCommandContract = ProbeWorkflowContract["commands"]["finish"];
export type ProbeWorkflow = Workflow<ProbeWorkflowContract>;
export type ProbeWorkflowSnapshot = WorkflowSnapshot<ProbeWorkflowContract>;
export type ProbeWorkflowConfig = WorkflowConfig<ProbeWorkflowContract>;
type ProbeSupervisorWorkflows = { primary: ProbeWorkflow; secondary: ProbeWorkflowConfig };
export type ProbeWorkflowSupervisor = WorkflowSupervisor<ProbeSupervisorWorkflows>;
export type ProbeSupervisorSnapshot = WorkflowSupervisorSnapshot<WorkflowSupervisorSnapshotMap<ProbeSupervisorWorkflows>>;
export type ProbeSupervisorConfig = WorkflowSupervisorConfig<ProbeSupervisorWorkflows>;
export type RegisterProbeSupervisor = typeof componentModule.workflowSupervisor<ProbeSupervisorWorkflows>;
export type ProbeWorkflowCommand = ProbeWorkflowConfig["commands"]["finish"];
type ProbeWorkflowExecute = NonNullable<ProbeWorkflowCommand["execute"]>;
export type ProbeWorkflowExecuteContext = ProbeWorkflowExecute extends (context: infer Context) => void ? Context : never;
export type ProbeOptionalWorkflowDataContext = WorkflowCommandContext<{
  data: { note?: string; enabled?: boolean; reason?: string | null };
  state: ProbeWorkflowState;
  commands: { finish: { input: string; output: string } };
}, string>;
export interface ProbeWorkflowNote {
  note?: string;
}
export type ProbeWorkflowNoteContext = WorkflowCommandContext<{
  data: ProbeWorkflowNote;
  state: ProbeWorkflowState;
  commands: { finish: { input: string; output: string } };
}, string>;
export type ProbePendingTransition = ProbeWorkflowCommand["pending"];
type ProbePendingRecord = Exclude<ProbePendingTransition, string>;
type ProbePendingUpdate = NonNullable<ProbePendingRecord["update"]>;
export type ProbePendingContext = ProbePendingUpdate extends (context: infer Context) => void ? Context : never;
declare const workflow: ProbeWorkflow;
export type RunProbeWorkflow = typeof workflow.run<"finish">;

type ProbeOptionalWorkflowContract = {
  data: ProbeWorkflowContract["data"];
  state: ProbeWorkflowState;
  commands: { finish: { input: boolean | undefined; output: string } };
};
export type ProbeOptionalWorkflow = Workflow<ProbeOptionalWorkflowContract>;
declare const optionalWorkflow: ProbeOptionalWorkflow;
export type RunProbeOptionalWorkflow = typeof optionalWorkflow.run<"finish">;

export type ProbeOptionalWorkflowSlotContract = { data: { label: string }; commands: {}; state: string };
export type ProbeOptionalWorkflowSlot = { entry?: Workflow<ProbeOptionalWorkflowSlotContract> };

export type ProbeMachineState = "idle" | "done";
export interface ProbeMachineData { label: string }
export type ProbeMachineContract = {
  state: ProbeMachineState;
  data: ProbeMachineData;
  events: { finish: string };
};
export type ProbeKeylessMachineContract = {
  state: ProbeMachineState;
  data: object;
  events: { finish: string };
};
export type ProbeMachineConfig = MachineConfig<ProbeMachineContract>;
export type ProbeMachine = Machine<ProbeMachineContract>;
export type ProbeMachineSnapshot = MachineSnapshot<ProbeMachineContract>;
export type ProbeMachineResult = MachineSendResult<ProbeMachineState>;
type ProbeMachineFinish = NonNullable<NonNullable<ProbeMachineConfig["states"]["idle"]["on"]>["finish"]>;
type ProbeMachineUpdate = NonNullable<ProbeMachineFinish["update"]>;
export type ProbeMachineUpdateContext = ProbeMachineUpdate extends (context: infer Context) => void ? Context : never;

export type ProbePolicyMachineContract = {
  state: ProbeMachineState;
  data: { label: string };
  events: { finish: string; reset: number };
};
export type ProbeMachinePolicy = NonNullable<MachineConfig<ProbePolicyMachineContract>["policy"]>;

export type ProbeInferredStateMap = {
  idle: { on: { finish: { to: "done" } } };
  done: {};
};
declare const machineFactory: MachineService;
export type ProbeInferredMachineFactory = typeof machineFactory<ProbeMachineData, ProbeInferredStateMap>;
export type ProbeStateInferredMachine = ReturnType<ProbeInferredMachineFactory>;
declare const inferredMachine: ProbeStateInferredMachine;
export type SendProbeStateInferredFinish = typeof inferredMachine.send<"finish">;
// @ts-expect-error The transition map has no reset event.
export type SendProbeStateInferredReset = typeof inferredMachine.send<"reset">;
export type RegisterProbeStateInferredMachine = typeof componentModule.machine<ProbeMachineData, ProbeInferredStateMap>;

export type ProbeOpenMachineContract = {
  state: ProbeMachineState;
  data: ProbeMachineData;
  events: Record<string, boolean>;
};
export type ProbeOpenMachine = Machine<ProbeOpenMachineContract>;
export type ProbeOpenMachineConfig = MachineConfig<ProbeOpenMachineContract>;
type ProbeOpenTransition = NonNullable<NonNullable<ProbeOpenMachineConfig["states"]["idle"]["on"]>[string]>;
type ProbeOpenUpdate = NonNullable<ProbeOpenTransition["update"]>;
export type ProbeOpenUpdateContext = ProbeOpenUpdate extends (context: infer Context) => void ? Context : never;

export type ProbeOpenOptionalMachineContract = {
  state: ProbeMachineState;
  data: ProbeMachineData;
  events: Record<string, boolean | undefined>;
};
export type ProbeOpenOptionalMachine = Machine<ProbeOpenOptionalMachineContract>;
export type ProbeOpenOptionalMachineConfig = MachineConfig<ProbeOpenOptionalMachineContract>;
type ProbeOpenOptionalTransition = NonNullable<NonNullable<ProbeOpenOptionalMachineConfig["states"]["idle"]["on"]>[string]>;
type ProbeOpenOptionalUpdate = NonNullable<ProbeOpenOptionalTransition["update"]>;
export type ProbeOpenOptionalUpdateContext = ProbeOpenOptionalUpdate extends (context: infer Context) => void ? Context : never;

declare const workerFactory: WorkerService;
export type ConnectProbeWorker = typeof workerFactory<string, boolean>;

export type { StorageLike as ProbeStorageLike } from "./@types/services/storage/storage.d.ts";
