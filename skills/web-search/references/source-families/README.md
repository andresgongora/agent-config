# Source-Family Reference Modules

Optional search hints bundled with the `web-search` skill. **Not agents. Not skills.** No OpenCode frontmatter.

## Purpose

Each module contains source-specific query patterns, preference order, and reject/flag rules for one well-defined source family. They supplement the generic source hygiene already in the researcher prompt. Use when a branch clearly targets a known source family.

## Index

| File | Use when |
|---|---|
| `academic-papers.md` | original papers, citations, formal specs, benchmarks |
| `chinese-tech.md` | Chinese-market hardware, Chinese-only docs, Chinese-dominant communities |
| `github-debug.md` | known bugs, exact errors, version breakage, workarounds, maintainer trail |
| `searxng-verticals.md` | jobs, people/talent, shopping, reviews, 3D models, packages, code hosts, forums, Reddit; SearXNG `!bang` engines and `site:` patterns. |
| `stackoverflow.md` | programming Q&A, API usage, syntax, standard-library behavior |

## Selection rules

- Researcher selects at most one module per branch when it maps cleanly to a source family.
- If no module matches or matches weakly, use core source hygiene from the researcher prompt. Generic rules are always sufficient.
- Never preload all modules. Load on selection.
- Modules never override researcher caps, stop rules, or output contracts.

## Authoring rules

Keep modules:
- branch-local hints only
- source-family query patterns + preference + reject/flag
- NO routing frontmatter, agent permissions, fanout caps, output templates, or generic source-hygiene rules (those live in the agent prompts)

Add a new module when a real search task exposes a recurring source family with distinct query mechanics not covered by existing modules. Do not add speculatively.
