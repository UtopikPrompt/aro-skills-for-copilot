---
name: fastapi-api
description: Use for Python FastAPI API work involving routes, Pydantic models, dependency injection, validation, authorization, and OpenAPI behavior.
---

# FastAPI API

Use only when the repository actually uses FastAPI. Follow the selected Python interpreter, installed FastAPI/Pydantic versions, and the repository's sync/async conventions.

## Unexpected Worktree Changes

- Treat unexpected file/worktree changes—including staged, unstaged, untracked, and newly appearing edits—as possibly manual user changes or parallel-session changes; never infer agent error.
- Re-inspect current status and diffs and reassess the intended scope before continuing. Preserve unrelated work; never overwrite, revert, reset, restore, clean, or otherwise discard unknown work.
- Continue only where intended edits remain non-overlapping and unambiguous. On a genuine conflict, stop and report the affected files plus the smallest decision needed.

## Procedure

1. Inspect the package manifest/lockfile, application construction, routers, dependency providers, exception handlers, and nearby API tests.
2. Keep request/response models, dependency injection, authentication, and error handling consistent with the existing application.
3. Preserve the project's synchronous or asynchronous database and service patterns. Do not assume SQLAlchemy, async drivers, or a particular migration tool.
4. Check whether the change affects generated OpenAPI behavior or clients; update generation only when the repository already uses that workflow.
5. Add or update focused tests using the project's configured test runner and fixtures.

Initialize a FastAPI application only when explicitly requested. Do not add authentication, ORM, or server dependencies merely because they are common in FastAPI projects.
