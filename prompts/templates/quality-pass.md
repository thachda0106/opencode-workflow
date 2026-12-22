# Template — quality pass (post-test)

> Work artifact. Target: `.ai/work/<slug>/quality-pass.md` for Standard/Full.
> Greenfield: `.ai/work/<build-slug>/quality-pass/phase-NN[-<tier>].md` per code-bearing phase/tier; tier may be a label (e.g. vertical-slice).
> Lightweight: run inline; no artifact. Keep every record ≤60 lines.

Mode: <Standard | Full Engineering> · Date: <YYYY-MM-DD> · Skill: `refactor-changed-code`
Scope: <n> changed files (+ <n> changed test files) · Plan: `.ai/work/<slug>/plan.md`

## Baseline verification (before any pass edit)

| Check | Command | Result |
|-------|---------|--------|

## Files audited

- <path> — <code | test | config | docs>

## Dimension outcomes

| # | Dimension | Outcome | Evidence / reason |
|---|-----------|---------|-------------------|
| 1 | Dead code / leftovers | applied · no change · deferred | |
| 2 | Duplication / abstraction | | |
| 3 | Function shape / naming | | |
| 4 | Architecture / boundaries | | |
| 5 | Error handling / contracts | | |
| 6 | Types / validation | | |
| 7 | State / transactions | | |
| 8 | Test quality | | |
| 9 | Comments / docs | | |
| 10 | Style | | |

## Changes applied

| # | File:line | Dimension | Change | Why behavior is preserved | Verified |
|---|-----------|-----------|--------|---------------------------|----------|

## Considered, not changed

| File:line | Issue | Reason |
|-----------|-------|--------|

Reasons: out of scope · behavior change (return to implementation) · new file / dependency /
API / schema (re-gate) · risk > benefit · untested path (ASSUMED).

## Re-verification after pass

| Check | Command | Result |
|-------|---------|--------|

## Coverage and assumptions

- Covers: <scenario → test>
- Deferred / ASSUMED: <path — why>
- Flow/doc refs updated: <none | file:line updated>

## Residual risks

- <risk — impact — follow-up>
