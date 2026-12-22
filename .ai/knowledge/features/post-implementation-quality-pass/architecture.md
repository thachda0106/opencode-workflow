# Post-implementation quality pass — architecture

Mode: Full Engineering · Date: 2026-12-22

## Component boundaries

| Component | Owns | Does not own | Boundary |
|-----------|------|--------------|----------|
| `AGENTS.md` | Stage order, artifact paths, greenfield rule, evidence policy | Audit checklist details | always-loaded policy |
| `refactor-changed-code` skill | Audit dimensions, behavior contract, allowed/forbidden edits, stop rules | Review verdicts, behavior fixes, repo-wide refactoring | loaded on demand |
| `quality-pass.md` template | Evidence record shape (baseline, outcomes, edits, re-verify, risk) | The audit itself | `.ai/work/` artifact |
| Code-producing commands | When the pass runs, preconditions, re-verify commands | Checklist internals | entry points |
| `review-implemented-files` | Independent validation of record vs diff; MUST_FIX severity | Fixing code, editing the record | read-only review |
| `scripts/verify.py` | Template/token/workflow-reference contract checks | Engineering judgement, runtime enforcement | validation |

## Dependencies

| From | To | Contract | Direction |
|------|----|----------|-----------|
| Commands | `AGENTS.md` | Stage placement and artifact paths | command reads policy |
| Commands | `refactor-changed-code` | Audit procedure and stop conditions | command loads skill |
| `refactor-changed-code` | `validate-architecture`, `locate-code-patterns` | Rule detection and reference pattern | skill loads skills |
| Skill/template | `AGENTS.md`, plan/tasks/flows | Scope, invariants, intended behavior | inputs |
| `review-implemented-files` | quality-pass record + diff | Cross-check evidence vs actual change | read-only review |
| `scripts/verify.py` | `AGENTS.md`, commands, skill, template | Presence, fields, references | validation reads repo |

## Architectural patterns

- **Separate stage, no new gate.** Quality pass sits inside existing lifecycle; gates remain
  0/3/4. Rejected: Gate 5 (gate fatigue, extra round-trip).
- **Author evidence, independent review.** The pass record is author input; review stays
  read-only and validates it. Rejected: making the reviewer fix findings (collapses roles).
- **Behavior contract + scope lock.** Behavior-preserving only; edits limited to approved files
  and changed test files. Rejected: opportunistic cleanup (hidden behavior/scope creep).
- **Phase-level greenfield rule.** Code-bearing phases end with the pass before their gates;
  no phase renumbering. Rejected: only Phase 18 / only day-to-day commands (coverage gaps).

## Data ownership

| Data | Owner | Readers | Written by | Consistency rule |
|------|-------|---------|------------|------------------|
| Stage order/policy | `AGENTS.md` | commands, review | maintainer | `verify.py` tokens |
| Pass procedure | skill | commands, reviewers | maintainer | skill frontmatter/schema |
| Pass record | implementing AI | reviewer, knowledge package | pass run | template fields; ≤60 lines |
| Greenfield records | phase AI | phase gate, reviewer | per phase/tier | `quality-pass/phase-NN[-<tier>].md` |
| Verdict | review command | human (Gate 4) | read-only reviewer | missing/invalid record = MUST_FIX |

## Integration points

| Integration | Protocol | Failure mode | Retry / timeout | Auth |
|-------------|----------|--------------|-----------------|------|
| OpenCode skill loader | filesystem `SKILL.md` | skill missing until restart | `install.sh` + restart | none |
| OpenCode command loader | filesystem Markdown | command stale until restart | `install.sh` + restart | none |
| `install.sh` | additive copy + backup | partial copy possible | re-run (idempotent) | local user |
| `verify.py` | local Python read | reports FAIL/WARN | re-run after fix | none |

## Boundaries that must not be crossed

- A behavior change presented as a refactor.
- Editing outside approved scope or adding files/dependencies/public contracts in the pass.
- Weakening or altering existing assertions to make a refactor pass.
- Review fixing code or accepting a record without checking the diff.
- Skipping the pass evidence for Standard/Full or a code-bearing greenfield phase.

## Known limitations

- Prompt-driven phase; `verify.py` checks contract text, not runtime adherence.
- Live config requires `install.sh` + OpenCode restart; parity warns until then.
- Review/record cross-check is still model judgement; evidence labels remain epistemic, not proof.
