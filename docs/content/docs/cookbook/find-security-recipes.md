---
title: Find a security recipe
description: Protect requests, sessions, redirects, content, credentials, and permissions
weight: 84
---

## Protect server operations

| Problem | Recipe |
| ------- | ------ |
| Audit a complete interaction | [Run the security audit](/docs/cookbook/secure-request/) |
| Protect cookie-authenticated writes | [Send CSRF proof](/docs/cookbook/csrf-protected-form/) |
| Enforce current permissions | [Handle permission rejection](/docs/cookbook/permission-denied/) |
| Prevent duplicate critical writes | [Use idempotency](/docs/cookbook/idempotent-write/) |
| End an authenticated session | [Log out safely](/docs/cookbook/logout/) |

## Protect browser content

| Problem | Recipe |
| ------- | ------ |
| Validate a return destination | [Prevent open redirects](/docs/cookbook/safe-redirect/) |
| Render user-authored formatting | [Sanitize rich text](/docs/cookbook/rich-text/) |
| Restrict executable resources | [Deploy Content Security Policy](/docs/cookbook/content-security-policy/) |
| Restrict session delivery | [Harden session cookies](/docs/cookbook/session-cookie/) |
| Remove credentials from diagnostics | [Redact secrets](/docs/cookbook/secret-redaction/) |

## Protect destructive actions

| Problem | Recipe |
| ------- | ------ |
| Confirm permanent removal | [Confirm deletion](/docs/cookbook/confirm-delete/) |
| Prefer a reversible operation | [Archive and restore](/docs/cookbook/archive-restore/) |
