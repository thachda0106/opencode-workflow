# Post-implementation quality pass — implementation flows

Mode: Full Engineering (T2) · Plan: `.ai/work/post-implementation-quality-pass/plan.md`
Date: 2026-12-22

## Legend

| Label | Meaning |
|-------|---------|
| `[V]` | Verified existing behavior, with `file:line` |
| `[P]` | Planned behavior, with task ID and plan decision |
| `[?]` | Unknown |

## Diagram inventory

| Diagram | Why it exists | Risk tier | Tasks covered |
|---------|---------------|-----------|---------------|
| Mode lifecycle with quality pass | Shows where the pass sits in Lightweight/Standard/Full | A | T2, T5 |
| Quality-pass execution and stop paths | Shows audit, behavior-preservation checks, scope stops, evidence | A | T3, T4, T8 |
| Greenfield phase flow | Shows the phase-level rule, per-phase/tier records, design-only exclusion | A | T5, T9 |
| Review hand-off sequence | Shows how the pass record flows into stress-test, review, Gate 4 | B | T4, T5, T9, T10 |
| Failure and recovery paths | Shows skipped evidence, scope growth, stale refs, drift | B | T6, T8, T9 |

## Feature execution flow — mode lifecycle

```mermaid
flowchart TD
    A["[V] Classify mode<br/>AGENTS.md:8-27"] --> B{"Mode?"}
    B -->|"Lightweight T0"| C["[V] Implement to verify<br/>AGENTS.md:38-39"]
    C --> D["[P] Inline bounded quality pass<br/>T2 · D1 · no artifact"]
    D --> E["[P] Re-verify to one-line note<br/>T2 · INV4"]
    B -->|"Standard T1"| F["[V] G1-G3 gate lifecycle<br/>AGENTS.md:41-55"]
    F --> G["[V] Flows to implement to verify<br/>AGENTS.md:56-61"]
    G --> H["[P] Quality pass to quality-pass.md<br/>T2/T8 · D1/D3"]
    H --> I["[P] Re-verify<br/>T2 · INV2"]
    I --> J["[P] Final summary cites artifact<br/>T2 · D7"]
    B -->|"Full T2"| K["[V] G1-G3 gate lifecycle<br/>AGENTS.md:72-81"]
    K --> L["[V] Implement to verify<br/>AGENTS.md:82-85"]
    L --> M["[P] Quality pass to quality-pass.md<br/>T2/T8 · D1/D3"]
    M --> N["[P] Re-verify<br/>T2 · INV2"]
    N --> O["[P] stress-test + flow reconcile<br/>T9 · D8"]
    O --> P["[P] Gate 4 review.md includes pass evidence<br/>T2 · D7"]
```

## Quality-pass execution and stop paths

```mermaid
flowchart TD
    A["[P] Pass starts after verify is green<br/>T3 · D2"] --> B{"Baseline verification green?"}
    B -->|"no"| B1["[P] Stop: fix via implementation;<br/>cannot refactor red code<br/>T3 · INV2"]
    B -->|"yes"| C["[P] List changed files + approved scope<br/>+ changed test files<br/>T3 · D4"]
    C --> D["[P] Audit owned scope vs 10 dimensions<br/>T3 · D2"]
    D --> E{"Finding in scope and<br/>behavior-preserving?"}
    E -->|"behavior change needed"| E1["[P] Record considered-not-changed;<br/>return to implementation/plan<br/>T3 · D4/INV2"]
    E -->|"new file, dep, API, schema,<br/>or out-of-scope file"| E2["[P] Record and stop;<br/>request scope delta/re-gate<br/>T3 · D4"]
    E -->|"yes"| F["[P] Apply one refactor unit<br/>T3 · D2"]
    F --> G["[P] Re-run baseline commands<br/>T3 · INV2"]
    G --> H{"Still green?"}
    H -->|"no"| H1["[P] Revert unit; stop; record<br/>T3 · stop condition"]
    H -->|"yes"| I{"More in-scope findings?"}
    I -->|"yes"| D
    I -->|"no"| J["[P] Write quality-pass.md<br/>findings, considered, re-verify, coverage<br/>T3/T4 · D3"]
    J --> K["[P] Update flow/source refs if code moved<br/>T2/T9 · D8"]
```

## Greenfield phase flow

```mermaid
flowchart TD
    A["[V] Phase implementation tasks<br/>build-minimum:753<br/>phases-11-20:545"] --> B["[V] Run phase tests and checks"]
    B --> C{"Code, tests, migration, or<br/>executable config changed?"}
    C -->|"no: design/doc phase"| G["[V] Phase approval/quality gate unchanged"]
    C -->|"yes"| D["[P] Load refactor-changed-code skill<br/>T5 · D5"]
    D --> E["[P] Pass per phase/tier record<br/>.ai/work/build-slug/quality-pass/phase-NN[-tier].md<br/>T5 · D3"]
    E --> F["[P] Re-verify phase checks<br/>T5 · INV2"]
    F --> G
```

Covered code-bearing phases (T5): `build-minimum-system` 5–9; `build-large-system-phases-11-20`
12–20; `build-large-system-phases-21-30` 21–24, 26–27, 29–30 (25/28 only when code/config changes);
`design-platform-core` Phase 4 code → Phase 5 pass. Design-only: `phases-01-10`, Phase 11,
`build-minimum` 1–4.

## Review hand-off sequence

```mermaid
sequenceDiagram
    participant AI as AI implementer
    participant W as .ai/work/<slug>
    participant H as Human
    participant R as Read-only reviewer
    AI->>W: [V] scratchpad -> plan -> tasks -> flows (pre-code)
    AI->>AI: [V] implement + verify
    AI->>W: [P] quality-pass.md (baseline + edits + re-verify) (T8)
    AI->>H: [P] Standard final summary cites artifact (T2 · D7)
    AI->>W: [P] stress-test + flow reconciliation (T9 · D8)
    R->>W: [P] read quality-pass.md and diff (T5 · D7)
    R-->>H: [P] review.md; missing/invalid pass = MUST_FIX (T10 · D7)
    H-->>AI: [P] APPROVE GATE 4 (Full)
```

## State and data

Not applicable to runtime data: this change modifies Markdown policy/commands/skills/templates and
one Python validator. No schema, tables, or production state. Artifact state families:

| Artifact | Owner | Lifetime |
|----------|-------|----------|
| `.ai/work/<slug>/quality-pass.md` | Day-to-day Standard/Full pass | git-tracked until feature closes |
| `.ai/work/<build-slug>/quality-pass/phase-NN[-<tier>].md` | Greenfield phase/tier pass | git-tracked until feature closes |
| `.ai/knowledge/features/<slug>/…` | Durable knowledge package | git-tracked, update in place |

## Business logic and critical decisions

| Decision | Condition | Behavior | Plan ref | Task |
|----------|-----------|----------|----------|------|
| Pass required | Standard/Full code/test change; code-bearing greenfield phase | Run pass after verify/tests, before review/summary/Gate 4/phase gate | D1, D5, INV1, INV4 | T2, T5 |
| Lightweight handling | ≤2 files, no critical surface | Inline bounded pass; no artifact; no gate | D1, INV3 | T2, T5 |
| Behavior change found | Any edit changes outputs/errors/ordering/side effects/config/query semantics | Not a refactor; record and return to implementation/plan | D4, INV2 | T3 |
| Scope expansion | New file, dependency, public API/schema, out-of-scope call site | Record; stop; request scope delta/re-gate | D4, INV2 | T3 |
| Test protection | Existing tests present; touched logic untested | Never weaken/alter existing assertions; strengthen test in changed test file; else defer path + ASSUMED | D2, INV2 | T3 |
| Evidence missing | Standard/Full or code-bearing greenfield phase without valid record | Review finding MUST_FIX → CHANGES_REQUESTED | D7, INV5 | T4, T5 |
| Validation ordering | Before recording final evidence | Pass runs first; validation after pass; full set re-run | D8 | T9 |

## Error propagation

| Trigger | Symptom | Handled by | State left behind |
|---------|---------|------------|-------------------|
| Red baseline | Tests/typecheck/lint fail before pass | Stop; fix in implementation; never refactor red code | no pass edits |
| Hidden behavior change | Refactor alters behavior | Rules + tests + review cross-check; revert unit | recorded in considered-not-changed |
| Weakened test | Assertions changed/deleted to pass | Forbidden; review compares test diff | rejected finding |
| Out-of-scope edit | Extra files touched | Scope lock; review cross-check vs record | must be reverted/re-gated |
| Missing/invalid quality-pass record | Mandatory stage skipped | `review-implemented-files` MUST_FIX; Standard summary requires artifact | `CHANGES_REQUESTED` |
| Command drift | Workflow stops referencing pass | New `verify.py` quality-phase check fails | repository inconsistent until fixed |
| Stale flow refs after moves | Diagrams point at old lines | Pass updates refs; T9 reconciliation | reconciliation recorded |
| Live config not installed | Live session uses old workflow | Parity WARN; sandbox install verified; user runs `install.sh` | staging updated, live unchanged |

## External services and database interactions

Not applicable. No network, database, or external service is touched by this change.

## Task → behavior mapping

| Task | Behavior | Flow node(s) | Files | Acceptance |
|------|----------|--------------|-------|------------|
| T0 | Investigation/planning artifacts | n/a | `.ai/work/.../scratchpad,plan,tasks` | present; revision recorded |
| T1 | Pre-code flows | all diagrams | `implementation-flows.md` | Mermaid + labels; task map complete |
| T2 | Policy for pass, order, artifacts, greenfield rule | Mode lifecycle, Greenfield flow | `AGENTS.md` | tokens/order/gate counts |
| T3 | Skill contract + boundary alignment | Quality-pass flow, Review hand-off | `skills/refactor-changed-code`, 4 skills | contract sections; guards retained |
| T4 | Artifact + review templates | Quality-pass flow, Review hand-off | `prompts/templates/quality-pass.md`, `review-implementation.md` | fields; blocking row |
| T5 | All workflows wired + review validation | Mode lifecycle, Greenfield flow, Review hand-off | 13 command files | each references pass + skill |
| T6 | Contract validation | Failure and recovery | `scripts/verify.py` | new check PASS; 0 fail |
| T7 | Docs | n/a | `README.md`, `docs/ARCHITECTURE.md` | consistent docs |
| T8 | This change's own pass | Quality-pass flow | `quality-pass.md` | record + post-pass re-verify |
| T9 | Failure modes, flow reconciliation, validation evidence | Failure and recovery | flows, `docs/VALIDATION.md` | surfaces addressed; post-pass outputs |
| T10 | Independent review + package + G4 | Review hand-off | package, `review.md` | budgets; verdict; Gate 4 |

## Invariant coverage

| Invariant | Visible in flow? | Node(s) | How enforced |
|-----------|------------------|---------|--------------|
| INV1 | yes | Mode lifecycle, Greenfield flow | `verify.py` quality-phase check |
| INV2 | yes | Quality-pass flow | baseline/post checks; stop/revert; review |
| INV3 | yes | Mode lifecycle, Greenfield flow | template + AGENTS tokens + `verify.py` |
| INV4 | yes | Mode lifecycle, Review hand-off | AGENTS/commands sequence + tokens |
| INV5 | yes | Review hand-off | review dimension + MUST_FIX + template |
| INV6 | no (not flow-visible) | n/a | existing config/gate checks in `verify.py` |
| INV7 | no (not flow-visible) | n/a | full `verify.py` run + read-through |
| INV8 | yes | Failure and recovery | grep + review |
| INV9 | no (not flow-visible) | n/a | `verify.py` default + sandbox runs |

## Open questions

- Runtime adherence to the prompt-driven quality pass cannot be proven statically; recorded as
  ASSUMED/UNTESTED in validation. No blocking unknown remains.

## Post-implementation reconciliation (2026-12-22)

| Planned element | Actual | Evidence | Status |
|-----------------|--------|----------|--------|
| `AGENTS.md` mode/order/artifact/greenfield rule | Quality pass inserted for all modes; verify → pass → stress/review; artifacts + recovery + never + assets updated | `AGENTS.md:36-134, 136-145, 182-196, 200-214, 285-308, 312-334, 381`; `python scripts/verify.py` | verified (static contract) |
| Day-to-day code workflows (7) + review | Each carries the pass step/skill; review adds dimension, MUST_FIX severity, blocking template row | `git diff --stat`; `verify.py` quality check PASS | verified (static contract) |
| Greenfield coverage | `build-minimum-system` 5–9; `phases-11-20` 12–20; `phases-21-30` 21–24, 26–27, 29–30 (25/28 conditional); `build-large-system` rule; `design-platform-core` Phase 5 | `rg -l refactor-changed-code`; `verify.py` (12 workflows) | verified (static contract) |
| `refactor-changed-code` skill + boundary edits | Created (154 lines, valid frontmatter); existing guards retained; stress/knowledge ordering updated | `verify.py` skills 16 valid; `git diff skills/` | verified (static contract) |
| `quality-pass.md` template + review template | Template 60 lines with all fields; review compliance row + G4 checkbox | `verify.py` contract/quality; quality-pass record 56 lines | verified |
| `scripts/verify.py` quality check | `check_quality_phase` PASS; default 13 pass · 20 warn · 0 fail; sandbox 14 pass · 0 warn · 0 fail | `docs/VALIDATION.md` §9 | verified |
| Runtime adherence in a live session | Not exercised; prompt-driven like gates | — | untested (ASSUMED) |
| Live config `~/.config/opencode` | Not installed (user action); sandbox installed clean | parity 19 stale warnings expected | user follow-up |

`[P]` nodes above remain `[P]` until a real Standard/Full session exercises the quality pass;
the static contract is implemented and verified.
