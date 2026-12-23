---
title: Find an operations recipe
description: Trace failures, survive outages, control rollout, and explain sensitive changes
weight: 88
---

## Diagnose a request

| Problem | Recipe |
| ------- | ------ |
| Follow element, scope, request, and DOM | [Debug an HTTP interaction](/docs/cookbook/debug-http-interaction/) |
| Connect an error to server logs | [Show a request ID](/docs/cookbook/request-id/) |
| Keep credentials out of telemetry | [Redact secrets](/docs/cookbook/secret-redaction/) |
| Check a whole feature | [Run the shipping check](/docs/cookbook/ship-interaction/) |

## Operate degraded systems

| Problem | Recipe |
| ------- | ------ |
| Tell users when to retry | [Handle rate limits](/docs/cookbook/rate-limit/) |
| Move long work to a worker process | [Run a background job](/docs/cookbook/background-job/) |
| Serve a planned outage | [Return maintenance mode](/docs/cookbook/maintenance-mode/) |

## Change production safely

| Problem | Recipe |
| ------- | ------ |
| Deliver a rollout decision | [Use server feature flags](/docs/cookbook/feature-flag/) |
| Explain a sensitive state change | [Record an audit trail](/docs/cookbook/audit-trail/) |
| Support mixed release versions | [Roll contracts out compatibly](/docs/cookbook/compatible-rollout/) |
