# Post-implementation quality pass — investigation

Mode: Full Engineering (T2) · Date: 2026-12-22
Objective: make every code-producing workflow run a mandatory, scoped quality pass over all
changed code after implementation and tests pass, before final review/Gate 4.

## Scope

- In scope: `AGENTS.md`, code-producing commands, review command, relevant skills, prompt
  templates, `scripts/verify.py`, `README.md`, `docs/ARCHITECTURE.md`, `docs/VALIDATION.md`,
  this feature's work + knowledge artifacts.
- Out of scope: `opencode.json`, `agents/`, `_retired/`, read-only/analysis/doc-only commands
  (`explain-logic`, `deep-dive`, `dive-into-project`, `fe-architecture`, `knowledge-report`,
  `ownership-check`, `review-plan`, `review-pr`, `review-architecture`, `update-docs`), live
  config install, greenfield phase renumbering, runtime gate enforcement.
- Re-tier point: a new config key, permission-matrix change, dependency, or automated CI gate.

## What exists today

Lifecycle: `CLASSIFY → INVESTIGATE → PLAN → TASKS → FLOWS → IMPLEMENT → VERIFY → [GATE 4] →
KNOWLEDGE`. Implementation goes straight from tests to review/summary; no stage audits or
refactors the changed code. Fix/verify skills explicitly forbid refactoring, and the reviewer is
read-only.

## Observations

| # | Observation | Evidence (file:line) | Confidence |
|---|-------------|----------------------|------------|
| O1 | Lifecycle has no post-test cleanup/refactor stage | `AGENTS.md:36-85`; `commands/ai-workflow.md:11-19` | high |
| O2 | Feature/fix build ends at verify or review | `commands/create-feature.md:89-100`; `commands/fix-bug.md:86-97` | high |
| O3 | Other code workflows also stop at validation; no quality step | `commands/add-api-integration.md:71-77`; `commands/add-tests.md:72-77`; `commands/optimize-performance.md:67-73`; `commands/refactor-feature.md:76-81` | high |
| O4 | Fix/verify skills forbid refactoring outright; no skill owns post-test cleanup | `skills/apply-targeted-fix/SKILL.md:46-52`; `skills/verify-bug-regression/SKILL.md:46-50`; `scripts/verify.py:55-80` (15 skills) | high |
| O5 | Review finds quality/architecture issues but is read-only and post-hoc | `commands/review-implemented-files.md:43-62,155-158` | high |
| O6 | Full runs stress test at verify; cleanup must precede final stress/review | `AGENTS.md:79-82`; `skills/stress-test-implementation/SKILL.md:81-91` | high |
| O7 | Greenfield build phases have no quality/refactor step | `commands/build-minimum-system.md:733-823`; `commands/build-large-system-phases-11-20.md:520-597`; `commands/design-platform-core.md:123-203` | high |
| O8 | No quality-pass template; review template checks plan/tasks/flows only | `prompts/templates/review-implementation.md:20-28`; `prompts/templates/` (8 files) | high |
| O9 | Workflow contract checker knows no quality pass | `scripts/verify.py:162-222` | high |
| O10 | Installer copies skills/commands/templates recursively — new files need no install edit | `scripts/install.sh:54-69` | high |
| O11 | Baseline: verify clean, install parity in sync | `python scripts/verify.py` → 13 pass · 0 warn · 0 fail; 142 in sync | high |
| O12 | Docs/README describe the lifecycle without a quality stage | `README.md:23-30,101-107`; `docs/ARCHITECTURE.md:80-101,155-168` | high |

## Findings

The workflow optimizes for reaching green tests and then hands off to review. Nothing requires
the implementer to re-read the whole diff and clean dead code, duplication, naming, boundaries,
error handling, or test quality. The existing rules (`NO Refactoring`) block cleanup inside the
fix/verify loop, so it never happens. That is the gap behind the reported re-review/refactor
effort.

## Hypotheses

| # | Hypothesis | Why plausible | How to confirm |
|---|------------|---------------|----------------|
| H1 | A dedicated post-test phase + skill + artifact moves cleanup before review | reviewer currently discovers quality issues after implementation | contract check + first Standard/Full trial (not statically provable) |
| H2 | A scoped, behavior-preserving pass will not change approved behavior | tests/typecheck/lint re-run; scope lock; changed-line record | review of quality-pass record + re-verification results |
| H3 | Passing over touched code risks scope creep into old code | older code is adjacent and tempting | explicit in-scope rule + "considered, not changed" list |

## Assumptions

- Workflow phases remain prompt-driven, like the existing gates and skills.
- Existing tests/typecheck/lint are the safety net for behavior preservation; if a touched path
  lacks a test, the pass adds/extends one before restructuring it.
- "All workflows" means every workflow that can change code or tests; read-only and docs-only
  commands are excluded.
- Defaults proposed for Gate 2: behavior-changing fixes found by the pass are recorded, not
  applied (they re-enter implementation/plan rules); Standard/Full write a separate
  `quality-pass.md`; Full runs the pass before stress-test and Gate 4.

## Risks

- Scope creep or hidden behavior change → behavior-preserving-only rule, scope lock, re-verify,
  stop conditions. Highest impact; mitigated by review of the pass record.
- Extra ceremony → no new gate; artifact ≤60 lines; Lightweight runs an inline bounded pass.
- Instruction conflict with existing `NO Refactoring` non-goals → update those skills to hand
  cleanup to the new phase.
- Flow/source line references go stale when code moves → pass updates references or records them.
- Drift in commands → `verify.py` contract check; live parity warning after edits (install is a
  user action).

## Open questions

- Separate `quality-pass.md` vs folding into `review.md`? Proposed separate: review is read-only
  and may be produced by a different agent; the pass is author evidence. Resolve at Gate 2.
- Should the pass apply changes outside changed files? Proposed no — only approved-scope files
  and their direct call sites; anything else is recorded and requires re-gating. Resolve at G2.
- Where exactly relative to `stress-test-implementation`? Proposed before it so stress/review
  evaluate final code. Resolve at G2.

## Alternatives considered

| Alternative | Why it might work | Why it loses |
|-------------|-------------------|--------------|
| Fold a checklist into the implement/verify step | no new stage | no explicit switch to review mode; easily skipped as already happening |
| Let `review-implemented-files` fix findings | one pass | breaks its read-only contract; reviewer and author collapse; re-review loop remains |
| Reuse `/refactor-feature` | exists | user-invoked, separate gated refactor workflow; not automatic, adds gate round-trips |
| New Gate 5 | explicit approval | more gates = rubber stamps; already three/four |
| Delegate to a subagent | fresh eyes | loses diff context and approved constraints; no clear value over `validate-architecture` skill |

## Hand-off to Gate 1

- Scope I am asking you to approve: add the quality-pass phase to `AGENTS.md`, all code/test
  workflows (day-to-day + greenfield), review command; new `refactor-changed-code` skill +
  `quality-pass.md` template; contract checks in `verify.py`; docs + knowledge artifacts.
- Evidence I have: 12 observations with `file:line`; baseline `verify.py` executed (13/0/0).
- What I could not determine: whether the phase will actually reduce review time in practice —
  only a real post-change trial proves that; the workflow remains prompt-driven.
