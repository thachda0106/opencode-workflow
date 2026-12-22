# Post-implementation quality pass — full flow

Mode: Full Engineering · Date: 2026-12-22

## Legend

| Label | Meaning |
|-------|---------|
| `[V]` | Verified installed/repo behavior, with `file:line` |
| `[P]` | Planned or assumed behavior; not runtime-proven |
| `[?]` | Unknown |

## A. Feature overview

- **Purpose:** clean all changed code after tests pass without changing behavior, before review.
- **Actors:** AI implementer (runs pass), reviewer agent (validates record, read-only), human
  (gates, scope approvals, Gate 4).
- **Triggers:** Standard/Full verify green; Lightweight verify green (inline); greenfield
  code-bearing phase checks green.
- **Outcomes:** cleaner in-scope diff, recorded evidence + post-pass verification, blocking review
  rule when evidence is missing.

## B. Full execution flow

```mermaid
flowchart TD
    A["[V] Mode classify<br/>AGENTS.md:8-27"] --> B{"Mode?"}
    B -->|"Lightweight T0"| C["[V] Implement → verify<br/>AGENTS.md:36-39"]
    C --> D["[V] Inline quality pass<br/>refactor-changed-code · no artifact"]
    D --> E["[V] Re-verify → one-line note"]
    B -->|"Standard T1"| F["[V] G1-G3<br/>AGENTS.md:41-58"]
    F --> G["[V] Flows → implement → verify<br/>AGENTS.md:56-61"]
    G --> H["[V] Quality pass → quality-pass.md<br/>AGENTS.md:62-65"]
    H --> I["[V] Re-verify → final summary cites record<br/>AGENTS.md:66-68"]
    B -->|"Full T2"| J["[V] G1-G3<br/>AGENTS.md:72-79"]
    J --> K["[V] Flows → implement → verify<br/>AGENTS.md:80-85"]
    K --> L["[V] Quality pass → quality-pass.md<br/>AGENTS.md:86-89"]
    L --> M["[V] Re-verify → stress pass + flow reconcile<br/>AGENTS.md:86-91"]
    M --> N["[V] Gate 4 → review.md validates record<br/>AGENTS.md:92-94"]
    N --> O["[V] Knowledge package + index<br/>AGENTS.md:95-96"]
```

### Greenfield phase rule

```mermaid
flowchart TD
    A["[V] Phase tests/checks pass<br/>build-minimum:733+ · phases-11-20:520+"] --> B{"Code, tests, migration,<br/>or executable config?"}
    B -->|"no — design/doc phase"| C["[V] Phase gate unchanged"]
    B -->|"yes"| D["[V] Quality pass per phase/tier<br/>refactor-changed-code"]
    D --> E["[V] Record phase-NN[-tier].md<br/>.ai/work/build-slug/quality-pass/"]
    E --> F["[V] Re-verify → approval/Quality Gate"]
    F --> C
```

Covered phases: `build-minimum-system` 5–9; `build-large-system-phases-11-20` 12–20;
`build-large-system-phases-21-30` 21–24, 26–27, 29–30 (25/28 only if code/config changes);
`design-platform-core` Phase 5 (after Phase 4 code). Design-only (`phases-01-10`, Phase 11,
`build-minimum` 1–4) exempt.

## C. Sequence — pass to review hand-off

```mermaid
sequenceDiagram
    participant A as AI implementer
    participant W as .ai/work/<slug>
    participant H as Human
    participant R as Read-only reviewer
    A->>W: [V] scratchpad → plan → tasks → flows
    A->>A: [V] implement + verify + quote results (tracks verification commands)
    A->>A: [V] quality-pass audit + refactor + re-verify
    A->>W: [V] quality-pass.md (baseline, dimensions, edits, re-verify)
    A->>W: [V] stress pass + reconcile flows (Full)
    R->>W: [V] cross-check quality-pass.md vs final diff
    alt record missing or invalid
        R-->>H: [V] MUST_FIX → CHANGES_REQUESTED
    else record valid and in scope
        R-->>H: [V] review.md → Gate 4
    end
```

## D. Critical decision points

| Decision | Condition | Behavior | File:line | Invariant |
|----------|-----------|----------|-----------|-----------|
| Pass placement | after Verify green | Before review/stress/Gate 4; Full stress after pass | `AGENTS.md:56-70,80-97` | INV4 |
| Lightweight | T0 | Inline bounded pass, no artifact, no gate | `AGENTS.md:36-39` | INV3 |
| Artifact | Standard/Full | `.ai/work/<slug>/quality-pass.md` ≤60 lines | `AGENTS.md:62-65,86-89`, `prompts/templates/quality-pass.md` | INV3 |
| Greenfield artifact | code-bearing phase/tier | `.ai/work/<build-slug>/quality-pass/phase-NN[-<tier>].md` | `AGENTS.md:123-134` | INV3 |
| Behavior contract | any edit changes behavior/API/schema | Not a refactor: record + return/re-gate | `skills/refactor-changed-code/SKILL.md:69-77,116-128` | INV2 |
| Scope lock | out-of-scope/new file/dep | Record; stop; request delta/re-gate | `skills/refactor-changed-code/SKILL.md:116-128` | INV2 |
| Test protection | touched logic untested | Strengthen test in changed test file or defer + ASSUMED | `skills/refactor-changed-code/SKILL.md:98-102` | INV2 |
| Evidence blocking | missing/invalid record | MUST_FIX → CHANGES_REQUESTED | `commands/review-implemented-files.md:27-32,100,107-109` | INV5 |
| Contract check | command misses pass/skill | `verify.py` FAIL | `scripts/verify.py:227-311` | INV1 |

## E. Source code mapping

| Step | File:line | Responsibility | Task |
|------|-----------|----------------|------|
| Policy modes/order/artifacts | `AGENTS.md:36-134,136-145,182-196,200-214,285-308,312-334,381` | Stage placement, artifacts, greenfield rule | T2 |
| Skill procedure/contract | `skills/refactor-changed-code/SKILL.md:41-153` | Audit dimensions, behavior contract, stop rules | T3 |
| Boundary handoffs | `skills/apply-targeted-fix/SKILL.md`, `verify-bug-regression/SKILL.md`, `stress-test-implementation/SKILL.md`, `transfer-implementation-knowledge/SKILL.md` | Keep guards; point cleanup to pass | T3 |
| Artifact template | `prompts/templates/quality-pass.md` | ≤60-line evidence record | T4 |
| Review contract | `prompts/templates/review-implementation.md`, `commands/review-implemented-files.md:27-32,66-70,100,107-109` | Blocking evidence check + row | T4/T5 |
| Day-to-day lifecycle | `commands/ai-workflow.md:146`, `create-feature.md:97`, `fix-bug.md:97`, `refactor-feature.md:85`, `add-api-integration.md:81`, `add-tests.md:81`, `optimize-performance.md:76` | Pass step + re-verify | T5 |
| Greenfield lifecycle | `commands/build-minimum-system.md:109-122,672,747,797-806,852,950,1051`; `build-large-system.md:212-229`; `build-large-system-phases-11-20.md:7-19`; `build-large-system-phases-21-30.md:7-18`; `design-platform-core.md:179-214` | Phase rule + closures + records | T5 |
| Verifier | `scripts/verify.py:227-311,406` | Contract tokens, template fields, workflow refs | T6 |
| Validation | `docs/VALIDATION.md` §9; `.ai/work/post-implementation-quality-pass/quality-pass.md` | Evidence & failure-mode pass | T8/T9 |

## F. Production debugging guide

| Symptom | Start at | Then |
|---------|----------|------|
| Workflow reaches review with quality issues | `.ai/work/<slug>/quality-pass.md` | check existence/match vs diff; missing = MUST_FIX; run pass before review |
| New skill not loaded live | `opencode debug skill` | check `skills/refactor-changed-code/SKILL.md`; run `install.sh`; restart OpenCode |
| Verify reports stale parity | `python scripts/verify.py` | install to live config; re-run |
| Command misses quality-pass step | `python scripts/verify.py` `quality` line | add `refactor-changed-code` + pass to command; re-run |
| Pass altered behavior | `skills/refactor-changed-code/SKILL.md` §Behavior contract + Stop conditions | revert unit, return to implementation/plan; do not weaken tests |
| Greenfield phase has no record | `.ai/work/<build-slug>/quality-pass/phase-NN*.md` | check phase rule in phase file; phase gate with missing record is incomplete |
| Template record missing fields | `prompts/templates/quality-pass.md` | compare with `verify.py` field list; add missing evidence |

## G. Engineering ownership checklist

### Verified facts

- All 12 code workflows + review reference the pass/skill: `PASS quality 12 code workflows + review
  reference the quality pass` (`python scripts/verify.py`).
- New skill schema valid; skills: 16 pass; refs: 14 resolve; contract PASS.
- Sandbox install → `14 pass · 0 warn · 0 fail`; re-run install idempotent (`unchanged: 144`).
- Own quality pass recorded (`56` lines) with post-pass re-verification.

### Assumptions

- Model follows prompt-driven phase text in live sessions (same as existing gates).
- Mermaid renderers display the full-flow diagrams.

### Untested behavior

- No live Standard/Full session has run the pass after installation.
- Installed live config is user action; default repo verify has parity warnings until then.

### Remaining risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Prompt non-compliance | pass skipped | verifier contract + review MUST_FIX + consciously recorded task stage |
| Rubber-stamp record | false confidence | review cross-checks record against diff; baseline/re-verify required |
| Live drift | old workflow persists | `scripts/install.sh` + `verify.py` parity check |
| Partial install | mixed configs | skills copied before commands; parity detects; re-run installer |

### Understand more deeply

- **Why a separate stage, not a review step?** Review is read-only and independently authored;
  cleanup is an author action before review. Question: "Who fixes a dead-code finding in review,
  and how is it gated?" Read `AGENTS.md:143-145,194-196`, `commands/review-implemented-files.md:27-32`.
- **Why the behavior contract?** A refactor that changes outputs/errors/side effects is a hidden
  feature/bug change. Question: "Name five things a refactor must not change." Read
  `skills/refactor-changed-code/SKILL.md:69-77`.
- **Why block missing evidence?** Without it the mandatory phase can be silently skipped.
  Question: "What verdict follows a missing Standard/Full record?" Read
  `commands/review-implemented-files.md:66-70,100,107-109`.
