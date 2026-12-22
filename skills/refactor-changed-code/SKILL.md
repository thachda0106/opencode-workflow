---
name: refactor-changed-code
description: Post-implementation, post-test quality pass over all changed code — audit for dead code, duplication, naming, layer boundaries, error handling, types, and test quality; apply behavior-preserving refactors inside approved scope; re-run verification. Use after tests are green and before review, Gate 4, or a greenfield phase gate.
metadata:
  layer: quality
  stage: post-test
---

# Skill: refactor-changed-code

Make the changed code readable, coherent, and clean without changing what it does. This is the
explicit switch from "make it work" to "make it clean" — run after implementation and green
tests, before review or the phase gate.

Core rule: **a refactor preserves behavior**. If an edit changes outputs, errors, side effects,
ordering, contracts, or scope, it is not a refactor — stop and return to implementation/plan.

## When to use

- Every Standard/Full change after Verify passes, before `stress-test-implementation`, final
  summary, or Gate 4.
- Every code-bearing greenfield phase after its tests/checks pass, before its approval/Quality
  Gate (per phase, or per tier when a phase builds tiers).
- Lightweight changes: a bounded inline pass over the changed files; no artifact.
- When a reviewer asks for the changed code to be cleaned before merge.

Not for: behavior changes or bug fixes found during the pass (return to implementation/plan),
repo-wide cleanup, planned standalone refactors of untouched legacy code (`/refactor-feature`),
performance tuning (needs evidence; use `/optimize-performance`), or grading the implementation
(`review-implemented-files`).

## Inputs

1. The changed-file list and full diff: `git diff --name-status`, `git diff`.
2. `.ai/work/<slug>/plan.md` and `tasks.md` — approved scope, files, invariants.
3. `.ai/work/<slug>/implementation-flows.md` — behavior the code is meant to have.
4. Verification commands and results from the Verify step (must be green).
5. Existing patterns: use `locate-code-patterns`; when the project has architecture rules, run
   `validate-architecture` (read-only; it infers rules when none are documented).

## Procedure

### 1. Preconditions

- Confirm baseline verification is green and record the commands + results. If any check is red,
  stop: fix it in implementation first; never refactor red code.
- List the changed files, the approved scope, and the changed test files. Only these may be
  edited by this pass.

### 2. Audit every changed file in full

Read the whole changed files (not only the hunks), the surrounding code, and the reference
implementation. For **each** dimension below, record an outcome: `applied` (with `file:line` and
why behavior is preserved), `no change` (reason), or `deferred` (reason + risk/scope).

| # | Dimension | Look for |
|---|-----------|----------|
| 1 | Dead code / leftovers | Unused imports, variables, branches, params; debug output; commented-out code; TODOs without an owner; unreachable paths |
| 2 | Duplication & abstraction | Repeated blocks inside the change that deserve a named helper/constant; no new abstraction for a single caller; match the reference pattern |
| 3 | Function shape & naming | Long or deeply nested functions, mixed responsibilities, guard clauses/early returns, names that match domain terms and existing conventions |
| 4 | Architecture & boundaries | Thin controller/handler; business rules in service; data access behind repositories; dependency direction; no cross-boundary imports or cycles; no domain logic in DTOs/mappers |
| 5 | Error handling & contracts | Errors mapped once at the boundary; no swallowed catches; user-safe messages; no stack traces to clients; consistent error shapes |
| 6 | Types & validation | Strict types; no unnecessary `any`/casts; validation at the trust boundary; no duplicated mapping |
| 7 | State & transactions | Transaction wraps exactly the invariant, not I/O or validation; state transitions complete; no side effects in getters/mappers |
| 8 | Test quality | Tests assert behavior, not implementation; failure paths covered; no mock echoes; clear scenario names; no duplicated setup; would they fail if behavior broke? |
| 9 | Comments & docs | Comments explain why, not what; no stale comments; no commented-out code; no duplicated docs |
| 10 | Style | Matches the project's linter/formatter and surrounding style; do not reformat untouched lines |

### 3. Behavior contract

An edit preserves all of the following. If any must change, it is **not** a refactor:

- outputs, return shapes, error types/status codes/messages, validation outcomes;
- side effects, ordering, and timing semantics;
- logs, metrics, trace names, config defaults and lookup;
- transaction boundaries and query semantics.

### 4. Allowed and forbidden changes

**Allowed** (only inside approved scope):

- Rename private/internal symbols and update callers that are also inside approved scope.
- Extract private helpers preserving call order; replace duplication inside changed files.
- Remove dead code, debug output, commented-out code, and ownerless TODOs in touched code.
- Use guard clauses / early returns to flatten nested logic.
- Strengthen or add failure-path tests in test files already changed by the task.

**Forbidden**:

- Changing public APIs, function signatures used outside scope, schemas, config keys, or
  dependencies.
- Changing error semantics, side-effect order, or query semantics.
- Weakening, deleting, or altering existing assertions to make a refactor pass.
- Adding an abstraction for a single use or a new pattern without a stated reason.
- Performance optimization without evidence, cross-file architecture rewrites, or formatting
  untouched lines.

### 5. Untested paths

If touched logic has no test coverage, add or strengthen a test in a test file already changed by
the task before restructuring it. If that is not possible without a new file, do not restructure
that path: record it as `deferred`, mark it `ASSUMED`, and keep the risk explicit.

### 6. Apply, re-verify, record

- Apply one coherent refactor unit, then re-run the baseline verification commands. If anything
  fails, revert that unit and record it — never weaken tests or widen scope to go green.
- Repeat until the in-scope findings are resolved or explicitly recorded as `deferred`.
- Re-run the full mode verification at the end and quote the outputs.
- If code moved or was renamed, update `file:line` references in
  `.ai/work/<slug>/implementation-flows.md` (and `full-flow.md` when it exists).
- Record the pass in `.ai/work/<slug>/quality-pass.md` using `prompts/templates/quality-pass.md`
  (greenfield: `.ai/work/<build-slug>/quality-pass/phase-NN[-<tier>].md`). Lightweight: no
  artifact, report inline.

## Stop conditions

Stop immediately and report instead of editing when:

- Baseline verification is red.
- A fix would change behavior, public API, schema, config key, or dependency.
- The fix needs a new file, new dependency, or an edit outside approved scope.
- Tests fail after a refactor unit and cannot be restored behavior-preservingly.
- The change cannot be shown to preserve behavior.

Record the condition under "Considered, not changed"; behavior changes go back to
implementation/plan (Gate 2 delta if an approved decision or invariant changes); scope expansion
requires explicit approval/re-gate.

## Boundaries

- `validate-architecture`: read-only rule detection; this skill decides and applies the fix.
- `review-implemented-files`: independent read-only review; validates this record against the
  diff. This skill never replaces the review or the review verdict.
- `/refactor-feature`: a planned, user-invoked refactor workflow for selected legacy code; this
  is the post-test final audit of any change.

## Non-goals

- New features, bug fixes, behavior changes, or public contract changes.
- Unrelated cleanup or repo-wide refactoring.
- Performance tuning, dependency changes, or configuration changes.
- Rewriting existing tests to match the implementation.
- Reviewing or approving the change.

## Output

≤6 lines in chat:

```
Quality pass: <n> files audited · <n> changes applied · <n> deferred
Re-verified: <command → result>
Record: .ai/work/<slug>/quality-pass.md
```
