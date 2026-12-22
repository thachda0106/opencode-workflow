# Post-implementation quality pass — README

Mode: Full Engineering (T2) · Date: 2026-12-22 · Scope: policy, commands, skills, templates, verifier, docs, knowledge.

## What it does

Adds a mandatory **Quality pass** to every code/test-producing workflow after implementation and
green tests, before review/Gate 4 or a greenfield phase gate. It audits all changed files for dead
code, duplication, naming, layer boundaries, error handling, types, tests, and style; applies
behavior-preserving refactors only inside approved scope; re-verifies; and records
`.ai/work/<slug>/quality-pass.md` (greenfield: `.ai/work/<build-slug>/quality-pass/phase-NN[-<tier>].md`).
Lightweight runs it inline with no artifact.

## Why it exists

The lifecycle stopped at green tests and went to read-only review, while fix/verify skills forbade
refactoring — so quality issues surfaced as human re-review/refactor time. Cleanup now has its own
behavior-contract stage and evidence, without adding gates.

## Actors and triggers

| Actor / trigger | What happens | Outcome |
|-----------------|--------------|---------|
| Standard/Full change reaches green verify | Quality pass (`refactor-changed-code`) → re-verify | `quality-pass.md`, review/Gate 4 sees final clean code |
| Lightweight change reaches green verify | Inline bounded pass on changed files | no artifact, 0 gates |
| Greenfield code-bearing phase tests pass | Pass per phase/tier before approval/Quality Gate | `quality-pass/phase-NN[-<tier>].md` |
| Behavior change / scope growth found in pass | Stop; record in considered-not-changed; re-gate | no silent behavior/scope change |
| Review finds missing/invalid pass record | MUST_FIX → CHANGES_REQUESTED | mandatory stage enforced |

## Main components

| Component | Responsibility | Entry point |
|-----------|----------------|-------------|
| `AGENTS.md` | Stage order, artifacts, greenfield rule, recovery, assets | always loaded |
| `skills/refactor-changed-code/` | Audit dimensions, behavior contract, allowed/forbidden, stop rules | skill |
| `prompts/templates/quality-pass.md` | Compact evidence record ≤60 lines | template |
| `commands/*` (12 code workflows + `review-implemented-files`) | Insert pass / validate record | commands |
| `scripts/verify.py` | Contract checks for template, tokens, workflow references | validator |

## Source files

| File | Why it matters |
|------|----------------|
| `AGENTS.md` | Policy for mode order, artifacts, greenfield rule |
| `skills/refactor-changed-code/SKILL.md` | The pass procedure and behavior contract |
| `prompts/templates/quality-pass.md` | Required record shape |
| `commands/ai-workflow.md`, `create-feature.md`, `fix-bug.md` | Day-to-day lifecycles |
| `commands/build-minimum-system.md`, `build-large-system*.md`, `design-platform-core.md` | Greenfield phase rule |
| `commands/review-implemented-files.md` | Missing/invalid pass record = MUST_FIX |
| `scripts/verify.py` | `check_quality_phase` + contract tokens |

## Read next
- [full-flow.md](full-flow.md) — complete lifecycle, diagrams, debugging guide, ownership checklist.
- [architecture.md](architecture.md) — boundaries, dependencies, integration points.
- [decisions.md](decisions.md) — decisions, rejected alternatives, trade-offs, limitations.

## Top risks
- Prompt-driven adherence: not runtime-enforced; first live Standard/Full trial is the test.
- Live config drift: `install.sh` + restart required; parity warns until then.
- Rubber-stamp record: review cross-checks record vs diff; missing/invalid = MUST_FIX.
