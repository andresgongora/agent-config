# minion-delegation

Decision guide. Load before summoning a `minion-*` subagent; bounded work is delegated when it pays for the worker's start-up.

## What it does

Tells the main thread when to spawn a minion-style subagent versus a general-purpose capability. Each leaf worker has a narrow contract and compact structured output. `minion-master` owns a frozen multi-step mission, its leaf dispatch, local integration, and proof.

The Minion family and this workflow were inspired by CaveCrew in [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman).

Seven subagents:

| Subagent | Job | Summon when |
| --- | --- | --- |
| `minion-master` | Frozen mission executor | Complete planning milestone needs subplan, leaf work, integration, and verification without user dialogue. |
| `minion-investigator` | Locate code (read-only) | "Where is X defined / what calls Y / list uses of Z" |
| `minion-builder` | Surgical edit, 1-2 files | Scope is obvious, ≤2 files. Refuses 3+ file scope. |
| `minion-linter` | Formatting and linting | Supplied targets need tool selection or safe automatic fixes. |
| `minion-reviewer` | Diff/file review | One-line findings with severity tier |
| `minion-vestige-hunter` | Post-rework cleanup | Stale comments, ghost steps, superseded wording |
| `minion-repomaster` | Git and repository operations | Many Git commands or large Git output that would burn main context |

Use a general exploration or review capability when you want prose, architecture commentary, or rationale. Use main thread directly for one-line answers, user decisions, scope discovery, tests, builds, installs, external research, or unclear/risky work; delegate other standalone bounded work when it is separable and returns a compact result. Summon `minion-master` after a planning milestone becomes a complete mission package.

Minions are meant to be very cheap: OpenCode pins them to the `MINION` alias in `model-aliases.json`. Current Claude models delegate readily, and each worker re-reads context and returns a report the caller must read, so the skill gates spawning on payoff instead of mandating it, sends review only to logic changes, and falls back to inline work when the harness cannot run a worker on a light model (Claude Code has no `minion-*` agents and its generic subagent inherits the main model). Basis: Anthropic's prompt-audit guidance on standing delegation mandates (https://github.com/anthropics/skills/blob/main/skills/claude-api/shared/prompt-audit.md).

This skill is a decision guide, not a slash command. It activates before summoning any minion: bounded code locating, editing, linting, diff review, cleanup, and frozen-mission execution.

## How to invoke

Triggers on phrases like "use minion", "spawn minion-master", "spawn investigator/builder/linter/reviewer/vestige-hunter", "find code usage", "surgical code edit", "review this diff", "find vestigial residue".

## Example chaining

Locate → fix → verify (most common):

1. `minion-investigator` returns site list (`path:line — symbol — note`).
2. Main thread picks 1-2 sites, hands paths to `minion-builder`.
3. Main thread inspects the diff and runs validation; `minion-master` performs this only inside its frozen mission package.
4. `minion-reviewer` audits the validated diff when an independent defect check is worth its cost.

Cleanup after a change: hand the touched area to `minion-vestige-hunter` once the change lands.

Parallel scout, for a wide search only: spawn 2-3 `minion-investigator` calls in one message with different angles (defs, callers, tests). Aggregate in main.

## Maintainer constraints

- Keep this worker list, `SKILL.md`, every `minion-*` description, `agents/README.md`, and root agent catalog in sync when a minion is added, renamed, or retired.

## See also

- [`SKILL.md`](./SKILL.md) — full decision matrix and output contracts
- [`agents/minion-master.md`](../../agents/minion-master.md)
- [`agents/minion-investigator.md`](../../agents/minion-investigator.md)
- [`agents/minion-builder.md`](../../agents/minion-builder.md)
- [`agents/minion-linter.md`](../../agents/minion-linter.md)
- [`agents/minion-reviewer.md`](../../agents/minion-reviewer.md)
- [`agents/minion-vestige-hunter.md`](../../agents/minion-vestige-hunter.md)
- [`agents/minion-repomaster.md`](../../agents/minion-repomaster.md)
