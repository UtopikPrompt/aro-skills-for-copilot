---
name: progressive-investigation
description: Investigate a code or configuration problem from a concrete anchor
  using a falsifiable hypothesis and the cheapest discriminating check. Use for
  scoped debugging, implementation, review and diagnosis.
---

# Progressive Investigation

Use only within the current agent's tools and the user's authorized scope. This skill never grants delegation, execution, publication or infrastructure permissions. If a necessary tool or approval is missing, report the specific blocker.

## Unexpected Worktree Changes

- Treat unexpected file/worktree changes—including staged, unstaged, untracked, and newly appearing edits—as possibly manual user changes or parallel-session changes; never infer agent error.
- Re-inspect current status and diffs and reassess the intended scope before continuing. Preserve unrelated work; never overwrite, revert, reset, restore, clean, or otherwise discard unknown work.
- Continue only where intended edits remain non-overlapping and unambiguous. On a genuine conflict, stop and report the affected files plus the smallest decision needed.

## Efficiency — Progressive Deepening
- Begin with the cheapest action that can identify the relevant files or regions: a quick `grep_search` / `file_search`, directory listing, or read-only `get_errors` diagnostic pass.
- Read a small task-relevant file completely in one pass when it fits cleanly in a normal read without truncation.
- For large files, use search to locate relevant regions, then read broad, coherent ranges with enough surrounding context to understand the relevant control flow, contracts, and tests. Batch independent reads when possible.
- Avoid serial tiny reads and repeated rereading of the same fragment. Reread only when new evidence or an edit requires it.
- Form a hypothesis from that cheap evidence before committing to anything expensive.
- Escalate to commands or authorized edits only when local evidence requires them. Do not delegate or request unavailable web tools.
- Keep edits scoped and run the cheapest focused validation. Report unavailable tools and unrun checks explicitly; never invent evidence.

## Role Boundaries

Review and diagnosis remain read-only. For authorized code changes, validate the smallest change immediately, then run relevant tests and configured lint on the final result. Do not expand tool permissions or read the whole repository simply to gain confidence.
