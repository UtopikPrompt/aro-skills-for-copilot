# Aro Skills for Copilot

A standalone VS Code extension that publishes reusable GitHub Copilot skills.

## Structure

- `skills/<name>/SKILL.md` - Contributed skill definitions.
- Backend API skills provide framework-specific procedures for Express, FastAPI, GraphQL/tRPC, and Spring Boot.
- `scripts/` - Validation and maintenance scripts.
- `test/` - Tests for skill packages.
- `docs/` - Skill catalog and usage documentation.

## Development

```powershell
npm install
npm test
npm run lint
npm run package
```