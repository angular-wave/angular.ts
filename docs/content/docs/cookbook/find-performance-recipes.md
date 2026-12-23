---
title: Find a performance recipe
description:
  Reduce requests, rendering, transfer, and main-thread work after measuring
weight: 85
---

## Reduce network work

| Problem                             | Recipe                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| Avoid repeated unchanged reads      | [Cache reference data](/docs/cookbook/cached-reference-data/)        |
| Use HTTP validators                 | [Revalidate with ETag](/docs/cookbook/conditional-cache/)            |
| Delay, throttle, or cancel requests | [Control repeated requests](/docs/cookbook/control-repeat-requests/) |
| Prefetch before a click             | [Prefetch a result](/docs/cookbook/server-data/)                     |

## Reduce rendering work

| Problem                     | Recipe                                                                        |
| --------------------------- | ----------------------------------------------------------------------------- |
| Page a large collection     | [Paginate on the server](/docs/cookbook/server-pagination/)   |
| Load more near the viewport | [Build infinite scrolling](/docs/cookbook/infinite-scroll/)   |
| React to visibility         | [Use viewport observation](/docs/cookbook/advanced-viewport/) |
| Keep simple reference data  | [Use caching](/docs/cookbook/caching/)                        |

## Move specialized work

| Problem                                | Recipe                                                                 |
| -------------------------------------- | ---------------------------------------------------------------------- |
| Receive incremental server changes     | [Use server-sent events](/docs/cookbook/advanced-sse/) |
| Move CPU work off the main thread      | [Use a worker](/docs/cookbook/advanced-worker/)        |
| Run measured native computation        | [Use WebAssembly](/docs/cookbook/advanced-wasm/)       |
| Move slow server work out of a request | [Run a background job](/docs/cookbook/background-job/) |

## Reduce shipped JavaScript

| Problem                                       | Recipe                                                                                        |
| --------------------------------------------- | --------------------------------------------------------------------------------------------- |
| The measured runtime contains unused features | [Build a smaller production runtime](/docs/cookbook/optimized-runtime-build/) |
