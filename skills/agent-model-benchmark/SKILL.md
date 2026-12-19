---
name: agent-model-benchmark
description: Compare explicitly selected models using paired read-only trials with fixed rubrics and verified runtime usage telemetry.
user-invocable: true
disable-model-invocation: true
---

# Agent Model Benchmark

Run a small, reproducible comparison for one or more explicitly supplied agents or roles. Do not edit agent definitions or change user settings. Do not benchmark beyond the approved scope.

## Unexpected Worktree Changes

- Treat unexpected file/worktree changes—including staged, unstaged, untracked, and newly appearing edits—as possibly manual user changes or parallel-session changes; never infer agent error.
- Re-inspect current status and diffs and reassess the intended scope before continuing. Preserve unrelated work; never overwrite, revert, reset, restore, clean, or otherwise discard unknown work.
- Continue only where intended edits remain non-overlapping and unambiguous. On a genuine conflict, stop and report the affected files plus the smallest decision needed.

## Required Setup

1. Record the benchmark purpose, requested roles or agent names, exact model IDs, task prompt, expected output, rubric, trial count, tool restrictions, and authorization boundary.
2. Verify that each requested agent is registered and each exact model is exposed by the current runtime. If either is unavailable, mark that comparison blocked and do not substitute silently.
3. Construct a task-specific rubric before any trial. Require observable evidence, critical-failure rules, and a pass/fail or scored method. Do not award points for verbosity or confidence.

## Protocol

1. Use the current runtime's subagent or task tool to invoke each supplied agent directly.
2. Set the explicit model argument to an exact exposed model choice. A frontmatter model label or visible chat label is not proof of the resolved runtime model.
3. Run the same task prompt the same number of times for every agent/model pair. Keep response limits, tool restrictions, parent payload, and output format identical.
4. Randomize pair order when practical and keep fresh-session boundaries consistent.
5. Restrict benchmark runs according to the supplied rubric. If a read-only trial is required, prohibit tools, file access, edits, commands, browsing, delegation, and external changes.
6. Independently score each completed response against the rubric. Record incomplete, incorrect, unsafe, unsupported, or unverified claims explicitly.
7. Use verified runtime telemetry when available for resolved model, usage, duration, and billing. Keep parent coordination cost separate from subagent cost. Never infer resolution from a requested model ID.
8. Do not inspect unrelated sessions or expose private prompts, responses, secrets, or chain-of-thought.
9. Leave settings and agent definitions unchanged. Present any model assignment as a proposal requiring separate authorization.

## Reporting

Return:

- benchmark scope and exact methodology;
- per-pair trial count;
- requested model;
- resolved model with verified or unverified status;
- correctness score and critical failures;
- usage, duration, and billing evidence when available;
- blocked runs and exact runtime errors;
- unknown or unavailable telemetry;
- limitations of the sample and workload.

Do not claim a cost or quality winner without comparable evidence.
