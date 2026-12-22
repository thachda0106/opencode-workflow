# Post-implementation quality pass — plan

Mode: Full Engineering (T2) · Tier: T2 · Date: 2026-12-22
Status: approved · Gate 2 delta approved 2026-12-22
Approved: Gate 1 — 2026-12-22 · Gate 2 — 2026-12-22 · Gate 2 delta — 2026-12-22
Objective: make every code-producing workflow run a mandatory, approved-scope quality pass over all
changed code after implementation and green tests, before final review/Gate 4 or the greenfield
phase gate.

## Scope

- In scope:
  - Policy: `AGENTS.md`.
  - Skill: new `skills/refactor-changed-code/SKILL.md`; boundary edits to `apply-targeted-fix`,
    `verify-bug-regression`, `stress-test-implementation`, `transfer-implementation-knowledge`.
  - Templates: new `prompts/templates/quality-pass.md`; `prompts/templates/review-implementation.md`.
  - Day-to-day code/test workflows: `ai-workflow`, `create-feature`, `fix-bug`,
    `refactor-feature`, `add-api-integration`, `add-tests`, `optimize-performance`.
  - Greenfield workflows: `build-minimum-system.md` (code-bearing Phases 5–9; Phases 1–4
    design/docs only), `build-large-system.md` (master phase-level rule), `build-large-system-
    phases-11-20.md` (code-bearing Phases 12–20; Phase 11 design/ADRs only), `build-large-system-
    phases-21-30.md` (code-bearing Phases 21–24, 26–27, 29–30; Phases 25/28 only when they change
    code or executable config), `design-platform-core.md` (Phase 4 code → Phase 5 pass).
  - Review: `review-implemented-files.md`.
  - Validation/docs: `scripts/verify.py`, `README.md`, `docs/ARCHITECTURE.md`,
    `docs/VALIDATION.md`; this feature's `.ai/work/` + `.ai/knowledge/` artifacts.
- Out of scope: `opencode.json`, permission matrix, `agents/`, `_retired/`, `context/`,
  `build-large-system-phases-01-10.md` (design/contract docs only), doc/read-only commands
  (`explain-logic`, `deep-dive`, `dive-into-project`, `fe-architecture`, `get-docs`,
  `knowledge-report`, `ownership-check`, `review-plan`, `review-pr`, `review-architecture`,
  `update-docs`), greenfield phase renumbering/new gates, live config install, application code.
- Re-tier point: a new config key/permission rule, a new dependency, runtime gate enforcement, or
  a schema/public-contract change.

## Invariants that must hold

| ID | Invariant | Test / check |
|----|-----------|--------------|
| INV1 | Every code/test-producing workflow runs the quality pass after verify/tests and before review/summary/Gate 4 or the greenfield phase gate; every code-bearing greenfield phase is covered by the phase-level rule; each references `refactor-changed-code` | `verify.py` quality-phase check (new) + file grep |
| INV2 | The pass is behavior-preserving only under a defined behavior contract; behavior/API/schema changes stop and return to implementation/plan; existing assertions are never weakened; baseline + post-pass verification commands and outputs are recorded | skill rules + template fields + task acceptance + review check |
| INV3 | Artifacts: Standard/Full → `.ai/work/<slug>/quality-pass.md`; greenfield → `.ai/work/<build-slug>/quality-pass/phase-NN[-<tier>].md` per code-bearing phase/tier; Lightweight inline, no artifact; no new gate; records ≤60 lines | template + `verify.py` tokens + AGENTS.md |
| INV4 | Order: Full day-to-day Implement → Verify → Quality pass → re-verify → stress-test/flow reconcile → Gate 4; Standard → Verify → Quality pass → re-verify → summary; greenfield code-bearing phase: tests green → quality pass → re-verify → phase gate. Verify tables no longer list stress pass as a Verify step | AGENTS.md + command sequences + `verify.py` tokens |
| INV5 | Review stays read-only; missing/invalid quality-pass evidence for Standard/Full or a code-bearing greenfield phase = **MUST_FIX → CHANGES_REQUESTED**; Standard final summary cites the artifact; review cross-checks record vs diff | command text + review template |
| INV6 | No new config keys, no new dependency, no gate-count change (T0=0, T1=3, T2=4) | `verify.py` config/gate checks |
| INV7 | Existing contract preserved: T0/T1/T2, G1–G4, epistemic labels, legacy paths, skill schema; `verify.py` → 0 fail | full `verify.py` run |
| INV8 | Existing no-refactor scope guards are retained in `apply-targeted-fix` / `verify-bug-regression`; a post-verification handoff pointer is added; stress/knowledge ordering updated | grep + review |
| INV9 | Tooling constraints respected: skill name = directory + description 40–1024 chars; exact-case AGENTS tokens; no bare backticked `quality-pass` in AGENTS.md; no literal `HARD STOP` added; context refs conditional; parity verified in sandbox | `verify.py` (default and `OPENCODE_CONFIG_DIR` run) |

## Findings summary

The original gap stands: no stage audits or refactors changed code after tests pass (`AGENTS.md:36-85`,
`commands/ai-workflow.md:11-19`; command endings; `skills/apply-targeted-fix/SKILL.md:46-52`;
`skills/verify-bug-regression/SKILL.md:46-50`; read-only review
`commands/review-implemented-files.md:43-62,155-158`). Plan reviewed by `code-reviewer`: 7 MUST_FIX
+ 5 SHOULD_FIX. This revision incorporates all: greenfield phase coverage and artifact convention,
clarified scope/test rules, concrete skill/template evidence contract, blocking review finding,
task ordering/metadata, stress/review/flow reconciliation, `verify.py` compatibility, contract edit
checklists, preserved scope guards, and per-command insertion matrix.

## Architecture decisions

| ID | Decision | Alternative rejected | Why |
|----|----------|----------------------|-----|
| D1 | Add a distinct **Quality pass** stage after Verify, before review/stress-test: Lightweight inline; Standard/Full artifact `quality-pass.md`; Full re-verify → stress-test → Gate 4 | Fold a checklist into implement/verify; add Gate 5 | explicit switch from "make it work" to "make it clean" + evidence, without gate inflation |
| D2 | One new skill `refactor-changed-code` owns the pass with a concrete audit/evidence contract (dimensions, behavior contract, allowed/forbidden changes, baseline + post verification, stop conditions, boundaries) | Extend `review-implemented-files` to fix; reuse `/refactor-feature` | review stays read-only; `/refactor-feature` is a user-invoked gated workflow |
| D3 | Separate artifact via `prompts/templates/quality-pass.md` (≤60 lines): baseline verification, files audited, per-dimension outcomes, changes applied, considered-not-changed, post-pass re-verification, coverage/assumed, residual risks, ref updates | Fold into `review.md` or `plan.md` | review is independent/read-only evidence; pass record is compact author evidence |
| D4 | Scope lock: edit only files already in approved scope plus test files already changed by the task (strengthen/add cases only). New file, out-of-scope call-site, dependency, public API/schema, or behavior change → record and stop; request scope delta/re-gate | Allow direct call-site edits and opportunistic cleanup | prevents scope creep and hidden behavior change; resolves conflict with test-first rule |
| D5 | Cover all code-producing workflows including greenfield via a phase-level rule + explicit phase lists in all four greenfield command files (`build-minimum`, `build-large-system`, `phases-11-20`, `phases-21-30`) + `design-platform-core`; per-phase/per-tier records; no phase renumbering/new gates | Only day-to-day commands; only Phase 18; renumber phases | "all workflows" without breaking the 9/30-phase docs |
| D6 | Extend `scripts/verify.py` with quality-pass contract checks (required template, AGENTS tokens, skill reference in all code-producing workflow commands, review references `quality-pass.md`; shared list constant) | Rely on convention only | prevents drift, consistent with existing contract enforcement |
| D7 | Quality-pass evidence is blocking: missing/invalid record = MUST_FIX/CHANGES_REQUESTED; Standard final summary cites the artifact; review cross-checks the record against the actual diff | SHOULD_FIX with tracked follow-up | a mandatory invariant that can be approved while skipped is not enforced |
| D8 | Ordering: quality pass executes before Full stress-test/flow reconciliation, before validation evidence is recorded, and before Gate 4/independent review; re-run the full verification set after any pass edits | Record validation before pass; stress pass on pre-pass code | final code must be what stress/review/evidence evaluate |
| D9 | Preserve existing surgical/no-unrelated-refactor guards; add a handoff pointer that cleanup of changed code belongs to `refactor-changed-code` after verification passes | Remove/replace no-refactor rules | keeps guardrails against refactoring before tests pass or outside the fix |

### Skill contract (D2) — required content

- **Preconditions:** baseline verification commands recorded with results (green); changed files +
  approved scope listed; changed test files identified; red baseline → stop.
- **Audit dimensions with per-dimension outcome** (`applied` with file:line/why, `no change` with
  reason, `deferred` with reason+scope/risk): dead code/leftovers · duplication & justified
  abstraction (no new abstraction for one caller) · function shape & naming · layer boundaries /
  clean architecture (thin handler, domain in service, data access behind repository, no cycles,
  dependency direction; load `validate-architecture` when rules exist) · error handling/contracts
  (mapped once, no swallowing, safe messages) · strict types & trust-boundary validation ·
  transaction/state placement · test quality (asserts behavior, failure paths, no mock echoes, no
  weakened/changed assertions) · comments/docs · formatting/style (no unrelated reformat).
- **Behavior contract to preserve:** outputs, error types/status/messages, side effects and
  ordering, logs/metrics/trace names, config defaults, query semantics, transaction boundaries.
  Any change to these is not a refactor.
- **Allowed:** private/internal renames inside scope, extract private helpers preserving order,
  remove duplication within changed files, remove dead code/debug/commented code/todos without
  owner, guard clauses/early returns, add/strengthen tests in changed test files.
- **Forbidden:** public API/signature/schema/config-key/dependency changes, error-semantics
  changes, side-effect reordering, weakening/deleting tests, single-use abstractions, evidence-free
  performance optimization, cross-file architecture rewrites, formatting untouched lines.
- **Untested path rule:** if touched logic has no test, add/strengthen one in a changed test file
  before restructuring; if not possible without a new file, defer that path, mark ASSUMED, record.
- **Stop conditions:** red baseline; behavior change needed; out-of-scope/new file/dep/API;
  tests fail and cannot be fixed behavior-preservingly; refactor not provably behavior-preserving.
- **Evidence:** baseline and post-pass command/output tables; per-edit entries; considered-not-
  changed list; flow/doc references updated when code moved.
- **Boundaries:** `validate-architecture` detects rules (read-only); `review-implemented-files`
  independently validates the record vs diff; `/refactor-feature` is a planned user refactor
  workflow; this skill is the post-test final audit of any change.

## Trade-offs

- Standard/Full pay one more code pass and re-run checks — accepted because it targets the reported
  re-review/refactor cost.
- One more artifact per Standard/Full change; greenfield adds one record per code-bearing phase/tier
  — mitigated by ≤60 lines, one template.
- `AGENTS.md` and commands grow a few lines — policy stays in AGENTS.md, procedure in the skill.
- Greenfield files are large — edits stay localized: header rule + gate closure lines + Phase 7/18
  per-tier detail + `design-platform-core` Phase 5 step.

## Impacted components

| Component | Change | Contract |
|-----------|--------|----------|
| `AGENTS.md` | quality-pass stage in modes/order/artifacts/recovery/never/assets + greenfield phase rule | always-loaded policy |
| `skills/refactor-changed-code/SKILL.md` (new) | audit contract, behavior contract, evidence, stop conditions, boundaries | skill interface |
| `prompts/templates/quality-pass.md` (new) | evidence template ≤60 lines | artifact shape |
| day-to-day commands (7) | quality-pass step/section after verify + skill reference | entry points |
| greenfield commands (5) | phase-level rule + code-bearing phase closures + per-phase/tier record path | entry points |
| `review-implemented-files.md` + review template | validate quality-pass evidence; missing = MUST_FIX; compliance row | review contract |
| 4 existing skills | boundary alignment: handoff pointers only; keep guards | skill interface |
| `scripts/verify.py` | quality-pass contract check | validation interface |
| `README.md`, `docs/ARCHITECTURE.md`, `docs/VALIDATION.md` | describe + validate the stage | docs |

## Migration strategy

None — no schema or data. Markdown/Python changes only; live sync stays `scripts/install.sh`
(additive, user-run). Transaction boundaries: N/A (no runtime data).

## Failure modes

| If this fails | System state | Handled how |
|---------------|--------------|-------------|
| Pass skipped / not recorded | Quality issues still reach review | `verify.py` command/token check; review MUST_FIX; Gate 4 evidence |
| Behavior changes inside "refactor" | Hidden behavior/API change | behavior contract + baseline/post verification + stop conditions + review cross-check |
| Weak tests → subtle break | Green tests, wrong semantics | strengthen existing test before restructuring; otherwise defer path + ASSUMED; never weaken assertions |
| Scope creep into adjacent code | Unreviewed diff, larger review | approved-scope lock + considered-not-changed + re-gate |
| Greenfield phase bypasses pass | Code from 12–20/21–30/5–9 skips audit | phase-level rule + enumerated phases + per-phase closures + `verify.py` file check |
| Missing evidence approved | Mandatory invariant unenforced | MUST_FIX/CHANGES_REQUESTED in review; Standard summary must cite artifact |
| Flow/source references stale after moves | Diagrams lie | pass updates refs; post-pass flow reconciliation before Gate 4 |
| Validation evidence stale | Numbers don't match final code | validation recorded after the pass (T8 → T9) |
| Command drift | Some workflows miss the phase | `verify.py` quality-phase check fails |
| Live config not synced | Live sessions unchanged | parity warning; sandbox install verification; user runs `install.sh` |

## Security

No trust-boundary code, secrets, credentials, or permission changes. `opencode.json` untouched.
The verifier only reads repository files; the skill inherits the existing secret-file denies.

## Rollback

Normal git revert of this repo; if installed, restore from `install.sh` timestamped backup. No
database, production state, or live config is touched by this task.

## Tooling constraints (`verify.py`)

- Skill frontmatter: `name` = directory; description 40–1024 chars; allowed keys only.
- Workflow tokens are case-sensitive: `AGENTS.md` must contain exact `Quality pass`,
  `quality-pass.md`, `refactor-changed-code`.
- Don't backtick a bare `quality-pass` in `AGENTS.md` (unknown-name WARN); use `quality-pass.md`.
- No literal `HARD STOP` added to day-to-day commands (gate-policy check).
- No unconditional `context/*.md` references in commands/skills (use `validate-architecture`).
- Default-dest `verify.py` will WARN on parity until the user installs; use a sandbox
  `OPENCODE_CONFIG_DIR` for a clean 0-warn run.

## Verification strategy

```bash
python scripts/verify.py                              # 0 fail; new quality check PASS; parity WARN expected
OPENCODE_CONFIG_DIR=<temp> bash scripts/install.sh    # sandbox install (all new files)
OPENCODE_CONFIG_DIR=<temp> python scripts/verify.py   # 0 fail, 0 warn incl. parity
bash scripts/install.sh --dry-run                     # read-only; shows added/updated files
rg -n "refactor-changed-code|quality-pass|Quality pass" AGENTS.md commands skills prompts scripts
```

Plus rule-based walkthroughs (Lightweight, Standard, Full, greenfield phases) recorded in
`docs/VALIDATION.md` after the quality pass. Real-session adherence (prompt-driven) remains
ASSUMED/UNTESTED, like the existing gates.

## Acceptance criteria

- [ ] `python scripts/verify.py` → 0 fail with new quality-phase check PASS; sandbox verify → 0 fail, 0 warn.
- [ ] Every day-to-day code/test workflow and every greenfield phase file carries the phase-level rule/step and references `refactor-changed-code`.
- [ ] `refactor-changed-code` skill contains the full D2 contract; `quality-pass.md` template and review template rows exist.
- [ ] `review-implemented-files` makes missing/invalid quality-pass evidence a MUST_FIX; Standard summary cites the artifact.
- [ ] Existing no-refactor scope guards retained; stress/knowledge ordering updated.
- [ ] This change's own quality pass recorded, then validation evidence (post-pass), independent review, knowledge package (4 files) + `.ai/knowledge/index.md` at budgets.

## Non-goals

- Changing gate counts, adding a gate, or changing T0/T1/T2 triggers.
- Automated/runtime gate enforcement or CI wiring.
- Rewriting read-only/analysis/doc-only commands, design-only greenfield phases (01–10, 04–11
  design phases, build-minimum 1–4), or `agents/`.
- Greenfield phase renumbering or new phase gates.
- Repo-wide cleanup or extra refactors beyond this feature's scope.
- Installing to `~/.config/opencode` (user action) or changing `opencode.json`.

## Approved baseline

Original Gate 2 baseline approved 2026-12-22. Revised 2026-12-22 to address `code-reviewer`
findings (7 MUST_FIX + 5 SHOULD_FIX); revised baseline approved 2026-12-22 (Gate 2 delta).
Any further change to a decision, invariant, or scope requires a delta and re-approval.
