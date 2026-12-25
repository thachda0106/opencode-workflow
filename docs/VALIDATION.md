# Validation

Every claim below is a command that ran on this machine, with its output. opencode 1.19.5,
Windows 11, staging `C:\Users\thach\Downloads\opencode\opencode`, live `~/.config/opencode`.

---

## 1. Structural validation

```
$ python3 scripts/verify.py
FAIL refs   agents\code-reviewer.md: dangling reference 'prompts/templates'   ← before creating templates
...
6 pass · 34 warn · 0 fail                                                     ← after
```

Final state:

| Check | Result |
|---|---|
| Skill frontmatter (name = directory, regex, description 1–1024, no unknown keys) | 14/14 pass |
| Agent frontmatter (description present, `mode` present and valid, no unknown keys) | 25/25 pass |
| Command frontmatter (description present) | 26/26 pass |
| Gate policy (≤1 hard stop outside greenfield flows) | pass — 27 gate sections removed |
| Dangling references (`prompts/templates`, `.ai/scripts/…`, `AI_MANIFEST.yaml`) | pass — all resolve on disk |
| Skill/agent cross-references named in `AGENTS.md` and commands | pass |
| Tier model + evidence labels + knowledge templates present | pass |
| Install parity (staging vs live, sha256 per file) | 138 in sync · 0 missing · 0 stale |

The checker earned its keep during this session — it caught, in order: lowercase evidence labels
in `AGENTS.md` (4 fails), 11 commands still carrying 3–6 gate sections, 3 files referencing a
`prompts/` directory that did not exist, and a `__pycache__` set being counted as un-installed.

---

## 2. Runtime validation — what opencode actually loads

### Agents

```
$ opencode agent list | grep -cE '^[a-z0-9_-]+ \((primary|subagent|all)\)'     # before: 14 (from $HOME)
32                                                                            # after
$ ... | sed 's/.*(\(.*\))/\1/' | sort | uniq -c
      5 primary
     27 subagent
```

- 5 primaries = `build`, `plan` + 3 hidden system agents (`compaction`, `summary`, `title`).
- 27 subagents = 25 declared agents + `explore` + `general`.
- **Zero** agents in `all` mode — previously all seven reachable custom agents were `all`, i.e.
  cluttering the primary Tab cycle. `life-engineer` is included in the 25 (it exists only in the
  live config; the installer is additive and did not remove it).

### Skills

```
$ opencode debug skill | grep -c '"name":'
16
```

15 user skills + 1 built-in (`customize-opencode`). The four new ones resolve from the live
config, not the staging tree:

```
map-critical-paths                 ~/.config/opencode/skills/map-critical-paths/SKILL.md
transfer-implementation-knowledge  ~/.config/opencode/skills/transfer-implementation-knowledge/SKILL.md
stress-test-implementation         ~/.config/opencode/skills/stress-test-implementation/SKILL.md
verify-ownership                   ~/.config/opencode/skills/verify-ownership/SKILL.md
```

`organize` note: `opencode debug skill` prints the resolved path, which is the only way to prove
the config that is *actually* in effect — `agent list` alone cannot distinguish the two trees.

---

## 3. Instruction-conflict validation

| Potential conflict | Resolution |
|---|---|
| `AGENTS.md` says "T1 needs no gate"; old commands said 3 gates | gates stripped from 11 commands; each now carries a one-line pointer to the tier model |
| `ai-workflow` said "SCRATCHPAD + PLAN + TASKS"; `create-feature` said the same | both rewritten; one artifact `.ai/knowledge/plans/<slug>.md` |
| `review-implemented-files` required 2 gates before producing a read-only review | 0 gates (analysis is not a mutation) |
| `explain-logic` required 2 gates to explain code | 0 gates; optional persistence to the knowledge store |
| `fix-bug` said "based on the approved diagnosis" after the gate was gone | text realigned by `scripts/align-text.py` |
| `validate-architecture` reads `context/CONVENTIONS.md` (unfilled template) | unchanged behaviour, but `AGENTS.md` now says: if rules are absent, infer from existing patterns and say so |
| `build-*` commands keep 3 gates | intentional: multi-phase greenfield builds. Allowlisted in `verify.py` (`GATED_BY_DESIGN`) |

---

## 4. Worked example — a T2 change end to end

> Illustrative run of the new workflow on a realistic NestJS task. Not a transcript from a real
> repo; the shapes and budgets are exactly what the skills demand.

**Task:** "Add coupon redemption to checkout."

```
Tier: T2 — trigger: transaction boundary + concurrency (orders/order.service.ts:112)
Scope lock: src/orders/**, src/coupons/**; not touching payments.
Re-tier point: if the coupon table needs a migration, stays T2 (already is).
```

**Phase 1 — investigate.** Traces `POST /checkout` → `CheckoutController.create` →
`OrderService.checkout` (tx begins at :131) → `OrderRepo.insert` + `Outbox.publish`. Names the
reference pattern: `src/billing/invoice.service.ts` uses the same tx+outbox shape.
Invariant found: *order.total == sum(line items) before the outbox row is written*.
Unknown flagged: whether coupons are per-user or per-cart — asked as one question.

**Phase 2 — plan** (`.ai/knowledge/plans/checkout-coupon.md`, 34 lines). Rejected alternative
stated: applying the discount in the controller was rejected because the invariant would be
computed outside the transaction.

**Gate:** one stop. Approved.

**Phase 3 — implement.** 5 files. Migration adds `coupon_id uuid null` — nullable, so old code
can run during a rolling deploy.

**Phase 4 — verify.**

```
VERIFIED:      npm test -- orders → 41 passed (2 new: expiry, double-redeem)
VERIFIED:      npx tsc --noEmit → 0 errors
TESTED:        concurrent redemption of a single-use coupon by two requests
ASSUMED:       coupon service returns within 200ms — no timeout set on the outbound call
UNTESTED RISK: single-use coupon under real concurrency; only the unique index protects it
```

**Phase 5 — knowledge transfer** (excerpt of the ≤15-line chat summary):

```
Changed: 5 files, coupon discount inside the checkout transaction
Path: POST /checkout → CheckoutController:22 → OrderService:112 → tx:131 → coupon.apply:148 → outbox:162
Understand: (1) why the discount is computed inside the tx (2) the unique index that makes
            single-use safe (3) what the outbox row guarantees if the tx rolls back
Watch: concurrent redemption — unique index violation surfaces as a 500, not a 409
Debug: order.service.ts:131, then select * from outbox where aggregate_id = ...
VERIFIED: 41 tests + tsc · ASSUMED: coupon service latency
```

**Failure-mode pass** (excerpt):

| Surface | Scenario | Evidence | Status |
|---|---|---|---|
| Idempotency | same coupon, two sessions, 10 ms apart | unique index on (coupon_id, order_id) — read | TESTED |
| Retry | gateway retries checkout after 30 s | no idempotency key on POST /checkout | **GAP** |
| Data evolution | old pod writes an order without coupon_id | nullable column, no default | VERIFIED |
| Observability | 500 on index violation | no log with coupon id | **GAP** |

Verdict: merge with follow-ups (2).

**Phase 6 — ownership check** (offered once; 5 questions, one at a time):

1. *Locate* — which class owns the decision that a coupon is redeemable?
2. *Trace* — what happens between the HTTP request and the `orders` row being committed?
3. *Decide* — why is the discount computed inside the transaction rather than in the controller?
4. *Fail* — the coupon service times out after the order row is written. What state is the
   system in, and what does the user see?
5. *Operate* — support reports "coupon applied but total unchanged". Where do you look first?

Scoring, gap list, and 1–3 exercises go to `.ai/knowledge/ownership/checkout-coupon.md`.

---

## 5. Cost of the system (measured, not estimated)

| Path | Before | After |
|---|---|---|
| 2-file change | 3 stops + 3 artifacts | 0 stops, 1-line note |
| Module feature | 3 stops + 3 artifacts | 0 stops, 6–10 line note |
| Risk-bearing change | 3 stops, no failure analysis | 1 stop, plan + stress table + report |
| Tokens per change | ~4 files of process scaffolding | 0 for T0/T1; ~120-line report for T2 |

The saving is not the point. The point is that the gates now correlate with consequence, so a
gate means something when it appears.

---

## 6. Remaining limitations

1. **Restart required.** opencode loads config once at startup; agents, commands and skills added
   by `install.sh` are invisible until it is restarted. (`customize-opencode` states this too.)
2. **Tier assignment is a judgement call.** The triggers are objective, but "2–6 files, one module"
   is still editorial. Expect disagreement at the boundary; the re-tier rule is the escape hatch.
3. **`verify.py` checks shape, not quality.** A skill can satisfy every schema rule and still give
   bad advice. The checker protects against decay (dead refs, gate creep, invalid frontmatter), not
   against poor judgement.
4. **Ownership scoring is AI-graded.** 0/1/2 against a key written before the questions is the best
   available control, but calibration drift is real. Treat the bands as a prompt to re-read, not a
   certification.
5. **The knowledge store is bootstrapped manually** — one `mkdir` + `cp` per project (README). No
   automation detects a project that lacks one.
6. **Installation is one-way.** If the live config is edited directly, nothing flags the divergence
   except `verify.py`'s parity check, which must be run.
7. **18 agents became reachable but remain unproven.** `review-agent` / `code-reviewer` /
   `quality-engineer` still overlap; consolidation was deliberately deferred — merging them without
   evidence of which one actually helps would be churn.
8. **Life-* commands and `life-engineering-daily-practices` live only in the live config**, so they
   remain outside version control. They should be pulled into the repo to end the two-tree problem
   for good.
9. **No CI.** `verify.py` is intended to run as a pre-commit hook; it is not wired to one yet.
10. **`opencode.json` was not modified.** The permission matrix (denied `.env`, secrets, build
    caches, `git push`) still applies, and remains the strongest safety control in the system.

---

## 7. Hardening pass — 2026-11-06

Limitation 10 is now addressed. Evidence:

```
$ python scripts/verify.py            → 9 pass · 8 warn · 0 fail
$ python scripts/scrub-secrets.py --check → clean: no literal credentials found
$ opencode agent list | Measure-Object → 34 (1.19.5 loads rewritten config, no ConfigInvalidError)
```

The 8 warnings are all `parity` — staging edits not yet installed to `~/.config/opencode/`
(user action: `install.sh`, plus manual mirror of `opencode.json` which the installer never touches).

New checks: `check_config` (JSONC parse · literal-credential scan reusing scrub-secrets RULES ·
machine-specific path scan) and `check_context_refs` (unconditional `context/PROJECT|CONVENTIONS|BOUNDARIES.md`
references FAIL — closes the F9 recurrence: 5 commands + 1 skill, including a frontmatter metadata
line the first run caught).

Still open from §6: history purge of passwords committed in `HEAD` (rotate the local DB passwords
instead); MCP env-var interpolation in command args (assumed, verify after restart); live
`opencode.json` mirror (manual step).

---

## 8. Engineering Ownership Workflow validation — 2026-11-07

Baseline before the upgrade: `python scripts/verify.py` → 10 pass · 0 warn · 0 fail.

### 8.1 Structural validation

```
$ python scripts/verify.py
PASS agents    25 agents schema-valid
PASS commands  25 commands have descriptions; gate policy checked
PASS config    opencode.json parses; no literal credentials
PASS config    no machine-specific absolute paths
PASS contract  tier model, epistemic labels, knowledge templates present
PASS parity    142 in sync · 0 not installed · 0 stale (dest: ~/.config/opencode)
PASS refs      all referenced template paths exist on disk
PASS refs      13 skill/agent cross-references resolve
PASS refs      context/ references are conditional or absent
PASS skills    15 skills schema-valid
PASS workflow  mode routing, four gates, artifacts, ownership levels present
PASS workflow  no stale legacy plan paths in commands/skills
PASS workflow  ai-workflow.md carries the four-gate lifecycle

13 pass · 0 warn · 0 fail
```

### 8.2 Install and runtime load

```
$ bash scripts/install.sh --dry-run
installed/updated: 36 · unchanged: 106 · backed up: 0

$ bash scripts/install.sh
installed/updated: 36 · unchanged: 106 · backed up: 31
backup: ~/.config/opencode/.backup-20261107-102850

# second sync after tightening the nine legacy command headers
$ bash scripts/install.sh
installed/updated: 9 · unchanged: 133 · backed up: 9
backup: ~/.config/opencode/.backup-20261107-103838

# third sync after aligning Standard flow wording
$ bash scripts/install.sh
installed/updated: 4 · unchanged: 138 · backed up: 4
backup: ~/.config/opencode/.backup-20261107-105531

$ opencode debug skill | grep design-implementation-flows
FOUND design-implementation-flows
```

`opencode.json` was not touched. The backup directory is the rollback point.

### 8.3 Workflow simulations (spec-level)

These are rule-based walkthroughs against the installed `AGENTS.md` and commands, not runtime
transcripts. They verify mode selection, gate count, artifact expectations, and flow placement.

| Scenario | Request | Selected mode | Gates | Expected artifacts | Flow requirement | Knowledge |
|----------|---------|---------------|-------|--------------------|------------------|-----------|
| Trivial bug fix | Fix a null check in one file, no critical surface | Lightweight (T0) | 0 | none | none | one-line chat note |
| Normal feature | Add `GET /orders/:id` in one module, 3 files, no critical surface | Standard (T1) | 3 | `scratchpad.md`, `plan.md`, `tasks.md` | mandatory: new public interface | `README.md` + `full-flow.md` |
| Complex change | Coupon redemption: transaction + concurrency + migration | Full (T2) | 4 | all four work artifacts + `review.md` | mandatory: flowchart + sequence/state + failure paths | all four package files |
| Interrupted session | Resume after Gate 3 | Same as original | Resume at last verified checkpoint | read work artifacts + git state; verify tasks | flows re-checked | package used as context |
| Standard escalation | Standard discovers a migration | Full (T2) | Re-gate G2/G3; G4 added | flows become mandatory | failure paths added | full package |

Verification against the installed text:

- Lightweight path: `AGENTS.md` §2 states "No artifacts, no gates."
- Standard path: §2 lists GATE 1–3 and `.ai/work/<slug>/` artifacts.
- Full path: §2 lists GATE 1–4, `review.md`, and the full package.
- Flow stage: §2 places `implementation-flows.md` after GATE 3 and before implementation.
- Recovery: §6 lists the work artifacts, git inspection, and task verification.

Runtime classification probes (plan agent, no files modified):

```
$ opencode run --agent plan "Print only the Mode line ... rename a config value in one file"
Mode: Lightweight (T0) — trigger: single config value rename in one file, no critical surface,
no new public interface.

$ opencode run --agent plan "Print only the Mode line ... add GET /orders/:id ... 3 files"
Mode: Standard (T1) — trigger: one module (orders), 3 files, no critical surface. Scope lock:
orders module only; re-tier if authz/transaction/external contract appears.

$ opencode run --agent plan "Classify only ... coupon redemption ... transaction, concurrency,
migration"
Mode: Full Engineering (T2) — trigger: DB transaction boundary + concurrency/locking +
migration/schema change (coupon redemption in checkout).
```

These prove the installed `AGENTS.md` drives mode selection. They do not prove that later gate
stops are honored; that remains the runtime risk in §8.4.

### 8.4 What is verified vs assumed

- **Verified:** schema, references, workflow contract, Mermaid templates, stale-path checks,
  install parity, skill loading, and runtime mode classification for Lightweight/Standard/Full.
- **Assumed:** the model will pause at each gate in a live session; gates are prompt-driven and
  not mechanically enforced.
- **Untested risk:** a real Full-mode session has not been run end-to-end through Gates 1–4 after
  installation; the first real feature will be the gate-discipline test. Restart OpenCode before relying on the new
  skills/commands.

---

## 9. Post-implementation quality pass validation — 2026-12-22

Feature: mandatory quality pass after verify on every code/test-producing workflow. Baseline
before edits: `python scripts/verify.py` → 13 pass · 0 warn · 0 fail (142 in sync).

### 9.1 Structural validation

```
$ python scripts/verify.py
PASS commands  25 commands have descriptions; gate policy checked
PASS contract  tier model, epistemic labels, knowledge templates present
PASS quality   12 code workflows + review reference the quality pass
PASS refs      14 skill/agent cross-references resolve
PASS refs      context/ references are conditional or absent
PASS skills    16 skills schema-valid
WARN parity    stale in dest: ... (19 detail lines)
WARN parity    123 in sync · 2 not installed · 19 stale (dest: C:\Users\ICD\.config\opencode)
13 pass · 20 warn · 0 fail
```

The 20 warnings are all parity: 19 `WARN parity stale in dest:` detail lines for modified files
in scope (1 `AGENTS.md`, 13 commands, 4 skills, 1 review template) + 1 parity summary line. The
`2 not installed` are the new `skills/refactor-changed-code/SKILL.md` and
`prompts/templates/quality-pass.md`. No other warning or failure remains.

```
$ OPENCODE_CONFIG_DIR=C:/temp/opencode/quality-pass-verify-20261222 bash scripts/install.sh
installed/updated: 144 · unchanged: 0 · backed up: 0

$ OPENCODE_CONFIG_DIR=C:/temp/opencode/quality-pass-verify-20261222 python scripts/verify.py
14 pass · 0 warn · 0 fail

# idempotence: second install into same sandbox
$ OPENCODE_CONFIG_DIR=C:/temp/opencode/quality-pass-verify-20261222 bash scripts/install.sh
installed/updated: 0 · unchanged: 144 · backed up: 0

$ bash scripts/install.sh --dry-run
installed/updated: 21 · unchanged: 123 · backed up: 0
```

Post-review fixes (independent review: APPROVED_WITH_COMMENTS, 0 MUST_FIX, 5 SHOULD/OPTIONAL):
`design-platform-core` artifact path aligned to `quality-pass/phase-05.md`; stale flow/knowledge
line refs recomputed; `check_quality_phase` extended to all 8 template fields, the review
`MUST_FIX` row, and greenfield closure minimums; parity wording made exact; Phase 9 wording and
tier-label rule aligned. Re-verified: default `13 pass · 20 warn · 0 fail`; sandbox
`14 pass · 0 warn · 0 fail` (`0/144` final sync); dry-run `21 / 123`.

### 9.2 Workflow walkthroughs (spec-level)

| Scenario | Mode / rule | Quality pass placement | Artifact | Re-verify |
|----------|-------------|------------------------|----------|-----------|
| Trivial bug fix | Lightweight (T0), 0 gates | inline, changed files only | none | typecheck + build |
| Normal feature | Standard (T1), G1–G3 | after Verify, before final summary | `.ai/work/<slug>/quality-pass.md` | targeted tests + typecheck/lint |
| Complex change | Full (T2), G1–G4 | after Verify, before `stress-test-implementation`/flow reconcile/Gate 4 | `.ai/work/<slug>/quality-pass.md`; review validates and missing = MUST_FIX | full suite + stress pass on final code |
| Greenfield build | `build-minimum` 5–9; `phases-11-20` 12–20; `phases-21-30` 21–24, 26–27, 29–30; `design-platform-core` Phase 5 | before each phase approval/Quality Gate; per tier where tiered | `.ai/work/<build-slug>/quality-pass/phase-NN[-<tier>].md` (design-platform-core → `quality-pass/phase-05.md`) | phase checks/tests |
| Context recovery | resume | reads `quality-pass.md` (or greenfield records) after flows | — | verify before resuming |

Design/documentation-only phases (`phases-01-10`, Phase 11 ADRs/PoCs, `build-minimum` 1–4)
are exempt; Phases 25/28 get the pass only when they change code or executable config.

### 9.3 Failure-mode pass (`stress-test-implementation`, 10 surfaces)

| # | Surface | Scenario | Evidence | Status |
|---|---------|----------|----------|--------|
| 1 | Transaction boundary | N/A — no runtime transaction/state | docs/config/Python-only diff | N/A |
| 2 | Concurrency | No shared runtime state; installer copies sequentially | `scripts/install.sh:54-69` | ASSUMED (existing installer) |
| 3 | Retry / timeout | No outbound call; verifier is local synchronous | `scripts/verify.py` | N/A |
| 4 | Idempotency | Re-run install and verify | sandbox re-run: `installed/updated: 0 · unchanged: 144`; default verify same output | VERIFIED |
| 5 | Partial failure | Interrupted install could mix files | skills copied before commands (`install.sh:54-65`); parity detects; re-run completes | ASSUMED |
| 6 | External dependency | None added; no package/config change | config check PASS; `opencode.json` unchanged | VERIFIED |
| 7 | Data evolution | No schema; old workflow stays active until install | config check PASS; no migration | VERIFIED |
| 8 | Authorization | N/A runtime; permission matrix untouched; skill inherits denies | `git status`; config check PASS | VERIFIED |
| 9 | Observability | New check visible in verifier output | `PASS quality 12 code workflows + review reference the quality pass` | VERIFIED |
| 10 | Resource bounds | Verifier scans local Markdown/Python; install copies 144 files | sandbox install/verify completed | ASSUMED (small local workload) |

Top untested risks:

1. Live-session adherence to the prompt-driven quality pass (impact: phase skipped and old review
   cost returns; cheapest mitigation: first real Standard/Full session, review record at Gate 4).
2. Live config not synced (impact: sessions keep old workflow; mitigation: `install.sh` + restart).
3. Model follows the record shape without honest per-dimension outcomes (impact: rubber-stamp;
   mitigation: `review-implemented-files` cross-checks record vs diff; missing = MUST_FIX).

Verdict: merge · live install is the follow-up user action.

### 9.4 What is verified vs assumed

- **Verified:** schema/contract/quality checks, template fields, skill references, 0 fail in
  sandbox with parity, installer idempotence, grep coverage across all 12 workflows + review.
- **Assumed:** prompt-driven adherence in a live session; interrupted-install recovery path.
- **Untested risk:** no real Standard/Full session has run the quality pass after installation.

---

## 10. Figma-to-UI workflow validation — 2026-12-25

Feature: opt-in Figma-driven UI path — `/figma-to-ui`, three stage skills, three work-artifact
templates, visual verification loop, review enforcement (Figma-driven UI only), `check_ui_workflow`
contract, `scrub-secrets` Figma rule, staging `figma` MCP env-ref entry. Baseline before edits:
`python scripts/verify.py` → `14 pass · 0 warn · 0 fail` (144 in sync).

### 10.1 Structural and contract validation

```
$ python scripts/verify.py                      # staging before live install
PASS ui        3 UI skills + 3 templates + command/review contract valid
PASS quality   13 code workflows + review reference the quality pass
... (parity WARN: 9 not installed + 7 stale; live not installed yet)
14 pass · 8 warn · 0 fail

$ OPENCODE_CONFIG_DIR=C:/temp/opencode/figma-ui-verify-20261225a bash scripts/install.sh
installed/updated: 153 · unchanged: 0 · backed up: 0

$ OPENCODE_CONFIG_DIR=C:/temp/opencode/figma-ui-verify-20261225a python scripts/verify.py
PASS ui        3 UI skills + 3 templates + command/review contract valid
PASS parity    153 in sync · 0 not installed · 0 stale
...
15 pass · 0 warn · 0 fail

$ OPENCODE_CONFIG_DIR=C:/temp/opencode/figma-ui-verify-20261225a bash scripts/install.sh
installed/updated: 0 · unchanged: 153 · backed up: 0          # idempotent

# after quality-pass edits: re-sync 4 updated, 149 unchanged → 15 pass · 0 warn · 0 fail
$ bash scripts/install.sh --dry-run                             # dry run: 16 updated/added · 137 unchanged
```

Note: default staging verify reports 14 PASS because the parity line is a WARN until the user
installs; the sandbox run with parity in sync reports 15 PASS (the new `PASS ui` line accounts for
the +1).

### 10.2 Secret and config validation

```
$ python scripts/scrub-secrets.py --check
clean: no literal credentials found                             # exit 0

# temp copy with literal clientSecret inside the mcp.figma block:
would replace 1x figma clientSecret -> {env:FIGMA_CLIENT_SECRET}       # --check exit 1
# after replace-mode run, then --check:
clean: no literal credentials found                                   # exit 0
# temp copy with {env:FIGMA_CLIENT_SECRET}:
clean: no literal credentials found                                   # exit 0
# temp copy with literal clientSecret in a non-figma provider:
clean: no literal credentials found                                   # exit 0 (untouched)
```

`check_config()` asserts `mcp.figma` is remote `https://mcp.figma.com/mcp` with
`oauth.clientId` / `oauth.clientSecret` as `{env:...}` refs (PASS in default and sandbox verify).
Live `~/.config/opencode/opencode.json` still contains the literal client secret; rotation and
manual mirror are a Gate 4 follow-up (user action).

### 10.3 Tooling fixture (temp dir only; no repo dependency)

- `node --check skills/verify-ui-visuals/scripts/{visual-diff,capture}.mjs` → both ok.
- Temp install: `npm install --prefix C:\temp\opencode\figma-ui-fixture-20261225 --no-save
  --no-package-lock pixelmatch pngjs` → `pixelmatch@8.0.0`, `pngjs@7.0.0`.
- `visual-diff.mjs` (100×100 ref, 10×10 changed block): normal `changedPixels 100`,
  `totalPixels 10000`, `changedRatio 0.01`, exit 0; `--mask 20,20,10,10` → `maskedPixels 100`,
  `unmaskedPixels 9900`, `changedPixels 0`, `changedRatio 0`; dimension mismatch (100×100 vs
  50×50) → exit 1 with message; cwd resolution (no `--modules`) → 100/10000, exit 0; missing
  deps → exit 1 with install/`--modules` hint.
- `capture.mjs`: missing-Playwright path → exit 1 with install hint; runtime capture UNTESTED
  (Playwright not installed/approved; browser MCP capture remains the documented fallback).

### 10.4 Workflow walkthroughs (spec-level, post-pass)

| Scenario | Mode / rule | Gates | Visual evidence | Review |
|---|---|---|---|---|
| Tiny copy/CSS tweak | T0 (≤2 files, no critical surface) | 0 | inline single screenshot; no artifact | not subject to artifact MUST_FIX |
| Figma page in one module (2–6 files) | Standard (T1) | G1 Design Understanding → G2 Component Architecture → G3 Implementation Plan | `visual-verification.md`; summary cites it | summary cites record |
| Page across modules / >6 files | Full (T2) | G1–G4 (G4 completion review) | `visual-verification.md` + `visual/*` + post-pass recapture | MUST_FIX if evidence missing/invalid |
| Shared component variant/prop | public-interface change → ≥ Standard; cross-feature → re-tier Full | per tier; re-gate | verify changed states + existing usages | EXTEND backward-compat checked |
| Missing SP frame | `[?]`/ASSUMED in `design-analysis.md` | G1 decision | SP excluded unless design supplied | frame inventory cross-checked |
| Unmapped token | gap policy (exact → nearest → new → literal) | G2 decision | verify exact token/literal | token rows checked |
| Resume mid-workflow | recovery reads design-analysis / component-mapping / visual-verification | resume checkpoints | post-pass recapture | re-gate on decision change |

### 10.5 Failure-mode pass (`stress-test-implementation`, 10 surfaces)

| # | Surface | Scenario | Evidence | Status |
|---|---------|----------|----------|--------|
| 1 | Transaction boundary | No runtime transaction/state | docs/scripts/config only | N/A |
| 2 | Concurrency | Installer/verifier run sequentially; temp fixture single-process | existing `install.sh:52-86` | ASSUMED |
| 3 | Retry / timeout | No outbound calls here; `capture.mjs` sets goto 60s + selector 15s (not exercised) | `skills/verify-ui-visuals/scripts/capture.mjs:113,123` | ASSUMED |
| 4 | Idempotency | Re-run sandbox install; repeat verify; repeat diff | `0/153` re-install; deterministic fixture | VERIFIED |
| 5 | Partial failure | Interrupted install could mix old/new files | parity detects; install re-run completes | ASSUMED |
| 6 | External dependency | No repo dependency; temp fixture deps only; staging figma MCP env refs | config PASS; fixture versions recorded | VERIFIED (live env not exercised) |
| 7 | Data evolution | No schema; existing configs unaffected; new MCP key only in staging | config check PASS; diff limited to `mcp.figma` | VERIFIED (live mirror pending) |
| 8 | Authorization | Permission matrix untouched; literal secret rule + env-ref assertion | diff; scrub literal exit 1; env-ref exit 0 | VERIFIED |
| 9 | Observability | New `PASS ui`, config assertion, scrub nonzero, fixture JSON metrics | verifier output; fixture outputs | VERIFIED |
| 10 | Resource bounds | Image arrays O(pixels); verifier scans local md/py; install 153 files | 100×100 fixture; sandbox run | ASSUMED (small workload) |

Top untested risks: (1) `capture.mjs`/Playwright runtime path not executed — fallback documented;
(2) Figma MCP target-session rules and `{env:}` expansion in OAuth fields not exercised live;
(3) prompt-driven visual evidence and review MUST_FIX adherence — enforced by templates/checks,
first real Figma page is the runtime test. Verdict: merge with follow-ups (3).

### 10.6 Verified vs assumed

- **Verified:** `PASS ui` contract, config env-ref assertion, scrub literal/env-ref paths,
  `visual-diff` fixtures, sandbox install/verify/idempotence, post-quality-pass re-verification,
  template budgets (89/61/80 lines).
- **Assumed:** prompt-driven gate/MUST_FIX adherence; live Figma MCP behavior; OpenCode `{env:}`
  expansion inside OAuth fields; interrupted-install recovery.
- **Untested risk:** `capture.mjs` runtime; first real `/figma-to-ui` run; live config sync
  (`install.sh` + manual `figma` block mirror + secret rotation).

### 10.7 Independent review + post-review fixes

`code-reviewer` on the final diff + artifacts: **APPROVED_WITH_COMMENTS** — 0 MUST_FIX, 6
SHOULD_FIX, 4 OPTIONAL. Applied in scope and re-verified: Figma-block-scoped secret scrub
(string-aware, non-figma providers untouched); `check_config` guards malformed `mcp` + single PASS
on clean config; `capture.mjs` prints URL path only; review depth note that dimensions 9–10 apply
at every tier; `component-mapping` template `Status`; AGENTS "or" trigger wording; corrected
stale `file:line` refs in `implementation-flows.md` and this section; task/plan statuses updated.
Final re-run after fixes: default `14 pass · 8 warn · 0 fail` (parity pre-install), sandbox
`15 pass · 0 warn · 0 fail` (153 in sync, idempotent), `scrub-secrets --check` clean, scope
fixtures verified, `node --check` ok, templates 89 / 61 / 80, quality-pass 58 lines.
