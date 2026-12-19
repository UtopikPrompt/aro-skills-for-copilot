---
name: technical-diagram-delivery
description: Select, author, render, validate, and deliver technical diagrams
  with native Mermaid as the default and renderer-backed optional exports.
---

# Technical Diagram Delivery

Use only within the current agent's tools and the user's authorized scope. This
skill does not grant package installation, binary download, publication, or
external conversion permissions.

## Unexpected Worktree Changes

- Treat unexpected file/worktree changes—including staged, unstaged, untracked, and newly appearing edits—as possibly manual user changes or parallel-session changes; never infer agent error.
- Re-inspect current status and diffs and reassess the intended scope before continuing. Preserve unrelated work; never overwrite, revert, reset, restore, clean, or otherwise discard unknown work.
- Continue only where intended edits remain non-overlapping and unambiguous. On a genuine conflict, stop and report the affected files plus the smallest decision needed.

## Default Behavior

- With no explicit format, use a fenced Mermaid block in Markdown.
- Prefer `flowchart TD`, simple ASCII IDs, quoted labels, and one statement per
  line.
- Mermaid is the native VS Code/GitHub-compatible source path and needs no
  renderer dependency to preview.
- Keep semantic Mermaid, D2, or PlantUML source as the source of truth.

## Supported Outputs

| Request | Default behavior |
| --- | --- |
| Mermaid | Fenced source in Markdown |
| D2 | `.d2` source; rendering requires the D2 CLI |
| PlantUML | `.puml` source; rendering requires PlantUML and Java |
| SVG/PNG | Generate only through the selected verified renderer |
| HTML | Embed or reference renderer-generated local SVG; no runtime CDN |
| draw.io | Generate only through a verified structured converter |

Explicit format requests override the default. Never silently substitute a
different format.

## Renderer Authorization

- The user request authorizes normal execution of an already installed renderer.
- Dependency installation or browser/runtime download requires separate explicit
  authorization.
- Preflight the exact renderer and version before rendering.
- Never install packages, binaries, browsers, extensions, or runtimes silently.
- If a renderer is unavailable, preserve semantic source and report the exact
  dependency and setup command or procedure.
- Never call a hosted conversion service unless the user explicitly requests and
  authorizes that service.

## Diagram Quality

- Use one diagram per audience and zoom level.
- Split dense diagrams rather than shrinking labels.
- Name only evidenced relationships; mark proposed relationships explicitly.
- Choose flowchart, sequence, C4, ER, or deployment notation by the requested
  question, not by visual novelty.
- Avoid custom HTML, icons, initialization directives, and renderer-specific
  styling unless requested and supported.

## Generated Artifact Rules

- The model must not hand-author SVG, PNG bitmap data, HTML diagram geometry, or
  draw.io XML.
- SVG and PNG come from a pinned or explicitly accepted renderer.
- HTML may wrap generated SVG but must not load Mermaid, D2, PlantUML, or draw.io
  JavaScript.
- Draw.io output remains blocked until a verified converter exists. Do not
  rename SVG, XML, or another format to `.drawio`.

## Validation

1. Parse or render the semantic source with the selected renderer.
2. Confirm SVG is non-empty and well-formed.
3. Confirm PNG is non-empty and decodable at reported dimensions.
4. Confirm HTML references an existing local SVG and has no external diagram
   runtime.
5. Confirm draw.io output opens with the supported generator/editor.
6. Report the renderer/version and checks actually run.

If only syntax review completed, return:
`syntax reviewed, rendering unverified`.

## Role Boundaries

This skill defines diagram selection, source quality, rendering gates, and
delivery validation. It does not grant execution, installation, publication,
or file-write permission.
