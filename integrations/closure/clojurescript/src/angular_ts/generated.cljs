;; Generated from ../externs/angular.js by scripts/generate-cljs-types.mjs.
;; Do not edit directly.
(ns angular-ts.generated)

(set! *warn-on-infer* true)

(def public-type-tags
  "AngularTS public Closure extern types available as ClojureScript tags."
  #{"js/ng.AnchorScrollService"
    "js/ng.Angular"
    "js/ng.AngularElementDefinition"
    "js/ng.AngularElementModuleOptions"
    "js/ng.AngularElementOptions"
    "js/ng.AngularService"
    "js/ng.AnimateService"
    "js/ng.AnimationContext"
    "js/ng.AnimationHandle"
    "js/ng.AnimationLifecycleCallback"
    "js/ng.AnimationOptions"
    "js/ng.AnimationPhase"
    "js/ng.AnimationPreset"
    "js/ng.AnimationPresetHandler"
    "js/ng.AnimationResult"
    "js/ng.AnnotatedDirectiveFactory"
    "js/ng.AnnotatedFactory"
    "js/ng.AppComponentOptions"
    "js/ng.AriaConfig"
    "js/ng.AriaService"
    "js/ng.AsyncModelValidators"
    "js/ng.BindingContext"
    "js/ng.BindingPolicyConfig"
    "js/ng.CachedRestBackendOptions"
    "js/ng.CanvasFrame"
    "js/ng.CanvasRenderer"
    "js/ng.CanvasSize"
    "js/ng.CanvasSurface"
    "js/ng.ClassMap"
    "js/ng.ClassValue"
    "js/ng.CompileService"
    "js/ng.Component"
    "js/ng.ComponentDefinition"
    "js/ng.ConnectionConfig"
    "js/ng.ConnectionEvent"
    "js/ng.Controller"
    "js/ng.ControllerConstructor"
    "js/ng.ControllerService"
    "js/ng.CookieOptions"
    "js/ng.CookieService"
    "js/ng.CookieStoreOptions"
    "js/ng.CurrencyFilterOptions"
    "js/ng.Directive"
    "js/ng.DirectiveCompileFn"
    "js/ng.DirectiveController"
    "js/ng.DirectiveFactory"
    "js/ng.DirectiveFactoryFn"
    "js/ng.DirectiveLinkFn"
    "js/ng.DirectivePrePost"
    "js/ng.DirectiveRestrict"
    "js/ng.DocumentService"
    "js/ng.ElementScopeOptions"
    "js/ng.ElementService"
    "js/ng.EntityClass"
    "js/ng.EntryFilterItem"
    "js/ng.ErrorFormattingConfig"
    "js/ng.EventBusConfig"
    "js/ng.EventBusService"
    "js/ng.EventDeliveryPolicy"
    "js/ng.EventDeliveryPolicyContext"
    "js/ng.ExceptionHandlerService"
    "js/ng.Expression"
    "js/ng.FilterFactory"
    "js/ng.FilterFn"
    "js/ng.FilterService"
    "js/ng.GeolocationValue"
    "js/ng.HtmlCanvasConfig"
    "js/ng.HtmlCanvasRuntimeSupport"
    "js/ng.HtmlCanvasService"
    "js/ng.HtmlPolicy"
    "js/ng.HttpDefaults"
    "js/ng.HttpMethod"
    "js/ng.HttpParamSerializerService"
    "js/ng.HttpRequestConfig"
    "js/ng.HttpRequestOptions"
    "js/ng.HttpResponse"
    "js/ng.HttpResponseStatus"
    "js/ng.HttpService"
    "js/ng.Injectable"
    "js/ng.InjectionTokenMap"
    "js/ng.InjectorService"
    "js/ng.InterpolateConfig"
    "js/ng.InterpolateService"
    "js/ng.InterpolationFunction"
    "js/ng.LinkFn"
    "js/ng.ListenerFn"
    "js/ng.LocationService"
    "js/ng.LogBeaconConfig"
    "js/ng.LogBeaconSerializer"
    "js/ng.LogEntry"
    "js/ng.LogLevel"
    "js/ng.LogService"
    "js/ng.Machine"
    "js/ng.MachineConfig"
    "js/ng.MachineContract"
    "js/ng.MachineSendResult"
    "js/ng.MachineSendStatus"
    "js/ng.MachineService"
    "js/ng.MachineSnapshot"
    "js/ng.Model"
    "js/ng.ModelChange"
    "js/ng.ModelFormatter"
    "js/ng.ModelParser"
    "js/ng.ModelRestoreOptions"
    "js/ng.ModelSyncFailureMode"
    "js/ng.ModelSyncOptions"
    "js/ng.ModelSyncTarget"
    "js/ng.ModelValidationContext"
    "js/ng.ModelValidators"
    "js/ng.NativeBiometricStatus"
    "js/ng.NativeBridgeAdapter"
    "js/ng.NativeCallMessage"
    "js/ng.NativeCallOptions"
    "js/ng.NativeCameraCaptureResult"
    "js/ng.NativeCameraStatus"
    "js/ng.NativeCapabilityEventMap"
    "js/ng.NativeCapabilityEventName"
    "js/ng.NativeCapabilityEventPayload"
    "js/ng.NativeCapabilityMethodContract"
    "js/ng.NativeCapabilityMethodMap"
    "js/ng.NativeCapabilityMethodName"
    "js/ng.NativeCapabilityName"
    "js/ng.NativeCapabilityParameters"
    "js/ng.NativeCapabilityResult"
    "js/ng.NativeClipboardContent"
    "js/ng.NativeClipboardWriteParameters"
    "js/ng.NativeClipboardWriteResult"
    "js/ng.NativeConfig"
    "js/ng.NativeConnectivityStatus"
    "js/ng.NativeCredentialClearResult"
    "js/ng.NativeCredentialCreatePasskeyParameters"
    "js/ng.NativeCredentialCreatePasskeyResult"
    "js/ng.NativeCredentialCreatePasswordParameters"
    "js/ng.NativeCredentialCreatePasswordResult"
    "js/ng.NativeCredentialGetParameters"
    "js/ng.NativeCredentialResult"
    "js/ng.NativeCredentialStatus"
    "js/ng.NativeEventHandler"
    "js/ng.NativeEventMessage"
    "js/ng.NativeFileDescriptor"
    "js/ng.NativeFileOpenParameters"
    "js/ng.NativeFileOpenResult"
    "js/ng.NativeFileStatus"
    "js/ng.NativeFileUploadParameters"
    "js/ng.NativeFileUploadProgress"
    "js/ng.NativeFileUploadResult"
    "js/ng.NativeGeolocationPosition"
    "js/ng.NativeGeolocationStatus"
    "js/ng.NativeHapticParameters"
    "js/ng.NativeHapticResult"
    "js/ng.NativeIntentParameters"
    "js/ng.NativeJsonObject"
    "js/ng.NativeJsonPrimitive"
    "js/ng.NativeJsonValue"
    "js/ng.NativeLifecycleStatus"
    "js/ng.NativeMediaLoadParameters"
    "js/ng.NativeMediaSeekParameters"
    "js/ng.NativeMediaStatus"
    "js/ng.NativeNavigationBridgeChange"
    "js/ng.NativeNavigationChange"
    "js/ng.NativeNavigationPlatformChange"
    "js/ng.NativeNavigationPopResult"
    "js/ng.NativeNavigationRouteParameters"
    "js/ng.NativeNavigationRouteResult"
    "js/ng.NativeNavigationStatus"
    "js/ng.NativeNavigationTransition"
    "js/ng.NativeNotificationStatus"
    "js/ng.NativeOpenResult"
    "js/ng.NativePermissionParameters"
    "js/ng.NativePermissionStatus"
    "js/ng.NativePlatformStatus"
    "js/ng.NativeReplyMessage"
    "js/ng.NativeService"
    "js/ng.NativeShareParameters"
    "js/ng.NativeWindowBounds"
    "js/ng.NativeWindowDisplayFeature"
    "js/ng.NativeWindowInsets"
    "js/ng.NativeWindowStatus"
    "js/ng.NgModelController"
    "js/ng.NgModule"
    "js/ng.ParamsOf"
    "js/ng.ParseService"
    "js/ng.Policy"
    "js/ng.PolicyContext"
    "js/ng.PolicyDecision"
    "js/ng.ProgrammaticView"
    "js/ng.ProgrammaticViewChild"
    "js/ng.ProgrammaticViewContext"
    "js/ng.ProgrammaticViewPrimitive"
    "js/ng.ProgrammaticViewProperties"
    "js/ng.ProgrammaticViewPropertyValue"
    "js/ng.ProgrammaticViewTag"
    "js/ng.ProgrammaticViewTags"
    "js/ng.ProviderDefinition"
    "js/ng.RealtimeProtocolEventDetail"
    "js/ng.RealtimeProtocolMessage"
    "js/ng.ResolvesOf"
    "js/ng.RestBackend"
    "js/ng.RestCachePolicy"
    "js/ng.RestCachePolicyContext"
    "js/ng.RestCacheStore"
    "js/ng.RestCacheStrategy"
    "js/ng.RestFactory"
    "js/ng.RestOptions"
    "js/ng.RestRequest"
    "js/ng.RestResponse"
    "js/ng.RestRevalidateEvent"
    "js/ng.RestService"
    "js/ng.RootElementService"
    "js/ng.RootScopeService"
    "js/ng.RouteContract"
    "js/ng.RouteMap"
    "js/ng.RouterConfig"
    "js/ng.RouterModule"
    "js/ng.RouterModuleDeclaration"
    "js/ng.RoutesOf"
    "js/ng.Scope"
    "js/ng.ScopeElement"
    "js/ng.ScopeElementConstructor"
    "js/ng.ScopeEvent"
    "js/ng.ScopeService"
    "js/ng.ScriptPolicy"
    "js/ng.ScriptUrlPolicy"
    "js/ng.SecurityConfig"
    "js/ng.SecurityCredentialsConfig"
    "js/ng.SecurityPolicy"
    "js/ng.ServiceWorkerConfig"
    "js/ng.ServiceWorkerErrorCode"
    "js/ng.ServiceWorkerMessageEvent"
    "js/ng.ServiceWorkerMessageTarget"
    "js/ng.ServiceWorkerPostOptions"
    "js/ng.ServiceWorkerRegistrationState"
    "js/ng.ServiceWorkerRequestOptions"
    "js/ng.ServiceWorkerService"
    "js/ng.ServiceWorkerUpdateState"
    "js/ng.SseConfig"
    "js/ng.SseConnection"
    "js/ng.SseService"
    "js/ng.StateDeclaration"
    "js/ng.StatePolicyDeclaration"
    "js/ng.StateRegistryService"
    "js/ng.StateService"
    "js/ng.StorageBackend"
    "js/ng.StorageService"
    "js/ng.StorageType"
    "js/ng.StreamService"
    "js/ng.SwapMode"
    "js/ng.TemplateCacheService"
    "js/ng.TemplateRequestOptions"
    "js/ng.TemplateRequestService"
    "js/ng.TranscludeFn"
    "js/ng.Transition"
    "js/ng.TransitionRouteContract"
    "js/ng.TransitionsService"
    "js/ng.UrlPolicy"
    "js/ng.Validator"
    "js/ng.WasmBinding"
    "js/ng.WasmBindingOptions"
    "js/ng.WasmCompileOptions"
    "js/ng.WasmError"
    "js/ng.WasmErrorCode"
    "js/ng.WasmErrorStage"
    "js/ng.WasmLoadOptions"
    "js/ng.WasmResource"
    "js/ng.WasmResourceStatus"
    "js/ng.WasmService"
    "js/ng.WasmSource"
    "js/ng.WasmTarget"
    "js/ng.WebComponentConfig"
    "js/ng.WebComponentContext"
    "js/ng.WebComponentInput"
    "js/ng.WebComponentInputConfig"
    "js/ng.WebComponentInputs"
    "js/ng.WebComponentService"
    "js/ng.WebSocketConfig"
    "js/ng.WebSocketConnection"
    "js/ng.WebSocketService"
    "js/ng.WebTransportBufferInput"
    "js/ng.WebTransportConfig"
    "js/ng.WebTransportConnection"
    "js/ng.WebTransportDatagramEvent"
    "js/ng.WebTransportReconnectEvent"
    "js/ng.WebTransportRetryDelay"
    "js/ng.WebTransportService"
    "js/ng.WindowService"
    "js/ng.WorkerConfig"
    "js/ng.WorkerError"
    "js/ng.WorkerErrorCode"
    "js/ng.WorkerHandle"
    "js/ng.WorkerModelMessage"
    "js/ng.WorkerRequest"
    "js/ng.WorkerRequestOptions"
    "js/ng.WorkerResponse"
    "js/ng.WorkerService"
    "js/ng.WorkerStatus"
    "js/ng.Workflow"
    "js/ng.WorkflowCommand"
    "js/ng.WorkflowCommandContext"
    "js/ng.WorkflowCommandContract"
    "js/ng.WorkflowCommandDefinition"
    "js/ng.WorkflowContract"
    "js/ng.WorkflowResult"
    "js/ng.WorkflowService"
    "js/ng.WorkflowSnapshot"
    "js/ng.WorkflowSupervisor"
    "js/ng.WorkflowSupervisorConfig"
    "js/ng.WorkflowSupervisorPersistence"
    "js/ng.WorkflowSupervisorPersistenceConfig"
    "js/ng.WorkflowSupervisorService"
    "js/ng.WorkflowSupervisorSnapshot"})

(comment
  (def public-type-docs
    "Source-only documentation preserved from AngularTS Closure externs, keyed by ClojureScript type tag."
    {"js/ng.AnchorScrollService" "Public AngularTS AnchorScrollService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.Angular" "AngularTS runtime instance used to create modules, bootstrap DOM trees, create injectors, and recover scopes from native elements."
     "js/ng.AngularElementDefinition" "Runtime metadata returned after defining a standalone custom element."
     "js/ng.AngularElementModuleOptions" "Configuration for the application module that owns the custom element."
     "js/ng.AngularElementOptions" "Public AngularTS AngularElementOptions contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AngularService" "Main AngularTS runtime entry point with the full built-in `ng` module configured by default."
     "js/ng.AnimateService" "Public AngularTS AnimateService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AnimationContext" "Public AngularTS AnimationContext contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AnimationHandle" "Public AngularTS AnimationHandle contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AnimationLifecycleCallback" "Public AngularTS AnimationLifecycleCallback contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AnimationOptions" "Public AngularTS AnimationOptions contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AnimationPhase" "Public AngularTS AnimationPhase contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AnimationPreset" "Public AngularTS AnimationPreset contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AnimationPresetHandler" "Public AngularTS AnimationPresetHandler contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AnimationResult" "Public AngularTS AnimationResult contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AnnotatedDirectiveFactory" "Dependency-annotated directive factory array containing dependency token names followed by a directive factory function."
     "js/ng.AnnotatedFactory" "Dependency-annotated injectable array containing dependency token names followed by the factory or constructor function."
     "js/ng.AppComponentOptions" "Public AngularTS AppComponentOptions contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AriaConfig" "Public AngularTS AriaConfig contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AriaService" "Public AngularTS AriaService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.AsyncModelValidators" "Public AngularTS AsyncModelValidators contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.BindingContext" "The destination-specific policy required by a DOM binding."
     "js/ng.BindingPolicyConfig" "Policy callbacks accepted by `$compile` configuration."
     "js/ng.CachedRestBackendOptions" "Configuration for {@link CachedRestBackend}."
     "js/ng.CanvasFrame" "Frame timestamps are in seconds; delta is zero after mounting or resuming."
     "js/ng.CanvasRenderer" "Application renderer contract for the optional ng-canvas directive."
     "js/ng.CanvasSize" "CSS dimensions and the corresponding canvas backing-store dimensions."
     "js/ng.CanvasSurface" "Native drawing resources owned by one linked ng-canvas element."
     "js/ng.ClassMap" "Boolean class map consumed by `ng-class`. Each key is a CSS class name. Truthy values add the class; `false`, `null`, and `undefined` remove it."
     "js/ng.ClassValue" "Public shape accepted by `ng-class` for class binding expressions."
     "js/ng.CompileService" "Entry point for the `$compile` service."
     "js/ng.Component" "Public AngularTS Component contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ComponentDefinition" "Public AngularTS ComponentDefinition contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ConnectionConfig" "Public AngularTS ConnectionConfig contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ConnectionEvent" "Public AngularTS ConnectionEvent contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.Controller" "AngularTS component lifecycle interface. Directive controllers have a well-defined lifecycle. Each controller can implement \"lifecycle hooks\". These are methods that will be called by Angular at certain points in the life cycle of the directive. https://docs.angularjs.org/api/ng/service/$compile#life-cycle-hooks https://docs.angularjs.org/guide/component"
     "js/ng.ControllerConstructor" "Public AngularTS ControllerConstructor contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ControllerService" "Public AngularTS ControllerService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.CookieOptions" "Public AngularTS CookieOptions contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.CookieService" "High-level API for reading, writing, serializing, and removing browser cookies through the injectable `$cookie` service."
     "js/ng.CookieStoreOptions" "Serialization options for cookie-backed stores."
     "js/ng.CurrencyFilterOptions" "Public AngularTS CurrencyFilterOptions contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.Directive" "Public AngularTS Directive contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.DirectiveCompileFn" "Public AngularTS DirectiveCompileFn contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.DirectiveController" "A controller instance or object map used in directives."
     "js/ng.DirectiveFactory" "Directive registration factory that returns either a directive definition object or a link function."
     "js/ng.DirectiveFactoryFn" "Public AngularTS DirectiveFactoryFn contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.DirectiveLinkFn" "Public AngularTS DirectiveLinkFn contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.DirectivePrePost" "Defines optional pre/post link functions in directive compile phase."
     "js/ng.DirectiveRestrict" "Supported directive matching locations."
     "js/ng.DocumentService" "The **`Document`** interface represents any web page loaded in the browser and serves as an entry point into the web page's content, which is the DOM tree. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Document)"
     "js/ng.ElementScopeOptions" "Public AngularTS ElementScopeOptions contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ElementService" "**`Element`** is the most general base class from which all element objects (i.e., objects that represent elements) in a Document inherit. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Element)"
     "js/ng.EntityClass" "Constructor used by REST resources to map raw response data into entity instances."
     "js/ng.EntryFilterItem" "Public AngularTS EntryFilterItem contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ErrorFormattingConfig" "Controls how values embedded in framework error messages are formatted."
     "js/ng.EventBusConfig" "Public AngularTS EventBusConfig contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.EventBusService" "Topic-based publish/subscribe service for decoupled application events."
     "js/ng.EventDeliveryPolicy" "Public AngularTS EventDeliveryPolicy contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.EventDeliveryPolicyContext" "Public AngularTS EventDeliveryPolicyContext contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ExceptionHandlerService" "A callback type for handling errors."
     "js/ng.Expression" "Public AngularTS Expression contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.FilterFactory" "Public AngularTS FilterFactory contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.FilterFn" "Public AngularTS FilterFn contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.FilterService" "Public AngularTS FilterService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.GeolocationValue" "Plain, serializable location data written by the `geolocation` directive."
     "js/ng.HtmlCanvasConfig" "Declarative config accepted by `NgModule.config({ $htmlCanvas: ... })`. The integration is disabled by default and has no AngularTS fallback."
     "js/ng.HtmlCanvasRuntimeSupport" "Public AngularTS HtmlCanvasRuntimeSupport contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.HtmlCanvasService" "Public AngularTS HtmlCanvasService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.HtmlPolicy" "Sanitizes HTML or throws to reject it before it reaches an HTML binding."
     "js/ng.HttpDefaults" "Default request settings configured through `app.config({ $http })` and exposed at runtime through `$http.defaults`. Only the settings declared here are read from service-level defaults. Set `timeout`, `signal`, and `responseType` on individual requests instead."
     "js/ng.HttpMethod" "Public AngularTS HttpMethod contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.HttpParamSerializerService" "Function that serializes query params into a URL-encoded string."
     "js/ng.HttpRequestConfig" "Full request configuration accepted by `$http(...)`."
     "js/ng.HttpRequestOptions" "Request options shared by the `$http` shorthand methods."
     "js/ng.HttpResponse" "Public AngularTS HttpResponse contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.HttpResponseStatus" "Fetch transport outcome exposed on responses and errors. `complete` includes non-2xx HTTP responses; `error` indicates a transport or security-policy failure."
     "js/ng.HttpService" "Runtime `$http` service contract for full request configs, HTTP verb shortcuts, defaults, and pending request tracking."
     "js/ng.Injectable" "AngularTS dependency-injectable function or dependency-annotated factory array."
     "js/ng.InjectionTokenMap" "Public injectable contracts keyed by their canonical runtime token. Every single-dollar token exposed by [[PublicInjectionTokens]] must map to a named, documented contract here. Double-dollar framework internals are intentionally excluded."
     "js/ng.InjectorService" "Public AngularTS InjectorService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.InterpolateConfig" "Delimiter configuration accepted by `NgModule.config()`."
     "js/ng.InterpolateService" "Public AngularTS InterpolateService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.InterpolationFunction" "Public AngularTS InterpolationFunction contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.LinkFn" "A function returned by the `$compile` service that links a compiled template to a scope."
     "js/ng.ListenerFn" "Public AngularTS ListenerFn contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.LocationService" "Public AngularTS LocationService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.LogBeaconConfig" "Declarative remote logging configuration for `navigator.sendBeacon()`."
     "js/ng.LogBeaconSerializer" "Converts a structured log entry into a Beacon-compatible request body."
     "js/ng.LogEntry" "Structured record passed to a configured Beacon serializer."
     "js/ng.LogLevel" "Logging severity attached to a structured remote log entry."
     "js/ng.LogService" "Service for logging messages at various levels."
     "js/ng.Machine" "Public AngularTS Machine contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.MachineConfig" "Public AngularTS MachineConfig contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.MachineContract" "Labeled type contract carried by a machine definition and instance."
     "js/ng.MachineSendResult" "Public AngularTS MachineSendResult contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.MachineSendStatus" "Public AngularTS MachineSendStatus contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.MachineService" "Public AngularTS MachineService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.MachineSnapshot" "Public AngularTS MachineSnapshot contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.Model" "Public AngularTS Model contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ModelChange" "Public AngularTS ModelChange contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ModelFormatter" "Public AngularTS ModelFormatter contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ModelParser" "Public AngularTS ModelParser contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ModelRestoreOptions" "Public AngularTS ModelRestoreOptions contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ModelSyncFailureMode" "Public AngularTS ModelSyncFailureMode contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ModelSyncOptions" "Public AngularTS ModelSyncOptions contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ModelSyncTarget" "Public AngularTS ModelSyncTarget contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ModelValidationContext" "Lifetime shared by asynchronous validators in one validation run."
     "js/ng.ModelValidators" "Public AngularTS ModelValidators contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeBiometricStatus" "Availability and enrollment state for native biometric authentication."
     "js/ng.NativeBridgeAdapter" "Host object exposed by Android, iOS, or a test adapter."
     "js/ng.NativeCallMessage" "Public AngularTS NativeCallMessage contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeCallOptions" "Options for one request to the native shell."
     "js/ng.NativeCameraCaptureResult" "Image captured by the native camera."
     "js/ng.NativeCameraStatus" "Availability and permission state for the native camera."
     "js/ng.NativeCapabilityEventMap" "Public AngularTS NativeCapabilityEventMap contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeCapabilityEventName" "Public AngularTS NativeCapabilityEventName contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeCapabilityEventPayload" "Public AngularTS NativeCapabilityEventPayload contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeCapabilityMethodContract" "Public AngularTS NativeCapabilityMethodContract contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeCapabilityMethodMap" "Public AngularTS NativeCapabilityMethodMap contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeCapabilityMethodName" "Public AngularTS NativeCapabilityMethodName contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeCapabilityName" "Public AngularTS NativeCapabilityName contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeCapabilityParameters" "Public AngularTS NativeCapabilityParameters contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeCapabilityResult" "Public AngularTS NativeCapabilityResult contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeClipboardContent" "Text currently available from the native clipboard."
     "js/ng.NativeClipboardWriteParameters" "Text and optional label written to the native clipboard."
     "js/ng.NativeClipboardWriteResult" "Result of writing text to the native clipboard."
     "js/ng.NativeConfig" "Configuration accepted by the optional native runtime module."
     "js/ng.NativeConnectivityStatus" "Current native network reachability and cost state."
     "js/ng.NativeCredentialClearResult" "Result of clearing native credential state."
     "js/ng.NativeCredentialCreatePasskeyParameters" "Passkey creation request passed to the native credential manager."
     "js/ng.NativeCredentialCreatePasskeyResult" "Result of creating a passkey through the native credential manager."
     "js/ng.NativeCredentialCreatePasswordParameters" "Password saved through the native credential manager."
     "js/ng.NativeCredentialCreatePasswordResult" "Result of saving a password through the native credential manager."
     "js/ng.NativeCredentialGetParameters" "Credential kinds requested from the native credential manager."
     "js/ng.NativeCredentialResult" "Credential returned by the native credential manager."
     "js/ng.NativeCredentialStatus" "Native password and passkey provider support."
     "js/ng.NativeEventHandler" "Public AngularTS NativeEventHandler contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeEventMessage" "Public AngularTS NativeEventMessage contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeFileDescriptor" "File returned by the native file picker."
     "js/ng.NativeFileOpenParameters" "File types and selection mode passed to the native file picker."
     "js/ng.NativeFileOpenResult" "Files selected through the native file picker."
     "js/ng.NativeFileStatus" "Native file selection and upload support."
     "js/ng.NativeFileUploadParameters" "Multipart upload sent by the native shell."
     "js/ng.NativeFileUploadProgress" "Progress emitted while the native shell uploads a file."
     "js/ng.NativeFileUploadResult" "Successful native multipart upload response."
     "js/ng.NativeGeolocationPosition" "Serializable current device location."
     "js/ng.NativeGeolocationStatus" "Current availability and granted accuracy for device location."
     "js/ng.NativeHapticParameters" "Parameters for native haptic feedback."
     "js/ng.NativeHapticResult" "Result of a native haptic feedback request."
     "js/ng.NativeIntentParameters" "URL passed to a native application through an intent."
     "js/ng.NativeJsonObject" "JSON-compatible object accepted across a native bridge."
     "js/ng.NativeJsonPrimitive" "JSON scalar accepted across a native bridge."
     "js/ng.NativeJsonValue" "JSON-compatible value accepted across a native bridge."
     "js/ng.NativeLifecycleStatus" "Current lifecycle state of the native destination."
     "js/ng.NativeMediaLoadParameters" "Media source loaded by the native player."
     "js/ng.NativeMediaSeekParameters" "Position, in milliseconds, passed to the native media player."
     "js/ng.NativeMediaStatus" "Current state of the native media player."
     "js/ng.NativeNavigationBridgeChange" "Completion or cancellation of navigation requested through the bridge."
     "js/ng.NativeNavigationChange" "Committed or cancelled native navigation event."
     "js/ng.NativeNavigationPlatformChange" "Navigation committed directly by a native platform rather than requested through the bridge."
     "js/ng.NativeNavigationPopResult" "Result of requesting native back navigation."
     "js/ng.NativeNavigationRouteParameters" "URL and optional transition passed to a native route operation."
     "js/ng.NativeNavigationRouteResult" "Accepted push, replace, modal, or deep-link operation."
     "js/ng.NativeNavigationStatus" "Current native navigation stack state."
     "js/ng.NativeNavigationTransition" "Named transition applied by native navigation when motion is enabled."
     "js/ng.NativeNotificationStatus" "Current availability and permission state for native notifications."
     "js/ng.NativeOpenResult" "Result of opening native UI or another application."
     "js/ng.NativePermissionParameters" "Parameters for permission status and request calls."
     "js/ng.NativePermissionStatus" "Current state of one Android runtime permission."
     "js/ng.NativePlatformStatus" "Runtime and application metadata reported by a native shell."
     "js/ng.NativeReplyMessage" "Public AngularTS NativeReplyMessage contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NativeService" "Native bridge service used to call host-platform methods, receive replies, subscribe to native events, and access the active adapter."
     "js/ng.NativeShareParameters" "Content passed to the native system share sheet."
     "js/ng.NativeWindowBounds" "Bounds, in density-independent pixels, of a native display feature."
     "js/ng.NativeWindowDisplayFeature" "Fold or hinge reported by a foldable native display."
     "js/ng.NativeWindowInsets" "Insets, in density-independent pixels, that native content should avoid."
     "js/ng.NativeWindowStatus" "Current native window metrics, adaptive classes, safe area, and display features."
     "js/ng.NgModelController" "Public AngularTS NgModelController contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.NgModule" "AngularTS module registration surface for controllers, directives, services, factories, providers, filters, run blocks, and config blocks."
     "js/ng.ParamsOf" "Public AngularTS ParamsOf contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ParseService" "Parses a string or expression function into a compiled expression."
     "js/ng.Policy" "Public AngularTS Policy contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.PolicyContext" "Public AngularTS PolicyContext contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.PolicyDecision" "Public AngularTS PolicyDecision contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ProgrammaticView" "Public AngularTS ProgrammaticView contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ProgrammaticViewChild" "DOM content accepted from a programmatic view. Readers are reactive, arrays are flattened recursively, and existing nodes are moved rather than cloned."
     "js/ng.ProgrammaticViewContext" "Public AngularTS ProgrammaticViewContext contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ProgrammaticViewPrimitive" "Primitive accepted as a programmatic view child. Booleans render no content."
     "js/ng.ProgrammaticViewProperties" "Public AngularTS ProgrammaticViewProperties contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ProgrammaticViewPropertyValue" "Public AngularTS ProgrammaticViewPropertyValue contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ProgrammaticViewTag" "Public AngularTS ProgrammaticViewTag contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ProgrammaticViewTags" "Typed HTML tag factories. Calling the object with a namespace URI returns factories for namespaced elements such as SVG and MathML."
     "js/ng.ProviderDefinition" "A user-defined service recipe accepted by {@link ng.NgModule.provider}. Object recipes define an injectable `get` factory directly. Injectable functions and classes are instantiated first and must produce an object with an injectable `get` factory."
     "js/ng.RealtimeProtocolEventDetail" "Public AngularTS RealtimeProtocolEventDetail contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.RealtimeProtocolMessage" "Public AngularTS RealtimeProtocolMessage contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ResolvesOf" "Public AngularTS ResolvesOf contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.RestBackend" "Backend abstraction used by {@link RestService}. Implement this interface to route REST operations through `$http`, IndexedDB, the Cache API, a test double, or a composed backend such as {@link CachedRestBackend}."
     "js/ng.RestCachePolicy" "Public AngularTS RestCachePolicy contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.RestCachePolicyContext" "Public AngularTS RestCachePolicyContext contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.RestCacheStore" "Async cache store used by {@link CachedRestBackend}. The interface is deliberately small so implementations can be backed by IndexedDB, the browser Cache API, local storage, memory, or test fixtures."
     "js/ng.RestCacheStrategy" "Cache read strategies shared by HTTP, REST, and router transports."
     "js/ng.RestFactory" "Factory service exposed as `$rest`. Creates a typed {@link RestService} for a base URL, optional entity mapper, and optional backend request defaults."
     "js/ng.RestOptions" "Extra backend options merged into requests made by a REST resource."
     "js/ng.RestRequest" "Normalized request object passed from {@link RestService} to a {@link RestBackend}. Backends receive expanded URLs and already-separated request options, so they can focus on transport, persistence, or cache policy."
     "js/ng.RestResponse" "Public AngularTS RestResponse contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.RestRevalidateEvent" "Public AngularTS RestRevalidateEvent contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.RestService" "Public AngularTS RestService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.RootElementService" "The **`HTMLElement`** interface represents any HTML element. [MDN Reference](https://developer.mozilla.org/docs/Web/API/HTMLElement)"
     "js/ng.RootScopeService" "Scope class for the Proxy. It intercepts operations like property access (get) and property setting (set), and adds support for deep change tracking and observer-like behavior."
     "js/ng.RouteContract" "Public route contract entry used by router helper types. This is an author-written TypeScript shape. It is intentionally separate from built router state records so generated docs and language bindings do not expose internal state/runtime implementation details."
     "js/ng.RouteMap" "Public route-name to route-contract map used by `StateService`, generic `Transition`, `ParamsOf`, and `ResolvesOf`."
     "js/ng.RouterConfig" "Public AngularTS RouterConfig contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.RouterModule" "Public AngularTS RouterModule contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.RouterModuleDeclaration" "Module-owned router state tree declaration. Use this with [[NgModule.router]] when a module owns a route subtree. Child state names are relative to their parent unless they contain a dot."
     "js/ng.RoutesOf" "Public AngularTS RoutesOf contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.Scope" "Reactive scope object used by AngularTS templates, directives, event propagation, listener registration, and queued change delivery."
     "js/ng.ScopeElement" "Public AngularTS ScopeElement contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ScopeElementConstructor" "Public AngularTS ScopeElementConstructor contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ScopeEvent" "Event object passed to `emit` and `broadcast` listeners. Tracks target scope, current scope, name, propagation/default flags, and control methods."
     "js/ng.ScopeService" "Scope class for the Proxy. It intercepts operations like property access (get) and property setting (set), and adds support for deep change tracking and observer-like behavior."
     "js/ng.ScriptPolicy" "Approves JavaScript source or throws to reject it."
     "js/ng.ScriptUrlPolicy" "Validates a script URL or throws to reject it."
     "js/ng.SecurityConfig" "Public AngularTS SecurityConfig contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.SecurityCredentialsConfig" "Public AngularTS SecurityCredentialsConfig contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.SecurityPolicy" "Public AngularTS SecurityPolicy contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ServiceWorkerConfig" "Declarative defaults used when registering an application service worker. This config intentionally maps only browser registration options and safe observation policy. Activation, reload, cache strategy, push, and background sync remain explicit application or adapter policy."
     "js/ng.ServiceWorkerErrorCode" "Stable failure codes reported by {@link ServiceWorkerError}."
     "js/ng.ServiceWorkerMessageEvent" "Public AngularTS ServiceWorkerMessageEvent contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.ServiceWorkerMessageTarget" "Explicit message target for `$serviceWorker.post(...)`."
     "js/ng.ServiceWorkerPostOptions" "Options for {@link ServiceWorkerService.post}."
     "js/ng.ServiceWorkerRegistrationState" "Template-friendly snapshot of the current registration."
     "js/ng.ServiceWorkerRequestOptions" "Per-request options for {@link ServiceWorkerService.request}."
     "js/ng.ServiceWorkerService" "Injectable service-worker lifecycle and messaging facade."
     "js/ng.ServiceWorkerUpdateState" "Template-friendly snapshot of update-related service-worker state."
     "js/ng.SseConfig" "SSE-specific configuration"
     "js/ng.SseConnection" "Managed SSE connection object returned by $sse. Provides a safe way to close the connection and stop reconnection attempts."
     "js/ng.SseService" "$sse service type Returns a managed SSE connection that automatically reconnects when needed."
     "js/ng.StateDeclaration" "The StateDeclaration object is used to define a state or nested state. #### Example: ```js // StateDeclaration object var foldersState = { name: 'folders', url: '/folders', component: FoldersComponent, resolve: { allfolders: ['FolderService', function(FolderService) { return FolderService.list(); }] }, } registry.register(foldersState); ```"
     "js/ng.StatePolicyDeclaration" "Public AngularTS StatePolicyDeclaration contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.StateRegistryService" "Public `$stateRegistry` contract for dynamic route registration. Module-owned static routes should normally use [[NgModule.router]]. Use this service when routes must be added or removed at runtime."
     "js/ng.StateService" "Public AngularTS StateService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.StorageBackend" "Public AngularTS StorageBackend contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.StorageService" "Creates a proxy that automatically persists an object's state into a storage backend whenever a property is set. The proxy also restores previously serialized state on creation and persists deletions in addition to property assignments."
     "js/ng.StorageType" "Built-in persistent storage backends understood by `NgModule.store()`."
     "js/ng.StreamService" "Public AngularTS StreamService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.SwapMode" "Public AngularTS SwapMode contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.TemplateCacheService" "Public contract implemented by the `$templateCache` injectable."
     "js/ng.TemplateRequestOptions" "Options for one template consumer."
     "js/ng.TemplateRequestService" "Returns cached template text or downloads it through `$http` and stores it in `$templateCache`. Concurrent requests for the same URL share one download. A consumer signal cancels only its own wait; the download is aborted after every consumer has cancelled. Calls without a signal keep the download alive. `$compile.resourceUrlPolicy` validates or rewrites the URL before lookup. HTTP failures reject; an empty successful response is returned unchanged."
     "js/ng.TranscludeFn" "A function passed to directive link functions for transcluded content. It behaves like a linking function, with the `scope` argument automatically created as a new child of the transcluded parent scope. The function returns the DOM content to be injected (transcluded) into the directive."
     "js/ng.Transition" "Public AngularTS Transition contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.TransitionRouteContract" "Public AngularTS TransitionRouteContract contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.TransitionsService" "This interface specifies the api for registering Transition Hooks. Both the [[TransitionService]] and also the [[Transition]] object itself implement this interface. Note: the Transition object only allows hooks to be registered before the Transition is started."
     "js/ng.UrlPolicy" "Validates or normalizes a URL, or throws to reject it."
     "js/ng.Validator" "Public AngularTS Validator contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WasmBinding" "Public AngularTS WasmBinding contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WasmBindingOptions" "Options for binding one reactive target to a WebAssembly guest."
     "js/ng.WasmCompileOptions" "Standard WebAssembly compilation options forwarded without translation."
     "js/ng.WasmError" "Structured error raised by the high-level WebAssembly host."
     "js/ng.WasmErrorCode" "Error categories reported by the high-level WebAssembly host."
     "js/ng.WasmErrorStage" "Lifecycle stage at which a WebAssembly operation failed."
     "js/ng.WasmLoadOptions" "Declarative options for loading one WebAssembly module."
     "js/ng.WasmResource" "Public AngularTS WasmResource contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WasmResourceStatus" "Lifecycle state of a WebAssembly resource."
     "js/ng.WasmService" "High-level WebAssembly host service."
     "js/ng.WasmSource" "Source accepted by the WebAssembly loader."
     "js/ng.WasmTarget" "Scope class for the Proxy. It intercepts operations like property access (get) and property setting (set), and adds support for deep change tracking and observer-like behavior."
     "js/ng.WebComponentConfig" "Application-wide defaults for scoped custom elements."
     "js/ng.WebComponentContext" "Public AngularTS WebComponentContext contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WebComponentInput" "Public AngularTS WebComponentInput contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WebComponentInputConfig" "Public AngularTS WebComponentInputConfig contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WebComponentInputs" "Public AngularTS WebComponentInputs contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WebComponentService" "Public AngularTS WebComponentService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WebSocketConfig" "WebSocket-specific configuration"
     "js/ng.WebSocketConnection" "Managed WebSocket connection returned by $websocket."
     "js/ng.WebSocketService" "Public AngularTS WebSocketService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WebTransportBufferInput" "Public AngularTS WebTransportBufferInput contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WebTransportConfig" "Options passed to `$webTransport`."
     "js/ng.WebTransportConnection" "Managed WebTransport connection returned by `$webTransport`. The connection wraps the browser-native `WebTransport` object and keeps its promise/stream model visible while adding small conveniences for sending bytes, text, datagrams, and unidirectional streams."
     "js/ng.WebTransportDatagramEvent" "Public AngularTS WebTransportDatagramEvent contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WebTransportReconnectEvent" "Event passed to WebTransport reconnect and renegotiation hooks."
     "js/ng.WebTransportRetryDelay" "Delay, in milliseconds, before a reconnect attempt is opened."
     "js/ng.WebTransportService" "Factory function exposed as `$webTransport`."
     "js/ng.WindowService" "The **`Window`** interface represents a window containing a DOM document; the `document` property points to the DOM document loaded in that window. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window)"
     "js/ng.WorkerConfig" "Public AngularTS WorkerConfig contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkerError" "Typed failure reported by a managed worker."
     "js/ng.WorkerErrorCode" "Public AngularTS WorkerErrorCode contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkerHandle" "Public AngularTS WorkerHandle contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkerModelMessage" "Public AngularTS WorkerModelMessage contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkerRequest" "Public AngularTS WorkerRequest contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkerRequestOptions" "Options for one correlated worker request."
     "js/ng.WorkerResponse" "Public AngularTS WorkerResponse contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkerService" "Injectable factory for typed managed Web Worker connections."
     "js/ng.WorkerStatus" "Lifecycle state exposed by a managed {@link WorkerHandle}."
     "js/ng.Workflow" "Public AngularTS Workflow contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkflowCommand" "Public AngularTS WorkflowCommand contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkflowCommandContext" "Public AngularTS WorkflowCommandContext contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkflowCommandContract" "Input and output carried by a workflow command."
     "js/ng.WorkflowCommandDefinition" "Public AngularTS WorkflowCommandDefinition contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkflowContract" "Labeled type contract carried by a workflow definition and instance."
     "js/ng.WorkflowResult" "Public AngularTS WorkflowResult contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkflowService" "Public AngularTS WorkflowService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkflowSnapshot" "Public AngularTS WorkflowSnapshot contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkflowSupervisor" "Public AngularTS WorkflowSupervisor contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkflowSupervisorConfig" "Public AngularTS WorkflowSupervisorConfig contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkflowSupervisorPersistence" "Public AngularTS WorkflowSupervisorPersistence contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkflowSupervisorPersistenceConfig" "Built-in IndexedDB persistence selected by a workflow supervisor."
     "js/ng.WorkflowSupervisorService" "Public AngularTS WorkflowSupervisorService contract exposed through the global ng namespace for Closure-annotated applications."
     "js/ng.WorkflowSupervisorSnapshot" "Public AngularTS WorkflowSupervisorSnapshot contract exposed through the global ng namespace for Closure-annotated applications."}))

(def strict-wrapper-names
  "Extern methods with fully concrete ClojureScript wrapper signatures."
  #{"angular-call"
    "angular-create-module"
    "angular-dispatch-event"
    "angular-emit"
    "angular-error-formatting-config"
    "angular-get-controller"
    "angular-get-injector"
    "angular-get-model"
    "angular-get-module"
    "angular-get-scope"
    "angular-get-scope-by-name"
    "angular-injector"
    "angular-register-ng-module"
    "angular-service-call"
    "angular-service-dispatch-event"
    "angular-service-emit"
    "angular-service-error-formatting-config"
    "angular-service-get-controller"
    "angular-service-get-injector"
    "angular-service-get-model"
    "angular-service-get-module"
    "angular-service-get-scope"
    "angular-service-get-scope-by-name"
    "angular-service-injector"
    "angular-service-register-ng-module"
    "angular-service-tags"
    "angular-tags"
    "animate-service-add-class"
    "animate-service-animate"
    "animate-service-cancel"
    "animate-service-define"
    "animate-service-enter"
    "animate-service-leave"
    "animate-service-move"
    "animate-service-remove-class"
    "animate-service-set-class"
    "animation-handle-cancel"
    "animation-handle-complete"
    "animation-handle-finish"
    "animation-handle-pause"
    "animation-handle-play"
    "canvas-renderer-render"
    "canvas-surface-invalidate"
    "cookie-service-get"
    "cookie-service-get-all"
    "cookie-service-put"
    "cookie-service-remove"
    "event-bus-service-dispose"
    "event-bus-service-get-count"
    "event-bus-service-is-disposed"
    "event-bus-service-publish"
    "event-bus-service-reset"
    "html-canvas-service-invalidate"
    "html-canvas-service-register-root"
    "html-canvas-service-request-paint"
    "http-response-headers"
    "http-service-call"
    "http-service-delete"
    "http-service-get"
    "http-service-head"
    "injection-token-map-http"
    "injection-token-map-http-param-serializer"
    "injection-token-map-interpolate"
    "injection-token-map-machine"
    "injection-token-map-sse"
    "injection-token-map-template-request"
    "injection-token-map-web-transport"
    "injection-token-map-websocket"
    "injection-token-map-workflow"
    "injection-token-map-workflow-supervisor"
    "injector-service-has"
    "injector-service-load-new-modules"
    "interpolate-service-call"
    "interpolate-service-end-symbol"
    "interpolate-service-start-symbol"
    "location-service-get-hash"
    "location-service-get-path"
    "location-service-get-search"
    "location-service-get-url"
    "location-service-parse"
    "location-service-parse-link-url"
    "location-service-set-url"
    "log-service-debug"
    "log-service-error"
    "log-service-info"
    "log-service-log"
    "log-service-warn"
    "machine-restore"
    "machine-snapshot"
    "model-broadcast"
    "model-destroy"
    "model-emit"
    "model-new"
    "model-new-isolate"
    "model-search-by-name"
    "model-transcluded"
    "native-service-dispose"
    "native-service-supports"
    "ng-model-controller-commit-view-value"
    "ng-model-controller-override-model-options"
    "ng-model-controller-process-model-value"
    "ng-model-controller-render"
    "ng-model-controller-rollback-view-value"
    "ng-model-controller-set-custom-validity"
    "ng-model-controller-set-dirty"
    "ng-model-controller-set-native-validity"
    "ng-model-controller-set-pristine"
    "ng-model-controller-set-touched"
    "ng-model-controller-set-untouched"
    "ng-model-controller-set-validity"
    "ng-model-controller-validate"
    "ng-module-animation"
    "ng-module-app-component"
    "ng-module-component"
    "ng-module-config"
    "ng-module-controller"
    "ng-module-decorator"
    "ng-module-directive"
    "ng-module-factory"
    "ng-module-machine"
    "ng-module-provider"
    "ng-module-run"
    "ng-module-service"
    "ng-module-sse"
    "ng-module-web-component"
    "ng-module-web-transport"
    "ng-module-websocket"
    "ng-module-workflow"
    "rest-backend-request"
    "rest-cache-store-delete"
    "rest-cache-store-delete-prefix"
    "rest-cache-store-get"
    "rest-cache-store-set"
    "rest-service-list"
    "root-scope-service-broadcast"
    "root-scope-service-destroy"
    "root-scope-service-emit"
    "root-scope-service-new"
    "root-scope-service-new-isolate"
    "root-scope-service-search-by-name"
    "root-scope-service-transcluded"
    "router-module-app-component"
    "router-module-component"
    "router-module-config"
    "router-module-directive"
    "router-module-router"
    "router-module-web-component"
    "scope-broadcast"
    "scope-destroy"
    "scope-element-attribute-changed-callback"
    "scope-element-connected-callback"
    "scope-element-disconnected-callback"
    "scope-emit"
    "scope-event-prevent-default"
    "scope-merge"
    "scope-new"
    "scope-new-isolate"
    "scope-search-by-name"
    "scope-service-broadcast"
    "scope-service-destroy"
    "scope-service-emit"
    "scope-service-new"
    "scope-service-new-isolate"
    "scope-service-search-by-name"
    "scope-service-transcluded"
    "scope-transcluded"
    "security-policy-check"
    "service-worker-service-ready"
    "service-worker-service-unregister"
    "service-worker-service-update"
    "sse-connection-close"
    "sse-connection-reconnect"
    "state-registry-service-get-states"
    "state-registry-service-register"
    "state-registry-service-root"
    "state-service-get-states"
    "storage-backend-get"
    "storage-backend-remove"
    "storage-backend-set"
    "stream-service-consume-json-lines"
    "stream-service-consume-text"
    "stream-service-read-json-lines"
    "stream-service-read-lines"
    "stream-service-read-text"
    "transition-abort"
    "transition-apply-view-configs"
    "transition-dynamic"
    "transition-entering"
    "transition-error"
    "transition-exiting"
    "transition-from"
    "transition-is-active"
    "transition-params"
    "transition-redirect"
    "transition-run"
    "transition-to"
    "transition-to-string"
    "transition-valid"
    "wasm-binding-dispose"
    "wasm-resource-bind"
    "wasm-resource-dispose"
    "wasm-resource-take-view"
    "wasm-service-load"
    "wasm-target-broadcast"
    "wasm-target-destroy"
    "wasm-target-emit"
    "wasm-target-new"
    "wasm-target-new-isolate"
    "wasm-target-search-by-name"
    "wasm-target-transcluded"
    "web-socket-connection-close"
    "web-socket-connection-reconnect"
    "web-transport-connection-close"
    "web-transport-connection-create-bidirectional-stream"
    "web-transport-connection-send-text"
    "worker-handle-model"
    "worker-handle-restart"
    "worker-handle-terminate"
    "workflow-snapshot"
    "workflow-supervisor-cancel-all"
    "workflow-supervisor-persist"
    "workflow-supervisor-persistence-load"
    "workflow-supervisor-recover"
    "workflow-supervisor-snapshot"})

(def strict-property-reader-names
  "Extern properties with fully concrete ClojureScript reader signatures."
  #{"angular-current-injector"
    "angular-element-definition-angular"
    "angular-element-definition-element-module"
    "angular-element-definition-injector"
    "angular-element-definition-name"
    "angular-element-definition-ng-module"
    "angular-element-module-options-name"
    "angular-element-module-options-requires"
    "angular-element-options-component"
    "angular-element-options-element-module"
    "angular-element-options-modules"
    "angular-element-options-name"
    "angular-element-options-providers"
    "angular-element-options-requires"
    "angular-element-options-subapp"
    "angular-event-bus"
    "angular-root-scope"
    "angular-scope-element"
    "angular-service-current-injector"
    "angular-service-event-bus"
    "angular-service-root-scope"
    "angular-service-scope-element"
    "angular-service-subapps"
    "angular-service-tokens"
    "angular-service-version"
    "angular-service-view"
    "angular-subapps"
    "angular-tokens"
    "angular-version"
    "angular-view"
    "animation-context-add-class"
    "animation-context-class-name"
    "animation-context-from"
    "animation-context-phase"
    "animation-context-remove-class"
    "animation-context-signal"
    "animation-context-to"
    "animation-handle-controller"
    "animation-handle-finished"
    "animation-options-add-class"
    "animation-options-animation"
    "animation-options-from"
    "animation-options-remove-class"
    "animation-options-to"
    "app-component-options-inputs"
    "app-component-options-isolate"
    "app-component-options-template"
    "aria-config-aria-checked"
    "aria-config-aria-current"
    "aria-config-aria-current-token"
    "aria-config-aria-disabled"
    "aria-config-aria-hidden"
    "aria-config-aria-invalid"
    "aria-config-aria-readonly"
    "aria-config-aria-required"
    "aria-config-aria-value"
    "aria-config-bind-keydown"
    "aria-config-bind-role-for-click"
    "aria-config-bind-role-for-state"
    "aria-config-diagnostics"
    "aria-config-tabindex"
    "cached-rest-backend-options-cache"
    "cached-rest-backend-options-network"
    "cached-rest-backend-options-strategy"
    "canvas-frame-delta"
    "canvas-frame-size"
    "canvas-frame-time"
    "canvas-renderer-animate"
    "canvas-renderer-context"
    "canvas-renderer-max-pixel-ratio"
    "canvas-renderer-nonscope"
    "canvas-size-height"
    "canvas-size-pixel-height"
    "canvas-size-pixel-ratio"
    "canvas-size-pixel-width"
    "canvas-size-width"
    "canvas-surface-canvas"
    "canvas-surface-context"
    "component-bindings"
    "component-controller-as"
    "component-definition-bindings"
    "component-definition-controller-as"
    "component-definition-replace"
    "component-definition-require"
    "component-replace"
    "component-require"
    "connection-config-event-types"
    "connection-config-heartbeat-timeout"
    "connection-config-max-retries"
    "connection-config-retry-delay"
    "connection-event-type"
    "controller-name"
    "cookie-options-domain"
    "cookie-options-path"
    "cookie-options-samesite"
    "cookie-options-secure"
    "cookie-store-options-cookie"
    "directive-compile"
    "directive-controller-as"
    "directive-count"
    "directive-name"
    "directive-pre-post-post"
    "directive-pre-post-pre"
    "directive-priority"
    "directive-replace"
    "directive-restrict"
    "directive-template-namespace"
    "directive-terminal"
    "element-scope-options-isolate"
    "element-scope-options-parent-scope"
    "error-formatting-config-object-max-depth"
    "event-delivery-policy-context-args"
    "event-delivery-policy-context-listener-index"
    "event-delivery-policy-context-meta"
    "event-delivery-policy-context-operation"
    "event-delivery-policy-context-scope-owned"
    "event-delivery-policy-context-target-alive"
    "event-delivery-policy-context-topic"
    "geolocation-value-accuracy"
    "geolocation-value-altitude"
    "geolocation-value-altitude-accuracy"
    "geolocation-value-heading"
    "geolocation-value-latitude"
    "geolocation-value-longitude"
    "geolocation-value-speed"
    "geolocation-value-timestamp"
    "html-canvas-config-default-mode"
    "html-canvas-config-default-scheduler"
    "html-canvas-config-require-flag"
    "html-canvas-config-throw-on-unsupported"
    "html-canvas-runtime-support-copy-element-image-to-texture"
    "html-canvas-runtime-support-draw-element-image"
    "html-canvas-runtime-support-layout-subtree"
    "html-canvas-runtime-support-modes"
    "html-canvas-runtime-support-paint-event"
    "html-canvas-runtime-support-request-paint"
    "html-canvas-runtime-support-supported"
    "html-canvas-runtime-support-tex-element-image2-d"
    "html-canvas-service-config"
    "html-canvas-service-enabled"
    "html-canvas-service-support"
    "html-canvas-service-supported"
    "http-defaults-credentials"
    "http-defaults-headers"
    "http-defaults-xsrf-cookie-name"
    "http-defaults-xsrf-header-name"
    "http-request-config-credentials"
    "http-request-config-headers"
    "http-request-config-method"
    "http-request-config-params"
    "http-request-config-response-type"
    "http-request-config-signal"
    "http-request-config-timeout"
    "http-request-config-url"
    "http-request-config-xsrf-cookie-name"
    "http-request-config-xsrf-header-name"
    "http-request-options-credentials"
    "http-request-options-headers"
    "http-request-options-params"
    "http-request-options-response-type"
    "http-request-options-signal"
    "http-request-options-timeout"
    "http-request-options-xsrf-cookie-name"
    "http-request-options-xsrf-header-name"
    "http-response-config"
    "http-response-status"
    "http-response-status-text"
    "http-response-transport-status"
    "http-service-defaults"
    "http-service-pending-requests"
    "injection-token-map-angular"
    "injection-token-map-animate"
    "injection-token-map-aria"
    "injection-token-map-cookie"
    "injection-token-map-document"
    "injection-token-map-element"
    "injection-token-map-event-bus"
    "injection-token-map-html-canvas"
    "injection-token-map-injector"
    "injection-token-map-location"
    "injection-token-map-log"
    "injection-token-map-native"
    "injection-token-map-root-element"
    "injection-token-map-root-scope"
    "injection-token-map-scope"
    "injection-token-map-security"
    "injection-token-map-service-worker"
    "injection-token-map-state"
    "injection-token-map-state-registry"
    "injection-token-map-stream"
    "injection-token-map-template-cache"
    "injection-token-map-transitions"
    "injection-token-map-wasm"
    "injection-token-map-web-component"
    "injection-token-map-window"
    "interpolate-config-end-symbol"
    "interpolate-config-start-symbol"
    "interpolation-function-exp"
    "interpolation-function-expressions"
    "location-service-abs-url"
    "location-service-app-base"
    "location-service-app-base-no-file"
    "location-service-base-prefix"
    "location-service-hash-prefix"
    "location-service-html5"
    "log-beacon-config-failure"
    "log-beacon-config-levels"
    "log-beacon-config-serializer"
    "log-beacon-config-url"
    "log-entry-args"
    "log-entry-level"
    "log-entry-timestamp"
    "machine-config-hooks"
    "machine-config-id"
    "machine-config-meta"
    "machine-config-states"
    "machine-contract-state"
    "machine-send-result-ok"
    "machine-send-result-status"
    "machine-send-result-type"
    "model-change-keys"
    "model-change-origin"
    "model-change-snapshot-version"
    "model-id"
    "model-parent"
    "model-restore-options-mode"
    "model-restore-options-origin"
    "model-root"
    "model-scope-name"
    "model-sync-options-failure"
    "model-validation-context-signal"
    "native-biometric-status-available"
    "native-biometric-status-enrolled"
    "native-biometric-status-permission"
    "native-call-message-element-id"
    "native-call-message-id"
    "native-call-message-method"
    "native-call-message-protocol"
    "native-call-message-session"
    "native-call-message-target"
    "native-call-options-element-id"
    "native-call-options-id"
    "native-call-options-signal"
    "native-call-options-timeout"
    "native-camera-capture-result-name"
    "native-camera-capture-result-size"
    "native-camera-capture-result-type"
    "native-camera-capture-result-uri"
    "native-camera-status-available"
    "native-camera-status-granted"
    "native-camera-status-permission"
    "native-capability-event-map-biometrics"
    "native-capability-event-map-camera"
    "native-capability-event-map-clipboard"
    "native-capability-event-map-connectivity"
    "native-capability-event-map-credentials"
    "native-capability-event-map-files"
    "native-capability-event-map-geolocation"
    "native-capability-event-map-haptics"
    "native-capability-event-map-intents"
    "native-capability-event-map-lifecycle"
    "native-capability-event-map-media"
    "native-capability-event-map-navigation"
    "native-capability-event-map-notifications"
    "native-capability-event-map-permissions"
    "native-capability-event-map-platform"
    "native-capability-event-map-sharing"
    "native-capability-event-map-window"
    "native-capability-method-map-biometrics"
    "native-capability-method-map-camera"
    "native-capability-method-map-clipboard"
    "native-capability-method-map-connectivity"
    "native-capability-method-map-credentials"
    "native-capability-method-map-files"
    "native-capability-method-map-geolocation"
    "native-capability-method-map-haptics"
    "native-capability-method-map-intents"
    "native-capability-method-map-lifecycle"
    "native-capability-method-map-media"
    "native-capability-method-map-navigation"
    "native-capability-method-map-notifications"
    "native-capability-method-map-permissions"
    "native-capability-method-map-platform"
    "native-capability-method-map-sharing"
    "native-capability-method-map-window"
    "native-clipboard-content-text"
    "native-clipboard-write-parameters-label"
    "native-clipboard-write-parameters-text"
    "native-clipboard-write-result-written"
    "native-config-bridge"
    "native-config-global-name"
    "native-config-max-message-bytes"
    "native-config-session"
    "native-config-timeout"
    "native-connectivity-status-connected"
    "native-connectivity-status-metered"
    "native-connectivity-status-validated"
    "native-credential-clear-result-cleared"
    "native-credential-create-passkey-parameters-request-json"
    "native-credential-create-passkey-result-created"
    "native-credential-create-passkey-result-type"
    "native-credential-create-password-parameters-id"
    "native-credential-create-password-parameters-password"
    "native-credential-create-password-result-created"
    "native-credential-create-password-result-type"
    "native-credential-get-parameters-passkey-request-json"
    "native-credential-get-parameters-passwords"
    "native-credential-result-type"
    "native-credential-status-available"
    "native-credential-status-passkeys"
    "native-credential-status-passwords"
    "native-event-message-event"
    "native-event-message-protocol"
    "native-event-message-target"
    "native-file-descriptor-name"
    "native-file-descriptor-persisted"
    "native-file-descriptor-size"
    "native-file-descriptor-type"
    "native-file-descriptor-uri"
    "native-file-open-parameters-accept"
    "native-file-open-parameters-multiple"
    "native-file-open-result-files"
    "native-file-status-available"
    "native-file-status-content-uris"
    "native-file-status-upload"
    "native-file-upload-parameters-field"
    "native-file-upload-parameters-fields"
    "native-file-upload-parameters-headers"
    "native-file-upload-parameters-name"
    "native-file-upload-parameters-type"
    "native-file-upload-parameters-upload-id"
    "native-file-upload-parameters-uri"
    "native-file-upload-parameters-url"
    "native-file-upload-progress-sent"
    "native-file-upload-progress-total"
    "native-file-upload-progress-upload-id"
    "native-file-upload-result-name"
    "native-file-upload-result-status"
    "native-file-upload-result-type"
    "native-geolocation-position-accuracy"
    "native-geolocation-position-altitude"
    "native-geolocation-position-altitude-accuracy"
    "native-geolocation-position-heading"
    "native-geolocation-position-latitude"
    "native-geolocation-position-longitude"
    "native-geolocation-position-speed"
    "native-geolocation-position-timestamp"
    "native-geolocation-status-accuracy"
    "native-geolocation-status-available"
    "native-geolocation-status-granted"
    "native-geolocation-status-permission"
    "native-haptic-parameters-style"
    "native-haptic-result-performed"
    "native-intent-parameters-url"
    "native-lifecycle-status-active"
    "native-lifecycle-status-state"
    "native-media-load-parameters-autoplay"
    "native-media-load-parameters-url"
    "native-media-seek-parameters-position"
    "native-media-status-available"
    "native-media-status-duration"
    "native-media-status-loaded"
    "native-media-status-playing"
    "native-media-status-position"
    "native-media-status-state"
    "native-navigation-bridge-change-from"
    "native-navigation-bridge-change-method"
    "native-navigation-bridge-change-phase"
    "native-navigation-bridge-change-source"
    "native-navigation-bridge-change-transaction"
    "native-navigation-bridge-change-url"
    "native-navigation-change-from"
    "native-navigation-change-method"
    "native-navigation-change-phase"
    "native-navigation-change-source"
    "native-navigation-change-url"
    "native-navigation-platform-change-from"
    "native-navigation-platform-change-method"
    "native-navigation-platform-change-phase"
    "native-navigation-platform-change-source"
    "native-navigation-platform-change-url"
    "native-navigation-pop-result-method"
    "native-navigation-pop-result-routed"
    "native-navigation-route-parameters-transition"
    "native-navigation-route-parameters-url"
    "native-navigation-route-result-action"
    "native-navigation-route-result-method"
    "native-navigation-route-result-phase"
    "native-navigation-route-result-routed"
    "native-navigation-route-result-transaction"
    "native-navigation-route-result-transition"
    "native-navigation-route-result-url"
    "native-navigation-status-can-pop"
    "native-navigation-status-location"
    "native-navigation-status-modal"
    "native-navigation-status-previous-location"
    "native-notification-status-available"
    "native-notification-status-granted"
    "native-notification-status-permission"
    "native-open-result-opened"
    "native-permission-parameters-permission"
    "native-permission-status-can-request"
    "native-permission-status-granted"
    "native-permission-status-permission"
    "native-platform-status-dark-mode"
    "native-platform-status-package"
    "native-platform-status-platform"
    "native-platform-status-sdk"
    "native-reply-message-id"
    "native-reply-message-ok"
    "native-reply-message-protocol"
    "native-service-available"
    "native-service-capabilities"
    "native-service-protocol-version"
    "native-share-parameters-text"
    "native-share-parameters-title"
    "native-share-parameters-type"
    "native-window-bounds-bottom"
    "native-window-bounds-left"
    "native-window-bounds-right"
    "native-window-bounds-top"
    "native-window-display-feature-bounds"
    "native-window-display-feature-orientation"
    "native-window-display-feature-separating"
    "native-window-display-feature-state"
    "native-window-display-feature-type"
    "native-window-insets-bottom"
    "native-window-insets-left"
    "native-window-insets-right"
    "native-window-insets-top"
    "native-window-status-display-features"
    "native-window-status-height"
    "native-window-status-height-class"
    "native-window-status-orientation"
    "native-window-status-safe-area"
    "native-window-status-width"
    "native-window-status-width-class"
    "ng-model-controller-async-validators"
    "ng-model-controller-dirty"
    "ng-model-controller-error"
    "ng-model-controller-formatters"
    "ng-model-controller-invalid"
    "ng-model-controller-options"
    "ng-model-controller-parsers"
    "ng-model-controller-pending"
    "ng-model-controller-pristine"
    "ng-model-controller-touched"
    "ng-model-controller-untouched"
    "ng-model-controller-valid"
    "ng-model-controller-validation-message"
    "ng-model-controller-validators"
    "ng-model-controller-validity"
    "ng-model-controller-view-change-listeners"
    "ng-module-name"
    "policy-context-meta"
    "policy-decision-meta"
    "policy-decision-reason"
    "programmatic-view-context-transclude"
    "programmatic-view-properties-is"
    "realtime-protocol-event-detail-url"
    "realtime-protocol-message-swap"
    "realtime-protocol-message-target"
    "rest-cache-policy-context-cache-key"
    "rest-cache-policy-context-collection-url"
    "rest-cache-policy-context-meta"
    "rest-cache-policy-context-method"
    "rest-cache-policy-context-operation"
    "rest-cache-policy-context-options"
    "rest-cache-policy-context-params"
    "rest-cache-policy-context-url"
    "rest-options-backend"
    "rest-request-collection-url"
    "rest-request-method"
    "rest-request-options"
    "rest-request-params"
    "rest-request-url"
    "rest-response-config"
    "rest-response-source"
    "rest-response-stale"
    "rest-response-status"
    "rest-response-status-text"
    "rest-response-transport-status"
    "rest-revalidate-event-key"
    "rest-revalidate-event-request"
    "rest-revalidate-event-response"
    "root-scope-service-id"
    "root-scope-service-parent"
    "root-scope-service-root"
    "root-scope-service-scope-name"
    "route-contract-params"
    "route-contract-resolves"
    "router-config-case-insensitive"
    "router-config-param-types"
    "router-config-prefetch"
    "router-config-prefetch-delay"
    "router-config-retention"
    "router-config-strict"
    "router-config-view-transitions"
    "router-module-declaration-abstract"
    "router-module-declaration-bindings"
    "router-module-declaration-children"
    "router-module-declaration-dynamic"
    "router-module-declaration-name"
    "router-module-declaration-params"
    "router-module-declaration-policy"
    "router-module-declaration-url"
    "router-module-declaration-views"
    "router-module-name"
    "scope-element-constructor-inputs"
    "scope-element-constructor-isolate"
    "scope-element-constructor-template"
    "scope-element-injector"
    "scope-element-scope"
    "scope-event-current-scope"
    "scope-event-default-prevented"
    "scope-event-name"
    "scope-event-stopped"
    "scope-event-target-scope"
    "scope-id"
    "scope-parent"
    "scope-root"
    "scope-scope-name"
    "scope-service-id"
    "scope-service-parent"
    "scope-service-root"
    "scope-service-scope-name"
    "security-config-allow-insecure-origins"
    "security-config-credentials"
    "security-config-fallback"
    "security-credentials-config-basic"
    "security-credentials-config-cookie"
    "security-credentials-config-order"
    "service-worker-config-auto-register"
    "service-worker-config-check-for-updates-on-register"
    "service-worker-message-event-event"
    "service-worker-post-options-target"
    "service-worker-post-options-transfer"
    "service-worker-registration-state-active"
    "service-worker-registration-state-installing"
    "service-worker-registration-state-registered"
    "service-worker-registration-state-scope"
    "service-worker-registration-state-update-via-cache"
    "service-worker-registration-state-waiting"
    "service-worker-request-options-target"
    "service-worker-request-options-timeout"
    "service-worker-request-options-transfer"
    "service-worker-service-controller"
    "service-worker-service-registration"
    "service-worker-service-registration-state"
    "service-worker-service-status"
    "service-worker-service-supported"
    "service-worker-service-update-state"
    "service-worker-update-state-checking"
    "service-worker-update-state-controller-changed"
    "service-worker-update-state-error-code"
    "service-worker-update-state-last-checked-at"
    "service-worker-update-state-phase"
    "service-worker-update-state-registration"
    "service-worker-update-state-waiting"
    "service-worker-update-state-worker"
    "sse-config-event-types"
    "sse-config-heartbeat-timeout"
    "sse-config-max-retries"
    "sse-config-params"
    "sse-config-retry-delay"
    "sse-config-with-credentials"
    "state-declaration-abstract"
    "state-declaration-bindings"
    "state-declaration-dynamic"
    "state-declaration-name"
    "state-declaration-params"
    "state-declaration-policy"
    "state-declaration-url"
    "state-declaration-views"
    "state-policy-declaration-navigation"
    "state-policy-declaration-retention"
    "state-policy-declaration-transition"
    "state-service-current"
    "state-service-params"
    "template-request-options-signal"
    "transition-id"
    "transition-promise"
    "transition-success"
    "wasm-binding-disposed"
    "wasm-binding-name"
    "wasm-binding-options-initial"
    "wasm-binding-options-name"
    "wasm-binding-options-watch"
    "wasm-binding-target"
    "wasm-compile-options-builtins"
    "wasm-compile-options-imported-string-constants"
    "wasm-error-code"
    "wasm-error-stage"
    "wasm-load-options-compile"
    "wasm-load-options-diagnostics"
    "wasm-load-options-imports"
    "wasm-resource-disposed"
    "wasm-resource-error"
    "wasm-resource-instance"
    "wasm-resource-module"
    "wasm-resource-ready"
    "wasm-resource-status"
    "wasm-target-id"
    "wasm-target-parent"
    "wasm-target-root"
    "wasm-target-scope-name"
    "web-component-config-defaults"
    "web-component-context-host"
    "web-component-context-injector"
    "web-component-context-scope"
    "web-component-context-shadow-root"
    "web-component-input-config-attribute"
    "web-component-input-config-reflect"
    "web-socket-config-event-types"
    "web-socket-config-heartbeat-timeout"
    "web-socket-config-max-retries"
    "web-socket-config-protocols"
    "web-socket-config-retry-delay"
    "web-transport-config-max-retries"
    "web-transport-config-reconnect"
    "web-transport-connection-closed"
    "web-transport-connection-ready"
    "web-transport-connection-transport"
    "web-transport-datagram-event-data"
    "web-transport-reconnect-event-attempt"
    "web-transport-reconnect-event-connection"
    "web-transport-reconnect-event-url"
    "window-service-angular"
    "worker-config-max-restarts"
    "worker-config-restart"
    "worker-config-restart-delay"
    "worker-error-code"
    "worker-error-event"
    "worker-handle-error"
    "worker-handle-restart-count"
    "worker-handle-status"
    "worker-model-message-channel"
    "worker-model-message-type"
    "worker-request-id"
    "worker-request-options-signal"
    "worker-request-options-timeout"
    "worker-request-options-transfer"
    "worker-request-type"
    "worker-response-id"
    "worker-response-ok"
    "worker-response-type"
    "workflow-command-context-command"
    "workflow-command-context-data"
    "workflow-command-context-signal"
    "workflow-command-definition-command-timeout"
    "workflow-command-definition-concurrency"
    "workflow-command-definition-retry"
    "workflow-contract-state"
    "workflow-diagnostics"
    "workflow-history"
    "workflow-id"
    "workflow-result-diagnostics"
    "workflow-result-ok"
    "workflow-result-status"
    "workflow-snapshot-diagnostics"
    "workflow-snapshot-history"
    "workflow-snapshot-id"
    "workflow-snapshot-version"
    "workflow-supervisor-config-auto-persist"
    "workflow-supervisor-config-auto-recover"
    "workflow-supervisor-config-id"
    "workflow-supervisor-diagnostics"
    "workflow-supervisor-id"
    "workflow-supervisor-persistence-config-database"
    "workflow-supervisor-persistence-config-indexed-db"
    "workflow-supervisor-persistence-config-store"
    "workflow-supervisor-persistence-config-type"
    "workflow-supervisor-persistence-config-version"
    "workflow-supervisor-ready"
    "workflow-supervisor-snapshot-diagnostics"
    "workflow-supervisor-snapshot-id"
    "workflow-supervisor-snapshot-status"
    "workflow-supervisor-snapshot-updated-at"
    "workflow-supervisor-snapshot-version"
    "workflow-supervisor-status"})

(def angular
  "AngularTS global runtime, typed from the generated Closure externs."
  ^js/ng.Angular js/angular)

(defn injectable
  "Create an AngularTS array-annotated injectable from a ClojureScript collection."
  ^js/ng.Injectable [deps factory]
  (let [annotated (to-array deps)]
    (.push annotated factory)
    annotated))

(defn angular-call
  "Await result. Accepts a single string: `\"<target>.<expression>\"`\n\nParams:\n- input: {string} Value supplied for the input parameter.\n\nReturns: {!Promise<?>}"
  ^js/Promise [^js/ng.Angular target ^string input]
  (.call target input))

(defn angular-create-module
  "Creates or replaces an AngularTS module. A module collects services, directives, controllers, filters, workers, WebAssembly modules, and configuration for an application.\n\nParams:\n- name: {string} The name of the module to create.\n- requires: {(!Array<string>|undefined)} The modules required by the new module.\n- configFn: {(!ng.Injectable|undefined)} Optional configuration function for the module that gets passed to `NgModule.config()`.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.Angular target ^string name ^js/Array requires ^js/ng.Injectable configFn]
  (.createModule target name requires configFn))

(defn angular-dispatch-event
  "Dispatches an invocation event to either an injectable service or a named scope. The event `type` identifies the target and the payload contains the expression to evaluate against that target.\n\nParams:\n- event: {!Event} Value supplied for the event parameter.\n\nReturns: {boolean}"
  ^boolean [^js/ng.Angular target ^js/Event event]
  (.dispatchEvent target event))

(defn angular-emit
  "Fire-and-forget. Accepts a single string: `\"<target>.<expression>\"`\n\nParams:\n- input: {string} Value supplied for the input parameter.\n\nReturns: {void}"
  [^js/ng.Angular target ^string input]
  (.emit target input))

(defn angular-error-formatting-config
  "Configure how values embedded in framework error messages are formatted.\n\nParams:\n- config: {(!ng.ErrorFormattingConfig|undefined)} Value supplied for the config parameter.\n\nReturns: {!ng.ErrorFormattingConfig}"
  ^js/ng.ErrorFormattingConfig [^js/ng.Angular target ^js/ng.ErrorFormattingConfig config]
  (.errorFormattingConfig target config))

(defn angular-get-controller
  "Retrieve the controller instance cached on a compiled DOM element.\n\nParams:\n- element: {!Element} The DOM element to get data from.\n- name: {(string|undefined)} Controller name.\n\nReturns: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.Angular target ^js/Element element ^string name]
  (.getController target element name))

(defn angular-get-injector
  "Retrieve the injector cached on a bootstrapped DOM element.\n\nParams:\n- element: {!Element} Value supplied for the element parameter.\n\nReturns: {!ng.InjectorService<?>}"
  ^js/ng.InjectorService [^js/ng.Angular target ^js/Element element]
  (.getInjector target element))

(defn angular-get-model
  "Retrieve a reactive model declared by a loaded application module. After `bootstrap()` or `injector()` completes, the first lookup initializes the model through dependency injection. Later lookups and injected consumers receive the same app-owned reactive instance. External callbacks can mutate this instance directly to update every observing view.\n\nParams:\n- name: {string} Name registered with `NgModule.model()`.\n\nReturns: {!ng.Model<T>}"
  ^js/ng.Model [^js/ng.Angular target ^string name]
  (.getModel target name))

(defn angular-get-module
  "Retrieves an existing module.\n\nParams:\n- name: {string} The name of the module to retrieve.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.Angular target ^string name]
  (.getModule target name))

(defn angular-get-scope
  "Retrieve the scope cached on a compiled DOM element.\n\nParams:\n- element: {!Element} The DOM element to get data from.\n\nReturns: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.Angular target ^js/Element element]
  (.getScope target element))

(defn angular-get-scope-by-name
  "Find a scope by its registered `scopeName`.\n\nParams:\n- name: {string} Scope name to search for.\n\nReturns: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.Angular target ^string name]
  (.getScopeByName target name))

(defn angular-injector
  "Create a standalone injector without bootstrapping the DOM.\n\nParams:\n- modules: {!Array<(string|!ng.Injectable)>} Module names or config functions to load.\n\nReturns: {!ng.InjectorService<?>}"
  ^js/ng.InjectorService [^js/ng.Angular target ^js/Array modules]
  (.injector target modules))

(defn angular-register-ng-module
  "Registers the configured built-in `ng` module for this runtime instance.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.Angular target]
  (.registerNgModule target))

(defn angular-service-call
  "Await result. Accepts a single string: `\"<target>.<expression>\"`\n\nParams:\n- input: {string} Value supplied for the input parameter.\n\nReturns: {!Promise<?>}"
  ^js/Promise [^js/ng.AngularService target ^string input]
  (.call target input))

(defn angular-service-dispatch-event
  "Dispatches an invocation event to either an injectable service or a named scope. The event `type` identifies the target and the payload contains the expression to evaluate against that target.\n\nParams:\n- event: {!Event} Value supplied for the event parameter.\n\nReturns: {boolean}"
  ^boolean [^js/ng.AngularService target ^js/Event event]
  (.dispatchEvent target event))

(defn angular-service-emit
  "Fire-and-forget. Accepts a single string: `\"<target>.<expression>\"`\n\nParams:\n- input: {string} Value supplied for the input parameter.\n\nReturns: {void}"
  [^js/ng.AngularService target ^string input]
  (.emit target input))

(defn angular-service-error-formatting-config
  "Configure how values embedded in framework error messages are formatted.\n\nParams:\n- config: {(!ng.ErrorFormattingConfig|undefined)} Value supplied for the config parameter.\n\nReturns: {!ng.ErrorFormattingConfig}"
  ^js/ng.ErrorFormattingConfig [^js/ng.AngularService target ^js/ng.ErrorFormattingConfig config]
  (.errorFormattingConfig target config))

(defn angular-service-get-controller
  "Retrieve the controller instance cached on a compiled DOM element.\n\nParams:\n- element: {!Element} The DOM element to get data from.\n- name: {(string|undefined)} Controller name.\n\nReturns: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.AngularService target ^js/Element element ^string name]
  (.getController target element name))

(defn angular-service-get-injector
  "Retrieve the injector cached on a bootstrapped DOM element.\n\nParams:\n- element: {!Element} Value supplied for the element parameter.\n\nReturns: {!ng.InjectorService<?>}"
  ^js/ng.InjectorService [^js/ng.AngularService target ^js/Element element]
  (.getInjector target element))

(defn angular-service-get-model
  "Retrieve a reactive model declared by a loaded application module. After `bootstrap()` or `injector()` completes, the first lookup initializes the model through dependency injection. Later lookups and injected consumers receive the same app-owned reactive instance. External callbacks can mutate this instance directly to update every observing view.\n\nParams:\n- name: {string} Name registered with `NgModule.model()`.\n\nReturns: {!ng.Model<T>}"
  ^js/ng.Model [^js/ng.AngularService target ^string name]
  (.getModel target name))

(defn angular-service-get-module
  "Retrieves an existing module.\n\nParams:\n- name: {string} The name of the module to retrieve.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.AngularService target ^string name]
  (.getModule target name))

(defn angular-service-get-scope
  "Retrieve the scope cached on a compiled DOM element.\n\nParams:\n- element: {!Element} The DOM element to get data from.\n\nReturns: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.AngularService target ^js/Element element]
  (.getScope target element))

(defn angular-service-get-scope-by-name
  "Find a scope by its registered `scopeName`.\n\nParams:\n- name: {string} Scope name to search for.\n\nReturns: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.AngularService target ^string name]
  (.getScopeByName target name))

(defn angular-service-injector
  "Create a standalone injector without bootstrapping the DOM.\n\nParams:\n- modules: {!Array<(!Array<function(...?): ?>|function(...?): ?|string)>} Module names or config functions to load.\n\nReturns: {!ng.InjectorService<?>}"
  ^js/ng.InjectorService [^js/ng.AngularService target ^js/Array modules]
  (.injector target modules))

(defn angular-service-register-ng-module
  "Registers the configured built-in `ng` module for this runtime instance.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.AngularService target]
  (.registerNgModule target))

(defn angular-service-tags
  "JSX-free real-DOM tag factories for programmatic component views.\n\nParams:\n- namespaceUri: {string} Value supplied for the namespaceUri parameter.\n\nReturns: {!Object}"
  ^js/Object [^js/ng.AngularService target ^string namespaceUri]
  (.tags target namespaceUri))

(defn angular-tags
  "JSX-free real-DOM tag factories for programmatic component views.\n\nParams:\n- namespaceUri: {string} Value supplied for the namespaceUri parameter.\n\nReturns: {!Object}"
  ^js/Object [^js/ng.Angular target ^string namespaceUri]
  (.tags target namespaceUri))

(defn animate-service-add-class
  "Public AnimateService.addClass member exposed by the AngularTS namespace contract.\n\nParams:\n- element: {!Element} Value supplied for the element parameter.\n- className: {string} Value supplied for the className parameter.\n- options: {(!ng.AnimationOptions|undefined)} Value supplied for the options parameter.\n\nReturns: {!ng.AnimationHandle}"
  ^js/ng.AnimationHandle [^js/ng.AnimateService target ^js/Element element ^string className ^js/ng.AnimationOptions options]
  (.addClass target element className options))

(defn animate-service-animate
  "Public AnimateService.animate member exposed by the AngularTS namespace contract.\n\nParams:\n- element: {!Element} Value supplied for the element parameter.\n- from: {!Object<string, (number|string)>} Value supplied for the from parameter.\n- to: {(!Object<string, (number|string)>|undefined)} Value supplied for the to parameter.\n- className: {(string|undefined)} Value supplied for the className parameter.\n- options: {(!ng.AnimationOptions|undefined)} Value supplied for the options parameter.\n\nReturns: {!ng.AnimationHandle}"
  ^js/ng.AnimationHandle [^js/ng.AnimateService target ^js/Element element ^js/Object from ^js/Object to ^string className ^js/ng.AnimationOptions options]
  (.animate target element from to className options))

(defn animate-service-cancel
  "Public AnimateService.cancel member exposed by the AngularTS namespace contract.\n\nParams:\n- handle: {(!ng.AnimationHandle|undefined)} Value supplied for the handle parameter.\n\nReturns: {void}"
  [^js/ng.AnimateService target ^js/ng.AnimationHandle handle]
  (.cancel target handle))

(defn animate-service-define
  "Public AnimateService.define member exposed by the AngularTS namespace contract.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- preset: {!ng.AnimationPreset} Value supplied for the preset parameter.\n\nReturns: {void}"
  [^js/ng.AnimateService target ^string name ^js/ng.AnimationPreset preset]
  (.define target name preset))

(defn animate-service-enter
  "Public AnimateService.enter member exposed by the AngularTS namespace contract.\n\nParams:\n- element: {!Element} Value supplied for the element parameter.\n- parent: {(!Object|null|undefined)} Value supplied for the parent parameter.\n- after: {(!Object|null|undefined)} Value supplied for the after parameter.\n- options: {(!ng.AnimationOptions|undefined)} Value supplied for the options parameter.\n\nReturns: {!ng.AnimationHandle}"
  ^js/ng.AnimationHandle [^js/ng.AnimateService target ^js/Element element ^js/Object parent ^js/Object after ^js/ng.AnimationOptions options]
  (.enter target element parent after options))

(defn animate-service-leave
  "Public AnimateService.leave member exposed by the AngularTS namespace contract.\n\nParams:\n- element: {!Element} Value supplied for the element parameter.\n- options: {(!ng.AnimationOptions|undefined)} Value supplied for the options parameter.\n\nReturns: {!ng.AnimationHandle}"
  ^js/ng.AnimationHandle [^js/ng.AnimateService target ^js/Element element ^js/ng.AnimationOptions options]
  (.leave target element options))

(defn animate-service-move
  "Public AnimateService.move member exposed by the AngularTS namespace contract.\n\nParams:\n- element: {!Element} Value supplied for the element parameter.\n- parent: {(!Object|null)} Value supplied for the parent parameter.\n- after: {(!Object|null|undefined)} Value supplied for the after parameter.\n- options: {(!ng.AnimationOptions|undefined)} Value supplied for the options parameter.\n\nReturns: {!ng.AnimationHandle}"
  ^js/ng.AnimationHandle [^js/ng.AnimateService target ^js/Element element ^js/Object parent ^js/Object after ^js/ng.AnimationOptions options]
  (.move target element parent after options))

(defn animate-service-remove-class
  "Public AnimateService.removeClass member exposed by the AngularTS namespace contract.\n\nParams:\n- element: {!Element} Value supplied for the element parameter.\n- className: {string} Value supplied for the className parameter.\n- options: {(!ng.AnimationOptions|undefined)} Value supplied for the options parameter.\n\nReturns: {!ng.AnimationHandle}"
  ^js/ng.AnimationHandle [^js/ng.AnimateService target ^js/Element element ^string className ^js/ng.AnimationOptions options]
  (.removeClass target element className options))

(defn animate-service-set-class
  "Public AnimateService.setClass member exposed by the AngularTS namespace contract.\n\nParams:\n- element: {!Element} Value supplied for the element parameter.\n- add: {string} Value supplied for the add parameter.\n- remove: {string} Value supplied for the remove parameter.\n- options: {(!ng.AnimationOptions|undefined)} Value supplied for the options parameter.\n\nReturns: {!ng.AnimationHandle}"
  ^js/ng.AnimationHandle [^js/ng.AnimateService target ^js/Element element ^string add ^string remove ^js/ng.AnimationOptions options]
  (.setClass target element add remove options))

(defn animation-handle-cancel
  "Public AnimationHandle.cancel member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.AnimationHandle target]
  (.cancel target))

(defn animation-handle-complete
  "Public AnimationHandle.complete member exposed by the AngularTS namespace contract.\n\nParams:\n- status: {(boolean|undefined)} Value supplied for the status parameter.\n\nReturns: {void}"
  [^js/ng.AnimationHandle target ^boolean status]
  (.complete target status))

(defn animation-handle-finish
  "Public AnimationHandle.finish member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.AnimationHandle target]
  (.finish target))

(defn animation-handle-pause
  "Public AnimationHandle.pause member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.AnimationHandle target]
  (.pause target))

(defn animation-handle-play
  "Public AnimationHandle.play member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.AnimationHandle target]
  (.play target))

(defn canvas-renderer-render
  "Public CanvasRenderer.render member exposed by the AngularTS namespace contract.\n\nParams:\n- frame: {!ng.CanvasFrame} Value supplied for the frame parameter.\n\nReturns: {void}"
  [^js/ng.CanvasRenderer target ^js/ng.CanvasFrame frame]
  (.render target frame))

(defn canvas-surface-invalidate
  "Public CanvasSurface.invalidate member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.CanvasSurface target]
  (.invalidate target))

(defn cookie-service-get
  "Retrieves a raw cookie value.\n\nParams:\n- key: {string} Cookie name to read.\n\nReturns: {(null|string)}"
  ^string [^js/ng.CookieService target ^string key]
  (.get target key))

(defn cookie-service-get-all
  "Returns an object containing all raw cookies.\n\nReturns: {!Object<string, string>}"
  ^js/Object [^js/ng.CookieService target]
  (.getAll target))

(defn cookie-service-put
  "Sets a raw cookie value.\n\nParams:\n- key: {string} Cookie name to write.\n- value: {string} String value to write.\n- options: {(!ng.CookieOptions|undefined)} Cookie attributes for this write.\n\nReturns: {void}"
  [^js/ng.CookieService target ^string key ^string value ^js/ng.CookieOptions options]
  (.put target key value options))

(defn cookie-service-remove
  "Removes a cookie by setting an expired date.\n\nParams:\n- key: {string} Cookie name to remove.\n- options: {(!ng.CookieOptions|undefined)} Cookie attributes that must match the existing cookie.\n\nReturns: {void}"
  [^js/ng.CookieService target ^string key ^js/ng.CookieOptions options]
  (.remove target key options))

(defn event-bus-service-dispose
  "Dispose the instance, removing all topics and listeners.\n\nReturns: {void}"
  [^js/ng.EventBusService target]
  (.dispose target))

(defn event-bus-service-get-count
  "Get the number of subscribers for a topic. This is the public diagnostic surface for `$eventBus`. It reports active registered listeners only; topic listings, leak reports, and reactive diagnostics are intentionally not exposed.\n\nParams:\n- topic: {string} Topic name to inspect.\n\nReturns: {number}"
  ^number [^js/ng.EventBusService target ^string topic]
  (.getCount target topic))

(defn event-bus-service-is-disposed
  "Checks if instance has been disposed.\n\nReturns: {boolean}"
  ^boolean [^js/ng.EventBusService target]
  (.isDisposed target))

(defn event-bus-service-publish
  "Publish a value to a topic asynchronously. Listeners are invoked in the order they were added until delivery finishes or `$exceptionHandler` terminates the publication. Delivery is scheduled with `queueMicrotask`. Scope-owned listeners are skipped if their scope is destroyed before the queued delivery runs.\n\nParams:\n- topic: {string} The topic to publish.\n- var_args: {...?} Arguments to pass to listeners.\n\nReturns: {boolean}"
  (^boolean [^js/ng.EventBusService target ^string topic]
   (.publish target topic))
  (^boolean [^js/ng.EventBusService target ^string topic value]
   (.publish target topic value))
  (^boolean [^js/ng.EventBusService target ^string topic value extra]
   (.publish target topic value extra))
  (^boolean [^js/ng.EventBusService target ^string topic value extra more]
   (.publish target topic value extra more)))

(defn event-bus-service-reset
  "Reset the bus to its initial state without disposing it. All topics and listeners are removed, and the instance can be reused.\n\nReturns: {void}"
  [^js/ng.EventBusService target]
  (.reset target))

(defn html-canvas-service-invalidate
  "Public HtmlCanvasService.invalidate member exposed by the AngularTS namespace contract.\n\nParams:\n- canvas: {!Object} Value supplied for the canvas parameter.\n\nReturns: {void}"
  [^js/ng.HtmlCanvasService target ^js/Object canvas]
  (.invalidate target canvas))

(defn html-canvas-service-register-root
  "Public HtmlCanvasService.registerRoot member exposed by the AngularTS namespace contract.\n\nParams:\n- canvas: {!Object} Value supplied for the canvas parameter.\n- options: {(!Object|undefined)} Value supplied for the options parameter.\n\nReturns: {!Object}"
  ^js/Object [^js/ng.HtmlCanvasService target ^js/Object canvas ^js/Object options]
  (.registerRoot target canvas options))

(defn html-canvas-service-request-paint
  "Public HtmlCanvasService.requestPaint member exposed by the AngularTS namespace contract.\n\nParams:\n- canvas: {!Object} Value supplied for the canvas parameter.\n\nReturns: {void}"
  [^js/ng.HtmlCanvasService target ^js/Object canvas]
  (.requestPaint target canvas))

(defn http-response-headers
  "Lazy response header reader.\n\nReturns: {!Object<string, string>}"
  ^js/Object [^js/ng.HttpResponse target]
  (.headers target))

(defn http-service-call
  "Invokes the callable HttpService contract.\n\nParams:\n- config: {!ng.HttpRequestConfig} Value supplied for the config parameter.\n\nReturns: {!Promise<!ng.HttpResponse<T>>}"
  ^js/Promise [^js/ng.HttpService target ^js/ng.HttpRequestConfig config]
  (.call target config))

(defn http-service-delete
  "Send a `DELETE` request.\n\nParams:\n- url: {string} Value supplied for the url parameter.\n- config: {(!ng.HttpRequestOptions|undefined)} Value supplied for the config parameter.\n\nReturns: {!Promise<!ng.HttpResponse<T>>}"
  ^js/Promise [^js/ng.HttpService target ^string url ^js/ng.HttpRequestOptions config]
  (.delete target url config))

(defn http-service-get
  "Send a `GET` request.\n\nParams:\n- url: {string} Value supplied for the url parameter.\n- config: {(!ng.HttpRequestOptions|undefined)} Value supplied for the config parameter.\n\nReturns: {!Promise<!ng.HttpResponse<T>>}"
  ^js/Promise [^js/ng.HttpService target ^string url ^js/ng.HttpRequestOptions config]
  (.get target url config))

(defn http-service-head
  "Send a `HEAD` request.\n\nParams:\n- url: {string} Value supplied for the url parameter.\n- config: {(!ng.HttpRequestOptions|undefined)} Value supplied for the config parameter.\n\nReturns: {!Promise<!ng.HttpResponse<T>>}"
  ^js/Promise [^js/ng.HttpService target ^string url ^js/ng.HttpRequestOptions config]
  (.head target url config))

(defn injection-token-map-http
  "Public InjectionTokenMap.$http member exposed by the AngularTS namespace contract.\n\nParams:\n- config: {!ng.HttpRequestConfig} Value supplied for the config parameter.\n\nReturns: {!Promise<!ng.HttpResponse<T>>}"
  ^js/Promise [^js/ng.InjectionTokenMap target ^js/ng.HttpRequestConfig config]
  (.$http target config))

(defn injection-token-map-http-param-serializer
  "Public InjectionTokenMap.$httpParamSerializer member exposed by the AngularTS namespace contract.\n\nParams:\n- params: {(!Object<string, ?>|undefined)} Value supplied for the params parameter.\n\nReturns: {string}"
  ^string [^js/ng.InjectionTokenMap target ^js/Object params]
  (.$httpParamSerializer target params))

(defn injection-token-map-interpolate
  "Public InjectionTokenMap.$interpolate member exposed by the AngularTS namespace contract.\n\nParams:\n- text: {string} Value supplied for the text parameter.\n- mustHaveExpression: {(boolean|undefined)} Value supplied for the mustHaveExpression parameter.\n- bindingContext: {(string|undefined)} Value supplied for the bindingContext parameter.\n- allOrNothing: {(boolean|undefined)} Value supplied for the allOrNothing parameter.\n\nReturns: {(!ng.InterpolationFunction|undefined)}"
  ^js/ng.InterpolationFunction [^js/ng.InjectionTokenMap target ^string text ^boolean mustHaveExpression ^string bindingContext ^boolean allOrNothing]
  (.$interpolate target text mustHaveExpression bindingContext allOrNothing))

(defn injection-token-map-machine
  "Public InjectionTokenMap.$machine member exposed by the AngularTS namespace contract.\n\nParams:\n- config: {!Object} Value supplied for the config parameter.\n\nReturns: {!ng.Machine<!Object>}"
  ^js/ng.Machine [^js/ng.InjectionTokenMap target ^js/Object config]
  (.$machine target config))

(defn injection-token-map-sse
  "Public InjectionTokenMap.$sse member exposed by the AngularTS namespace contract.\n\nParams:\n- url: {string} Value supplied for the url parameter.\n- config: {(!ng.SseConfig|undefined)} Value supplied for the config parameter.\n\nReturns: {!ng.SseConnection}"
  ^js/ng.SseConnection [^js/ng.InjectionTokenMap target ^string url ^js/ng.SseConfig config]
  (.$sse target url config))

(defn injection-token-map-template-request
  "Public InjectionTokenMap.$templateRequest member exposed by the AngularTS namespace contract.\n\nParams:\n- templateUrl: {string} Value supplied for the templateUrl parameter.\n- options: {(!ng.TemplateRequestOptions|undefined)} Value supplied for the options parameter.\n\nReturns: {!Promise<string>}"
  ^js/Promise [^js/ng.InjectionTokenMap target ^string templateUrl ^js/ng.TemplateRequestOptions options]
  (.$templateRequest target templateUrl options))

(defn injection-token-map-web-transport
  "Public InjectionTokenMap.$webTransport member exposed by the AngularTS namespace contract.\n\nParams:\n- url: {string} Value supplied for the url parameter.\n- config: {(!ng.WebTransportConfig|undefined)} Value supplied for the config parameter.\n\nReturns: {!ng.WebTransportConnection}"
  ^js/ng.WebTransportConnection [^js/ng.InjectionTokenMap target ^string url ^js/ng.WebTransportConfig config]
  (.$webTransport target url config))

(defn injection-token-map-websocket
  "Public InjectionTokenMap.$websocket member exposed by the AngularTS namespace contract.\n\nParams:\n- url: {string} Value supplied for the url parameter.\n- config: {(!ng.WebSocketConfig|undefined)} Value supplied for the config parameter.\n\nReturns: {!ng.WebSocketConnection}"
  ^js/ng.WebSocketConnection [^js/ng.InjectionTokenMap target ^string url ^js/ng.WebSocketConfig config]
  (.$websocket target url config))

(defn injection-token-map-workflow
  "Public InjectionTokenMap.$workflow member exposed by the AngularTS namespace contract.\n\nParams:\n- config: {!Object} Value supplied for the config parameter.\n\nReturns: {!ng.Workflow<TContract>}"
  ^js/ng.Workflow [^js/ng.InjectionTokenMap target ^js/Object config]
  (.$workflow target config))

(defn injection-token-map-workflow-supervisor
  "Public InjectionTokenMap.$workflowSupervisor member exposed by the AngularTS namespace contract.\n\nParams:\n- config: {!Object} Value supplied for the config parameter.\n\nReturns: {!ng.WorkflowSupervisor<TWorkflows>}"
  ^js/ng.WorkflowSupervisor [^js/ng.InjectionTokenMap target ^js/Object config]
  (.$workflowSupervisor target config))

(defn injector-service-has
  "Public InjectorService.has member exposed by the AngularTS namespace contract.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n\nReturns: {boolean}"
  ^boolean [^js/ng.InjectorService target ^string name]
  (.has target name))

(defn injector-service-load-new-modules
  "Public InjectorService.loadNewModules member exposed by the AngularTS namespace contract.\n\nParams:\n- mods: {!Array<(!Array<function(...?): ?>|function(...?): ?|string)>} Value supplied for the mods parameter.\n\nReturns: {void}"
  [^js/ng.InjectorService target ^js/Array mods]
  (.loadNewModules target mods))

(defn interpolate-service-call
  "Invokes the callable InterpolateService contract.\n\nParams:\n- text: {string} Value supplied for the text parameter.\n- mustHaveExpression: {(boolean|undefined)} Value supplied for the mustHaveExpression parameter.\n- bindingContext: {(string|undefined)} Value supplied for the bindingContext parameter.\n- allOrNothing: {(boolean|undefined)} Value supplied for the allOrNothing parameter.\n\nReturns: {(!ng.InterpolationFunction|undefined)}"
  ^js/ng.InterpolationFunction [^js/ng.InterpolateService target ^string text ^boolean mustHaveExpression ^string bindingContext ^boolean allOrNothing]
  (.call target text mustHaveExpression bindingContext allOrNothing))

(defn interpolate-service-end-symbol
  "Return the configured interpolation end delimiter.\n\nReturns: {string}"
  ^string [^js/ng.InterpolateService target]
  (.endSymbol target))

(defn interpolate-service-start-symbol
  "Return the configured interpolation start delimiter.\n\nReturns: {string}"
  ^string [^js/ng.InterpolateService target]
  (.startSymbol target))

(defn location-service-get-hash
  "Return the current hash fragment.\n\nReturns: {string}"
  ^string [^js/ng.LocationService target]
  (.getHash target))

(defn location-service-get-path
  "Returns the path of the current URL.\n\nReturns: {string}"
  ^string [^js/ng.LocationService target]
  (.getPath target))

(defn location-service-get-search
  "Returns the search part of the current URL as an object.\n\nReturns: {!Object<string, ?>}"
  ^js/Object [^js/ng.LocationService target]
  (.getSearch target))

(defn location-service-get-url
  "Return the current URL (for example, `/path?a=b#hash`).\n\nReturns: {string}"
  ^string [^js/ng.LocationService target]
  (.getUrl target))

(defn location-service-parse
  "Parse given HTML5 (regular) URL string into properties\n\nParams:\n- url: {string} HTML5 URL\n\nReturns: {void}"
  [^js/ng.LocationService target ^string url]
  (.parse target url))

(defn location-service-parse-link-url
  "Attempts to parse a clicked link into an app-relative URL update.\n\nParams:\n- url: {string} Value supplied for the url parameter.\n- relHref: {(null|string)} Value supplied for the relHref parameter.\n\nReturns: {boolean}"
  ^boolean [^js/ng.LocationService target ^string url ^string relHref]
  (.parseLinkUrl target url relHref))

(defn location-service-set-url
  "Set the path, search, and hash, then return `$location`.\n\nParams:\n- url: {string} New URL without base prefix (e.g. `/path?a=b#hash`).\n\nReturns: {!ng.LocationService}"
  ^js/ng.LocationService [^js/ng.LocationService target ^string url]
  (.setUrl target url))

(defn log-service-debug
  "Log a debug message.\n\nParams:\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {void}"
  ([^js/ng.LogService target]
   (.debug target))
  ([^js/ng.LogService target value]
   (.debug target value))
  ([^js/ng.LogService target value extra]
   (.debug target value extra))
  ([^js/ng.LogService target value extra more]
   (.debug target value extra more)))

(defn log-service-error
  "Log an error message.\n\nParams:\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {void}"
  ([^js/ng.LogService target]
   (.error target))
  ([^js/ng.LogService target value]
   (.error target value))
  ([^js/ng.LogService target value extra]
   (.error target value extra))
  ([^js/ng.LogService target value extra more]
   (.error target value extra more)))

(defn log-service-info
  "Log an info message.\n\nParams:\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {void}"
  ([^js/ng.LogService target]
   (.info target))
  ([^js/ng.LogService target value]
   (.info target value))
  ([^js/ng.LogService target value extra]
   (.info target value extra))
  ([^js/ng.LogService target value extra more]
   (.info target value extra more)))

(defn log-service-log
  "Log a general message.\n\nParams:\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {void}"
  ([^js/ng.LogService target]
   (.log target))
  ([^js/ng.LogService target value]
   (.log target value))
  ([^js/ng.LogService target value extra]
   (.log target value extra))
  ([^js/ng.LogService target value extra more]
   (.log target value extra more)))

(defn log-service-warn
  "Log a warning message.\n\nParams:\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {void}"
  ([^js/ng.LogService target]
   (.warn target))
  ([^js/ng.LogService target value]
   (.warn target value))
  ([^js/ng.LogService target value extra]
   (.warn target value extra))
  ([^js/ng.LogService target value extra more]
   (.warn target value extra more)))

(defn machine-restore
  "Public Machine.restore member exposed by the AngularTS namespace contract.\n\nParams:\n- snapshot: {?} Value supplied for the snapshot parameter.\n\nReturns: {void}"
  [^js/ng.Machine target ^js/Object snapshot]
  (.restore target snapshot))

(defn machine-snapshot
  "Public Machine.snapshot member exposed by the AngularTS namespace contract.\n\nReturns: {!ng.MachineSnapshot<TContract>}"
  ^js/ng.MachineSnapshot [^js/ng.Machine target]
  (.snapshot target))

(defn model-broadcast
  "Broadcasts an event downward through the scope hierarchy.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {!ng.ScopeEvent}"
  (^js/ng.ScopeEvent [^js/ng.Model target ^string name]
   (.broadcast target name))
  (^js/ng.ScopeEvent [^js/ng.Model target ^string name value]
   (.broadcast target name value))
  (^js/ng.ScopeEvent [^js/ng.Model target ^string name value extra]
   (.broadcast target name value extra))
  (^js/ng.ScopeEvent [^js/ng.Model target ^string name value extra more]
   (.broadcast target name value extra more)))

(defn model-destroy
  "Destroys this scope and its descendants.\n\nReturns: {void}"
  [^js/ng.Model target]
  (.destroy target))

(defn model-emit
  "Emits an event upward through the scope hierarchy.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {!ng.ScopeEvent}"
  (^js/ng.ScopeEvent [^js/ng.Model target ^string name]
   (.emit target name))
  (^js/ng.ScopeEvent [^js/ng.Model target ^string name value]
   (.emit target name value))
  (^js/ng.ScopeEvent [^js/ng.Model target ^string name value extra]
   (.emit target name value extra))
  (^js/ng.ScopeEvent [^js/ng.Model target ^string name value extra more]
   (.emit target name value extra more)))

(defn model-new
  "Creates a prototypically inherited child scope.\n\nParams:\n- childInstance: {(!ng.Scope|undefined)} Value supplied for the childInstance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.Model target ^js/ng.Scope childInstance]
  (.new target childInstance))

(defn model-new-isolate
  "Creates an isolate child scope that does not inherit watchable properties directly.\n\nParams:\n- instance: {(!ng.Scope|undefined)} Value supplied for the instance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.Model target ^js/ng.Scope instance]
  (.newIsolate target instance))

(defn model-search-by-name
  "Searches the scope tree for a scope registered under the provided name.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n\nReturns: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.Model target ^string name]
  (.searchByName target name))

(defn model-transcluded
  "Creates a transcluded child scope linked to this scope and an optional parent instance.\n\nParams:\n- parentInstance: {(!ng.Scope|undefined)} Value supplied for the parentInstance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.Model target ^js/ng.Scope parentInstance]
  (.transcluded target parentInstance))

(defn native-service-dispose
  "Public NativeService.dispose member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.NativeService target]
  (.dispose target))

(defn native-service-supports
  "Public NativeService.supports member exposed by the AngularTS namespace contract.\n\nParams:\n- target: {string} Value supplied for the target parameter.\n- method: {(string|undefined)} Value supplied for the method parameter.\n\nReturns: {boolean}"
  ^boolean [^js/ng.NativeService _target ^string target ^string method]
  (.supports _target target method))

(defn ng-model-controller-commit-view-value
  "Commit a pending update to the `modelValue`. Updates may be pending by a debounced event or because the input is waiting for a some future event defined in `ng-model-options`. this method is rarely needed as `NgModelController` usually handles calling this in response to input events.\n\nReturns: {void}"
  [^js/ng.NgModelController target]
  (.commitViewValue target))

(defn ng-model-controller-override-model-options
  "Override the current model options settings programmatically. The previous `ModelOptions` value will not be modified. Instead, a new `ModelOptions` object will inherit from the previous one overriding or inheriting settings that are defined in the given parameter. See `ngModelOptions` for information about what options can be specified and how model option inheritance works. <div class=\"alert alert-warning\"> **Note:** this function only affects the options set on the `ngModelController`, and not the options on the `ngModelOptions` directive from which they might have been obtained initially. </div>\n\nParams:\n- options: {!Object} a hash of settings to override the previous options\n\nReturns: {void}"
  [^js/ng.NgModelController target ^js/Object options]
  (.overrideModelOptions target options))

(defn ng-model-controller-process-model-value
  "Runs the model -> view pipeline on the current {@link NgModelController.modelValuemodelValue}. The following actions are performed by this method: - the `modelValue` is run through the {@link NgModelController.formattersformatters} and the result is set to the {@link NgModelController.viewValueviewValue} - the `ng-empty` or `ng-not-empty` class is set on the element - if the `viewValue` has changed: - {@link NgModelController.renderrender} is called on the control - the {@link NgModelController.validatorsvalidators} are run and the validation status is set. This method is called by ngModel internally when the bound scope value changes. Application developers usually do not have to call this function themselves. This function can be used when the `viewValue` or the rendered DOM value are not correctly formatted and the `modelValue` must be run through the `formatters` again.\n\nReturns: {void}"
  [^js/ng.NgModelController target]
  (.processModelValue target))

(defn ng-model-controller-render
  "Called when the view needs to be updated. It is expected that the user of the ng-model directive will implement this method. The `render()` method is invoked in the following situations: * `rollbackViewValue()` is called. If we are rolling back the view value to the last committed value then `render()` is called to update the input control. * The value referenced by `ng-model` is changed programmatically and both the `modelValue` and the `viewValue` are different from last time. Since `ng-model` does not do a deep watch, `render()` is only invoked if the values of `modelValue` and `viewValue` are actually different from their previous values. If `modelValue` or `viewValue` are objects (rather than a string or number) then `render()` will not be invoked if you only change a property on the objects.\n\nReturns: {void}"
  [^js/ng.NgModelController target]
  (.render target))

(defn ng-model-controller-rollback-view-value
  "Cancel an update and reset the input element's value to prevent an update to the `modelValue`, which may be caused by a pending debounced event or because the input is waiting for some future event. If you have an input that uses `ng-model-options` to set up debounced updates or updates that depend on special events such as `blur`, there can be a period when the `viewValue` is out of sync with the ngModel's `modelValue`. In this case, you can use `rollbackViewValue()` to manually cancel the debounced / future update and reset the input to the last committed view value. It is also possible that you run into difficulties if you try to update the ngModel's `modelValue` programmatically before these debounced/future events have resolved/occurred, because AngularTS's dirty checking mechanism is not able to tell whether the model has actually changed or not. The `rollbackViewValue()` method should be called before programmatically changing the model of an input which may have such events pending. This is important in order to make sure that the input field will be updated with the new model value and any pending operations are cancelled.\n\nReturns: {void}"
  [^js/ng.NgModelController target]
  (.rollbackViewValue target))

(defn ng-model-controller-set-custom-validity
  "Sets the control's single native custom-validity message. Native controls expose this through `ValidityState.customError`; an empty message clears the custom error.\n\nParams:\n- message: {string} Value supplied for the message parameter.\n\nReturns: {void}"
  [^js/ng.NgModelController target ^string message]
  (.setCustomValidity target message))

(defn ng-model-controller-set-dirty
  "Sets the control to its dirty state. This method can be called to remove the `ng-pristine` class and set the control to its dirty state (`ng-dirty` class). A model is considered to be dirty when the control has been changed from when first compiled.\n\nReturns: {void}"
  [^js/ng.NgModelController target]
  (.setDirty target))

(defn ng-model-controller-set-native-validity
  "Public NgModelController.setNativeValidity member exposed by the AngularTS namespace contract.\n\nParams:\n- state: {(boolean|null)} Value supplied for the state parameter.\n\nReturns: {void}"
  [^js/ng.NgModelController target ^boolean state]
  (.setNativeValidity target state))

(defn ng-model-controller-set-pristine
  "Sets the control to its pristine state. This method can be called to remove the `ng-dirty` class and set the control to its pristine state (`ng-pristine` class). A model is considered to be pristine when the control has not been changed from when first compiled.\n\nReturns: {void}"
  [^js/ng.NgModelController target]
  (.setPristine target))

(defn ng-model-controller-set-touched
  "Sets the control to its touched state. This method can be called to remove the `ng-untouched` class and set the control to its touched state (`ng-touched` class). A model is considered to be touched when the user has first focused the control element and then shifted focus away from the control (blur event).\n\nReturns: {void}"
  [^js/ng.NgModelController target]
  (.setTouched target))

(defn ng-model-controller-set-untouched
  "Sets the control to its untouched state. This method can be called to remove the `ng-touched` class and set the control to its untouched state (`ng-untouched` class). Upon compilation, a model is set as untouched by default, however this function can be used to restore that state if the model has already been touched by the user.\n\nReturns: {void}"
  [^js/ng.NgModelController target]
  (.setUntouched target))

(defn ng-model-controller-set-validity
  "Updates the validation state of the control and propagates it to the parent form.\n\nParams:\n- validationErrorKey: {string} Value supplied for the validationErrorKey parameter.\n- state: {(boolean|null|undefined)} Value supplied for the state parameter.\n\nReturns: {void}"
  [^js/ng.NgModelController target ^string validationErrorKey ^boolean state]
  (.setValidity target validationErrorKey state))

(defn ng-model-controller-validate
  "Runs each of the registered validators (first synchronous validators and then asynchronous validators). If the validity changes to invalid, the model will be set to `undefined`, unless `ngModelOptions.allowInvalid` is `true`. If the validity changes to valid, it will set the model to the last available valid `modelValue`, i.e. either the last parsed value or the last value set from the scope.\n\nReturns: {void}"
  [^js/ng.NgModelController target]
  (.validate target))

(defn ng-module-animation
  "Public NgModule.animation member exposed by the AngularTS namespace contract.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- animationFactory: {!ng.Injectable} Value supplied for the animationFactory parameter.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/ng.Injectable animationFactory]
  (.animation target name animationFactory))

(defn ng-module-app-component
  "Register an options-backed application host custom element. The definition is installed when the module runs. The host element is a native custom element backed by an AngularTS child scope.\n\nParams:\n- name: {string} Custom element tag name.\n- options: {!ng.AppComponentOptions<T>} App component options.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/ng.AppComponentOptions options]
  (.appComponent target name options))

(defn ng-module-component
  "Registers a component, inferring controller properties for binding checks and programmatic view context. Literal `&` bindings require callable properties; untyped controllers remain permissive.\n\nParams:\n- name: {string} Component name normalized from its HTML element name.\n- options: {!Object} Controller, bindings, and one rendering definition.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/Object options]
  (.component target name options))

(defn ng-module-config
  "Declare built-in AngularTS service configuration during the config phase.\n\nParams:\n- config: {!Object} Built-in config map.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^js/Object config]
  (.config target config))

(defn ng-module-controller
  "The $controller service is used by Angular to create new controllers. Named controllers are stored in the owning runtime's controller registry.\n\nParams:\n- name: {string} Controller name\n- ctlFn: {!ng.Injectable} Controller constructor fn (optionally decorated with DI annotations in the array notation)\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/ng.Injectable ctlFn]
  (.controller target name ctlFn))

(defn ng-module-decorator
  "Public NgModule.decorator member exposed by the AngularTS namespace contract.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- decorFn: {!ng.Injectable} Value supplied for the decorFn parameter.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/ng.Injectable decorFn]
  (.decorator target name decorFn))

(defn ng-module-directive
  "Registers a directive factory, checking controller binding names and literal `&` callbacks against its controller type. With `bindToController: true`, the checks apply to `scope` bindings. Other scope bindings stay independent.\n\nParams:\n- name: {string} Directive name normalized from its HTML element or attribute.\n- directiveFactory: {!ng.DirectiveFactory} Plain or dependency-annotated directive factory.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/ng.DirectiveFactory directiveFactory]
  (.directive target name directiveFactory))

(defn ng-module-factory
  "Public NgModule.factory member exposed by the AngularTS namespace contract.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- providerFunction: {!ng.Injectable} Value supplied for the providerFunction parameter.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/ng.Injectable providerFunction]
  (.factory target name providerFunction))

(defn ng-module-machine
  "Register a named reactive state machine as an injectable service. The machine is created by `$machine` when the named service is requested. The returned instance is not tied to any one scope lifetime; it registers with AngularTS scope proxies when assigned to a controller or scope.\n\nParams:\n- name: {string} Injectable name.\n- config: {(!Array<function(): !Object>|!Object|function(): !Object)} Machine configuration or a resolvable config factory.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/Object config]
  (.machine target name config))

(defn ng-module-provider
  "Public NgModule.provider member exposed by the AngularTS namespace contract.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- providerType: {!ng.Injectable} Value supplied for the providerType parameter.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/ng.Injectable providerType]
  (.provider target name providerType))

(defn ng-module-run
  "Public NgModule.run member exposed by the AngularTS namespace contract.\n\nParams:\n- block: {!ng.Injectable} Value supplied for the block parameter.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^js/ng.Injectable block]
  (.run target block))

(defn ng-module-service
  "Public NgModule.service member exposed by the AngularTS namespace contract.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- serviceFunction: {!ng.Injectable} Value supplied for the serviceFunction parameter.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/ng.Injectable serviceFunction]
  (.service target name serviceFunction))

(defn ng-module-sse
  "Register a pre-configured SSE connection as an injectable service. The connection is created by `$sse` when the named service is requested.\n\nParams:\n- name: {string} Injectable name.\n- url: {string} SSE endpoint.\n- config: {(!Array<function(...?): !ng.SseConfig>|!ng.SseConfig|function(...?): !ng.SseConfig|undefined)} SSE connection options, optionally produced by DI.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^string url ^js/Object config]
  (.sse target name url config))

(defn ng-module-web-component
  "Register a user-authored native custom element backed by an AngularTS scope. The element class must extend `ScopeElement`. Its static template, shadow, scope, inputs, and isolate properties configure the AngularTS wiring.\n\nParams:\n- name: {string} Custom element tag name.\n- elementClass: {!ng.ScopeElementConstructor<T>} Custom element class.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/ng.ScopeElementConstructor elementClass]
  (.webComponent target name elementClass))

(defn ng-module-web-transport
  "Register a pre-configured WebTransport connection as an injectable service. The connection is created by `$webTransport` when the named service is requested.\n\nParams:\n- name: {string} Injectable name.\n- url: {string} WebTransport endpoint.\n- config: {(!Array<function(...?): !ng.WebTransportConfig>|!ng.WebTransportConfig|function(...?): !ng.WebTransportConfig|undefined)} WebTransport connection options, optionally produced by DI.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^string url ^js/Object config]
  (.webTransport target name url config))

(defn ng-module-websocket
  "Register a pre-configured WebSocket connection as an injectable service. The connection is created by `$websocket` when the named service is requested.\n\nParams:\n- name: {string} Injectable name.\n- url: {string} WebSocket endpoint.\n- config: {(!Array<function(...?): !ng.WebSocketConfig>|!ng.WebSocketConfig|function(...?): !ng.WebSocketConfig|undefined)} WebSocket connection options, optionally produced by DI.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^string url ^js/Object config]
  (.websocket target name url config))

(defn ng-module-workflow
  "Register a named workflow as an injectable service. The workflow is created by `$workflow` when the named service is requested. Workflow behavior remains local to its `WorkflowConfig`; the provider does not apply global workflow defaults.\n\nParams:\n- name: {string} Injectable name.\n- config: {(!Array<function(): TDefinition>|TDefinition|function(): TDefinition)} Workflow configuration or a resolvable config factory.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.NgModule target ^string name ^js/Object config]
  (.workflow target name config))

(defn rest-backend-request
  "Execute one normalized REST request.\n\nParams:\n- request: {!ng.RestRequest} Request produced by `RestService`.\n\nReturns: {!Promise<!ng.RestResponse<T>>}"
  ^js/Promise [^js/ng.RestBackend target ^js/ng.RestRequest request]
  (.request target request))

(defn rest-cache-store-delete
  "Delete one cached REST response.\n\nParams:\n- key: {string} Exact cache key to remove.\n\nReturns: {!Promise<void>}"
  ^js/Promise [^js/ng.RestCacheStore target ^string key]
  (.delete target key))

(defn rest-cache-store-delete-prefix
  "Delete cached REST responses whose keys start with the prefix. `CachedRestBackend` uses prefixes such as `GET /api/users` to invalidate collection and entity entries after successful writes.\n\nParams:\n- prefix: {string} Value supplied for the prefix parameter.\n\nReturns: {!Promise<void>}"
  ^js/Promise [^js/ng.RestCacheStore target ^string prefix]
  (.deletePrefix target prefix))

(defn rest-cache-store-get
  "Read a cached REST response by deterministic key.\n\nParams:\n- key: {string} Opaque cache key supplied by {@link CachedRestBackend}.\n\nReturns: {!Promise<(!ng.RestResponse<T>|undefined)>}"
  ^js/Promise [^js/ng.RestCacheStore target ^string key]
  (.get target key))

(defn rest-cache-store-set
  "Store a REST response by deterministic key.\n\nParams:\n- key: {string} Opaque cache key supplied by {@link CachedRestBackend}.\n- response: {!ng.RestResponse<T>} Response to persist.\n\nReturns: {!Promise<void>}"
  ^js/Promise [^js/ng.RestCacheStore target ^string key ^js/ng.RestResponse response]
  (.set target key response))

(defn rest-service-list
  "Fetch a collection. Parameters are used for URI template expansion and are also forwarded to `$http` as query params. Non-array responses resolve to an empty array.\n\nParams:\n- params: {(!Object<string, ?>|undefined)} Value supplied for the params parameter.\n\nReturns: {!Promise<!Array<T>>}"
  ^js/Promise [^js/ng.RestService target ^js/Object params]
  (.list target params))

(defn root-scope-service-broadcast
  "Broadcasts an event downward through the scope hierarchy.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {!ng.ScopeEvent}"
  (^js/ng.ScopeEvent [^js/ng.RootScopeService target ^string name]
   (.broadcast target name))
  (^js/ng.ScopeEvent [^js/ng.RootScopeService target ^string name value]
   (.broadcast target name value))
  (^js/ng.ScopeEvent [^js/ng.RootScopeService target ^string name value extra]
   (.broadcast target name value extra))
  (^js/ng.ScopeEvent [^js/ng.RootScopeService target ^string name value extra more]
   (.broadcast target name value extra more)))

(defn root-scope-service-destroy
  "Destroys this scope and its descendants.\n\nReturns: {void}"
  [^js/ng.RootScopeService target]
  (.destroy target))

(defn root-scope-service-emit
  "Emits an event upward through the scope hierarchy.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {!ng.ScopeEvent}"
  (^js/ng.ScopeEvent [^js/ng.RootScopeService target ^string name]
   (.emit target name))
  (^js/ng.ScopeEvent [^js/ng.RootScopeService target ^string name value]
   (.emit target name value))
  (^js/ng.ScopeEvent [^js/ng.RootScopeService target ^string name value extra]
   (.emit target name value extra))
  (^js/ng.ScopeEvent [^js/ng.RootScopeService target ^string name value extra more]
   (.emit target name value extra more)))

(defn root-scope-service-new
  "Creates a prototypically inherited child scope.\n\nParams:\n- childInstance: {(!ng.Scope|undefined)} Value supplied for the childInstance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.RootScopeService target ^js/ng.Scope childInstance]
  (.new target childInstance))

(defn root-scope-service-new-isolate
  "Creates an isolate child scope that does not inherit watchable properties directly.\n\nParams:\n- instance: {(!ng.Scope|undefined)} Value supplied for the instance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.RootScopeService target ^js/ng.Scope instance]
  (.newIsolate target instance))

(defn root-scope-service-search-by-name
  "Searches the scope tree for a scope registered under the provided name.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n\nReturns: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.RootScopeService target ^string name]
  (.searchByName target name))

(defn root-scope-service-transcluded
  "Creates a transcluded child scope linked to this scope and an optional parent instance.\n\nParams:\n- parentInstance: {(!ng.Scope|undefined)} Value supplied for the parentInstance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.RootScopeService target ^js/ng.Scope parentInstance]
  (.transcluded target parentInstance))

(defn router-module-app-component
  "Register an options-backed application host custom element. The definition is installed when the module runs. The host element is a native custom element backed by an AngularTS child scope.\n\nParams:\n- name: {string} Custom element tag name.\n- options: {!ng.AppComponentOptions<T>} App component options.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.RouterModule target ^string name ^js/ng.AppComponentOptions options]
  (.appComponent target name options))

(defn router-module-component
  "Registers a component, inferring controller properties for binding checks and programmatic view context. Literal `&` bindings require callable properties; untyped controllers remain permissive.\n\nParams:\n- name: {string} Component name normalized from its HTML element name.\n- options: {!Object} Controller, bindings, and one rendering definition.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.RouterModule target ^string name ^js/Object options]
  (.component target name options))

(defn router-module-config
  "Declare built-in AngularTS service configuration during the config phase.\n\nParams:\n- config: {!Object} Built-in config map.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.RouterModule target ^js/Object config]
  (.config target config))

(defn router-module-directive
  "Registers a directive factory, checking controller binding names and literal `&` callbacks against its controller type. With `bindToController: true`, the checks apply to `scope` bindings. Other scope bindings stay independent.\n\nParams:\n- name: {string} Directive name normalized from its HTML element or attribute.\n- directiveFactory: {!ng.DirectiveFactory} Plain or dependency-annotated directive factory.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.RouterModule target ^string name ^js/ng.DirectiveFactory directiveFactory]
  (.directive target name directiveFactory))

(defn router-module-router
  "Register a router tree while preserving this module's route map.\n\nParams:\n- declaration: {!Object} Value supplied for the declaration parameter.\n\nReturns: {!Object}"
  ^js/Object [^js/ng.RouterModule target ^js/Object declaration]
  (.router target declaration))

(defn router-module-web-component
  "Register a user-authored native custom element backed by an AngularTS scope. The element class must extend `ScopeElement`. Its static template, shadow, scope, inputs, and isolate properties configure the AngularTS wiring.\n\nParams:\n- name: {string} Custom element tag name.\n- elementClass: {!ng.ScopeElementConstructor<T>} Custom element class.\n\nReturns: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.RouterModule target ^string name ^js/ng.ScopeElementConstructor elementClass]
  (.webComponent target name elementClass))

(defn scope-broadcast
  "Broadcasts an event downward through the scope hierarchy.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {!ng.ScopeEvent}"
  (^js/ng.ScopeEvent [^js/ng.Scope target ^string name]
   (.broadcast target name))
  (^js/ng.ScopeEvent [^js/ng.Scope target ^string name value]
   (.broadcast target name value))
  (^js/ng.ScopeEvent [^js/ng.Scope target ^string name value extra]
   (.broadcast target name value extra))
  (^js/ng.ScopeEvent [^js/ng.Scope target ^string name value extra more]
   (.broadcast target name value extra more)))

(defn scope-destroy
  "Destroys this scope and its descendants.\n\nReturns: {void}"
  [^js/ng.Scope target]
  (.destroy target))

(defn scope-element-attribute-changed-callback
  "Public ScopeElement.attributeChangedCallback member exposed by the AngularTS namespace contract.\n\nParams:\n- attribute: {string} Value supplied for the attribute parameter.\n- oldValue: {(null|string)} Value supplied for the oldValue parameter.\n- newValue: {(null|string)} Value supplied for the newValue parameter.\n\nReturns: {void}"
  [^js/ng.ScopeElement target ^string attribute ^string oldValue ^string newValue]
  (.attributeChangedCallback target attribute oldValue newValue))

(defn scope-element-connected-callback
  "Public ScopeElement.connectedCallback member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.ScopeElement target]
  (.connectedCallback target))

(defn scope-element-disconnected-callback
  "Public ScopeElement.disconnectedCallback member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.ScopeElement target]
  (.disconnectedCallback target))

(defn scope-emit
  "Emits an event upward through the scope hierarchy.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {!ng.ScopeEvent}"
  (^js/ng.ScopeEvent [^js/ng.Scope target ^string name]
   (.emit target name))
  (^js/ng.ScopeEvent [^js/ng.Scope target ^string name value]
   (.emit target name value))
  (^js/ng.ScopeEvent [^js/ng.Scope target ^string name value extra]
   (.emit target name value extra))
  (^js/ng.ScopeEvent [^js/ng.Scope target ^string name value extra more]
   (.emit target name value extra more)))

(defn scope-event-prevent-default
  "Public ScopeEvent.preventDefault member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.ScopeEvent target]
  (.preventDefault target))

(defn scope-merge
  "Merges enumerable properties from the provided object into the current scope target.\n\nParams:\n- newTarget: {!Object} Value supplied for the newTarget parameter.\n\nReturns: {void}"
  [^js/ng.Scope target ^js/Object newTarget]
  (.merge target newTarget))

(defn scope-new
  "Creates a prototypically inherited child scope.\n\nParams:\n- childInstance: {(!ng.Scope|undefined)} Value supplied for the childInstance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.Scope target ^js/ng.Scope childInstance]
  (.new target childInstance))

(defn scope-new-isolate
  "Creates an isolate child scope that does not inherit watchable properties directly.\n\nParams:\n- instance: {(!ng.Scope|undefined)} Value supplied for the instance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.Scope target ^js/ng.Scope instance]
  (.newIsolate target instance))

(defn scope-search-by-name
  "Searches the scope tree for a scope registered under the provided name.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n\nReturns: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.Scope target ^string name]
  (.searchByName target name))

(defn scope-service-broadcast
  "Broadcasts an event downward through the scope hierarchy.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {!ng.ScopeEvent}"
  (^js/ng.ScopeEvent [^js/ng.ScopeService target ^string name]
   (.broadcast target name))
  (^js/ng.ScopeEvent [^js/ng.ScopeService target ^string name value]
   (.broadcast target name value))
  (^js/ng.ScopeEvent [^js/ng.ScopeService target ^string name value extra]
   (.broadcast target name value extra))
  (^js/ng.ScopeEvent [^js/ng.ScopeService target ^string name value extra more]
   (.broadcast target name value extra more)))

(defn scope-service-destroy
  "Destroys this scope and its descendants.\n\nReturns: {void}"
  [^js/ng.ScopeService target]
  (.destroy target))

(defn scope-service-emit
  "Emits an event upward through the scope hierarchy.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {!ng.ScopeEvent}"
  (^js/ng.ScopeEvent [^js/ng.ScopeService target ^string name]
   (.emit target name))
  (^js/ng.ScopeEvent [^js/ng.ScopeService target ^string name value]
   (.emit target name value))
  (^js/ng.ScopeEvent [^js/ng.ScopeService target ^string name value extra]
   (.emit target name value extra))
  (^js/ng.ScopeEvent [^js/ng.ScopeService target ^string name value extra more]
   (.emit target name value extra more)))

(defn scope-service-new
  "Creates a prototypically inherited child scope.\n\nParams:\n- childInstance: {(!ng.Scope|undefined)} Value supplied for the childInstance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.ScopeService target ^js/ng.Scope childInstance]
  (.new target childInstance))

(defn scope-service-new-isolate
  "Creates an isolate child scope that does not inherit watchable properties directly.\n\nParams:\n- instance: {(!ng.Scope|undefined)} Value supplied for the instance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.ScopeService target ^js/ng.Scope instance]
  (.newIsolate target instance))

(defn scope-service-search-by-name
  "Searches the scope tree for a scope registered under the provided name.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n\nReturns: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.ScopeService target ^string name]
  (.searchByName target name))

(defn scope-service-transcluded
  "Creates a transcluded child scope linked to this scope and an optional parent instance.\n\nParams:\n- parentInstance: {(!ng.Scope|undefined)} Value supplied for the parentInstance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.ScopeService target ^js/ng.Scope parentInstance]
  (.transcluded target parentInstance))

(defn scope-transcluded
  "Creates a transcluded child scope linked to this scope and an optional parent instance.\n\nParams:\n- parentInstance: {(!ng.Scope|undefined)} Value supplied for the parentInstance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.Scope target ^js/ng.Scope parentInstance]
  (.transcluded target parentInstance))

(defn security-policy-check
  "Public SecurityPolicy.check member exposed by the AngularTS namespace contract.\n\nParams:\n- context: {!Object} Value supplied for the context parameter.\n\nReturns: {!Object}"
  ^js/Object [^js/ng.SecurityPolicy target ^js/Object context]
  (.check target context))

(defn service-worker-service-ready
  "Resolve when the browser reports an active ready registration.\n\nReturns: {!Promise<!Object>}"
  ^js/Promise [^js/ng.ServiceWorkerService target]
  (.ready target))

(defn service-worker-service-unregister
  "Unregister the latest known registration.\n\nReturns: {!Promise<boolean>}"
  ^js/Promise [^js/ng.ServiceWorkerService target]
  (.unregister target))

(defn service-worker-service-update
  "Ask the latest known registration to check for an updated worker.\n\nReturns: {!Promise<!Object>}"
  ^js/Promise [^js/ng.ServiceWorkerService target]
  (.update target))

(defn sse-connection-close
  "Manually close the SSE connection and stop all reconnect attempts\n\nReturns: {void}"
  [^js/ng.SseConnection target]
  (.close target))

(defn sse-connection-reconnect
  "Manually restart the SSE connection.\n\nReturns: {void}"
  [^js/ng.SseConnection target]
  (.reconnect target))

(defn state-registry-service-get-states
  "Public StateRegistryService.getStates member exposed by the AngularTS namespace contract.\n\nReturns: {!Array<!ng.StateDeclaration>}"
  ^js/Array [^js/ng.StateRegistryService target]
  (.getStates target))

(defn state-registry-service-register
  "Public StateRegistryService.register member exposed by the AngularTS namespace contract.\n\nParams:\n- stateDefinition: {!ng.StateDeclaration} Value supplied for the stateDefinition parameter.\n\nReturns: {!ng.StateDeclaration}"
  ^js/ng.StateDeclaration [^js/ng.StateRegistryService target ^js/ng.StateDeclaration stateDefinition]
  (.register target stateDefinition))

(defn state-registry-service-root
  "Public StateRegistryService.root member exposed by the AngularTS namespace contract.\n\nReturns: {!ng.StateDeclaration}"
  ^js/ng.StateDeclaration [^js/ng.StateRegistryService target]
  (.root target))

(defn state-service-get-states
  "Return every public state declaration.\n\nReturns: {!Array<!ng.StateDeclaration>}"
  ^js/Array [^js/ng.StateService target]
  (.getStates target))

(defn storage-backend-get
  "Read a stored serialized value.\n\nParams:\n- key: {string} Value supplied for the key parameter.\n\nReturns: {(string|undefined)}"
  ^string [^js/ng.StorageBackend target ^string key]
  (.get target key))

(defn storage-backend-remove
  "Remove a stored value.\n\nParams:\n- key: {string} Value supplied for the key parameter.\n\nReturns: {void}"
  [^js/ng.StorageBackend target ^string key]
  (.remove target key))

(defn storage-backend-set
  "Store a serialized value.\n\nParams:\n- key: {string} Value supplied for the key parameter.\n- value: {string} Value supplied for the value parameter.\n\nReturns: {void}"
  [^js/ng.StorageBackend target ^string key ^string value]
  (.set target key value))

(defn stream-service-consume-json-lines
  "Decodes newline-delimited JSON without retaining parsed values.\n\nParams:\n- stream: {!Object} Value supplied for the stream parameter.\n- options: {(!Object|undefined)} Value supplied for the options parameter.\n\nReturns: {!Promise<void>}"
  ^js/Promise [^js/ng.StreamService target ^js/Object stream ^js/Object options]
  (.consumeJsonLines target stream options))

(defn stream-service-consume-text
  "Decodes a byte stream and calls `onChunk` without retaining decoded text.\n\nParams:\n- stream: {!Object} Value supplied for the stream parameter.\n- options: {(!Object|undefined)} Value supplied for the options parameter.\n\nReturns: {!Promise<void>}"
  ^js/Promise [^js/ng.StreamService target ^js/Object stream ^js/Object options]
  (.consumeText target stream options))

(defn stream-service-read-json-lines
  "Decodes newline-delimited JSON and returns all parsed values.\n\nParams:\n- stream: {!Object} Value supplied for the stream parameter.\n- options: {(!Object|undefined)} Value supplied for the options parameter.\n\nReturns: {!Promise<!Array<T>>}"
  ^js/Promise [^js/ng.StreamService target ^js/Object stream ^js/Object options]
  (.readJsonLines target stream options))

(defn stream-service-read-lines
  "Decodes a byte stream and emits complete lines.\n\nParams:\n- stream: {!Object} Value supplied for the stream parameter.\n- options: {(!Object|undefined)} Value supplied for the options parameter.\n\nReturns: {!Promise<!Array<string>>}"
  ^js/Promise [^js/ng.StreamService target ^js/Object stream ^js/Object options]
  (.readLines target stream options))

(defn stream-service-read-text
  "Decodes a byte stream into text chunks.\n\nParams:\n- stream: {!Object} Value supplied for the stream parameter.\n- options: {(!Object|undefined)} Value supplied for the options parameter.\n\nReturns: {!Promise<string>}"
  ^js/Promise [^js/ng.StreamService target ^js/Object stream ^js/Object options]
  (.readText target stream options))

(defn transition-abort
  "Aborts this transition Imperative API to abort a Transition. This only applies to Transitions that are not yet complete.\n\nReturns: {void}"
  [^js/ng.Transition target]
  (.abort target))

(defn transition-apply-view-configs
  "Public Transition.applyViewConfigs member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.Transition target]
  (.applyViewConfigs target))

(defn transition-dynamic
  "Returns true if the transition is dynamic. A transition is dynamic if no states are entered nor exited, but at least one dynamic parameter has changed.\n\nReturns: {boolean}"
  ^boolean [^js/ng.Transition target]
  (.dynamic target))

(defn transition-entering
  "Gets the states being entered.\n\nReturns: {!Array<!ng.StateDeclaration>}"
  ^js/Array [^js/ng.Transition target]
  (.entering target))

(defn transition-error
  "The Transition error reason. If the transition is invalid (and could not be run), returns the reason the transition is invalid. If the transition was valid and ran, but was not successful, returns the reason the transition failed.\n\nReturns: {(!Object|undefined)}"
  ^js/Object [^js/ng.Transition target]
  (.error target))

(defn transition-exiting
  "Gets the states being exited.\n\nReturns: {!Array<!ng.StateDeclaration>}"
  ^js/Array [^js/ng.Transition target]
  (.exiting target))

(defn transition-from
  "Returns the \"from state\" Returns the state that the transition is coming *from*.\n\nReturns: {!ng.StateDeclaration}"
  ^js/ng.StateDeclaration [^js/ng.Transition target]
  (.from target))

(defn transition-is-active
  "Checks if this transition is currently active/running.\n\nReturns: {boolean}"
  ^boolean [^js/ng.Transition target]
  (.isActive target))

(defn transition-params
  "Public Transition.params member exposed by the AngularTS namespace contract.\n\nParams:\n- pathname: {(string|undefined)} Value supplied for the pathname parameter.\n\nReturns: {!Object<string, ?>}"
  ^js/Object [^js/ng.Transition target ^string pathname]
  (.params target pathname))

(defn transition-redirect
  "Creates a new transition that is a redirection of the current one. This transition can be returned from a [[TransitionService]] hook to redirect a transition to a new state and/or set of parameters.\n\nParams:\n- targetState: {!Object} the new target state for the redirected transition\n\nReturns: {!ng.Transition<!Object<string, !Object>, !Object>}"
  ^js/ng.Transition [^js/ng.Transition target ^js/Object targetState]
  (.redirect target targetState))

(defn transition-run
  "Runs the transition This method is generally called from the [[StateService.transitionTo]]\n\nReturns: {!Promise<!ng.StateDeclaration>}"
  ^js/Promise [^js/ng.Transition target]
  (.run target))

(defn transition-to
  "Returns the \"to state\" Returns the state that the transition is going *to*.\n\nReturns: {!ng.StateDeclaration}"
  ^js/ng.StateDeclaration [^js/ng.Transition target]
  (.to target))

(defn transition-to-string
  "A string representation of the Transition\n\nReturns: {string}"
  ^string [^js/ng.Transition target]
  (.toString target))

(defn transition-valid
  "Checks if the Transition is valid\n\nReturns: {boolean}"
  ^boolean [^js/ng.Transition target]
  (.valid target))

(defn wasm-binding-dispose
  "Public WasmBinding.dispose member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.WasmBinding target]
  (.dispose target))

(defn wasm-resource-bind
  "Public WasmResource.bind member exposed by the AngularTS namespace contract.\n\nParams:\n- target: {TTarget} Value supplied for the target parameter.\n- options: {(!ng.WasmBindingOptions|undefined)} Value supplied for the options parameter.\n\nReturns: {!Promise<!ng.WasmBinding<TTarget>>}"
  ^js/Promise [^js/ng.WasmResource _target ^js/ng.Scope target ^js/ng.WasmBindingOptions options]
  (.bind _target target options))

(defn wasm-resource-dispose
  "Public WasmResource.dispose member exposed by the AngularTS namespace contract.\n\nReturns: {void}"
  [^js/ng.WasmResource target]
  (.dispose target))

(defn wasm-resource-take-view
  "Consumes a guest-created programmatic view handle.\n\nParams:\n- handle: {number} Value supplied for the handle parameter.\n\nReturns: {!Node}"
  ^js/Node [^js/ng.WasmResource target ^number handle]
  (.takeView target handle))

(defn wasm-service-load
  "Loads one module and returns its owned resource.\n\nParams:\n- options: {!ng.WasmLoadOptions} Value supplied for the options parameter.\n\nReturns: {!ng.WasmResource<TExports>}"
  ^js/ng.WasmResource [^js/ng.WasmService target ^js/ng.WasmLoadOptions options]
  (.load target options))

(defn wasm-target-broadcast
  "Broadcasts an event downward through the scope hierarchy.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {!ng.ScopeEvent}"
  (^js/ng.ScopeEvent [^js/ng.WasmTarget target ^string name]
   (.broadcast target name))
  (^js/ng.ScopeEvent [^js/ng.WasmTarget target ^string name value]
   (.broadcast target name value))
  (^js/ng.ScopeEvent [^js/ng.WasmTarget target ^string name value extra]
   (.broadcast target name value extra))
  (^js/ng.ScopeEvent [^js/ng.WasmTarget target ^string name value extra more]
   (.broadcast target name value extra more)))

(defn wasm-target-destroy
  "Destroys this scope and its descendants.\n\nReturns: {void}"
  [^js/ng.WasmTarget target]
  (.destroy target))

(defn wasm-target-emit
  "Emits an event upward through the scope hierarchy.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n- var_args: {...?} Value supplied for the args parameter.\n\nReturns: {!ng.ScopeEvent}"
  (^js/ng.ScopeEvent [^js/ng.WasmTarget target ^string name]
   (.emit target name))
  (^js/ng.ScopeEvent [^js/ng.WasmTarget target ^string name value]
   (.emit target name value))
  (^js/ng.ScopeEvent [^js/ng.WasmTarget target ^string name value extra]
   (.emit target name value extra))
  (^js/ng.ScopeEvent [^js/ng.WasmTarget target ^string name value extra more]
   (.emit target name value extra more)))

(defn wasm-target-new
  "Creates a prototypically inherited child scope.\n\nParams:\n- childInstance: {(!ng.Scope|undefined)} Value supplied for the childInstance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.WasmTarget target ^js/ng.Scope childInstance]
  (.new target childInstance))

(defn wasm-target-new-isolate
  "Creates an isolate child scope that does not inherit watchable properties directly.\n\nParams:\n- instance: {(!ng.Scope|undefined)} Value supplied for the instance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.WasmTarget target ^js/ng.Scope instance]
  (.newIsolate target instance))

(defn wasm-target-search-by-name
  "Searches the scope tree for a scope registered under the provided name.\n\nParams:\n- name: {string} Value supplied for the name parameter.\n\nReturns: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.WasmTarget target ^string name]
  (.searchByName target name))

(defn wasm-target-transcluded
  "Creates a transcluded child scope linked to this scope and an optional parent instance.\n\nParams:\n- parentInstance: {(!ng.Scope|undefined)} Value supplied for the parentInstance parameter.\n\nReturns: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.WasmTarget target ^js/ng.Scope parentInstance]
  (.transcluded target parentInstance))

(defn web-socket-connection-close
  "Close the WebSocket connection and stop reconnect attempts.\n\nReturns: {void}"
  [^js/ng.WebSocketConnection target]
  (.close target))

(defn web-socket-connection-reconnect
  "Manually restart the WebSocket connection.\n\nReturns: {void}"
  [^js/ng.WebSocketConnection target]
  (.reconnect target))

(defn web-transport-connection-close
  "Close the WebTransport session.\n\nParams:\n- closeInfo: {(!Object|undefined)} Value supplied for the closeInfo parameter.\n\nReturns: {void}"
  [^js/ng.WebTransportConnection target ^js/Object closeInfo]
  (.close target closeInfo))

(defn web-transport-connection-create-bidirectional-stream
  "Open a reliable bidirectional stream.\n\nReturns: {!Promise<!Object>}"
  ^js/Promise [^js/ng.WebTransportConnection target]
  (.createBidirectionalStream target))

(defn web-transport-connection-send-text
  "Send UTF-8 text as one unreliable datagram.\n\nParams:\n- data: {string} Value supplied for the data parameter.\n\nReturns: {!Promise<void>}"
  ^js/Promise [^js/ng.WebTransportConnection target ^string data]
  (.sendText target data))

(defn worker-handle-model
  "Adapt this handle to the standard model synchronization contract.\n\nParams:\n- channel: {(string|undefined)} Value supplied for the channel parameter.\n\nReturns: {!ng.ModelSyncTarget<T>}"
  ^js/ng.ModelSyncTarget [^js/ng.WorkerHandle target ^string channel]
  (.model target channel))

(defn worker-handle-restart
  "Replace the native worker unless this connection was terminated.\n\nReturns: {void}"
  [^js/ng.WorkerHandle target]
  (.restart target))

(defn worker-handle-terminate
  "Permanently terminate this managed connection.\n\nReturns: {void}"
  [^js/ng.WorkerHandle target]
  (.terminate target))

(defn workflow-snapshot
  "Public Workflow.snapshot member exposed by the AngularTS namespace contract.\n\nReturns: {!ng.WorkflowSnapshot<TContract>}"
  ^js/ng.WorkflowSnapshot [^js/ng.Workflow target]
  (.snapshot target))

(defn workflow-supervisor-cancel-all
  "Public WorkflowSupervisor.cancelAll member exposed by the AngularTS namespace contract.\n\nReturns: {number}"
  ^number [^js/ng.WorkflowSupervisor target]
  (.cancelAll target))

(defn workflow-supervisor-persist
  "Public WorkflowSupervisor.persist member exposed by the AngularTS namespace contract.\n\nReturns: {!Promise<!ng.WorkflowSupervisorSnapshot<!Object<string, ?>>>}"
  ^js/Promise [^js/ng.WorkflowSupervisor target]
  (.persist target))

(defn workflow-supervisor-persistence-load
  "Public WorkflowSupervisorPersistence.load member exposed by the AngularTS namespace contract.\n\nParams:\n- id: {string} Value supplied for the id parameter.\n\nReturns: {!Promise<(TSnapshot|undefined)>}"
  ^js/Promise [^js/ng.WorkflowSupervisorPersistence target ^string id]
  (.load target id))

(defn workflow-supervisor-recover
  "Public WorkflowSupervisor.recover member exposed by the AngularTS namespace contract.\n\nReturns: {!Promise<(!ng.WorkflowSupervisorSnapshot<!Object<string, ?>>|undefined)>}"
  ^js/Promise [^js/ng.WorkflowSupervisor target]
  (.recover target))

(defn workflow-supervisor-snapshot
  "Public WorkflowSupervisor.snapshot member exposed by the AngularTS namespace contract.\n\nReturns: {!ng.WorkflowSupervisorSnapshot<!Object<string, ?>>}"
  ^js/ng.WorkflowSupervisorSnapshot [^js/ng.WorkflowSupervisor target]
  (.snapshot target))

(defn angular-current-injector
  "Application injector, available after `bootstrap()` or `injector()` completes.\n\nType: {!ng.InjectorService<?>}"
  ^js/ng.InjectorService [^js/ng.Angular target]
  (.-currentInjector target))

(defn angular-element-definition-angular
  "AngularTS runtime instance that owns the element injector.\n\nType: {!ng.Angular}"
  ^js/ng.Angular [^js/ng.AngularElementDefinition target]
  (.-angular target))

(defn angular-element-definition-element-module
  "Application module that registered the element.\n\nType: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.AngularElementDefinition target]
  (.-elementModule target))

(defn angular-element-definition-injector
  "Injector used by all instances of this custom element definition.\n\nType: {!ng.InjectorService<?>}"
  ^js/ng.InjectorService [^js/ng.AngularElementDefinition target]
  (.-injector target))

(defn angular-element-definition-name
  "Registered custom element tag name.\n\nType: {string}"
  ^string [^js/ng.AngularElementDefinition target]
  (.-name target))

(defn angular-element-definition-ng-module
  "Custom runtime `ng` module.\n\nType: {!ng.NgModule}"
  ^js/ng.NgModule [^js/ng.AngularElementDefinition target]
  (.-ngModule target))

(defn angular-element-module-options-name
  "Name of the element application module. Defaults to a name derived from the tag.\n\nType: {(string|undefined)}"
  ^string [^js/ng.AngularElementModuleOptions target]
  (.-name target))

(defn angular-element-module-options-requires
  "Additional application modules required by the element module.\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.AngularElementModuleOptions target]
  (.-requires target))

(defn angular-element-options-component
  "App component definition passed to `$webComponent.defineAppComponent`.\n\nType: {!ng.AppComponentOptions<T>}"
  ^js/ng.AppComponentOptions [^js/ng.AngularElementOptions target]
  (.-component target))

(defn angular-element-options-element-module
  "Application module that registers the custom element.\n\nType: {(!ng.AngularElementModuleOptions|undefined)}"
  ^js/ng.AngularElementModuleOptions [^js/ng.AngularElementOptions target]
  (.-elementModule target))

(defn angular-element-options-modules
  "Framework modules included by the composed `ng` module.\n\nType: {(!Array<function(!Object): !ng.NgModule>|undefined)}"
  ^js/Array [^js/ng.AngularElementOptions target]
  (.-modules target))

(defn angular-element-options-name
  "Name of the composed root module. Defaults to `ng`.\n\nType: {(string|undefined)}"
  ^string [^js/ng.AngularElementOptions target]
  (.-name target))

(defn angular-element-options-providers
  "Additional providers registered in the composed root module.\n\nType: {(!Object<string, (function(...?): ?|function(new: ?, ...?))>|undefined)}"
  ^js/Object [^js/ng.AngularElementOptions target]
  (.-providers target))

(defn angular-element-options-requires
  "Additional application modules required by the composed root module.\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.AngularElementOptions target]
  (.-requires target))

(defn angular-element-options-subapp
  "Treat this runtime as a sub-application of the current host runtime.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.AngularElementOptions target]
  (.-subapp target))

(defn angular-event-bus
  "Application-wide event bus, available after bootstrap providers are created.\n\nType: {!ng.EventBusService}"
  ^js/ng.EventBusService [^js/ng.Angular target]
  (.-eventBus target))

(defn angular-root-scope
  "Root scope for the bootstrapped application.\n\nType: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.Angular target]
  (.-rootScope target))

(defn angular-scope-element
  "Base class for user-authored AngularTS custom elements.\n\nType: {!ng.ScopeElement}"
  ^js/ng.ScopeElement [^js/ng.Angular target]
  (.-ScopeElement target))

(defn angular-service-current-injector
  "Application injector, available after `bootstrap()` or `injector()` completes.\n\nType: {!ng.InjectorService<?>}"
  ^js/ng.InjectorService [^js/ng.AngularService target]
  (.-currentInjector target))

(defn angular-service-event-bus
  "Application-wide event bus, available after bootstrap providers are created.\n\nType: {!ng.EventBusService}"
  ^js/ng.EventBusService [^js/ng.AngularService target]
  (.-eventBus target))

(defn angular-service-root-scope
  "Root scope for the bootstrapped application.\n\nType: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.AngularService target]
  (.-rootScope target))

(defn angular-service-scope-element
  "Base class for user-authored AngularTS custom elements.\n\nType: {!ng.ScopeElement}"
  ^js/ng.ScopeElement [^js/ng.AngularService target]
  (.-ScopeElement target))

(defn angular-service-subapps
  "Sub-application instances created when multiple `ng-app` roots are initialized.\n\nType: {!Array<!Object>}"
  ^js/Array [^js/ng.AngularService target]
  (.-subapps target))

(defn angular-service-tokens
  "Public injection token names keyed by token value.\n\nType: {!Object}"
  ^js/Object [^js/ng.AngularService target]
  (.-tokens target))

(defn angular-service-version
  "AngularTS version string replaced at build time.\n\nType: {string}"
  ^string [^js/ng.AngularService target]
  (.-version target))

(defn angular-service-view
  "Explicit programmatic-view binding and element helpers.\n\nType: {!Object}"
  ^js/Object [^js/ng.AngularService target]
  (.-view target))

(defn angular-subapps
  "Sub-application instances created when multiple `ng-app` roots are initialized.\n\nType: {!Array<!ng.Angular>}"
  ^js/Array [^js/ng.Angular target]
  (.-subapps target))

(defn angular-tokens
  "Public injection token names keyed by token value.\n\nType: {!Object}"
  ^js/Object [^js/ng.Angular target]
  (.-tokens target))

(defn angular-version
  "AngularTS version string replaced at build time.\n\nType: {string}"
  ^string [^js/ng.Angular target]
  (.-version target))

(defn angular-view
  "Explicit programmatic-view binding and element helpers.\n\nType: {!Object}"
  ^js/Object [^js/ng.Angular target]
  (.-view target))

(defn animation-context-add-class
  "Public AnimationContext.addClass member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.AnimationContext target]
  (.-addClass target))

(defn animation-context-class-name
  "Public AnimationContext.className member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.AnimationContext target]
  (.-className target))

(defn animation-context-from
  "Public AnimationContext.from member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, (number|string)>|undefined)}"
  ^js/Object [^js/ng.AnimationContext target]
  (.-from target))

(defn animation-context-phase
  "Public AnimationContext.phase member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.AnimationContext target]
  (.-phase target))

(defn animation-context-remove-class
  "Public AnimationContext.removeClass member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.AnimationContext target]
  (.-removeClass target))

(defn animation-context-signal
  "Public AnimationContext.signal member exposed by the AngularTS namespace contract.\n\nType: {!AbortSignal}"
  ^js/AbortSignal [^js/ng.AnimationContext target]
  (.-signal target))

(defn animation-context-to
  "Public AnimationContext.to member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, (number|string)>|undefined)}"
  ^js/Object [^js/ng.AnimationContext target]
  (.-to target))

(defn animation-handle-controller
  "Public AnimationHandle.controller member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.AnimationHandle target]
  (.-controller target))

(defn animation-handle-finished
  "Public AnimationHandle.finished member exposed by the AngularTS namespace contract.\n\nType: {!Promise<undefined>}"
  ^js/Promise [^js/ng.AnimationHandle target]
  (.-finished target))

(defn animation-options-add-class
  "Public AnimationOptions.addClass member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.AnimationOptions target]
  (.-addClass target))

(defn animation-options-animation
  "Public AnimationOptions.animation member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.AnimationOptions target]
  (.-animation target))

(defn animation-options-from
  "Public AnimationOptions.from member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, (number|string)>|undefined)}"
  ^js/Object [^js/ng.AnimationOptions target]
  (.-from target))

(defn animation-options-remove-class
  "Public AnimationOptions.removeClass member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.AnimationOptions target]
  (.-removeClass target))

(defn animation-options-to
  "Public AnimationOptions.to member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, (number|string)>|undefined)}"
  ^js/Object [^js/ng.AnimationOptions target]
  (.-to target))

(defn app-component-options-inputs
  "Declared DOM attributes/properties that sync into the scope.\n\nType: {(!Object<string, (!ng.WebComponentInputConfig|function((?|undefined)): number|function((?|undefined)): string|function((T|undefined)): boolean|function(?): ?)>|undefined)}"
  ^js/Object [^js/ng.AppComponentOptions target]
  (.-inputs target))

(defn app-component-options-isolate
  "Use an isolate child scope instead of inheriting parent properties.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.AppComponentOptions target]
  (.-isolate target))

(defn app-component-options-template
  "Template compiled into the host or shadow root.\n\nType: {(string|undefined)}"
  ^string [^js/ng.AppComponentOptions target]
  (.-template target))

(defn aria-config-aria-checked
  "Public AriaConfig.ariaChecked member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-ariaChecked target))

(defn aria-config-aria-current
  "Public AriaConfig.ariaCurrent member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-ariaCurrent target))

(defn aria-config-aria-current-token
  "Public AriaConfig.ariaCurrentToken member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.AriaConfig target]
  (.-ariaCurrentToken target))

(defn aria-config-aria-disabled
  "Public AriaConfig.ariaDisabled member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-ariaDisabled target))

(defn aria-config-aria-hidden
  "Public AriaConfig.ariaHidden member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-ariaHidden target))

(defn aria-config-aria-invalid
  "Public AriaConfig.ariaInvalid member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-ariaInvalid target))

(defn aria-config-aria-readonly
  "Public AriaConfig.ariaReadonly member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-ariaReadonly target))

(defn aria-config-aria-required
  "Public AriaConfig.ariaRequired member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-ariaRequired target))

(defn aria-config-aria-value
  "Public AriaConfig.ariaValue member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-ariaValue target))

(defn aria-config-bind-keydown
  "Public AriaConfig.bindKeydown member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-bindKeydown target))

(defn aria-config-bind-role-for-click
  "Public AriaConfig.bindRoleForClick member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-bindRoleForClick target))

(defn aria-config-bind-role-for-state
  "Public AriaConfig.bindRoleForState member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-bindRoleForState target))

(defn aria-config-diagnostics
  "Public AriaConfig.diagnostics member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-diagnostics target))

(defn aria-config-tabindex
  "Public AriaConfig.tabindex member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.AriaConfig target]
  (.-tabindex target))

(defn cached-rest-backend-options-cache
  "Async cache store, such as IndexedDB, Cache API, or memory.\n\nType: {!ng.RestCacheStore}"
  ^js/ng.RestCacheStore [^js/ng.CachedRestBackendOptions target]
  (.-cache target))

(defn cached-rest-backend-options-network
  "Backend used for authoritative network responses and writes.\n\nType: {!ng.RestBackend}"
  ^js/ng.RestBackend [^js/ng.CachedRestBackendOptions target]
  (.-network target))

(defn cached-rest-backend-options-strategy
  "Default read strategy used for cacheable GET requests.\n\nType: {(string|undefined)}"
  ^string [^js/ng.CachedRestBackendOptions target]
  (.-strategy target))

(defn canvas-frame-delta
  "Public CanvasFrame.delta member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.CanvasFrame target]
  (.-delta target))

(defn canvas-frame-size
  "Public CanvasFrame.size member exposed by the AngularTS namespace contract.\n\nType: {!ng.CanvasSize}"
  ^js/ng.CanvasSize [^js/ng.CanvasFrame target]
  (.-size target))

(defn canvas-frame-time
  "Public CanvasFrame.time member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.CanvasFrame target]
  (.-time target))

(defn canvas-renderer-animate
  "Continuous frames are opt-in. Otherwise render only after invalidation.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.CanvasRenderer target]
  (.-animate target))

(defn canvas-renderer-context
  "Native context type. Defaults to 2d.\n\nType: {(string|undefined)}"
  ^string [^js/ng.CanvasRenderer target]
  (.-context target))

(defn canvas-renderer-max-pixel-ratio
  "Optional backing-store pixel-ratio cap.\n\nType: {(number|undefined)}"
  ^number [^js/ng.CanvasRenderer target]
  (.-maxPixelRatio target))

(defn canvas-renderer-nonscope
  "Keep native drawing resources outside scope proxies when held on this adapter.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.CanvasRenderer target]
  (.-$nonscope target))

(defn canvas-size-height
  "Public CanvasSize.height member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.CanvasSize target]
  (.-height target))

(defn canvas-size-pixel-height
  "Public CanvasSize.pixelHeight member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.CanvasSize target]
  (.-pixelHeight target))

(defn canvas-size-pixel-ratio
  "Public CanvasSize.pixelRatio member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.CanvasSize target]
  (.-pixelRatio target))

(defn canvas-size-pixel-width
  "Public CanvasSize.pixelWidth member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.CanvasSize target]
  (.-pixelWidth target))

(defn canvas-size-width
  "Public CanvasSize.width member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.CanvasSize target]
  (.-width target))

(defn canvas-surface-canvas
  "Public CanvasSurface.canvas member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.CanvasSurface target]
  (.-canvas target))

(defn canvas-surface-context
  "Public CanvasSurface.context member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.CanvasSurface target]
  (.-context target))

(defn component-bindings
  "Bind DOM attributes to controller properties. Known controller types restrict binding names to their string keys; untyped controllers allow arbitrary names. `NgModule.component()` also checks literal `&` bindings against callable properties. Existing binding modes, aliases, and optional markers are preserved.\n\nType: {(!Object<string, string>|undefined)}"
  ^js/Object [^js/ng.Component target]
  (.-bindings target))

(defn component-controller-as
  "An identifier name for a reference to the controller. If present, the controller will be published to its scope under the specified name. If not present, this will default to '$ctrl'.\n\nType: {(string|undefined)}"
  ^string [^js/ng.Component target]
  (.-controllerAs target))

(defn component-definition-bindings
  "Bind DOM attributes to controller properties. Known controller types restrict binding names to their string keys; untyped controllers allow arbitrary names. `NgModule.component()` also checks literal `&` bindings against callable properties. Existing binding modes, aliases, and optional markers are preserved.\n\nType: {(!Object<string, string>|undefined)}"
  ^js/Object [^js/ng.ComponentDefinition target]
  (.-bindings target))

(defn component-definition-controller-as
  "An identifier name for a reference to the controller. If present, the controller will be published to its scope under the specified name. If not present, this will default to '$ctrl'.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ComponentDefinition target]
  (.-controllerAs target))

(defn component-definition-replace
  "Public ComponentDefinition.replace member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.ComponentDefinition target]
  (.-replace target))

(defn component-definition-require
  "Requires the controllers of other directives and binds them to this component's controller. The object keys specify the property names under which the required controllers (object values) will be bound. Note that the required controllers will not be available during the instantiation of the controller, but they are guaranteed to be available just before the onInit method is executed!\n\nType: {(!Object<string, string>|undefined)}"
  ^js/Object [^js/ng.ComponentDefinition target]
  (.-require target))

(defn component-replace
  "Replaces the generated component host element with the component template.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.Component target]
  (.-replace target))

(defn component-require
  "Requires the controllers of other directives and binds them to this component's controller. The object keys specify the property names under which the required controllers (object values) will be bound. Note that the required controllers will not be available during the instantiation of the controller, but they are guaranteed to be available just before the onInit method is executed!\n\nType: {(!Object<string, string>|undefined)}"
  ^js/Object [^js/ng.Component target]
  (.-require target))

(defn connection-config-event-types
  "Additional EventSource event names to subscribe to\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.ConnectionConfig target]
  (.-eventTypes target))

(defn connection-config-heartbeat-timeout
  "Timeout in milliseconds to detect heartbeat inactivity\n\nType: {(number|undefined)}"
  ^number [^js/ng.ConnectionConfig target]
  (.-heartbeatTimeout target))

(defn connection-config-max-retries
  "Maximum number of reconnect attempts\n\nType: {(number|undefined)}"
  ^number [^js/ng.ConnectionConfig target]
  (.-maxRetries target))

(defn connection-config-retry-delay
  "Delay between reconnect attempts in milliseconds\n\nType: {(number|undefined)}"
  ^number [^js/ng.ConnectionConfig target]
  (.-retryDelay target))

(defn connection-event-type
  "Public ConnectionEvent.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.ConnectionEvent target]
  (.-type target))

(defn controller-name
  "Optional controller name (used in debugging)\n\nType: {(string|undefined)}"
  ^string [^js/ng.Controller target]
  (.-name target))

(defn cookie-options-domain
  "Domain scope for the cookie.\n\nType: {(string|undefined)}"
  ^string [^js/ng.CookieOptions target]
  (.-domain target))

(defn cookie-options-path
  "URL path scope for the cookie.\n\nType: {(string|undefined)}"
  ^string [^js/ng.CookieOptions target]
  (.-path target))

(defn cookie-options-samesite
  "SameSite policy applied by the browser.\n\nType: {(string|undefined)}"
  ^string [^js/ng.CookieOptions target]
  (.-samesite target))

(defn cookie-options-secure
  "Restrict the cookie to HTTPS connections.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.CookieOptions target]
  (.-secure target))

(defn cookie-store-options-cookie
  "Cookie attributes used for writes.\n\nType: {(!ng.CookieOptions|undefined)}"
  ^js/ng.CookieOptions [^js/ng.CookieStoreOptions target]
  (.-cookie target))

(defn directive-compile
  "Compile function for the directive\n\nType: {(!ng.DirectiveCompileFn|undefined)}"
  ^js/ng.DirectiveCompileFn [^js/ng.Directive target]
  (.-compile target))

(defn directive-controller-as
  "Alias name for the controller in templates\n\nType: {(string|undefined)}"
  ^string [^js/ng.Directive target]
  (.-controllerAs target))

(defn directive-count
  "Currently only used by view directive\n\nType: {(number|undefined)}"
  ^number [^js/ng.Directive target]
  (.-count target))

(defn directive-name
  "Optional name (usually inferred)\n\nType: {(string|undefined)}"
  ^string [^js/ng.Directive target]
  (.-name target))

(defn directive-pre-post-post
  "Public DirectivePrePost.post member exposed by the AngularTS namespace contract.\n\nType: {(!ng.DirectiveLinkFn|undefined)}"
  ^js/ng.DirectiveLinkFn [^js/ng.DirectivePrePost target]
  (.-post target))

(defn directive-pre-post-pre
  "Public DirectivePrePost.pre member exposed by the AngularTS namespace contract.\n\nType: {(!ng.DirectiveLinkFn|undefined)}"
  ^js/ng.DirectiveLinkFn [^js/ng.DirectivePrePost target]
  (.-pre target))

(defn directive-priority
  "Priority of the directive\n\nType: {(number|undefined)}"
  ^number [^js/ng.Directive target]
  (.-priority target))

(defn directive-replace
  "Replaces the element with the template if true\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.Directive target]
  (.-replace target))

(defn directive-restrict
  "Restrict option: 'A' and/or 'E'. Defaults to 'EA' if not defined\n\nType: {(string|undefined)}"
  ^string [^js/ng.Directive target]
  (.-restrict target))

(defn directive-template-namespace
  "Template namespace (e.g., SVG, HTML)\n\nType: {(string|undefined)}"
  ^string [^js/ng.Directive target]
  (.-templateNamespace target))

(defn directive-terminal
  "Stops further directive processing if true\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.Directive target]
  (.-terminal target))

(defn element-scope-options-isolate
  "Use an isolate child scope.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.ElementScopeOptions target]
  (.-isolate target))

(defn element-scope-options-parent-scope
  "Explicit parent scope. Defaults to nearest inherited DOM scope.\n\nType: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.ElementScopeOptions target]
  (.-parentScope target))

(defn error-formatting-config-object-max-depth
  "The max depth for stringifying objects. Setting to a non-positive or non-numeric value removes the max depth limit. Default: 5.\n\nType: {(number|undefined)}"
  ^number [^js/ng.ErrorFormattingConfig target]
  (.-objectMaxDepth target))

(defn event-delivery-policy-context-args
  "Public EventDeliveryPolicyContext.args member exposed by the AngularTS namespace contract.\n\nType: {!Array<?>}"
  ^js/Array [^js/ng.EventDeliveryPolicyContext target]
  (.-args target))

(defn event-delivery-policy-context-listener-index
  "Public EventDeliveryPolicyContext.listenerIndex member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.EventDeliveryPolicyContext target]
  (.-listenerIndex target))

(defn event-delivery-policy-context-meta
  "Public EventDeliveryPolicyContext.meta member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.EventDeliveryPolicyContext target]
  (.-meta target))

(defn event-delivery-policy-context-operation
  "Public EventDeliveryPolicyContext.operation member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.EventDeliveryPolicyContext target]
  (.-operation target))

(defn event-delivery-policy-context-scope-owned
  "Public EventDeliveryPolicyContext.scopeOwned member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.EventDeliveryPolicyContext target]
  (.-scopeOwned target))

(defn event-delivery-policy-context-target-alive
  "Public EventDeliveryPolicyContext.targetAlive member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.EventDeliveryPolicyContext target]
  (.-targetAlive target))

(defn event-delivery-policy-context-topic
  "Public EventDeliveryPolicyContext.topic member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.EventDeliveryPolicyContext target]
  (.-topic target))

(defn geolocation-value-accuracy
  "Position accuracy in metres.\n\nType: {number}"
  ^number [^js/ng.GeolocationValue target]
  (.-accuracy target))

(defn geolocation-value-altitude
  "Altitude in metres, or `null` when unavailable.\n\nType: {(null|number)}"
  ^number [^js/ng.GeolocationValue target]
  (.-altitude target))

(defn geolocation-value-altitude-accuracy
  "Altitude accuracy in metres, or `null` when unavailable.\n\nType: {(null|number)}"
  ^number [^js/ng.GeolocationValue target]
  (.-altitudeAccuracy target))

(defn geolocation-value-heading
  "Direction of travel in degrees, or `null` when unavailable.\n\nType: {(null|number)}"
  ^number [^js/ng.GeolocationValue target]
  (.-heading target))

(defn geolocation-value-latitude
  "Latitude in decimal degrees.\n\nType: {number}"
  ^number [^js/ng.GeolocationValue target]
  (.-latitude target))

(defn geolocation-value-longitude
  "Longitude in decimal degrees.\n\nType: {number}"
  ^number [^js/ng.GeolocationValue target]
  (.-longitude target))

(defn geolocation-value-speed
  "Speed in metres per second, or `null` when unavailable.\n\nType: {(null|number)}"
  ^number [^js/ng.GeolocationValue target]
  (.-speed target))

(defn geolocation-value-timestamp
  "Time when the position was acquired, in milliseconds since the epoch.\n\nType: {number}"
  ^number [^js/ng.GeolocationValue target]
  (.-timestamp target))

(defn html-canvas-config-default-mode
  "Default canvas rendering target for directives that do not specify one.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HtmlCanvasConfig target]
  (.-defaultMode target))

(defn html-canvas-config-default-scheduler
  "Default invalidation scheduler for canvas-backed HTML layers.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HtmlCanvasConfig target]
  (.-defaultScheduler target))

(defn html-canvas-config-require-flag
  "Require an explicit browser/engine feature flag before activation. This stays strict by default while the browser API is experimental.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.HtmlCanvasConfig target]
  (.-requireFlag target))

(defn html-canvas-config-throw-on-unsupported
  "Throw when HTML-in-Canvas is enabled on a runtime that does not support the native browser feature. AngularTS does not provide a fallback renderer.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.HtmlCanvasConfig target]
  (.-throwOnUnsupported target))

(defn html-canvas-runtime-support-copy-element-image-to-texture
  "Native WebGPU `copyElementImageToTexture(...)` support.\n\nType: {boolean}"
  ^boolean [^js/ng.HtmlCanvasRuntimeSupport target]
  (.-copyElementImageToTexture target))

(defn html-canvas-runtime-support-draw-element-image
  "Native 2D `drawElementImage(...)` support.\n\nType: {boolean}"
  ^boolean [^js/ng.HtmlCanvasRuntimeSupport target]
  (.-drawElementImage target))

(defn html-canvas-runtime-support-layout-subtree
  "Native layout-subtree support or an implied drawing primitive.\n\nType: {boolean}"
  ^boolean [^js/ng.HtmlCanvasRuntimeSupport target]
  (.-layoutSubtree target))

(defn html-canvas-runtime-support-modes
  "Supported rendering modes for the current runtime.\n\nType: {!Object}"
  ^js/Object [^js/ng.HtmlCanvasRuntimeSupport target]
  (.-modes target))

(defn html-canvas-runtime-support-paint-event
  "Native canvas `paint` event support.\n\nType: {boolean}"
  ^boolean [^js/ng.HtmlCanvasRuntimeSupport target]
  (.-paintEvent target))

(defn html-canvas-runtime-support-request-paint
  "Native canvas `requestPaint()` support.\n\nType: {boolean}"
  ^boolean [^js/ng.HtmlCanvasRuntimeSupport target]
  (.-requestPaint target))

(defn html-canvas-runtime-support-supported
  "Whether any native HTML-in-Canvas rendering mode is available.\n\nType: {boolean}"
  ^boolean [^js/ng.HtmlCanvasRuntimeSupport target]
  (.-supported target))

(defn html-canvas-runtime-support-tex-element-image2-d
  "Native WebGL `texElementImage2D(...)` support.\n\nType: {boolean}"
  ^boolean [^js/ng.HtmlCanvasRuntimeSupport target]
  (.-texElementImage2D target))

(defn html-canvas-service-config
  "Public HtmlCanvasService.config member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.HtmlCanvasService target]
  (.-config target))

(defn html-canvas-service-enabled
  "Public HtmlCanvasService.enabled member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.HtmlCanvasService target]
  (.-enabled target))

(defn html-canvas-service-support
  "Public HtmlCanvasService.support member exposed by the AngularTS namespace contract.\n\nType: {!ng.HtmlCanvasRuntimeSupport}"
  ^js/ng.HtmlCanvasRuntimeSupport [^js/ng.HtmlCanvasService target]
  (.-support target))

(defn html-canvas-service-supported
  "Public HtmlCanvasService.supported member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.HtmlCanvasService target]
  (.-supported target))

(defn http-defaults-credentials
  "Fetch credential mode. Defaults to `\"same-origin\"`.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HttpDefaults target]
  (.-credentials target))

(defn http-defaults-headers
  "Default headers grouped by method and merged into each request case-insensitively.\n\nType: {(!Object<string, (!Object<string, (boolean|function(!ng.HttpRequestConfig): ?|null|number|string|undefined)>|boolean|function(!ng.HttpRequestConfig): ?|null|number|string|undefined)>|undefined)}"
  ^js/Object [^js/ng.HttpDefaults target]
  (.-headers target))

(defn http-defaults-xsrf-cookie-name
  "Cookie name used when reading the XSRF token.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HttpDefaults target]
  (.-xsrfCookieName target))

(defn http-defaults-xsrf-header-name
  "Header name used when sending the XSRF token.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HttpDefaults target]
  (.-xsrfHeaderName target))

(defn http-request-config-credentials
  "Fetch credential mode. Defaults to `\"same-origin\"`.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HttpRequestConfig target]
  (.-credentials target))

(defn http-request-config-headers
  "Default headers grouped by method and merged into each request case-insensitively.\n\nType: {(!Object<string, (!Object<string, (boolean|function(!ng.HttpRequestConfig): ?|null|number|string|undefined)>|boolean|function(!ng.HttpRequestConfig): ?|null|number|string|undefined)>|undefined)}"
  ^js/Object [^js/ng.HttpRequestConfig target]
  (.-headers target))

(defn http-request-config-method
  "HTTP verb to use for the request.\n\nType: {string}"
  ^string [^js/ng.HttpRequestConfig target]
  (.-method target))

(defn http-request-config-params
  "Query parameters appended to the request URL.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.HttpRequestConfig target]
  (.-params target))

(defn http-request-config-response-type
  "Response body reader: text (default), json, blob, arraybuffer, document, or stream. Default response transforms still apply; set `transformResponse: []` to preserve raw text. Stream responses skip implicit transforms.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HttpRequestConfig target]
  (.-responseType target))

(defn http-request-config-signal
  "Native cancellation signal. Aborting it rejects with `transportStatus: \"abort\"`.\n\nType: {(!AbortSignal|undefined)}"
  ^js/AbortSignal [^js/ng.HttpRequestConfig target]
  (.-signal target))

(defn http-request-config-timeout
  "Timeout in milliseconds. Positive values abort with `transportStatus: \"timeout\"`; zero or negative values disable the timer. Covers response body reading except when `responseType: \"stream\"` hands the body to the caller.\n\nType: {(number|undefined)}"
  ^number [^js/ng.HttpRequestConfig target]
  (.-timeout target))

(defn http-request-config-url
  "Request URL. Query parameters from `params` are appended to this URL.\n\nType: {string}"
  ^string [^js/ng.HttpRequestConfig target]
  (.-url target))

(defn http-request-config-xsrf-cookie-name
  "Cookie name used when reading the XSRF token.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HttpRequestConfig target]
  (.-xsrfCookieName target))

(defn http-request-config-xsrf-header-name
  "Header name used when sending the XSRF token.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HttpRequestConfig target]
  (.-xsrfHeaderName target))

(defn http-request-options-credentials
  "Fetch credential mode. Defaults to `\"same-origin\"`.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HttpRequestOptions target]
  (.-credentials target))

(defn http-request-options-headers
  "Default headers grouped by method and merged into each request case-insensitively.\n\nType: {(!Object<string, (!Object<string, (boolean|function(!ng.HttpRequestConfig): ?|null|number|string|undefined)>|boolean|function(!ng.HttpRequestConfig): ?|null|number|string|undefined)>|undefined)}"
  ^js/Object [^js/ng.HttpRequestOptions target]
  (.-headers target))

(defn http-request-options-params
  "Query parameters appended to the request URL.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.HttpRequestOptions target]
  (.-params target))

(defn http-request-options-response-type
  "Response body reader: text (default), json, blob, arraybuffer, document, or stream. Default response transforms still apply; set `transformResponse: []` to preserve raw text. Stream responses skip implicit transforms.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HttpRequestOptions target]
  (.-responseType target))

(defn http-request-options-signal
  "Native cancellation signal. Aborting it rejects with `transportStatus: \"abort\"`.\n\nType: {(!AbortSignal|undefined)}"
  ^js/AbortSignal [^js/ng.HttpRequestOptions target]
  (.-signal target))

(defn http-request-options-timeout
  "Timeout in milliseconds. Positive values abort with `transportStatus: \"timeout\"`; zero or negative values disable the timer. Covers response body reading except when `responseType: \"stream\"` hands the body to the caller.\n\nType: {(number|undefined)}"
  ^number [^js/ng.HttpRequestOptions target]
  (.-timeout target))

(defn http-request-options-xsrf-cookie-name
  "Cookie name used when reading the XSRF token.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HttpRequestOptions target]
  (.-xsrfCookieName target))

(defn http-request-options-xsrf-header-name
  "Header name used when sending the XSRF token.\n\nType: {(string|undefined)}"
  ^string [^js/ng.HttpRequestOptions target]
  (.-xsrfHeaderName target))

(defn http-response-config
  "Request configuration that produced this response.\n\nType: {!ng.HttpRequestConfig}"
  ^js/ng.HttpRequestConfig [^js/ng.HttpResponse target]
  (.-config target))

(defn http-response-status
  "Numeric HTTP status code, or a non-positive value when no HTTP response exists.\n\nType: {number}"
  ^number [^js/ng.HttpResponse target]
  (.-status target))

(defn http-response-status-text
  "Native status text such as `OK` or `Not Found`.\n\nType: {string}"
  ^string [^js/ng.HttpResponse target]
  (.-statusText target))

(defn http-response-transport-status
  "Transport completion status. Useful for distinguishing timeout, abort, and network errors.\n\nType: {string}"
  ^string [^js/ng.HttpResponse target]
  (.-transportStatus target))

(defn http-service-defaults
  "Live runtime defaults initialized from app-level `$http` configuration.\n\nType: {!ng.HttpDefaults}"
  ^js/ng.HttpDefaults [^js/ng.HttpService target]
  (.-defaults target))

(defn http-service-pending-requests
  "Requests currently in flight.\n\nType: {!Array<!ng.HttpRequestConfig>}"
  ^js/Array [^js/ng.HttpService target]
  (.-pendingRequests target))

(defn injection-token-map-angular
  "Public InjectionTokenMap.$angular member exposed by the AngularTS namespace contract.\n\nType: {!ng.Angular}"
  ^js/ng.Angular [^js/ng.InjectionTokenMap target]
  (.-$angular target))

(defn injection-token-map-animate
  "Public InjectionTokenMap.$animate member exposed by the AngularTS namespace contract.\n\nType: {!ng.AnimateService}"
  ^js/ng.AnimateService [^js/ng.InjectionTokenMap target]
  (.-$animate target))

(defn injection-token-map-aria
  "Public InjectionTokenMap.$aria member exposed by the AngularTS namespace contract.\n\nType: {!ng.AriaService}"
  ^js/ng.AriaService [^js/ng.InjectionTokenMap target]
  (.-$aria target))

(defn injection-token-map-cookie
  "Public InjectionTokenMap.$cookie member exposed by the AngularTS namespace contract.\n\nType: {!ng.CookieService}"
  ^js/ng.CookieService [^js/ng.InjectionTokenMap target]
  (.-$cookie target))

(defn injection-token-map-document
  "Public InjectionTokenMap.$document member exposed by the AngularTS namespace contract.\n\nType: {!Document}"
  ^js/Document [^js/ng.InjectionTokenMap target]
  (.-$document target))

(defn injection-token-map-element
  "Public InjectionTokenMap.$element member exposed by the AngularTS namespace contract.\n\nType: {!Element}"
  ^js/Element [^js/ng.InjectionTokenMap target]
  (.-$element target))

(defn injection-token-map-event-bus
  "Public InjectionTokenMap.$eventBus member exposed by the AngularTS namespace contract.\n\nType: {!ng.EventBusService}"
  ^js/ng.EventBusService [^js/ng.InjectionTokenMap target]
  (.-$eventBus target))

(defn injection-token-map-html-canvas
  "Public InjectionTokenMap.$htmlCanvas member exposed by the AngularTS namespace contract.\n\nType: {!ng.HtmlCanvasService}"
  ^js/ng.HtmlCanvasService [^js/ng.InjectionTokenMap target]
  (.-$htmlCanvas target))

(defn injection-token-map-injector
  "Public InjectionTokenMap.$injector member exposed by the AngularTS namespace contract.\n\nType: {!ng.InjectorService<?>}"
  ^js/ng.InjectorService [^js/ng.InjectionTokenMap target]
  (.-$injector target))

(defn injection-token-map-location
  "Public InjectionTokenMap.$location member exposed by the AngularTS namespace contract.\n\nType: {!ng.LocationService}"
  ^js/ng.LocationService [^js/ng.InjectionTokenMap target]
  (.-$location target))

(defn injection-token-map-log
  "Public InjectionTokenMap.$log member exposed by the AngularTS namespace contract.\n\nType: {!ng.LogService}"
  ^js/ng.LogService [^js/ng.InjectionTokenMap target]
  (.-$log target))

(defn injection-token-map-native
  "Public InjectionTokenMap.$native member exposed by the AngularTS namespace contract.\n\nType: {!ng.NativeService}"
  ^js/ng.NativeService [^js/ng.InjectionTokenMap target]
  (.-$native target))

(defn injection-token-map-root-element
  "Public InjectionTokenMap.$rootElement member exposed by the AngularTS namespace contract.\n\nType: {!HTMLElement}"
  ^js/HTMLElement [^js/ng.InjectionTokenMap target]
  (.-$rootElement target))

(defn injection-token-map-root-scope
  "Public InjectionTokenMap.$rootScope member exposed by the AngularTS namespace contract.\n\nType: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.InjectionTokenMap target]
  (.-$rootScope target))

(defn injection-token-map-scope
  "Public InjectionTokenMap.$scope member exposed by the AngularTS namespace contract.\n\nType: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.InjectionTokenMap target]
  (.-$scope target))

(defn injection-token-map-security
  "Public InjectionTokenMap.$security member exposed by the AngularTS namespace contract.\n\nType: {!ng.SecurityPolicy}"
  ^js/ng.SecurityPolicy [^js/ng.InjectionTokenMap target]
  (.-$security target))

(defn injection-token-map-service-worker
  "Public InjectionTokenMap.$serviceWorker member exposed by the AngularTS namespace contract.\n\nType: {!ng.ServiceWorkerService}"
  ^js/ng.ServiceWorkerService [^js/ng.InjectionTokenMap target]
  (.-$serviceWorker target))

(defn injection-token-map-state
  "Public InjectionTokenMap.$state member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.InjectionTokenMap target]
  (.-$state target))

(defn injection-token-map-state-registry
  "Public InjectionTokenMap.$stateRegistry member exposed by the AngularTS namespace contract.\n\nType: {!ng.StateRegistryService}"
  ^js/ng.StateRegistryService [^js/ng.InjectionTokenMap target]
  (.-$stateRegistry target))

(defn injection-token-map-stream
  "Public InjectionTokenMap.$stream member exposed by the AngularTS namespace contract.\n\nType: {!ng.StreamService}"
  ^js/ng.StreamService [^js/ng.InjectionTokenMap target]
  (.-$stream target))

(defn injection-token-map-template-cache
  "Public InjectionTokenMap.$templateCache member exposed by the AngularTS namespace contract.\n\nType: {!Map<string, string>}"
  ^js/Map [^js/ng.InjectionTokenMap target]
  (.-$templateCache target))

(defn injection-token-map-transitions
  "Public InjectionTokenMap.$transitions member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.InjectionTokenMap target]
  (.-$transitions target))

(defn injection-token-map-wasm
  "Public InjectionTokenMap.$wasm member exposed by the AngularTS namespace contract.\n\nType: {!ng.WasmService}"
  ^js/ng.WasmService [^js/ng.InjectionTokenMap target]
  (.-$wasm target))

(defn injection-token-map-web-component
  "Public InjectionTokenMap.$webComponent member exposed by the AngularTS namespace contract.\n\nType: {!ng.WebComponentService}"
  ^js/ng.WebComponentService [^js/ng.InjectionTokenMap target]
  (.-$webComponent target))

(defn injection-token-map-window
  "Public InjectionTokenMap.$window member exposed by the AngularTS namespace contract.\n\nType: {!Window}"
  ^js/Window [^js/ng.InjectionTokenMap target]
  (.-$window target))

(defn interpolate-config-end-symbol
  "Closing delimiter. Defaults to `}}`.\n\nType: {(string|undefined)}"
  ^string [^js/ng.InterpolateConfig target]
  (.-endSymbol target))

(defn interpolate-config-start-symbol
  "Opening delimiter. Defaults to `{{`.\n\nType: {(string|undefined)}"
  ^string [^js/ng.InterpolateConfig target]
  (.-startSymbol target))

(defn interpolation-function-exp
  "Original interpolation text.\n\nType: {string}"
  ^string [^js/ng.InterpolationFunction target]
  (.-exp target))

(defn interpolation-function-expressions
  "Expressions extracted from the interpolation text.\n\nType: {!Array<string>}"
  ^js/Array [^js/ng.InterpolationFunction target]
  (.-expressions target))

(defn location-service-abs-url
  "Public LocationService.absUrl member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.LocationService target]
  (.-absUrl target))

(defn location-service-app-base
  "Public LocationService.appBase member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.LocationService target]
  (.-appBase target))

(defn location-service-app-base-no-file
  "Public LocationService.appBaseNoFile member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.LocationService target]
  (.-appBaseNoFile target))

(defn location-service-base-prefix
  "Public LocationService.basePrefix member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.LocationService target]
  (.-basePrefix target))

(defn location-service-hash-prefix
  "Public LocationService.hashPrefix member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.LocationService target]
  (.-hashPrefix target))

(defn location-service-html5
  "Public LocationService.html5 member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.LocationService target]
  (.-html5 target))

(defn log-beacon-config-failure
  "Action taken when serialization or Beacon queueing fails.\n\nType: {(string|undefined)}"
  ^string [^js/ng.LogBeaconConfig target]
  (.-failure target))

(defn log-beacon-config-levels
  "Levels delivered remotely. Defaults to `error` only.\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.LogBeaconConfig target]
  (.-levels target))

(defn log-beacon-config-serializer
  "Name of an injectable {@link LogBeaconSerializer}.\n\nType: {(string|undefined)}"
  ^string [^js/ng.LogBeaconConfig target]
  (.-serializer target))

(defn log-beacon-config-url
  "Beacon endpoint URL.\n\nType: {string}"
  ^string [^js/ng.LogBeaconConfig target]
  (.-url target))

(defn log-entry-args
  "Arguments originally passed to the logging method.\n\nType: {!Array<?>}"
  ^js/Array [^js/ng.LogEntry target]
  (.-args target))

(defn log-entry-level
  "Logging method that produced this entry.\n\nType: {string}"
  ^string [^js/ng.LogEntry target]
  (.-level target))

(defn log-entry-timestamp
  "ISO-8601 timestamp captured when the logging method was called.\n\nType: {string}"
  ^string [^js/ng.LogEntry target]
  (.-timestamp target))

(defn machine-config-hooks
  "Public MachineConfig.hooks member exposed by the AngularTS namespace contract.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.MachineConfig target]
  (.-hooks target))

(defn machine-config-id
  "Public MachineConfig.id member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.MachineConfig target]
  (.-id target))

(defn machine-config-meta
  "Public MachineConfig.meta member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.MachineConfig target]
  (.-meta target))

(defn machine-config-states
  "Public MachineConfig.states member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.MachineConfig target]
  (.-states target))

(defn machine-contract-state
  "Public MachineContract.state member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.MachineContract target]
  (.-state target))

(defn machine-send-result-ok
  "Public MachineSendResult.ok member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.MachineSendResult target]
  (.-ok target))

(defn machine-send-result-status
  "Public MachineSendResult.status member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.MachineSendResult target]
  (.-status target))

(defn machine-send-result-type
  "Public MachineSendResult.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.MachineSendResult target]
  (.-type target))

(defn model-change-keys
  "Public ModelChange.keys member exposed by the AngularTS namespace contract.\n\nType: {!Array<string>}"
  ^js/Array [^js/ng.ModelChange target]
  (.-keys target))

(defn model-change-origin
  "Public ModelChange.origin member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ModelChange target]
  (.-origin target))

(defn model-change-snapshot-version
  "Public ModelChange.snapshotVersion member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.ModelChange target]
  (.-snapshotVersion target))

(defn model-id
  "Public Model.id member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.Model target]
  (.-id target))

(defn model-parent
  "Public Model.parent member exposed by the AngularTS namespace contract.\n\nType: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.Model target]
  (.-parent target))

(defn model-restore-options-mode
  "Public ModelRestoreOptions.mode member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ModelRestoreOptions target]
  (.-mode target))

(defn model-restore-options-origin
  "Public ModelRestoreOptions.origin member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ModelRestoreOptions target]
  (.-origin target))

(defn model-root
  "Public Model.root member exposed by the AngularTS namespace contract.\n\nType: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.Model target]
  (.-root target))

(defn model-scope-name
  "Public Model.scopeName member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.Model target]
  (.-scopeName target))

(defn model-sync-options-failure
  "Public ModelSyncOptions.failure member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ModelSyncOptions target]
  (.-failure target))

(defn model-validation-context-signal
  "Aborted when a newer validation run replaces this one or the control is destroyed.\n\nType: {!AbortSignal}"
  ^js/AbortSignal [^js/ng.ModelValidationContext target]
  (.-signal target))

(defn native-biometric-status-available
  "Public NativeBiometricStatus.available member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeBiometricStatus target]
  (.-available target))

(defn native-biometric-status-enrolled
  "Public NativeBiometricStatus.enrolled member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeBiometricStatus target]
  (.-enrolled target))

(defn native-biometric-status-permission
  "Public NativeBiometricStatus.permission member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeBiometricStatus target]
  (.-permission target))

(defn native-call-message-element-id
  "Public NativeCallMessage.elementId member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeCallMessage target]
  (.-elementId target))

(defn native-call-message-id
  "Public NativeCallMessage.id member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCallMessage target]
  (.-id target))

(defn native-call-message-method
  "Public NativeCallMessage.method member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCallMessage target]
  (.-method target))

(defn native-call-message-protocol
  "Public NativeCallMessage.protocol member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeCallMessage target]
  (.-protocol target))

(defn native-call-message-session
  "Public NativeCallMessage.session member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeCallMessage target]
  (.-session target))

(defn native-call-message-target
  "Public NativeCallMessage.target member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCallMessage target]
  (.-target target))

(defn native-call-options-element-id
  "Public NativeCallOptions.elementId member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeCallOptions target]
  (.-elementId target))

(defn native-call-options-id
  "Public NativeCallOptions.id member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeCallOptions target]
  (.-id target))

(defn native-call-options-signal
  "Public NativeCallOptions.signal member exposed by the AngularTS namespace contract.\n\nType: {(!AbortSignal|undefined)}"
  ^js/AbortSignal [^js/ng.NativeCallOptions target]
  (.-signal target))

(defn native-call-options-timeout
  "Public NativeCallOptions.timeout member exposed by the AngularTS namespace contract.\n\nType: {(number|undefined)}"
  ^number [^js/ng.NativeCallOptions target]
  (.-timeout target))

(defn native-camera-capture-result-name
  "Public NativeCameraCaptureResult.name member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCameraCaptureResult target]
  (.-name target))

(defn native-camera-capture-result-size
  "Public NativeCameraCaptureResult.size member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeCameraCaptureResult target]
  (.-size target))

(defn native-camera-capture-result-type
  "Public NativeCameraCaptureResult.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCameraCaptureResult target]
  (.-type target))

(defn native-camera-capture-result-uri
  "Public NativeCameraCaptureResult.uri member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCameraCaptureResult target]
  (.-uri target))

(defn native-camera-status-available
  "Public NativeCameraStatus.available member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeCameraStatus target]
  (.-available target))

(defn native-camera-status-granted
  "Public NativeCameraStatus.granted member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeCameraStatus target]
  (.-granted target))

(defn native-camera-status-permission
  "Public NativeCameraStatus.permission member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeCameraStatus target]
  (.-permission target))

(defn native-capability-event-map-biometrics
  "Public NativeCapabilityEventMap.biometrics member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-biometrics target))

(defn native-capability-event-map-camera
  "Public NativeCapabilityEventMap.camera member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-camera target))

(defn native-capability-event-map-clipboard
  "Public NativeCapabilityEventMap.clipboard member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-clipboard target))

(defn native-capability-event-map-connectivity
  "Public NativeCapabilityEventMap.connectivity member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-connectivity target))

(defn native-capability-event-map-credentials
  "Public NativeCapabilityEventMap.credentials member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-credentials target))

(defn native-capability-event-map-files
  "Public NativeCapabilityEventMap.files member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-files target))

(defn native-capability-event-map-geolocation
  "Public NativeCapabilityEventMap.geolocation member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-geolocation target))

(defn native-capability-event-map-haptics
  "Public NativeCapabilityEventMap.haptics member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-haptics target))

(defn native-capability-event-map-intents
  "Public NativeCapabilityEventMap.intents member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-intents target))

(defn native-capability-event-map-lifecycle
  "Public NativeCapabilityEventMap.lifecycle member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-lifecycle target))

(defn native-capability-event-map-media
  "Public NativeCapabilityEventMap.media member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-media target))

(defn native-capability-event-map-navigation
  "Public NativeCapabilityEventMap.navigation member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-navigation target))

(defn native-capability-event-map-notifications
  "Public NativeCapabilityEventMap.notifications member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-notifications target))

(defn native-capability-event-map-permissions
  "Public NativeCapabilityEventMap.permissions member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-permissions target))

(defn native-capability-event-map-platform
  "Public NativeCapabilityEventMap.platform member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-platform target))

(defn native-capability-event-map-sharing
  "Public NativeCapabilityEventMap.sharing member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-sharing target))

(defn native-capability-event-map-window
  "Public NativeCapabilityEventMap.window member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityEventMap target]
  (.-window target))

(defn native-capability-method-map-biometrics
  "Public NativeCapabilityMethodMap.biometrics member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-biometrics target))

(defn native-capability-method-map-camera
  "Public NativeCapabilityMethodMap.camera member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-camera target))

(defn native-capability-method-map-clipboard
  "Public NativeCapabilityMethodMap.clipboard member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-clipboard target))

(defn native-capability-method-map-connectivity
  "Public NativeCapabilityMethodMap.connectivity member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-connectivity target))

(defn native-capability-method-map-credentials
  "Public NativeCapabilityMethodMap.credentials member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-credentials target))

(defn native-capability-method-map-files
  "Public NativeCapabilityMethodMap.files member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-files target))

(defn native-capability-method-map-geolocation
  "Public NativeCapabilityMethodMap.geolocation member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-geolocation target))

(defn native-capability-method-map-haptics
  "Public NativeCapabilityMethodMap.haptics member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-haptics target))

(defn native-capability-method-map-intents
  "Public NativeCapabilityMethodMap.intents member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-intents target))

(defn native-capability-method-map-lifecycle
  "Public NativeCapabilityMethodMap.lifecycle member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-lifecycle target))

(defn native-capability-method-map-media
  "Public NativeCapabilityMethodMap.media member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-media target))

(defn native-capability-method-map-navigation
  "Public NativeCapabilityMethodMap.navigation member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-navigation target))

(defn native-capability-method-map-notifications
  "Public NativeCapabilityMethodMap.notifications member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-notifications target))

(defn native-capability-method-map-permissions
  "Public NativeCapabilityMethodMap.permissions member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-permissions target))

(defn native-capability-method-map-platform
  "Public NativeCapabilityMethodMap.platform member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-platform target))

(defn native-capability-method-map-sharing
  "Public NativeCapabilityMethodMap.sharing member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-sharing target))

(defn native-capability-method-map-window
  "Public NativeCapabilityMethodMap.window member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NativeCapabilityMethodMap target]
  (.-window target))

(defn native-clipboard-content-text
  "Public NativeClipboardContent.text member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeClipboardContent target]
  (.-text target))

(defn native-clipboard-write-parameters-label
  "Public NativeClipboardWriteParameters.label member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeClipboardWriteParameters target]
  (.-label target))

(defn native-clipboard-write-parameters-text
  "Public NativeClipboardWriteParameters.text member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeClipboardWriteParameters target]
  (.-text target))

(defn native-clipboard-write-result-written
  "Public NativeClipboardWriteResult.written member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeClipboardWriteResult target]
  (.-written target))

(defn native-config-bridge
  "Explicit bridge adapter. The global Android bridge is used by default.\n\nType: {(!ng.NativeBridgeAdapter|undefined)}"
  ^js/ng.NativeBridgeAdapter [^js/ng.NativeConfig target]
  (.-bridge target))

(defn native-config-global-name
  "Global bridge property. Defaults to `AngularNative`.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeConfig target]
  (.-globalName target))

(defn native-config-max-message-bytes
  "Maximum serialized request size. Defaults to 256 KiB.\n\nType: {(number|undefined)}"
  ^number [^js/ng.NativeConfig target]
  (.-maxMessageBytes target))

(defn native-config-session
  "Session token injected by a native shell.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeConfig target]
  (.-session target))

(defn native-config-timeout
  "Request timeout in milliseconds. Defaults to 30 seconds.\n\nType: {(number|undefined)}"
  ^number [^js/ng.NativeConfig target]
  (.-timeout target))

(defn native-connectivity-status-connected
  "Public NativeConnectivityStatus.connected member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeConnectivityStatus target]
  (.-connected target))

(defn native-connectivity-status-metered
  "Public NativeConnectivityStatus.metered member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeConnectivityStatus target]
  (.-metered target))

(defn native-connectivity-status-validated
  "Public NativeConnectivityStatus.validated member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeConnectivityStatus target]
  (.-validated target))

(defn native-credential-clear-result-cleared
  "Public NativeCredentialClearResult.cleared member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeCredentialClearResult target]
  (.-cleared target))

(defn native-credential-create-passkey-parameters-request-json
  "Public NativeCredentialCreatePasskeyParameters.requestJson member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCredentialCreatePasskeyParameters target]
  (.-requestJson target))

(defn native-credential-create-passkey-result-created
  "Public NativeCredentialCreatePasskeyResult.created member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeCredentialCreatePasskeyResult target]
  (.-created target))

(defn native-credential-create-passkey-result-type
  "Public NativeCredentialCreatePasskeyResult.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCredentialCreatePasskeyResult target]
  (.-type target))

(defn native-credential-create-password-parameters-id
  "Public NativeCredentialCreatePasswordParameters.id member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCredentialCreatePasswordParameters target]
  (.-id target))

(defn native-credential-create-password-parameters-password
  "Public NativeCredentialCreatePasswordParameters.password member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCredentialCreatePasswordParameters target]
  (.-password target))

(defn native-credential-create-password-result-created
  "Public NativeCredentialCreatePasswordResult.created member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeCredentialCreatePasswordResult target]
  (.-created target))

(defn native-credential-create-password-result-type
  "Public NativeCredentialCreatePasswordResult.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCredentialCreatePasswordResult target]
  (.-type target))

(defn native-credential-get-parameters-passkey-request-json
  "Public NativeCredentialGetParameters.passkeyRequestJson member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeCredentialGetParameters target]
  (.-passkeyRequestJson target))

(defn native-credential-get-parameters-passwords
  "Public NativeCredentialGetParameters.passwords member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.NativeCredentialGetParameters target]
  (.-passwords target))

(defn native-credential-result-type
  "Public NativeCredentialResult.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeCredentialResult target]
  (.-type target))

(defn native-credential-status-available
  "Public NativeCredentialStatus.available member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeCredentialStatus target]
  (.-available target))

(defn native-credential-status-passkeys
  "Public NativeCredentialStatus.passkeys member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeCredentialStatus target]
  (.-passkeys target))

(defn native-credential-status-passwords
  "Public NativeCredentialStatus.passwords member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeCredentialStatus target]
  (.-passwords target))

(defn native-event-message-event
  "Public NativeEventMessage.event member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeEventMessage target]
  (.-event target))

(defn native-event-message-protocol
  "Public NativeEventMessage.protocol member exposed by the AngularTS namespace contract.\n\nType: {(number|undefined)}"
  ^number [^js/ng.NativeEventMessage target]
  (.-protocol target))

(defn native-event-message-target
  "Public NativeEventMessage.target member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeEventMessage target]
  (.-target target))

(defn native-file-descriptor-name
  "Public NativeFileDescriptor.name member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeFileDescriptor target]
  (.-name target))

(defn native-file-descriptor-persisted
  "Public NativeFileDescriptor.persisted member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeFileDescriptor target]
  (.-persisted target))

(defn native-file-descriptor-size
  "Public NativeFileDescriptor.size member exposed by the AngularTS namespace contract.\n\nType: {(null|number)}"
  ^number [^js/ng.NativeFileDescriptor target]
  (.-size target))

(defn native-file-descriptor-type
  "Public NativeFileDescriptor.type member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeFileDescriptor target]
  (.-type target))

(defn native-file-descriptor-uri
  "Public NativeFileDescriptor.uri member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeFileDescriptor target]
  (.-uri target))

(defn native-file-open-parameters-accept
  "Public NativeFileOpenParameters.accept member exposed by the AngularTS namespace contract.\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.NativeFileOpenParameters target]
  (.-accept target))

(defn native-file-open-parameters-multiple
  "Public NativeFileOpenParameters.multiple member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.NativeFileOpenParameters target]
  (.-multiple target))

(defn native-file-open-result-files
  "Public NativeFileOpenResult.files member exposed by the AngularTS namespace contract.\n\nType: {!Array<!ng.NativeFileDescriptor>}"
  ^js/Array [^js/ng.NativeFileOpenResult target]
  (.-files target))

(defn native-file-status-available
  "Public NativeFileStatus.available member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeFileStatus target]
  (.-available target))

(defn native-file-status-content-uris
  "Public NativeFileStatus.contentUris member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeFileStatus target]
  (.-contentUris target))

(defn native-file-status-upload
  "Public NativeFileStatus.upload member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeFileStatus target]
  (.-upload target))

(defn native-file-upload-parameters-field
  "Public NativeFileUploadParameters.field member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeFileUploadParameters target]
  (.-field target))

(defn native-file-upload-parameters-fields
  "Public NativeFileUploadParameters.fields member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, string>|undefined)}"
  ^js/Object [^js/ng.NativeFileUploadParameters target]
  (.-fields target))

(defn native-file-upload-parameters-headers
  "Public NativeFileUploadParameters.headers member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, string>|undefined)}"
  ^js/Object [^js/ng.NativeFileUploadParameters target]
  (.-headers target))

(defn native-file-upload-parameters-name
  "Public NativeFileUploadParameters.name member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeFileUploadParameters target]
  (.-name target))

(defn native-file-upload-parameters-type
  "Public NativeFileUploadParameters.type member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeFileUploadParameters target]
  (.-type target))

(defn native-file-upload-parameters-upload-id
  "Public NativeFileUploadParameters.uploadId member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeFileUploadParameters target]
  (.-uploadId target))

(defn native-file-upload-parameters-uri
  "Public NativeFileUploadParameters.uri member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeFileUploadParameters target]
  (.-uri target))

(defn native-file-upload-parameters-url
  "Public NativeFileUploadParameters.url member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeFileUploadParameters target]
  (.-url target))

(defn native-file-upload-progress-sent
  "Public NativeFileUploadProgress.sent member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeFileUploadProgress target]
  (.-sent target))

(defn native-file-upload-progress-total
  "Public NativeFileUploadProgress.total member exposed by the AngularTS namespace contract.\n\nType: {(null|number)}"
  ^number [^js/ng.NativeFileUploadProgress target]
  (.-total target))

(defn native-file-upload-progress-upload-id
  "Public NativeFileUploadProgress.uploadId member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeFileUploadProgress target]
  (.-uploadId target))

(defn native-file-upload-result-name
  "Public NativeFileUploadResult.name member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeFileUploadResult target]
  (.-name target))

(defn native-file-upload-result-status
  "Public NativeFileUploadResult.status member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeFileUploadResult target]
  (.-status target))

(defn native-file-upload-result-type
  "Public NativeFileUploadResult.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeFileUploadResult target]
  (.-type target))

(defn native-geolocation-position-accuracy
  "Public NativeGeolocationPosition.accuracy member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeGeolocationPosition target]
  (.-accuracy target))

(defn native-geolocation-position-altitude
  "Public NativeGeolocationPosition.altitude member exposed by the AngularTS namespace contract.\n\nType: {(null|number)}"
  ^number [^js/ng.NativeGeolocationPosition target]
  (.-altitude target))

(defn native-geolocation-position-altitude-accuracy
  "Public NativeGeolocationPosition.altitudeAccuracy member exposed by the AngularTS namespace contract.\n\nType: {(null|number)}"
  ^number [^js/ng.NativeGeolocationPosition target]
  (.-altitudeAccuracy target))

(defn native-geolocation-position-heading
  "Public NativeGeolocationPosition.heading member exposed by the AngularTS namespace contract.\n\nType: {(null|number)}"
  ^number [^js/ng.NativeGeolocationPosition target]
  (.-heading target))

(defn native-geolocation-position-latitude
  "Public NativeGeolocationPosition.latitude member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeGeolocationPosition target]
  (.-latitude target))

(defn native-geolocation-position-longitude
  "Public NativeGeolocationPosition.longitude member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeGeolocationPosition target]
  (.-longitude target))

(defn native-geolocation-position-speed
  "Public NativeGeolocationPosition.speed member exposed by the AngularTS namespace contract.\n\nType: {(null|number)}"
  ^number [^js/ng.NativeGeolocationPosition target]
  (.-speed target))

(defn native-geolocation-position-timestamp
  "Public NativeGeolocationPosition.timestamp member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeGeolocationPosition target]
  (.-timestamp target))

(defn native-geolocation-status-accuracy
  "Public NativeGeolocationStatus.accuracy member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeGeolocationStatus target]
  (.-accuracy target))

(defn native-geolocation-status-available
  "Public NativeGeolocationStatus.available member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeGeolocationStatus target]
  (.-available target))

(defn native-geolocation-status-granted
  "Public NativeGeolocationStatus.granted member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeGeolocationStatus target]
  (.-granted target))

(defn native-geolocation-status-permission
  "Public NativeGeolocationStatus.permission member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeGeolocationStatus target]
  (.-permission target))

(defn native-haptic-parameters-style
  "Public NativeHapticParameters.style member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeHapticParameters target]
  (.-style target))

(defn native-haptic-result-performed
  "Public NativeHapticResult.performed member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeHapticResult target]
  (.-performed target))

(defn native-intent-parameters-url
  "Public NativeIntentParameters.url member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeIntentParameters target]
  (.-url target))

(defn native-lifecycle-status-active
  "Public NativeLifecycleStatus.active member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeLifecycleStatus target]
  (.-active target))

(defn native-lifecycle-status-state
  "Public NativeLifecycleStatus.state member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeLifecycleStatus target]
  (.-state target))

(defn native-media-load-parameters-autoplay
  "Public NativeMediaLoadParameters.autoplay member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.NativeMediaLoadParameters target]
  (.-autoplay target))

(defn native-media-load-parameters-url
  "Public NativeMediaLoadParameters.url member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeMediaLoadParameters target]
  (.-url target))

(defn native-media-seek-parameters-position
  "Public NativeMediaSeekParameters.position member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeMediaSeekParameters target]
  (.-position target))

(defn native-media-status-available
  "Public NativeMediaStatus.available member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeMediaStatus target]
  (.-available target))

(defn native-media-status-duration
  "Public NativeMediaStatus.duration member exposed by the AngularTS namespace contract.\n\nType: {(null|number)}"
  ^number [^js/ng.NativeMediaStatus target]
  (.-duration target))

(defn native-media-status-loaded
  "Public NativeMediaStatus.loaded member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeMediaStatus target]
  (.-loaded target))

(defn native-media-status-playing
  "Public NativeMediaStatus.playing member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeMediaStatus target]
  (.-playing target))

(defn native-media-status-position
  "Public NativeMediaStatus.position member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeMediaStatus target]
  (.-position target))

(defn native-media-status-state
  "Public NativeMediaStatus.state member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeMediaStatus target]
  (.-state target))

(defn native-navigation-bridge-change-from
  "Public NativeNavigationBridgeChange.from member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeNavigationBridgeChange target]
  (.-from target))

(defn native-navigation-bridge-change-method
  "Public NativeNavigationBridgeChange.method member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationBridgeChange target]
  (.-method target))

(defn native-navigation-bridge-change-phase
  "Public NativeNavigationBridgeChange.phase member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationBridgeChange target]
  (.-phase target))

(defn native-navigation-bridge-change-source
  "Public NativeNavigationBridgeChange.source member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationBridgeChange target]
  (.-source target))

(defn native-navigation-bridge-change-transaction
  "Public NativeNavigationBridgeChange.transaction member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeNavigationBridgeChange target]
  (.-transaction target))

(defn native-navigation-bridge-change-url
  "Public NativeNavigationBridgeChange.url member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeNavigationBridgeChange target]
  (.-url target))

(defn native-navigation-change-from
  "Public NativeNavigationChange.from member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeNavigationChange target]
  (.-from target))

(defn native-navigation-change-method
  "Public NativeNavigationChange.method member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationChange target]
  (.-method target))

(defn native-navigation-change-phase
  "Public NativeNavigationChange.phase member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationChange target]
  (.-phase target))

(defn native-navigation-change-source
  "Public NativeNavigationChange.source member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationChange target]
  (.-source target))

(defn native-navigation-change-url
  "Public NativeNavigationChange.url member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeNavigationChange target]
  (.-url target))

(defn native-navigation-platform-change-from
  "Public NativeNavigationPlatformChange.from member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeNavigationPlatformChange target]
  (.-from target))

(defn native-navigation-platform-change-method
  "Public NativeNavigationPlatformChange.method member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationPlatformChange target]
  (.-method target))

(defn native-navigation-platform-change-phase
  "Public NativeNavigationPlatformChange.phase member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationPlatformChange target]
  (.-phase target))

(defn native-navigation-platform-change-source
  "Public NativeNavigationPlatformChange.source member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationPlatformChange target]
  (.-source target))

(defn native-navigation-platform-change-url
  "Public NativeNavigationPlatformChange.url member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeNavigationPlatformChange target]
  (.-url target))

(defn native-navigation-pop-result-method
  "Public NativeNavigationPopResult.method member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationPopResult target]
  (.-method target))

(defn native-navigation-pop-result-routed
  "Public NativeNavigationPopResult.routed member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeNavigationPopResult target]
  (.-routed target))

(defn native-navigation-route-parameters-transition
  "Public NativeNavigationRouteParameters.transition member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeNavigationRouteParameters target]
  (.-transition target))

(defn native-navigation-route-parameters-url
  "Public NativeNavigationRouteParameters.url member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationRouteParameters target]
  (.-url target))

(defn native-navigation-route-result-action
  "Public NativeNavigationRouteResult.action member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationRouteResult target]
  (.-action target))

(defn native-navigation-route-result-method
  "Public NativeNavigationRouteResult.method member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationRouteResult target]
  (.-method target))

(defn native-navigation-route-result-phase
  "Public NativeNavigationRouteResult.phase member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationRouteResult target]
  (.-phase target))

(defn native-navigation-route-result-routed
  "Public NativeNavigationRouteResult.routed member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeNavigationRouteResult target]
  (.-routed target))

(defn native-navigation-route-result-transaction
  "Public NativeNavigationRouteResult.transaction member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeNavigationRouteResult target]
  (.-transaction target))

(defn native-navigation-route-result-transition
  "Public NativeNavigationRouteResult.transition member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationRouteResult target]
  (.-transition target))

(defn native-navigation-route-result-url
  "Public NativeNavigationRouteResult.url member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeNavigationRouteResult target]
  (.-url target))

(defn native-navigation-status-can-pop
  "Public NativeNavigationStatus.canPop member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeNavigationStatus target]
  (.-canPop target))

(defn native-navigation-status-location
  "Public NativeNavigationStatus.location member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeNavigationStatus target]
  (.-location target))

(defn native-navigation-status-modal
  "Public NativeNavigationStatus.modal member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeNavigationStatus target]
  (.-modal target))

(defn native-navigation-status-previous-location
  "Public NativeNavigationStatus.previousLocation member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeNavigationStatus target]
  (.-previousLocation target))

(defn native-notification-status-available
  "Public NativeNotificationStatus.available member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeNotificationStatus target]
  (.-available target))

(defn native-notification-status-granted
  "Public NativeNotificationStatus.granted member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeNotificationStatus target]
  (.-granted target))

(defn native-notification-status-permission
  "Public NativeNotificationStatus.permission member exposed by the AngularTS namespace contract.\n\nType: {(null|string)}"
  ^string [^js/ng.NativeNotificationStatus target]
  (.-permission target))

(defn native-open-result-opened
  "Public NativeOpenResult.opened member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeOpenResult target]
  (.-opened target))

(defn native-permission-parameters-permission
  "Public NativePermissionParameters.permission member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativePermissionParameters target]
  (.-permission target))

(defn native-permission-status-can-request
  "Public NativePermissionStatus.canRequest member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativePermissionStatus target]
  (.-canRequest target))

(defn native-permission-status-granted
  "Public NativePermissionStatus.granted member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativePermissionStatus target]
  (.-granted target))

(defn native-permission-status-permission
  "Public NativePermissionStatus.permission member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativePermissionStatus target]
  (.-permission target))

(defn native-platform-status-dark-mode
  "Public NativePlatformStatus.darkMode member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativePlatformStatus target]
  (.-darkMode target))

(defn native-platform-status-package
  "Public NativePlatformStatus.package member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativePlatformStatus target]
  (.-package target))

(defn native-platform-status-platform
  "Public NativePlatformStatus.platform member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativePlatformStatus target]
  (.-platform target))

(defn native-platform-status-sdk
  "Public NativePlatformStatus.sdk member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativePlatformStatus target]
  (.-sdk target))

(defn native-reply-message-id
  "Public NativeReplyMessage.id member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeReplyMessage target]
  (.-id target))

(defn native-reply-message-ok
  "Public NativeReplyMessage.ok member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeReplyMessage target]
  (.-ok target))

(defn native-reply-message-protocol
  "Public NativeReplyMessage.protocol member exposed by the AngularTS namespace contract.\n\nType: {(number|undefined)}"
  ^number [^js/ng.NativeReplyMessage target]
  (.-protocol target))

(defn native-service-available
  "Public NativeService.available member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeService target]
  (.-available target))

(defn native-service-capabilities
  "Public NativeService.capabilities member exposed by the AngularTS namespace contract.\n\nType: {!Object<string, !Array<string>>}"
  ^js/Object [^js/ng.NativeService target]
  (.-capabilities target))

(defn native-service-protocol-version
  "Public NativeService.protocolVersion member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeService target]
  (.-protocolVersion target))

(defn native-share-parameters-text
  "Public NativeShareParameters.text member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeShareParameters target]
  (.-text target))

(defn native-share-parameters-title
  "Public NativeShareParameters.title member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeShareParameters target]
  (.-title target))

(defn native-share-parameters-type
  "Public NativeShareParameters.type member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.NativeShareParameters target]
  (.-type target))

(defn native-window-bounds-bottom
  "Public NativeWindowBounds.bottom member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeWindowBounds target]
  (.-bottom target))

(defn native-window-bounds-left
  "Public NativeWindowBounds.left member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeWindowBounds target]
  (.-left target))

(defn native-window-bounds-right
  "Public NativeWindowBounds.right member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeWindowBounds target]
  (.-right target))

(defn native-window-bounds-top
  "Public NativeWindowBounds.top member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeWindowBounds target]
  (.-top target))

(defn native-window-display-feature-bounds
  "Public NativeWindowDisplayFeature.bounds member exposed by the AngularTS namespace contract.\n\nType: {!ng.NativeWindowBounds}"
  ^js/ng.NativeWindowBounds [^js/ng.NativeWindowDisplayFeature target]
  (.-bounds target))

(defn native-window-display-feature-orientation
  "Public NativeWindowDisplayFeature.orientation member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeWindowDisplayFeature target]
  (.-orientation target))

(defn native-window-display-feature-separating
  "Public NativeWindowDisplayFeature.separating member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NativeWindowDisplayFeature target]
  (.-separating target))

(defn native-window-display-feature-state
  "Public NativeWindowDisplayFeature.state member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeWindowDisplayFeature target]
  (.-state target))

(defn native-window-display-feature-type
  "Public NativeWindowDisplayFeature.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeWindowDisplayFeature target]
  (.-type target))

(defn native-window-insets-bottom
  "Public NativeWindowInsets.bottom member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeWindowInsets target]
  (.-bottom target))

(defn native-window-insets-left
  "Public NativeWindowInsets.left member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeWindowInsets target]
  (.-left target))

(defn native-window-insets-right
  "Public NativeWindowInsets.right member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeWindowInsets target]
  (.-right target))

(defn native-window-insets-top
  "Public NativeWindowInsets.top member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeWindowInsets target]
  (.-top target))

(defn native-window-status-display-features
  "Public NativeWindowStatus.displayFeatures member exposed by the AngularTS namespace contract.\n\nType: {!Array<!ng.NativeWindowDisplayFeature>}"
  ^js/Array [^js/ng.NativeWindowStatus target]
  (.-displayFeatures target))

(defn native-window-status-height
  "Public NativeWindowStatus.height member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeWindowStatus target]
  (.-height target))

(defn native-window-status-height-class
  "Public NativeWindowStatus.heightClass member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeWindowStatus target]
  (.-heightClass target))

(defn native-window-status-orientation
  "Public NativeWindowStatus.orientation member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeWindowStatus target]
  (.-orientation target))

(defn native-window-status-safe-area
  "Public NativeWindowStatus.safeArea member exposed by the AngularTS namespace contract.\n\nType: {!ng.NativeWindowInsets}"
  ^js/ng.NativeWindowInsets [^js/ng.NativeWindowStatus target]
  (.-safeArea target))

(defn native-window-status-width
  "Public NativeWindowStatus.width member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.NativeWindowStatus target]
  (.-width target))

(defn native-window-status-width-class
  "Public NativeWindowStatus.widthClass member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NativeWindowStatus target]
  (.-widthClass target))

(defn ng-model-controller-async-validators
  "Public NgModelController.asyncValidators member exposed by the AngularTS namespace contract.\n\nType: {!Object<string, function((TModel|undefined), (TView|undefined), !ng.ModelValidationContext): !Object>}"
  ^js/Object [^js/ng.NgModelController target]
  (.-asyncValidators target))

(defn ng-model-controller-dirty
  "Public NgModelController.dirty member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NgModelController target]
  (.-dirty target))

(defn ng-model-controller-error
  "Public NgModelController.error member exposed by the AngularTS namespace contract.\n\nType: {!Object<string, boolean>}"
  ^js/Object [^js/ng.NgModelController target]
  (.-error target))

(defn ng-model-controller-formatters
  "Public NgModelController.formatters member exposed by the AngularTS namespace contract.\n\nType: {!Array<function((TModel|undefined)): TView>}"
  ^js/Array [^js/ng.NgModelController target]
  (.-formatters target))

(defn ng-model-controller-invalid
  "Public NgModelController.invalid member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.NgModelController target]
  (.-invalid target))

(defn ng-model-controller-options
  "Public NgModelController.options member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.NgModelController target]
  (.-options target))

(defn ng-model-controller-parsers
  "Public NgModelController.parsers member exposed by the AngularTS namespace contract.\n\nType: {!Array<function(TView): (TModel|undefined)>}"
  ^js/Array [^js/ng.NgModelController target]
  (.-parsers target))

(defn ng-model-controller-pending
  "Public NgModelController.pending member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, boolean>|undefined)}"
  ^js/Object [^js/ng.NgModelController target]
  (.-pending target))

(defn ng-model-controller-pristine
  "Public NgModelController.pristine member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NgModelController target]
  (.-pristine target))

(defn ng-model-controller-touched
  "Public NgModelController.touched member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NgModelController target]
  (.-touched target))

(defn ng-model-controller-untouched
  "Public NgModelController.untouched member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.NgModelController target]
  (.-untouched target))

(defn ng-model-controller-valid
  "Public NgModelController.valid member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.NgModelController target]
  (.-valid target))

(defn ng-model-controller-validation-message
  "Public NgModelController.validationMessage member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NgModelController target]
  (.-validationMessage target))

(defn ng-model-controller-validators
  "Public NgModelController.validators member exposed by the AngularTS namespace contract.\n\nType: {!Object<string, function((TModel|undefined), (TView|undefined)): ?>}"
  ^js/Object [^js/ng.NgModelController target]
  (.-validators target))

(defn ng-model-controller-validity
  "Public NgModelController.validity member exposed by the AngularTS namespace contract.\n\nType: {(!Object|null)}"
  ^js/Object [^js/ng.NgModelController target]
  (.-validity target))

(defn ng-model-controller-view-change-listeners
  "Public NgModelController.viewChangeListeners member exposed by the AngularTS namespace contract.\n\nType: {!Array<function(): void>}"
  ^js/Array [^js/ng.NgModelController target]
  (.-viewChangeListeners target))

(defn ng-module-name
  "Public NgModule.name member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.NgModule target]
  (.-name target))

(defn policy-context-meta
  "Public PolicyContext.meta member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.PolicyContext target]
  (.-meta target))

(defn policy-decision-meta
  "Public PolicyDecision.meta member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.PolicyDecision target]
  (.-meta target))

(defn policy-decision-reason
  "Public PolicyDecision.reason member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.PolicyDecision target]
  (.-reason target))

(defn programmatic-view-context-transclude
  "Transclusion function, when transclusion is enabled.\n\nType: {(!ng.TranscludeFn|undefined)}"
  ^js/ng.TranscludeFn [^js/ng.ProgrammaticViewContext target]
  (.-transclude target))

(defn programmatic-view-properties-is
  "Public ProgrammaticViewProperties.is member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ProgrammaticViewProperties target]
  (.-is target))

(defn realtime-protocol-event-detail-url
  "Public RealtimeProtocolEventDetail.url member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.RealtimeProtocolEventDetail target]
  (.-url target))

(defn realtime-protocol-message-swap
  "Optional swap mode that overrides the directive swap mode for this message.\n\nType: {(string|undefined)}"
  ^string [^js/ng.RealtimeProtocolMessage target]
  (.-swap target))

(defn realtime-protocol-message-target
  "Optional CSS selector that overrides the directive target for this message.\n\nType: {(string|undefined)}"
  ^string [^js/ng.RealtimeProtocolMessage target]
  (.-target target))

(defn rest-cache-policy-context-cache-key
  "Public RestCachePolicyContext.cacheKey member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.RestCachePolicyContext target]
  (.-cacheKey target))

(defn rest-cache-policy-context-collection-url
  "Public RestCachePolicyContext.collectionUrl member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.RestCachePolicyContext target]
  (.-collectionUrl target))

(defn rest-cache-policy-context-meta
  "Public RestCachePolicyContext.meta member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.RestCachePolicyContext target]
  (.-meta target))

(defn rest-cache-policy-context-method
  "Public RestCachePolicyContext.method member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.RestCachePolicyContext target]
  (.-method target))

(defn rest-cache-policy-context-operation
  "Public RestCachePolicyContext.operation member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.RestCachePolicyContext target]
  (.-operation target))

(defn rest-cache-policy-context-options
  "Public RestCachePolicyContext.options member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.RestCachePolicyContext target]
  (.-options target))

(defn rest-cache-policy-context-params
  "Public RestCachePolicyContext.params member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.RestCachePolicyContext target]
  (.-params target))

(defn rest-cache-policy-context-url
  "Public RestCachePolicyContext.url member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.RestCachePolicyContext target]
  (.-url target))

(defn rest-options-backend
  "Optional backend used instead of the default HTTP backend.\n\nType: {(!ng.RestBackend|undefined)}"
  ^js/ng.RestBackend [^js/ng.RestOptions target]
  (.-backend target))

(defn rest-request-collection-url
  "Collection URL used for broad cache invalidation.\n\nType: {(string|undefined)}"
  ^string [^js/ng.RestRequest target]
  (.-collectionUrl target))

(defn rest-request-method
  "Resource operation method.\n\nType: {string}"
  ^string [^js/ng.RestRequest target]
  (.-method target))

(defn rest-request-options
  "Backend-specific request options.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.RestRequest target]
  (.-options target))

(defn rest-request-params
  "URI template and query parameters.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.RestRequest target]
  (.-params target))

(defn rest-request-url
  "Expanded request URL.\n\nType: {string}"
  ^string [^js/ng.RestRequest target]
  (.-url target))

(defn rest-response-config
  "Request configuration that produced this response.\n\nType: {(!ng.HttpRequestConfig|undefined)}"
  ^js/ng.HttpRequestConfig [^js/ng.RestResponse target]
  (.-config target))

(defn rest-response-source
  "Backend that produced the response.\n\nType: {(string|undefined)}"
  ^string [^js/ng.RestResponse target]
  (.-source target))

(defn rest-response-stale
  "Whether the returned cached value may be older than the remote source.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.RestResponse target]
  (.-stale target))

(defn rest-response-status
  "Numeric HTTP status code, or a non-positive value when no HTTP response exists.\n\nType: {(number|undefined)}"
  ^number [^js/ng.RestResponse target]
  (.-status target))

(defn rest-response-status-text
  "Native status text such as `OK` or `Not Found`.\n\nType: {(string|undefined)}"
  ^string [^js/ng.RestResponse target]
  (.-statusText target))

(defn rest-response-transport-status
  "Transport completion status. Useful for distinguishing timeout, abort, and network errors.\n\nType: {(string|undefined)}"
  ^string [^js/ng.RestResponse target]
  (.-transportStatus target))

(defn rest-revalidate-event-key
  "Cache key that was refreshed.\n\nType: {string}"
  ^string [^js/ng.RestRevalidateEvent target]
  (.-key target))

(defn rest-revalidate-event-request
  "Original request.\n\nType: {!ng.RestRequest}"
  ^js/ng.RestRequest [^js/ng.RestRevalidateEvent target]
  (.-request target))

(defn rest-revalidate-event-response
  "Fresh network response.\n\nType: {!ng.RestResponse<T>}"
  ^js/ng.RestResponse [^js/ng.RestRevalidateEvent target]
  (.-response target))

(defn root-scope-service-id
  "Public RootScopeService.id member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.RootScopeService target]
  (.-id target))

(defn root-scope-service-parent
  "Public RootScopeService.parent member exposed by the AngularTS namespace contract.\n\nType: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.RootScopeService target]
  (.-parent target))

(defn root-scope-service-root
  "Public RootScopeService.root member exposed by the AngularTS namespace contract.\n\nType: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.RootScopeService target]
  (.-root target))

(defn root-scope-service-scope-name
  "Public RootScopeService.scopeName member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.RootScopeService target]
  (.-scopeName target))

(defn route-contract-params
  "Public RouteContract.params member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.RouteContract target]
  (.-params target))

(defn route-contract-resolves
  "Public RouteContract.resolves member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.RouteContract target]
  (.-resolves target))

(defn router-config-case-insensitive
  "Public RouterConfig.caseInsensitive member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.RouterConfig target]
  (.-caseInsensitive target))

(defn router-config-param-types
  "Public RouterConfig.paramTypes member exposed by the AngularTS namespace contract.\n\nType: {(!Object<string, !Object>|undefined)}"
  ^js/Object [^js/ng.RouterConfig target]
  (.-paramTypes target))

(defn router-config-prefetch
  "Public RouterConfig.prefetch member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.RouterConfig target]
  (.-prefetch target))

(defn router-config-prefetch-delay
  "Public RouterConfig.prefetchDelay member exposed by the AngularTS namespace contract.\n\nType: {(number|undefined)}"
  ^number [^js/ng.RouterConfig target]
  (.-prefetchDelay target))

(defn router-config-retention
  "Public RouterConfig.retention member exposed by the AngularTS namespace contract.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.RouterConfig target]
  (.-retention target))

(defn router-config-strict
  "Public RouterConfig.strict member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.RouterConfig target]
  (.-strict target))

(defn router-config-view-transitions
  "Public RouterConfig.viewTransitions member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.RouterConfig target]
  (.-viewTransitions target))

(defn router-module-declaration-abstract
  "Abstract state indicator An abstract state can never be directly activated. Use an abstract state to provide inherited properties (url, resolve, data, etc) to children states.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.RouterModuleDeclaration target]
  (.-abstract target))

(defn router-module-declaration-bindings
  "An object which maps `resolve`s to [[component]] `bindings`. When using a [[component]] declaration (`component: 'myComponent'`), each input binding for the component is supplied data from a resolve of the same name, by default. You may supply data from a different resolve name by mapping it here. Each key in this object is the name of one of the component's input bindings. Each value is the name of the resolve that should be provided to that binding. Any component bindings that are omitted from this map get the default behavior of mapping to a resolve of the same name. #### Example: ```js app.router('foo', { resolve: { foo: ['FooService', function(FooService) { return FooService.get(); }], bar: ['BarService', function(BarService) { return BarService.get(); }] }, component: 'Baz', // The component's `baz` binding gets data from the `bar` resolve // The component's `foo` binding gets data from the `foo` resolve (default behavior) bindings: { baz: 'bar' } }); app.component('Baz', { templateUrl: 'baz.html', controller: 'BazController', bindings: { foo: '<', // foo binding baz: '<' // baz binding } }); ```\n\nType: {(!Object<string, string>|undefined)}"
  ^js/Object [^js/ng.RouterModuleDeclaration target]
  (.-bindings target))

(defn router-module-declaration-children
  "Child states owned by this module route tree. Each child is lowered to a normal [[StateDeclaration]] before registration.\n\nType: {(!Array<!ng.RouterModuleDeclaration>|undefined)}"
  ^js/Array [^js/ng.RouterModuleDeclaration target]
  (.-children target))

(defn router-module-declaration-dynamic
  "Marks all the state's parameters as `dynamic`. All parameters on the state will use this value for `dynamic` as a default. Individual parameters may override this default using [[ParamDeclaration.dynamic]] in the [[params]] block. This default applies to all parameters declared on this state.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.RouterModuleDeclaration target]
  (.-dynamic target))

(defn router-module-declaration-name
  "The state name (required) A unique state name, e.g. `\"home\"`, `\"about\"`, `\"contacts\"`. To create a parent/child state use a dot, e.g. `\"about.sales\"`, `\"home.newest\"`. Note: [State] objects require unique names. The name is used like an id.\n\nType: {string}"
  ^string [^js/ng.RouterModuleDeclaration target]
  (.-name target))

(defn router-module-declaration-params
  "Params configuration An object which optionally configures parameters declared in the url, or defines additional non-url parameters. For each parameter being configured, add a [[ParamDeclaration]] keyed to the name of the parameter. #### Example: ```js params: { param1: { type: \"int\", array: true, value: [] }, param2: { value: \"index\" } } ```\n\nType: {(!Object<string, !Object>|undefined)}"
  ^js/Object [^js/ng.RouterModuleDeclaration target]
  (.-params target))

(defn router-module-declaration-policy
  "Declarative state policy metadata consumed by AngularTS framework services. `policy.navigation` is inherited through the state tree and evaluated by the router's security navigation hook before resolves, controllers, or views run. `policy.transition.canExit` is evaluated before exiting states are torn down. `policy.retention` declares keep-alive route subtree behavior and can override router-wide retention defaults.\n\nType: {(!ng.StatePolicyDeclaration|undefined)}"
  ^js/ng.StatePolicyDeclaration [^js/ng.RouterModuleDeclaration target]
  (.-policy target))

(defn router-module-declaration-url
  "The url fragment for the state A URL fragment (with optional parameters) which is used to match the browser location with this state. This fragment will be appended to the parent state's URL in order to build up the overall URL for this state. It may include path parameters, typed parameters, and query parameters.\n\nType: {(string|undefined)}"
  ^string [^js/ng.RouterModuleDeclaration target]
  (.-url target))

(defn router-module-declaration-views
  "Named view declarations for this state. Each key targets an `ng-view`; each value is either a full view declaration or a string shorthand for `{ component: \"componentName\" }`. Examples: ```js views: { mymessages: \"mymessages\", messagelist: { component: \"messageList\" }, \"^.^.messagecontent\": \"message\" } ```\n\nType: {(!Object<string, (!Object|string)>|undefined)}"
  ^js/Object [^js/ng.RouterModuleDeclaration target]
  (.-views target))

(defn router-module-name
  "Public RouterModule.name member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.RouterModule target]
  (.-name target))

(defn scope-element-constructor-inputs
  "Declared DOM attributes/properties that sync into the scope.\n\nType: {(!Object<string, (!ng.WebComponentInputConfig|function((?|undefined)): number|function((?|undefined)): string|function((T|undefined)): boolean|function(?): ?)>|undefined)}"
  ^js/Object [^js/ng.ScopeElementConstructor target]
  (.-inputs target))

(defn scope-element-constructor-isolate
  "Use an isolate child scope instead of inheriting parent properties.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.ScopeElementConstructor target]
  (.-isolate target))

(defn scope-element-constructor-template
  "Template compiled into the host or shadow root.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ScopeElementConstructor target]
  (.-template target))

(defn scope-element-injector
  "Injector used by the AngularTS app that registered this element.\n\nType: {!ng.InjectorService<?>}"
  ^js/ng.InjectorService [^js/ng.ScopeElement target]
  (.-injector target))

(defn scope-element-scope
  "Scope owned by this custom element instance.\n\nType: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.ScopeElement target]
  (.-scope target))

(defn scope-event-current-scope
  "Public ScopeEvent.currentScope member exposed by the AngularTS namespace contract.\n\nType: {(!Object|null)}"
  ^js/Object [^js/ng.ScopeEvent target]
  (.-currentScope target))

(defn scope-event-default-prevented
  "Public ScopeEvent.defaultPrevented member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.ScopeEvent target]
  (.-defaultPrevented target))

(defn scope-event-name
  "Public ScopeEvent.name member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.ScopeEvent target]
  (.-name target))

(defn scope-event-stopped
  "Public ScopeEvent.stopped member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.ScopeEvent target]
  (.-stopped target))

(defn scope-event-target-scope
  "Public ScopeEvent.targetScope member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.ScopeEvent target]
  (.-targetScope target))

(defn scope-id
  "Public Scope.id member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.Scope target]
  (.-id target))

(defn scope-parent
  "Public Scope.parent member exposed by the AngularTS namespace contract.\n\nType: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.Scope target]
  (.-parent target))

(defn scope-root
  "Public Scope.root member exposed by the AngularTS namespace contract.\n\nType: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.Scope target]
  (.-root target))

(defn scope-scope-name
  "Public Scope.scopeName member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.Scope target]
  (.-scopeName target))

(defn scope-service-id
  "Public ScopeService.id member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.ScopeService target]
  (.-id target))

(defn scope-service-parent
  "Public ScopeService.parent member exposed by the AngularTS namespace contract.\n\nType: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.ScopeService target]
  (.-parent target))

(defn scope-service-root
  "Public ScopeService.root member exposed by the AngularTS namespace contract.\n\nType: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.ScopeService target]
  (.-root target))

(defn scope-service-scope-name
  "Public ScopeService.scopeName member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ScopeService target]
  (.-scopeName target))

(defn security-config-allow-insecure-origins
  "HTTP origins explicitly permitted to carry credentials.\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.SecurityConfig target]
  (.-allowInsecureOrigins target))

(defn security-config-credentials
  "Public SecurityConfig.credentials member exposed by the AngularTS namespace contract.\n\nType: {(!ng.SecurityCredentialsConfig|undefined)}"
  ^js/ng.SecurityCredentialsConfig [^js/ng.SecurityConfig target]
  (.-credentials target))

(defn security-config-fallback
  "Public SecurityConfig.fallback member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.SecurityConfig target]
  (.-fallback target))

(defn security-credentials-config-basic
  "Public SecurityCredentialsConfig.basic member exposed by the AngularTS namespace contract.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.SecurityCredentialsConfig target]
  (.-basic target))

(defn security-credentials-config-cookie
  "Public SecurityCredentialsConfig.cookie member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.SecurityCredentialsConfig target]
  (.-cookie target))

(defn security-credentials-config-order
  "Public SecurityCredentialsConfig.order member exposed by the AngularTS namespace contract.\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.SecurityCredentialsConfig target]
  (.-order target))

(defn service-worker-config-auto-register
  "Register automatically when the runtime service is created.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.ServiceWorkerConfig target]
  (.-autoRegister target))

(defn service-worker-config-check-for-updates-on-register
  "Check for an updated worker after registration succeeds.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.ServiceWorkerConfig target]
  (.-checkForUpdatesOnRegister target))

(defn service-worker-message-event-event
  "Native event for callers that need browser-specific fields.\n\nType: {!Object}"
  ^js/Object [^js/ng.ServiceWorkerMessageEvent target]
  (.-event target))

(defn service-worker-post-options-target
  "Worker target for this message.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ServiceWorkerPostOptions target]
  (.-target target))

(defn service-worker-post-options-transfer
  "Transferable objects sent with `postMessage(...)`.\n\nType: {(!Array<!Object>|undefined)}"
  ^js/Array [^js/ng.ServiceWorkerPostOptions target]
  (.-transfer target))

(defn service-worker-registration-state-active
  "State of the active worker, when present.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ServiceWorkerRegistrationState target]
  (.-active target))

(defn service-worker-registration-state-installing
  "State of the installing worker, when present.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ServiceWorkerRegistrationState target]
  (.-installing target))

(defn service-worker-registration-state-registered
  "True when a registration is currently known by the service.\n\nType: {boolean}"
  ^boolean [^js/ng.ServiceWorkerRegistrationState target]
  (.-registered target))

(defn service-worker-registration-state-scope
  "Registration scope, when available.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ServiceWorkerRegistrationState target]
  (.-scope target))

(defn service-worker-registration-state-update-via-cache
  "Update cache policy reported by the browser registration.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ServiceWorkerRegistrationState target]
  (.-updateViaCache target))

(defn service-worker-registration-state-waiting
  "State of the waiting worker, when present.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ServiceWorkerRegistrationState target]
  (.-waiting target))

(defn service-worker-request-options-target
  "Worker target for this message.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ServiceWorkerRequestOptions target]
  (.-target target))

(defn service-worker-request-options-timeout
  "Request timeout in milliseconds.\n\nType: {(number|undefined)}"
  ^number [^js/ng.ServiceWorkerRequestOptions target]
  (.-timeout target))

(defn service-worker-request-options-transfer
  "Transferable objects sent with `postMessage(...)`.\n\nType: {(!Array<!Object>|undefined)}"
  ^js/Array [^js/ng.ServiceWorkerRequestOptions target]
  (.-transfer target))

(defn service-worker-service-controller
  "Current native controller, if the page is controlled.\n\nType: {(!Object|null)}"
  ^js/Object [^js/ng.ServiceWorkerService target]
  (.-controller target))

(defn service-worker-service-registration
  "Latest known native registration.\n\nType: {(!Object|null)}"
  ^js/Object [^js/ng.ServiceWorkerService target]
  (.-registration target))

(defn service-worker-service-registration-state
  "Template-friendly registration snapshot.\n\nType: {!ng.ServiceWorkerRegistrationState}"
  ^js/ng.ServiceWorkerRegistrationState [^js/ng.ServiceWorkerService target]
  (.-registrationState target))

(defn service-worker-service-status
  "Template-facing lifecycle status for the latest service-worker operation.\n\nType: {string}"
  ^string [^js/ng.ServiceWorkerService target]
  (.-status target))

(defn service-worker-service-supported
  "Support flag for templates and guards.\n\nType: {boolean}"
  ^boolean [^js/ng.ServiceWorkerService target]
  (.-supported target))

(defn service-worker-service-update-state
  "Template-friendly update snapshot.\n\nType: {!ng.ServiceWorkerUpdateState}"
  ^js/ng.ServiceWorkerUpdateState [^js/ng.ServiceWorkerService target]
  (.-updateState target))

(defn service-worker-update-state-checking
  "True while an explicit update check is in flight.\n\nType: {boolean}"
  ^boolean [^js/ng.ServiceWorkerUpdateState target]
  (.-checking target))

(defn service-worker-update-state-controller-changed
  "True when the active worker changed during the current page lifetime.\n\nType: {boolean}"
  ^boolean [^js/ng.ServiceWorkerUpdateState target]
  (.-controllerChanged target))

(defn service-worker-update-state-error-code
  "Stable failure code from the last update-related operation.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ServiceWorkerUpdateState target]
  (.-errorCode target))

(defn service-worker-update-state-last-checked-at
  "Last successful update-check time in epoch milliseconds.\n\nType: {(number|undefined)}"
  ^number [^js/ng.ServiceWorkerUpdateState target]
  (.-lastCheckedAt target))

(defn service-worker-update-state-phase
  "Latest observed service worker lifecycle phase.\n\nType: {(string|undefined)}"
  ^string [^js/ng.ServiceWorkerUpdateState target]
  (.-phase target))

(defn service-worker-update-state-registration
  "Registration associated with the latest update event.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.ServiceWorkerUpdateState target]
  (.-registration target))

(defn service-worker-update-state-waiting
  "True when a waiting worker has been discovered.\n\nType: {boolean}"
  ^boolean [^js/ng.ServiceWorkerUpdateState target]
  (.-waiting target))

(defn service-worker-update-state-worker
  "Worker associated with the latest update event.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.ServiceWorkerUpdateState target]
  (.-worker target))

(defn sse-config-event-types
  "Additional EventSource event names to subscribe to\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.SseConfig target]
  (.-eventTypes target))

(defn sse-config-heartbeat-timeout
  "Timeout in milliseconds to detect heartbeat inactivity\n\nType: {(number|undefined)}"
  ^number [^js/ng.SseConfig target]
  (.-heartbeatTimeout target))

(defn sse-config-max-retries
  "Maximum number of reconnect attempts\n\nType: {(number|undefined)}"
  ^number [^js/ng.SseConfig target]
  (.-maxRetries target))

(defn sse-config-params
  "Optional query parameters appended to the URL\n\nType: {(!Object<string, ?>|undefined)}"
  ^js/Object [^js/ng.SseConfig target]
  (.-params target))

(defn sse-config-retry-delay
  "Delay between reconnect attempts in milliseconds\n\nType: {(number|undefined)}"
  ^number [^js/ng.SseConfig target]
  (.-retryDelay target))

(defn sse-config-with-credentials
  "Include cookies/credentials when connecting\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.SseConfig target]
  (.-withCredentials target))

(defn state-declaration-abstract
  "Abstract state indicator An abstract state can never be directly activated. Use an abstract state to provide inherited properties (url, resolve, data, etc) to children states.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.StateDeclaration target]
  (.-abstract target))

(defn state-declaration-bindings
  "An object which maps `resolve`s to [[component]] `bindings`. When using a [[component]] declaration (`component: 'myComponent'`), each input binding for the component is supplied data from a resolve of the same name, by default. You may supply data from a different resolve name by mapping it here. Each key in this object is the name of one of the component's input bindings. Each value is the name of the resolve that should be provided to that binding. Any component bindings that are omitted from this map get the default behavior of mapping to a resolve of the same name. #### Example: ```js app.router('foo', { resolve: { foo: ['FooService', function(FooService) { return FooService.get(); }], bar: ['BarService', function(BarService) { return BarService.get(); }] }, component: 'Baz', // The component's `baz` binding gets data from the `bar` resolve // The component's `foo` binding gets data from the `foo` resolve (default behavior) bindings: { baz: 'bar' } }); app.component('Baz', { templateUrl: 'baz.html', controller: 'BazController', bindings: { foo: '<', // foo binding baz: '<' // baz binding } }); ```\n\nType: {(!Object<string, string>|undefined)}"
  ^js/Object [^js/ng.StateDeclaration target]
  (.-bindings target))

(defn state-declaration-dynamic
  "Marks all the state's parameters as `dynamic`. All parameters on the state will use this value for `dynamic` as a default. Individual parameters may override this default using [[ParamDeclaration.dynamic]] in the [[params]] block. This default applies to all parameters declared on this state.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.StateDeclaration target]
  (.-dynamic target))

(defn state-declaration-name
  "The state name (required) A unique state name, e.g. `\"home\"`, `\"about\"`, `\"contacts\"`. To create a parent/child state use a dot, e.g. `\"about.sales\"`, `\"home.newest\"`. Note: [State] objects require unique names. The name is used like an id.\n\nType: {string}"
  ^string [^js/ng.StateDeclaration target]
  (.-name target))

(defn state-declaration-params
  "Params configuration An object which optionally configures parameters declared in the url, or defines additional non-url parameters. For each parameter being configured, add a [[ParamDeclaration]] keyed to the name of the parameter. #### Example: ```js params: { param1: { type: \"int\", array: true, value: [] }, param2: { value: \"index\" } } ```\n\nType: {(!Object<string, !Object>|undefined)}"
  ^js/Object [^js/ng.StateDeclaration target]
  (.-params target))

(defn state-declaration-policy
  "Declarative state policy metadata consumed by AngularTS framework services. `policy.navigation` is inherited through the state tree and evaluated by the router's security navigation hook before resolves, controllers, or views run. `policy.transition.canExit` is evaluated before exiting states are torn down. `policy.retention` declares keep-alive route subtree behavior and can override router-wide retention defaults.\n\nType: {(!ng.StatePolicyDeclaration|undefined)}"
  ^js/ng.StatePolicyDeclaration [^js/ng.StateDeclaration target]
  (.-policy target))

(defn state-declaration-url
  "The url fragment for the state A URL fragment (with optional parameters) which is used to match the browser location with this state. This fragment will be appended to the parent state's URL in order to build up the overall URL for this state. It may include path parameters, typed parameters, and query parameters.\n\nType: {(string|undefined)}"
  ^string [^js/ng.StateDeclaration target]
  (.-url target))

(defn state-declaration-views
  "Named view declarations for this state. Each key targets an `ng-view`; each value is either a full view declaration or a string shorthand for `{ component: \"componentName\" }`. Examples: ```js views: { mymessages: \"mymessages\", messagelist: { component: \"messageList\" }, \"^.^.messagecontent\": \"message\" } ```\n\nType: {(!Object<string, (!Object|string)>|undefined)}"
  ^js/Object [^js/ng.StateDeclaration target]
  (.-views target))

(defn state-policy-declaration-navigation
  "Public StatePolicyDeclaration.navigation member exposed by the AngularTS namespace contract.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.StatePolicyDeclaration target]
  (.-navigation target))

(defn state-policy-declaration-retention
  "Public StatePolicyDeclaration.retention member exposed by the AngularTS namespace contract.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.StatePolicyDeclaration target]
  (.-retention target))

(defn state-policy-declaration-transition
  "Public StatePolicyDeclaration.transition member exposed by the AngularTS namespace contract.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.StatePolicyDeclaration target]
  (.-transition target))

(defn state-service-current
  "The current state declaration, when navigation has selected one.\n\nType: {(!ng.StateDeclaration|undefined)}"
  ^js/ng.StateDeclaration [^js/ng.StateService target]
  (.-current target))

(defn state-service-params
  "The latest successful state parameters.\n\nType: {!Object<string, ?>}"
  ^js/Object [^js/ng.StateService target]
  (.-params target))

(defn template-request-options-signal
  "Cancels this consumer without cancelling other consumers of the same URL.\n\nType: {(!AbortSignal|undefined)}"
  ^js/AbortSignal [^js/ng.TemplateRequestOptions target]
  (.-signal target))

(defn transition-id
  "Public Transition.id member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.Transition target]
  (.-id target))

(defn transition-promise
  "Public Transition.promise member exposed by the AngularTS namespace contract.\n\nType: {!Promise<!ng.StateDeclaration>}"
  ^js/Promise [^js/ng.Transition target]
  (.-promise target))

(defn transition-success
  "Public Transition.success member exposed by the AngularTS namespace contract.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.Transition target]
  (.-success target))

(defn wasm-binding-disposed
  "Public WasmBinding.disposed member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.WasmBinding target]
  (.-disposed target))

(defn wasm-binding-name
  "Public WasmBinding.name member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WasmBinding target]
  (.-name target))

(defn wasm-binding-options-initial
  "Deliver each watched path's current value when binding. Defaults to `true`.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.WasmBindingOptions target]
  (.-initial target))

(defn wasm-binding-options-name
  "Stable name exposed to the guest.\n\nType: {(string|undefined)}"
  ^string [^js/ng.WasmBindingOptions target]
  (.-name target))

(defn wasm-binding-options-watch
  "Reactive paths delivered to the guest's update callback.\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.WasmBindingOptions target]
  (.-watch target))

(defn wasm-binding-target
  "Public WasmBinding.target member exposed by the AngularTS namespace contract.\n\nType: {TTarget}"
  ^js/ng.Scope [^js/ng.WasmBinding target]
  (.-target target))

(defn wasm-compile-options-builtins
  "Native WebAssembly builtin modules enabled while compiling.\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.WasmCompileOptions target]
  (.-builtins target))

(defn wasm-compile-options-imported-string-constants
  "Native module name used for imported global string constants.\n\nType: {(string|undefined)}"
  ^string [^js/ng.WasmCompileOptions target]
  (.-importedStringConstants target))

(defn wasm-error-code
  "Public WasmError.code member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WasmError target]
  (.-code target))

(defn wasm-error-stage
  "Public WasmError.stage member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.WasmError target]
  (.-stage target))

(defn wasm-load-options-compile
  "Standard options forwarded to WebAssembly compilation.\n\nType: {(!ng.WasmCompileOptions|undefined)}"
  ^js/ng.WasmCompileOptions [^js/ng.WasmLoadOptions target]
  (.-compile target))

(defn wasm-load-options-diagnostics
  "Publish lifecycle timing entries through the browser Performance API.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.WasmLoadOptions target]
  (.-diagnostics target))

(defn wasm-load-options-imports
  "Imports supplied in addition to the AngularTS reactive ABI.\n\nType: {(!Object<string, !Object<string, (!Object|number)>>|undefined)}"
  ^js/Object [^js/ng.WasmLoadOptions target]
  (.-imports target))

(defn wasm-resource-disposed
  "Public WasmResource.disposed member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.WasmResource target]
  (.-disposed target))

(defn wasm-resource-error
  "Public WasmResource.error member exposed by the AngularTS namespace contract.\n\nType: {(!ng.WasmError|undefined)}"
  ^js/ng.WasmError [^js/ng.WasmResource target]
  (.-error target))

(defn wasm-resource-instance
  "Public WasmResource.instance member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.WasmResource target]
  (.-instance target))

(defn wasm-resource-module
  "Public WasmResource.module member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.WasmResource target]
  (.-module target))

(defn wasm-resource-ready
  "Public WasmResource.ready member exposed by the AngularTS namespace contract.\n\nType: {!Promise<!ng.WasmResource<TExports>>}"
  ^js/Promise [^js/ng.WasmResource target]
  (.-ready target))

(defn wasm-resource-status
  "Public WasmResource.status member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WasmResource target]
  (.-status target))

(defn wasm-target-id
  "Public WasmTarget.id member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.WasmTarget target]
  (.-id target))

(defn wasm-target-parent
  "Public WasmTarget.parent member exposed by the AngularTS namespace contract.\n\nType: {(!ng.Scope|undefined)}"
  ^js/ng.Scope [^js/ng.WasmTarget target]
  (.-parent target))

(defn wasm-target-root
  "Public WasmTarget.root member exposed by the AngularTS namespace contract.\n\nType: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.WasmTarget target]
  (.-root target))

(defn wasm-target-scope-name
  "Public WasmTarget.scopeName member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.WasmTarget target]
  (.-scopeName target))

(defn web-component-config-defaults
  "Defaults merged into every `appComponent(...)` declaration.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.WebComponentConfig target]
  (.-defaults target))

(defn web-component-context-host
  "Custom element host.\n\nType: {!HTMLElement}"
  ^js/HTMLElement [^js/ng.WebComponentContext target]
  (.-host target))

(defn web-component-context-injector
  "Injector used by the AngularTS app that registered the element.\n\nType: {!ng.InjectorService<?>}"
  ^js/ng.InjectorService [^js/ng.WebComponentContext target]
  (.-injector target))

(defn web-component-context-scope
  "Scope owned by the custom element.\n\nType: {!ng.Scope}"
  ^js/ng.Scope [^js/ng.WebComponentContext target]
  (.-scope target))

(defn web-component-context-shadow-root
  "Shadow root when `shadow` is enabled.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.WebComponentContext target]
  (.-shadowRoot target))

(defn web-component-input-config-attribute
  "Attribute name. Defaults to the kebab-case property name.\n\nType: {(string|undefined)}"
  ^string [^js/ng.WebComponentInputConfig target]
  (.-attribute target))

(defn web-component-input-config-reflect
  "Reflect property writes back to the DOM attribute.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.WebComponentInputConfig target]
  (.-reflect target))

(defn web-socket-config-event-types
  "Additional EventSource event names to subscribe to\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.WebSocketConfig target]
  (.-eventTypes target))

(defn web-socket-config-heartbeat-timeout
  "Timeout in milliseconds to detect heartbeat inactivity\n\nType: {(number|undefined)}"
  ^number [^js/ng.WebSocketConfig target]
  (.-heartbeatTimeout target))

(defn web-socket-config-max-retries
  "Maximum number of reconnect attempts\n\nType: {(number|undefined)}"
  ^number [^js/ng.WebSocketConfig target]
  (.-maxRetries target))

(defn web-socket-config-protocols
  "Optional WebSocket subprotocols\n\nType: {(!Array<string>|undefined)}"
  ^js/Array [^js/ng.WebSocketConfig target]
  (.-protocols target))

(defn web-socket-config-retry-delay
  "Delay between reconnect attempts in milliseconds\n\nType: {(number|undefined)}"
  ^number [^js/ng.WebSocketConfig target]
  (.-retryDelay target))

(defn web-transport-config-max-retries
  "Maximum reconnect attempts before `closed` settles. Defaults to no limit.\n\nType: {(number|undefined)}"
  ^number [^js/ng.WebTransportConfig target]
  (.-maxRetries target))

(defn web-transport-config-reconnect
  "Reopen the native WebTransport session when it closes unexpectedly.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.WebTransportConfig target]
  (.-reconnect target))

(defn web-transport-connection-closed
  "Resolves or rejects when the managed connection closes permanently.\n\nType: {!Promise<void>}"
  ^js/Promise [^js/ng.WebTransportConnection target]
  (.-closed target))

(defn web-transport-connection-ready
  "Resolves after the current native WebTransport session is ready.\n\nType: {!Promise<!ng.WebTransportConnection>}"
  ^js/Promise [^js/ng.WebTransportConnection target]
  (.-ready target))

(defn web-transport-connection-transport
  "Current browser-native WebTransport instance. Replaced after reconnects.\n\nType: {!Object}"
  ^js/Object [^js/ng.WebTransportConnection target]
  (.-transport target))

(defn web-transport-datagram-event-data
  "Raw bytes received from the browser WebTransport datagram stream.\n\nType: {!Object}"
  ^js/Object [^js/ng.WebTransportDatagramEvent target]
  (.-data target))

(defn web-transport-reconnect-event-attempt
  "One-based reconnect attempt count for this connection.\n\nType: {number}"
  ^number [^js/ng.WebTransportReconnectEvent target]
  (.-attempt target))

(defn web-transport-reconnect-event-connection
  "Stable managed connection whose native `transport` was reopened.\n\nType: {!ng.WebTransportConnection}"
  ^js/ng.WebTransportConnection [^js/ng.WebTransportReconnectEvent target]
  (.-connection target))

(defn web-transport-reconnect-event-url
  "URL used to open the replacement WebTransport session.\n\nType: {string}"
  ^string [^js/ng.WebTransportReconnectEvent target]
  (.-url target))

(defn window-service-angular
  "Public WindowService.angular member exposed by the AngularTS namespace contract.\n\nType: {!ng.Angular}"
  ^js/ng.Angular [^js/ng.WindowService target]
  (.-angular target))

(defn worker-config-max-restarts
  "Maximum automatic restarts. Defaults to 3.\n\nType: {(number|undefined)}"
  ^number [^js/ng.WorkerConfig target]
  (.-maxRestarts target))

(defn worker-config-restart
  "Restart the worker after a native runtime error. Automatic restart is disabled by default.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.WorkerConfig target]
  (.-restart target))

(defn worker-config-restart-delay
  "Base restart delay. Exponential backoff is capped at 30s.\n\nType: {(number|undefined)}"
  ^number [^js/ng.WorkerConfig target]
  (.-restartDelay target))

(defn worker-error-code
  "Public WorkerError.code member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkerError target]
  (.-code target))

(defn worker-error-event
  "Public WorkerError.event member exposed by the AngularTS namespace contract.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.WorkerError target]
  (.-event target))

(defn worker-handle-error
  "Latest managed failure, retained across worker replacement.\n\nType: {(!ng.WorkerError|undefined)}"
  ^js/ng.WorkerError [^js/ng.WorkerHandle target]
  (.-error target))

(defn worker-handle-restart-count
  "Number of explicit or automatic worker restarts.\n\nType: {number}"
  ^number [^js/ng.WorkerHandle target]
  (.-restartCount target))

(defn worker-handle-status
  "Current managed lifecycle state.\n\nType: {string}"
  ^string [^js/ng.WorkerHandle target]
  (.-status target))

(defn worker-model-message-channel
  "Public WorkerModelMessage.channel member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkerModelMessage target]
  (.-channel target))

(defn worker-model-message-type
  "Public WorkerModelMessage.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkerModelMessage target]
  (.-type target))

(defn worker-request-id
  "Public WorkerRequest.id member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkerRequest target]
  (.-id target))

(defn worker-request-options-signal
  "Abort the request without terminating the worker.\n\nType: {(!AbortSignal|undefined)}"
  ^js/AbortSignal [^js/ng.WorkerRequestOptions target]
  (.-signal target))

(defn worker-request-options-timeout
  "Reject the request after this many milliseconds. Defaults to 30 seconds.\n\nType: {(number|undefined)}"
  ^number [^js/ng.WorkerRequestOptions target]
  (.-timeout target))

(defn worker-request-options-transfer
  "Transfer ownership of values contained by the request payload.\n\nType: {(!Array<!Object>|undefined)}"
  ^js/Array [^js/ng.WorkerRequestOptions target]
  (.-transfer target))

(defn worker-request-type
  "Public WorkerRequest.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkerRequest target]
  (.-type target))

(defn worker-response-id
  "Public WorkerResponse.id member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkerResponse target]
  (.-id target))

(defn worker-response-ok
  "Public WorkerResponse.ok member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.WorkerResponse target]
  (.-ok target))

(defn worker-response-type
  "Public WorkerResponse.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkerResponse target]
  (.-type target))

(defn workflow-command-context-command
  "Public WorkflowCommandContext.command member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkflowCommandContext target]
  (.-command target))

(defn workflow-command-context-data
  "Public WorkflowCommandContext.data member exposed by the AngularTS namespace contract.\n\nType: {!Object}"
  ^js/Object [^js/ng.WorkflowCommandContext target]
  (.-data target))

(defn workflow-command-context-signal
  "Public WorkflowCommandContext.signal member exposed by the AngularTS namespace contract.\n\nType: {!AbortSignal}"
  ^js/AbortSignal [^js/ng.WorkflowCommandContext target]
  (.-signal target))

(defn workflow-command-definition-command-timeout
  "Public WorkflowCommandDefinition.commandTimeout member exposed by the AngularTS namespace contract.\n\nType: {(number|undefined)}"
  ^number [^js/ng.WorkflowCommandDefinition target]
  (.-commandTimeout target))

(defn workflow-command-definition-concurrency
  "Public WorkflowCommandDefinition.concurrency member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.WorkflowCommandDefinition target]
  (.-concurrency target))

(defn workflow-command-definition-retry
  "Public WorkflowCommandDefinition.retry member exposed by the AngularTS namespace contract.\n\nType: {(number|undefined)}"
  ^number [^js/ng.WorkflowCommandDefinition target]
  (.-retry target))

(defn workflow-contract-state
  "Public WorkflowContract.state member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkflowContract target]
  (.-state target))

(defn workflow-diagnostics
  "Public Workflow.diagnostics member exposed by the AngularTS namespace contract.\n\nType: {!Array<!Object>}"
  ^js/Array [^js/ng.Workflow target]
  (.-diagnostics target))

(defn workflow-history
  "Public Workflow.history member exposed by the AngularTS namespace contract.\n\nType: {!Array<!Object>}"
  ^js/Array [^js/ng.Workflow target]
  (.-history target))

(defn workflow-id
  "Public Workflow.id member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.Workflow target]
  (.-id target))

(defn workflow-result-diagnostics
  "Public WorkflowResult.diagnostics member exposed by the AngularTS namespace contract.\n\nType: {(!Array<!Object>|undefined)}"
  ^js/Array [^js/ng.WorkflowResult target]
  (.-diagnostics target))

(defn workflow-result-ok
  "Public WorkflowResult.ok member exposed by the AngularTS namespace contract.\n\nType: {boolean}"
  ^boolean [^js/ng.WorkflowResult target]
  (.-ok target))

(defn workflow-result-status
  "Public WorkflowResult.status member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkflowResult target]
  (.-status target))

(defn workflow-snapshot-diagnostics
  "Public WorkflowSnapshot.diagnostics member exposed by the AngularTS namespace contract.\n\nType: {!Array<!Object>}"
  ^js/Array [^js/ng.WorkflowSnapshot target]
  (.-diagnostics target))

(defn workflow-snapshot-history
  "Public WorkflowSnapshot.history member exposed by the AngularTS namespace contract.\n\nType: {!Array<!Object>}"
  ^js/Array [^js/ng.WorkflowSnapshot target]
  (.-history target))

(defn workflow-snapshot-id
  "Public WorkflowSnapshot.id member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkflowSnapshot target]
  (.-id target))

(defn workflow-snapshot-version
  "Public WorkflowSnapshot.version member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.WorkflowSnapshot target]
  (.-version target))

(defn workflow-supervisor-config-auto-persist
  "Persist a fresh supervisor snapshot after each completed command.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.WorkflowSupervisorConfig target]
  (.-autoPersist target))

(defn workflow-supervisor-config-auto-recover
  "Restore persisted state and retry recoverable commands on startup.\n\nType: {(boolean|undefined)}"
  ^boolean [^js/ng.WorkflowSupervisorConfig target]
  (.-autoRecover target))

(defn workflow-supervisor-config-id
  "Public WorkflowSupervisorConfig.id member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkflowSupervisorConfig target]
  (.-id target))

(defn workflow-supervisor-diagnostics
  "Public WorkflowSupervisor.diagnostics member exposed by the AngularTS namespace contract.\n\nType: {!Array<!Object>}"
  ^js/Array [^js/ng.WorkflowSupervisor target]
  (.-diagnostics target))

(defn workflow-supervisor-id
  "Public WorkflowSupervisor.id member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkflowSupervisor target]
  (.-id target))

(defn workflow-supervisor-persistence-config-database
  "Public WorkflowSupervisorPersistenceConfig.database member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.WorkflowSupervisorPersistenceConfig target]
  (.-database target))

(defn workflow-supervisor-persistence-config-indexed-db
  "Public WorkflowSupervisorPersistenceConfig.indexedDB member exposed by the AngularTS namespace contract.\n\nType: {(!Object|undefined)}"
  ^js/Object [^js/ng.WorkflowSupervisorPersistenceConfig target]
  (.-indexedDB target))

(defn workflow-supervisor-persistence-config-store
  "Public WorkflowSupervisorPersistenceConfig.store member exposed by the AngularTS namespace contract.\n\nType: {(string|undefined)}"
  ^string [^js/ng.WorkflowSupervisorPersistenceConfig target]
  (.-store target))

(defn workflow-supervisor-persistence-config-type
  "Public WorkflowSupervisorPersistenceConfig.type member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkflowSupervisorPersistenceConfig target]
  (.-type target))

(defn workflow-supervisor-persistence-config-version
  "Public WorkflowSupervisorPersistenceConfig.version member exposed by the AngularTS namespace contract.\n\nType: {(number|undefined)}"
  ^number [^js/ng.WorkflowSupervisorPersistenceConfig target]
  (.-version target))

(defn workflow-supervisor-ready
  "Public WorkflowSupervisor.ready member exposed by the AngularTS namespace contract.\n\nType: {!Promise<(!ng.WorkflowSupervisorSnapshot<!Object<string, ?>>|undefined)>}"
  ^js/Promise [^js/ng.WorkflowSupervisor target]
  (.-ready target))

(defn workflow-supervisor-snapshot-diagnostics
  "Public WorkflowSupervisorSnapshot.diagnostics member exposed by the AngularTS namespace contract.\n\nType: {!Array<!Object>}"
  ^js/Array [^js/ng.WorkflowSupervisorSnapshot target]
  (.-diagnostics target))

(defn workflow-supervisor-snapshot-id
  "Public WorkflowSupervisorSnapshot.id member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkflowSupervisorSnapshot target]
  (.-id target))

(defn workflow-supervisor-snapshot-status
  "Public WorkflowSupervisorSnapshot.status member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkflowSupervisorSnapshot target]
  (.-status target))

(defn workflow-supervisor-snapshot-updated-at
  "Public WorkflowSupervisorSnapshot.updatedAt member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.WorkflowSupervisorSnapshot target]
  (.-updatedAt target))

(defn workflow-supervisor-snapshot-version
  "Public WorkflowSupervisorSnapshot.version member exposed by the AngularTS namespace contract.\n\nType: {number}"
  ^number [^js/ng.WorkflowSupervisorSnapshot target]
  (.-version target))

(defn workflow-supervisor-status
  "Public WorkflowSupervisor.status member exposed by the AngularTS namespace contract.\n\nType: {string}"
  ^string [^js/ng.WorkflowSupervisor target]
  (.-status target))

(defn create-module
  "Create or replace an AngularTS module."
  (^js/ng.NgModule [^string name]
   (.createModule angular name #js []))
  (^js/ng.NgModule [^string name requires]
   (.createModule angular name (to-array requires))))

(defn get-module
  "Retrieve an AngularTS module."
  ^js/ng.NgModule [^string name]
  (.getModule angular name))

(defn get-model
  "Lazily retrieve a shared reactive model after the runtime is initialized."
  ^js/ng.Model [^string name]
  (.getModel angular name))

(defn controller
  "Register an annotated controller or annotate a controller factory from a ClojureScript dependency collection."
  (^js/ng.NgModule [^js/ng.NgModule ng-module ^string name ^js/ng.Injectable controller-factory]
   (ng-module-controller ng-module name controller-factory))
  (^js/ng.NgModule [^js/ng.NgModule ng-module ^string name deps controller-factory]
   (ng-module-controller ng-module name (injectable deps controller-factory))))

(defn directive
  "Strict convenience wrapper for ng.NgModule.prototype.directive."
  ^js/ng.NgModule [^js/ng.NgModule ng-module ^string name ^js/ng.DirectiveFactory directive-factory]
  (ng-module-directive ng-module name directive-factory))

(defn publish
  "Strict convenience wrapper for ng.EventBusService.prototype.publish."
  (^boolean [^js/ng.EventBusService event-bus ^string topic]
   (event-bus-service-publish event-bus topic))
  (^boolean [^js/ng.EventBusService event-bus ^string topic value]
   (event-bus-service-publish event-bus topic value))
  (^boolean [^js/ng.EventBusService event-bus ^string topic value extra]
   (event-bus-service-publish event-bus topic value extra)))
