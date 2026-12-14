# Aro Skills for Copilot

A native Agent Plugin containing reusable Agent Skills for GitHub Copilot.

## Structure

- `plugin.json` — Agent Plugins 1.0 manifest.
- `skills/<name>/SKILL.md` — portable skill definitions discovered by Agent
  Plugin clients.
- `scripts/` — plugin validation and maintenance scripts.
- `test/` — skill and manifest tests.
- `docs/` — skill catalog and usage documentation.

Backend API skills provide framework-specific procedures for Express, FastAPI,
GraphQL/tRPC, and Spring Boot.

## Installation

In VS Code, use **Chat: Install Plugin from Source** and select this repository
or a local clone. For development, the repository can also be registered with
the `chat.pluginLocations` setting.

## Development

```powershell
npm install
npm test
npm run lint
```

Release tags must match the version in `plugin.json`.
