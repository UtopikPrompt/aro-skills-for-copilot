---
name: express-api
description: Use for Node.js Express API work involving routes, middleware, request validation, authorization, error handling, and persistence integration.
---

# Express API

Use only when the repository actually uses Express. Follow the installed Express and Node.js versions and the repository's JavaScript or TypeScript conventions.

## Unexpected Worktree Changes

- Treat unexpected file/worktree changes—including staged, unstaged, untracked, and newly appearing edits—as possibly manual user changes or parallel-session changes; never infer agent error.
- Re-inspect current status and diffs and reassess the intended scope before continuing. Preserve unrelated work; never overwrite, revert, reset, restore, clean, or otherwise discard unknown work.
- Continue only where intended edits remain non-overlapping and unambiguous. On a genuine conflict, stop and report the affected files plus the smallest decision needed.

## Procedure

1. Inspect the application entry point, route registration, middleware order, package manifest/lockfile, and nearby API tests.
2. Keep route handlers, validation, authorization, service calls, and error responses consistent with existing project boundaries.
3. Use the existing request-validation and authentication mechanisms. Do not add a new framework, ORM, or middleware package unless the task requires it.
4. Preserve established error propagation and response formats; avoid swallowing asynchronous errors or returning success-shaped fallbacks.
5. Add or update focused tests using the repository's existing test runner and fixtures.

Initialize an Express application only when explicitly requested. Do not assume a particular router, database, deployment platform, or project layout.
