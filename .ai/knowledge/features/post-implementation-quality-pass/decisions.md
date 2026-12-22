# Post-implementation quality pass — decisions

Mode: Full Engineering · Date: 2026-12-22

| ID | Decision | Alternative considered | Reason | Trade-off | Revisit if |
|----|----------|------------------------|--------|-----------|------------|
| D1 | Insert a **Quality pass** after Verify, before review/stress/Gate 4 | Fold into implement/verify; add Gate 5 | Explicit switch to cleanup + evidence without gate inflation | Standard/Full pay one more pass + re-run | Trial shows no reduction in re-review time |
| D2 | New `refactor-changed-code` skill owns the pass | Extend review to fix; reuse `/refactor-feature` | Review stays read-only; `/refactor-feature` is a separate planned workflow | One more skill; must stay clearly bounded | Skill duplicates another procedure in practice |
| D3 | Separate `quality-pass.md` artifact + template (≤60 lines) | Fold into `review.md`/`plan.md` | Review is independent/read-only; compact author evidence | One more artifact per Standard/Full change | Record becomes ceremony without reader value |
| D4 | Scope lock: approved files + changed test files; behavior-preserving only; stop/re-gate on gaps | Allow direct call-site edits + opportunistic cleanup | Prevents scope creep and hidden behavior change | Some genuinely useful cleanup deferred | Real changes show frequent legitimate out-of-scope call-site fixes |
| D5 | Phase-level greenfield rule + per-phase/tier records; no renumbering | Only day-to-day commands; rename phases | Covers all code-bearing phases without breaking 9/30-phase docs | Many phase files touched; per-tier record count | Greenfield flows restructured later |
| D6 | Extend `verify.py` with quality-pass contract checks | Rely on convention | Prevents drift consistent with existing checks | Checker must be updated when workflows change | Checker blocks legitimate workflow variation |
| D7 | Missing/invalid pass evidence = MUST_FIX → CHANGES_REQUESTED | SHOULD_FIX with follow-up | Makes mandatory-stage skipping block approval | Reviewer cannot approve known-missing record | Evidence requirement judged excessive |
| D8 | Pass executes before stress-test, flow reconciliation, validation evidence, and review | Record evidence before pass; stress pass before cleanup | Final code is what gets stress-tested, reviewed, and recorded | Slight serialization; full re-run after pass | Stress test proves it must run before cleanup |
| D9 | Preserve existing no-refactor guards; add handoff pointers only | Remove/replace `NO Refactoring` bullets | Prevents cleanup before verification or outside fix scope | Slight duplicate warning in fix flows | Guards conflict in practice |

## Decision contexts

- **D1:** User pain was human re-review/refactoring after implementation; existing review is
  read-only and post-hoc. A distinct stage is the smallest change that actually cleans code
  before review. Gate 5 was rejected because gates are already 0/3/4 and the pass sits inside
  the implementation phase.
- **D2:** `validate-architecture` detects rule violations only; `review-implemented-files`
  must remain independent. The new skill references detection tools but owns allowed edits,
  behavior contract, and stop conditions.
- **D3:** The record captures baseline commands, per-dimension outcomes, applied/deferred
  changes, post-pass verification, and assumptions so review can cross-check claims vs diff.
- **D4:** Allowed scope is strict; test-first safety is retained by allowing tests only inside
  changed test files (or deferring untested paths as ASSUMED). New files/deps/API/schema stop.
- **D5:** Greenfield phases produce code/config beyond Phase 18. A rule at the top of each
  phase file plus closure lines before each code-bearing gate covers them without renumbering.
- **D6:** `check_quality_phase` enforces skill presence, template fields, AGENTS tokens, and
  pass/skill references in 12 workflow commands + review.
- **D7:** Without blocking severity, a skipped mandatory stage could pass as
  `APPROVED_WITH_COMMENTS`; the review verdict now requires a valid record or `MUST_FIX`.
- **D8:** Evidence recorded before the pass went stale if the pass edited files; task order
  and workflow text now place the pass before stress/flow reconciliation/validation/Gate 4.
- **D9:** Existing guards ("NO Refactoring", scope-lock rules) prevent cleanup before tests;
  they stay and point cleanup to the post-verification pass.

## Known limitations

- Prompt-driven adherence; no runtime enforcement.
- Review cross-check is model judgement; green checks never prove correctness.
- Live config must be installed (`install.sh`) and OpenCode restarted.

## Follow-ups

| Item | Trigger | Owner |
|------|---------|-------|
| Live trial of quality pass | first Standard/Full change after install | developer |
| Gate/phase fatigue review | after 10 Standard/Full changes | developer |
| Revisit scope lock if call-site churn dominates | recurring deferred call-site fixes | developer |
