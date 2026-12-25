# opencode config — staging + install

This directory is the **source of truth** for my global OpenCode configuration. It mirrors the
layout OpenCode reads from `~/.config/opencode/`, and `scripts/install.sh` promotes it there.

## Why this repo exists

OpenCode loads exactly four things from a config directory:

| What | Path | Loaded how |
|------|------|-----------|
| Rules | `AGENTS.md` | always, into every session |
| Agents | `agents/*.md` | subagent/primary definitions |
| Commands | `commands/*.md` | `/command` entry points |
| Skills | `skills/*/SKILL.md` | on demand, via the `skill` tool |

Nothing else. A folder named `agents/` somewhere that is not a config directory is inert.

## Workflow modes

The workflow scales with consequence, not file count. Full policy: `AGENTS.md`.

| Mode | Tier | Gates | Work artifacts | Quality pass | Knowledge |
|------|------|-------|----------------|--------------|-----------|
| Lightweight | T0 | 0 | none | inline, no artifact | one-line chat note |
| Standard | T1 | 3 (G1–G3) | `.ai/work/<slug>/{scratchpad,plan,tasks}.md`; flows mandatory when behavior changes | `quality-pass.md` after verify; re-verify | `features/<slug>/README.md` + `full-flow.md` |
| Full Engineering | T2 | 4 (G1–G4) | all four + `quality-pass.md` + `review.md` | `quality-pass.md` after verify, before stress pass/Gate 4 | full package: README, full-flow, architecture, decisions |

The main entry point is `/ai-workflow`. `/create-feature` and `/fix-bug` route into the same
lifecycle. After implementation and tests pass, every code-producing workflow runs a scoped,
behavior-preserving quality pass (`refactor-changed-code`) before review/Gate 4; greenfield
code-bearing phases end with it before their phase gate.

Figma-driven UI work uses `/figma-to-ui`: the same tiers and gates, with `design-analysis.md`,
`component-mapping.md`, and `visual-verification.md` artifacts and a visual verification loop
before the quality pass (see `AGENTS.md` §2 UI addendum).

## Artifacts

```text
.ai/work/<slug>/                 # process state, git-tracked
  scratchpad.md
  design-analysis.md             # UI: structured Figma spec + assumptions (G1)
  component-mapping.md           # UI: decomposition + REUSE/EXTEND/BYPASS mapping (G2)
  plan.md
  tasks.md
  implementation-flows.md
  visual-verification.md         # UI: measurements, diffs, discrepancies, iteration log
  visual/                        # UI: reference/implementation/diff screenshots
  quality-pass.md                # post-test quality pass (Standard/Full)
  quality-pass/                  # greenfield: phase-NN[-<tier>].md per code-bearing phase
  review.md

.ai/knowledge/features/<slug>/   # durable knowledge
  README.md
  full-flow.md
  architecture.md
  decisions.md
```

Legacy `.ai/knowledge/features/<slug>.md` and `.ai/knowledge/plans/<slug>.md` remain readable;
new work does not write them.

## Install

```bash
./scripts/install.sh --dry-run     # show what would change
./scripts/install.sh               # additive install with timestamped backup
./scripts/install.sh --no-agents   # skip agents/ (rules + skills + commands only)
```

The installer is **additive**: it never deletes anything in `~/.config/opencode/`, backs up every
file it overwrites to `~/.config/opencode/.backup-<timestamp>/`, and refuses to touch
`opencode.json`.

`opencode.json` is never installed — mirror any change here into `~/.config/opencode/opencode.json`
by hand. MCP servers expect these environment variables (set values in your shell, never in this
repo): `POSTGRES_PASSWORD`, `MYSQL_PASSWORD`, `GITHUB_TOKEN`, `PENPOT_TOKEN`,
`FIGMA_CLIENT_ID`, `FIGMA_CLIENT_SECRET`. `go-mcp-mysql.exe` resolves from `PATH` (Go bin
directory).

Restart OpenCode after installing; skills and commands are loaded at startup.

## Verify

```bash
python scripts/verify.py          # schema, references, workflow contract, install parity
opencode debug skill              # which skills actually loaded and from where
opencode agent list               # what actually loaded
```

## Layout

```
AGENTS.md                  operating contract (modes, gates, artifacts, epistemic labels, knowledge)
skills/                    single-responsibility procedures, loaded on demand
  design-implementation-flows/      pre-code Mermaid flow design
  analyze-figma-design/              Figma MCP spec extraction (G1)
  map-ui-components/                 decomposition + REUSE/EXTEND/BYPASS mapping (G2)
  verify-ui-visuals/                 screenshot/diff visual verification loop
  refactor-changed-code/            post-test quality pass over changed code
  map-critical-paths/               rank code paths by ownership risk
  transfer-implementation-knowledge/ visual knowledge package
  verify-ownership/                 Level 1-3 ownership check
  stress-test-implementation/       production failure-mode pass
  analyze-project-structure/ trace-execution-flow/ locate-code-patterns/
  validate-architecture/ diagnose-bug-root-cause/ apply-targeted-fix/ verify-bug-regression/
commands/                  entry points; /ai-workflow is the master lifecycle; /figma-to-ui is the UI path
agents/                    specialist subagents
templates/knowledge/       the .ai/knowledge/ contract to copy into a project
prompts/templates/         scratchpad, plan, tasks, implementation-flows, quality-pass, design-analysis,
                           component-mapping, visual-verification, review templates
context/                   optional per-project templates; nothing auto-loads them
scripts/                   install.sh · verify.py · normalize.py
docs/                      audit, architecture, validation
_retired/                  superseded files, kept for reference
```

## Design in one paragraph

Effort tracks consequence. A two-file change gets no gates and a one-line note (plus a quick
inline quality pass). A normal feature gets three approvals, a visual flow before code, and a
scoped quality pass after tests before review. A payment, authz, concurrency, or migration change
gets four approvals, a failure-mode pass, and a visual knowledge package. Every completion states
what was verified by command, what is covered by tests, what is assumed, and what remains
untested. Knowledge lands in `.ai/knowledge/`, not in chat history. Figma-driven UI work adds
structured design analysis, component reuse mapping, and measured visual verification before the
same review.
