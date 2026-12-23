---
title: Find a data correctness recipe
description: Preserve identity, precision, concurrency, validation, and audit history
weight: 86
---

## Represent values correctly

| Problem | Recipe |
| ------- | ------ |
| Keep public IDs unchanged | [Use opaque identifiers](/docs/cookbook/opaque-identifiers/) |
| Preserve currency precision | [Submit money safely](/docs/cookbook/money-values/) |
| Preserve time meaning | [Send dates with zones](/docs/cookbook/dates-time-zones/) |
| Seed initial server values | [Pass server data](/docs/cookbook/server-data/) |

## Protect concurrent changes

| Problem | Recipe |
| ------- | ------ |
| Detect a stale edit | [Handle edit conflicts](/docs/cookbook/edit-conflict/) |
| Handle a unique constraint race | [Return uniqueness errors](/docs/cookbook/unique-race/) |
| Make a write repeatable | [Use idempotency](/docs/cookbook/idempotent-write/) |
| Report partial batch results | [Apply bulk actions](/docs/cookbook/bulk-action/) |

## Preserve history and compatibility

| Problem | Recipe |
| ------- | ------ |
| Keep useful cached records | [Cache reference data](/docs/cookbook/cached-reference-data/) |
| Keep state across an expired session | [Handle session expiration](/docs/cookbook/session-expiration/) |
| Record a sensitive change | [Write an audit trail](/docs/cookbook/audit-trail/) |
| Change a contract safely | [Use a compatible rollout](/docs/cookbook/compatible-rollout/) |
