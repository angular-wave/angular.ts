---
title: Find an HTTP recipe
description: Choose statuses, bodies, caching, retries, fragments, and origin policy
weight: 82
---

## Define the response first

| Problem | Recipe |
| ------- | ------ |
| Choose status, body, and content type | [Design an HTTP response](/docs/cookbook/http-response-contracts/) |
| Keep error bodies predictable | [Use an error envelope](/docs/cookbook/error-envelope/) |
| Return a page or a fragment | [Negotiate content explicitly](/docs/cookbook/content-negotiation/) |
| Swap trusted server markup | [Replace a region with server HTML](/docs/cookbook/safe-html-fragment/) |

## Control requests

| Problem | Recipe |
| ------- | ------ |
| Recover from a failed read | [Offer manual retry](/docs/cookbook/retry-failed-read/) |
| Stop duplicate or stale requests | [Control repeated requests](/docs/cookbook/control-repeat-requests/) |
| Respect a server limit | [Handle rate limiting](/docs/cookbook/rate-limit/) |
| Move slow work out of the request | [Run a background job](/docs/cookbook/background-job/) |
| Avoid retransferring unchanged data | [Revalidate with ETag](/docs/cookbook/conditional-cache/) |
| Stream a generated file to disk | [Use a browser download](/docs/cookbook/download-file/) |

## Handle deployment boundaries

| Problem | Recipe |
| ------- | ------ |
| Call JSON services | [Use REST services](/docs/cookbook/rest/) |
| Serve a temporary outage | [Return maintenance mode](/docs/cookbook/maintenance-mode/) |
| Call another origin | [Configure cross-origin access](/docs/cookbook/cross-origin-request/) |
