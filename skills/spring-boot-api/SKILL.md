---
name: spring-boot-api
description: Use for Spring Boot API work involving controllers, request validation, dependency injection, transactions, security, and error handling.
---

# Spring Boot API

Use only when the repository actually uses Spring Boot. Follow the installed Spring Boot/JDK versions and the existing Maven or Gradle configuration.

## Unexpected Worktree Changes

- Treat unexpected file/worktree changes—including staged, unstaged, untracked, and newly appearing edits—as possibly manual user changes or parallel-session changes; never infer agent error.
- Re-inspect current status and diffs and reassess the intended scope before continuing. Preserve unrelated work; never overwrite, revert, reset, restore, clean, or otherwise discard unknown work.
- Continue only where intended edits remain non-overlapping and unambiguous. On a genuine conflict, stop and report the affected files plus the smallest decision needed.

## Procedure

1. Inspect the build files, dependency management, application configuration, controller/service boundaries, and nearby tests.
2. Preserve established constructor injection, validation, transaction, exception-handling, and security patterns.
3. Keep API behavior and response/error contracts consistent with existing callers; do not introduce a new persistence or security stack.
4. Avoid adding starters, plugins, or code generators unless the task requires them and the project already supports the relevant workflow.
5. Add or update focused tests using the repository's configured test framework and conventions.

Initialize a Spring Boot application only when explicitly requested. Do not assume a package layout, database, or deployment target.
