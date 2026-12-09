---
name: graphql-trpc-api
description: Use for GraphQL schema/resolver work or tRPC routers, procedures, validation, and type-generation in an existing API.
---

# GraphQL and tRPC API

Use only when the repository actually uses GraphQL or tRPC. Identify which API technology and versions are in scope before editing; do not mix their contracts or assume a specific server framework.

## Procedure

1. Inspect the schema or router definitions, server/context construction, authorization boundary, code-generation configuration, and nearby tests.
2. For GraphQL, preserve the repository's SDL or code-first conventions, resolver boundaries, validation, and response/error behavior.
3. For tRPC, preserve router/procedure composition, input validation, context typing, authorization, and inferred client types.
4. Update generated artifacts only through the repository's existing generation command. Do not add a new GraphQL server, code generator, or ORM to solve an isolated API change.
5. Add or update focused tests using the existing request/client fixtures and test runner.

Scaffold a GraphQL or tRPC project only when explicitly requested. Keep persistence changes within existing interfaces; database-only schema or migration work belongs to the Database and ORM Specialist.
