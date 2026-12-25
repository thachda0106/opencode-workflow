# Figma-to-UI workflow — plan

Mode: Full Engineering (T2) · Tier: T2 · Date: 2026-12-25 · Revision: 2 (review findings F1–F15 folded)
Status: approved · Revision 2 (review F1–F15 folded) · Gate 3 approved 2026-12-25 · post-review fixes applied in scope
Objective: extend the engineering-ownership workflow with an opt-in, framework-aware
Figma-to-production UI path — structured design analysis, component decomposition +
REUSE/EXTEND/BYPASS mapping, implementation, and verified visual fidelity — reusing the existing
tiers, four gates, artifacts, review, and knowledge contracts.

## Scope

- In scope: `AGENTS.md`; `commands/figma-to-ui.md` (new), `commands/ai-workflow.md`,
  `commands/review-implemented-files.md`; `skills/analyze-figma-design/`,
  `skills/map-ui-components/`, `skills/verify-ui-visuals/` (new; optional scripts inside),
  `skills/design-implementation-flows/`, `skills/transfer-implementation-knowledge/`;
  `prompts/templates/{design-analysis,component-mapping,visual-verification,review-implementation}.md`;
  `agents/frontend-architect.md`; `scripts/verify.py`; `scripts/scrub-secrets.py` (F7 scope
  addition); `opencode.json` (staging, `figma` MCP entry); `README.md`, `docs/ARCHITECTURE.md`,
  `docs/VALIDATION.md`; this feature's `.ai/work/` and `.ai/knowledge/` artifacts.
- Out of scope: tier table / gate counts; permission matrix; `_retired/`, `context/`,
  `penpot-uiux-design`, `fe-architecture`, greenfield command files, other agents/skills/commands;
  application code; live config install; Playwright MCP enablement.
- Re-tier point: gate/tier change, new runtime dependency, a new config key/permission change, or
  editing a shared component contract used outside the approved design scope.

## Invariants that must hold

| ID | Invariant | Test / check |
|----|-----------|--------------|
| INV1 | Existing tier/gate model unchanged: T0=0, T1=3, T2=4 gates; no new gate. `/figma-to-ui` reuses G1–G3 with labels Design Understanding / Component Architecture / Implementation Plan; G4 remains the completion-review gate presenting visual verification evidence. "Visual Verification" names the Verify-stage activity and its `visual-verification.md` record, not a renamed G4 | `verify.py` gate/contract checks + grep |
| INV2 | Existing contract stays green: the 14 pre-change `verify.py` PASS checks remain PASS with 0 FAIL (no new WARN); expected post-change output is 15 PASS (new `ui` check); sandbox install+verify yields 15 pass · 0 warn · 0 fail | `verify.py` (default + `OPENCODE_CONFIG_DIR` sandbox) |
| INV3 | Structured Figma data is primary; screenshots are visual reference only; no estimating when exact specs exist; missing/ambiguous data recorded as `[?]`/ASSUMED; MCP reference code treated as context only; framework/styling detected at runtime | `analyze-figma-design` rules + `design-analysis.md` template |
| INV4 | Every Figma component has a REUSE/EXTEND/BYPASS decision with reason (decision order REUSE → EXTEND → BYPASS); EXTEND is backward compatible; BYPASS justified; token mapping explicit with gap resolution | `map-ui-components` + `component-mapping.md` template + review check |
| INV5 | Figma-driven UI changes (via `/figma-to-ui`, or with `design-analysis.md`/`component-mapping.md` present) at Standard/Full require `visual-verification.md` covering all designed viewports; Full Gate 4 review treats missing/invalid as MUST_FIX; Standard final summary cites the record (like `quality-pass.md`); T0 stays inline with no artifact; other workflows unaffected; no fidelity claim without the record | review command/template + `verify.py` tokens + command text |
| INV6 | Visual loop: P1–P5 triage; cap 5 fix cycles/viewport; DOM/computed-style measurements primary with tolerances (dimensions 2–3px, spacing 2px, typography/color/radius/shadow exact vs spec/token); masked pixel diff supporting only (ratio over unmasked pixels); ~95% = no open P1–P4 on designed viewports + in-tolerance measurements; residual P1–P4 explicitly human-accepted and recorded; edge cases follow the decision matrix; residual gaps reported with root cause/limits/next steps | `verify-ui-visuals` + `visual-verification.md` template + review |
| INV7 | Quality pass stays behavior- and visual-preserving; post-pass re-verification re-captures all designed viewports; no runtime dependency added to the workflow repo; Playwright optional with browser-MCP fallback | `refactor-changed-code` ordering + command text + `verify.py` config check |
| INV8 | Staging `opencode.json` gains only the `figma` MCP entry with OAuth `clientId`/`clientSecret` as `{env:...}` refs; `verify.py` asserts the env-ref shape; `scrub-secrets.py` gains a `clientSecret` literal rule and exits nonzero on `--check` hits; no literal secret; permission matrix untouched | `verify.py` config check + scrub check + diff |
| INV9 | Framework-agnostic: skills detect framework/styling/tooling at runtime; no React/Next assumption; Figma MCP reference code never copied as the template; component discovery happens in the target project | skill text + walkthrough |
| INV10 | `verify.py` contract constraints honored: skill name=dir, description 40–1024, allowed keys; command `agent: frontend-architect` + `subtask: false`; no literal `HARD STOP`; exact-case AGENTS tokens; `/figma-to-ui` slash-prefixed; no unconditional `context/` refs; new files installed/parity tracked; template/command checks normalize with `.lower()` matching `check_quality_phase` | `verify.py` (default + sandbox) |
| INV11 | Artifact budgets: design-analysis ≤120, component-mapping ≤80, visual-verification ≤80, quality-pass ≤60, knowledge package budgets unchanged; screenshots minimal per viewport under `.ai/work/<slug>/visual/` | artifact templates + review |
| INV12 | Scope lock: only files listed in §Scope change; unrelated commands/skills/agents remain byte-identical | `git diff --name-status` vs scope |

## Findings summary

From the 2026-12-25 investigation (`.ai/work/figma-to-ui-workflow/scratchpad.md`): the lifecycle,
gates, quality-pass/review/`verify.py` contracts are reusable; no UI/design assets exist (grep
`figma` → 0 hits in repo); staging `opencode.json` lacks `figma` while live has it with a literal
OAuth secret; Playwright MCP is disabled and Playwright/Pixelmatch are absent on this machine.
Gate 1 approved 2026-12-25 (`APPROVE`); Gate 2 approved 2026-12-25 (`APPROVE`).

Independent `code-reviewer` review of revision 1 (2026-12-25): **CHANGES_REQUESTED** — 2
MUST_FIX, 11 SHOULD_FIX, 2 OPTIONAL. Revision 2 folds all findings: F1 explicit `AGENTS.md` task
(T5); F2 visual-evidence scope = Figma-driven `/figma-to-ui` Standard/Full only (Gate 2 delta
approved 2026-12-25); F3 gate labels clarified (G4 stays completion-review); F4 P1–P5 / tolerance
table / ~95% definition / measurement procedure / acceptance authority; F5 `.lower()` normalization
in `check_ui_workflow()`; F6 baseline 14 → expected 15 PASS wording; F7 `clientSecret` scrub rule +
`--check` nonzero + `check_config` env-ref shape assertion + tracked live-rotation follow-up
(scope addition: `scripts/scrub-secrets.py`); F8 edge-case decision matrix; F9 tooling resolution
spec + ratio/dimension/mask thresholds + fixture alignment; F10 review loads `design-analysis.md`
and cross-checks frame inventory vs viewport matrix + token map + all-viewport post-pass re-capture;
F11 REUSE→EXTEND→BYPASS order/thresholds + token-gap policy + decomposition rules; F12 D9 wording
mirrored exactly; F13 `docs/ARCHITECTURE.md:195` compatibility statement updated; F14 MCP
reference code is context only; F15 knowledge provenance fields spelled out.

## Architecture decisions

| ID | Decision | Alternative rejected | Why |
|----|----------|----------------------|-----|
| D1 | Extend the existing lifecycle through one opt-in command `/figma-to-ui`; `/ai-workflow` gets a routing pointer only | Separate Figma workflow; inline edits to the generic lifecycle | Single policy source; zero impact on non-UI work |
| D2 | Reuse G1–G3 with labels Design Understanding / Component Architecture / Implementation Plan; G4 remains the completion-review gate presenting visual verification evidence. "Visual Verification" names the Verify-stage activity and its `visual-verification.md` record; T0 keeps 0 gates with an inline single-screenshot check | New Gate 5; renaming G4's completion semantics; separate gate numbering | Preserves gate meaning/cost; four checkpoints match without redefining gates |
| D3 | Three stage skills: `analyze-figma-design` (G1), `map-ui-components` (G2), `verify-ui-visuals` (Verify/visual evidence) | One mega-skill; two skills; fold into `design-implementation-flows` | Each owns one gate's evidence; single responsibility |
| D4 | Three templates + screenshots dir: `design-analysis.md` (≤120), `component-mapping.md` (≤80), `visual-verification.md` (≤80), `.ai/work/<slug>/visual/` (git-tracked while the feature is open, minimal set) | Fold into `plan.md`; gitignore screenshots; one combined doc | Keeps G1/G2 provenance reviewable; budgets intact |
| D5 | Decision order REUSE → EXTEND → BYPASS. REUSE when structure/behaviour match and styling fits existing props/variants/tokens (≤2 incidental style adjustments). EXTEND only backward-compatible when a variant/size/optional prop satisfies the design with defaults/behaviour unchanged and existing call sites/tests unaffected. BYPASS when structure/behaviour differs, >2 style override rules or wrapper DOM replacement is needed, or the change couples features / risks existing consumers; reason + rejected alternative required. Token-gap policy: exact existing token → nearest token with recorded deviation → new token only inside approved scope (public token/interface change follows D9) → literal only with G2 justification. Decomposition rules per level: Page = route/layout composition + data wiring; Section = cohesive visual region in the design hierarchy; Reusable UI = used in ≥2 places in the design or existing design-system/feature component; Feature-specific = one feature/screen, stays in the feature boundary; no god components, no single-use wrappers, no premature abstraction | "Always reuse"; "always new"; rubric without order/thresholds; ad hoc token substitution | Reuse preferred, never forced; decisions consistent and reviewable; token deviations explicit |
| D6 | Visual loop: viewport = Figma frame at matching export scale/DSF. DOM/computed-style measurements primary (bounding boxes + computed styles via Playwright evaluate or browser MCP) against a tolerance table: dimensions 2–3px, spacing 2px, typography family/weight/size/line-height/letter-spacing/alignment exact, colors/strokes/radius/shadows exact vs spec/token. Masked Pixelmatch diff supporting only: `changedRatio = changedPixels / unmaskedPixels`, reported, never a pass gate. P1 layout/dimensions · P2 spacing/alignment · P3 typography · P4 colors/borders/radius/shadows · P5 minor details. ~95% target = no open P1–P4 on all designed viewports + measurements in tolerance (masked diff reported as supporting evidence); residual P1–P4 only human-accepted and recorded with reason. Cap 5 fix cycles per viewport, then stop and report root cause/limitations/next steps. Edge-case matrix: missing viewport frame → not invented, recorded `[?]` and excluded from verification unless design supplied; unmapped token → resolved at G2 per D5; missing/substituted font → residual limitation; auth/dynamic data → local/test fixtures; interactive states → capture if designed, else project conventions; frame width vs project breakpoint mismatch → verify at design width and project breakpoint, record. Deterministic capture (fonts ready, network idle, animations off, caret hidden, fixed data). Playwright preferred; chrome-devtools/browse MCP fallback. Capture safety: record URL path not query tokens; never persist cookies/headers | Pixel-diff-only; unbounded loop; mandatory Playwright dependency; undefined "95%" | Objective + visual inspection; robust to anti-aliasing/fonts; no forced dependency; testable acceptance |
| D7 | Optional helper scripts bundled inside `skills/verify-ui-visuals/scripts/`. `visual-diff.mjs`: args `<ref.png> <actual.png> <diff.png>`, `--threshold` (Pixelmatch color tolerance, default 0.1), `--mask x,y,w,h` in image pixels (repeatable), `--modules <dir>`, `--json`; resolves `pngjs`/`pixelmatch` via `createRequire` anchored at `--modules`, cwd, and project root, then loads CJS/ESM via dynamic `import(pathToFileURL)`; fails on dimension mismatch; `changedRatio = changedPixels/unmaskedPixels`; writes diff PNG + metrics JSON; actionable missing-dependency error. `capture.mjs`: `--url`, `--out`, `--viewport WxH`, `--dsf` (default 1), `--wait-for`, `--modules`; resolves `playwright`/`playwright-core` the same way; hides caret, disables animations/transitions, reduced motion, waits fonts + load, screenshots viewport, prints JSON, browser-install hint; no `--full-page`. Docs fallback commands when deps unavailable | Dependencies in the workflow repo; docs-only; project-local scripts only | Reusable, cross-platform, installs with the skill; zero repo dependency; deterministic semantics |
| D8 | Enforcement scope = Figma-driven `/figma-to-ui` Standard/Full changes only (trigger: command used, or `design-analysis.md`/`component-mapping.md` present). Full: `review-implemented-files` MUST_FIX for missing/invalid `visual-verification.md`; it also loads `design-analysis.md`, cross-checks frame inventory vs viewport matrix, token-map implementation, mapping decisions, and all-viewport post-pass re-capture. Standard: final summary cites `visual-verification.md` (mirrors quality-pass wording). T0 inline only, no artifact. Non-Figma workflows unaffected. AGENTS.md UI addendum carries the policy (explicit task T5). `verify.py` `check_ui_workflow()` normalizes with `.lower()`; `figma-to-ui` added to `QUALITY_PASS_COMMANDS` | Convention only; runtime gate enforcement; applying MUST_FIX to every UI edit in every workflow | Mirrors the proven quality-pass pattern; preserves opt-in and T0 contract; prevents drift |
| D9 | Shared-component rule: variant/prop/public-interface addition or change = public-interface change → at least Standard (not T0); shared component used across feature boundaries or contract change outside approved design scope → re-tier to Full (T2) and re-gate. Mirrored exactly in command and AGENTS addendum; global tier table untouched | Editing global T2 triggers; leaving T0 possible | Protects shared UI consumers without tier-contract churn |
| D10 | Config/security: add only the `figma` MCP entry to staging `opencode.json` (`https://mcp.figma.com/mcp`, enabled, OAuth `{env:FIGMA_CLIENT_ID}` / `{env:FIGMA_CLIENT_SECRET}`, redirect `http://127.0.0.1:19876/callback`, scope `mcp:connect`); `verify.py` asserts env-ref shape; `scrub-secrets.py` adds a literal `clientSecret` rule and exits nonzero on `--check` hits; playwright MCP stays disabled. Live literal clientId/clientSecret rotation + env setup + manual mirror tracked as an explicit Gate 4 follow-up checklist (user action) | Copy live config incl. literal secret; enable Playwright MCP; hard-code Figma tool names | Staging fidelity without secrets; detection for future literal pastes; minimal tool surface; vendor-neutral skills |
| D11 | UI knowledge addendum inside the existing 4-file package with explicit provenance: Figma fileKey/URL, node IDs, frame names, retrieval date; frame sizes/responsive rules; mapping decisions (REUSE/EXTEND/BYPASS) + token decisions; visual verification outcome + residual visual limitations. Durable facts live in the package, not only `.ai/work` links | New UI knowledge type; links-only | Preserves knowledge after `.ai/work` closes; respects budgets |

## Trade-offs

- Extra ceremony for UI work (3 artifacts + visual loop) — justified by the explicit fidelity
  requirement; only Standard/Full Figma-driven work pays it.
- `AGENTS.md` grows — mitigated by pointer-level addendum and artifact budgets.
- Optional scripts need optional npm tooling in temp/project — mitigated by fallbacks and the
  existing "installing a dependency requires approval" rule.
- Post-quality-pass visual re-capture costs time — mitigated by reusing captured references and
  the iteration cap.
- Review gains one UI-only dimension — mitigated by applying it only to Figma-driven UI changes.
- A new validator (`check_ui_workflow`) and a scrub rule add maintenance surface — accepted to
  prevent drift and secret leakage; counts expected 14 → 15 PASS.

## Impacted components

| Component | Change | Contract / boundary affected |
|-----------|--------|------------------------------|
| `AGENTS.md` | UI addendum across §1–§2, §3, §5, §6, §7, §9, §10, §11, §14 (pointer-level); D9 re-tier points; gate labels; artifact tree; assets rows | always-loaded policy |
| `commands/figma-to-ui.md` (new) | Complete UI lifecycle entry point (§0–§9 + DoD); labels G1 Design Understanding, G2 Component Architecture, G3 Implementation Plan, G4 Completion Review (visual verification evidence) | command interface + gate presentation |
| `commands/ai-workflow.md` | Routing pointer for Figma/UI requests | existing lifecycle doc |
| `commands/review-implemented-files.md`, `prompts/templates/review-implementation.md` | Load `design-analysis.md` + `component-mapping.md` + `visual-verification.md`; dimension 10; MUST_FIX for Figma-driven UI; compliance row + Gate 4 checklist item | review contract |
| `skills/analyze-figma-design/`, `skills/map-ui-components/`, `skills/verify-ui-visuals/` (new; + optional scripts) | Design extraction (edge cases, reference-code-caveat), mapping rubric, visual loop (tolerances, P1–P5, ~95% definition, measurement procedure) | skill interfaces |
| `skills/design-implementation-flows/`, `skills/transfer-implementation-knowledge/` | UI addenda (render tree/state; knowledge provenance fields) | existing skill contracts |
| `prompts/templates/{design-analysis,component-mapping,visual-verification}.md` (new) | Artifact shapes incl. tolerance/acceptance tables, edge-case matrix, token-gap policy | work artifact contract |
| `agents/frontend-architect.md` | Declared skills; framework-neutral note; MCP reference code is context only | subagent prompt |
| `scripts/verify.py` | `check_ui_workflow()` (normalized `.lower()`), `QUALITY_PASS_COMMANDS` += `figma-to-ui`, `check_config()` figma env-ref shape assertion | validation interface |
| `scripts/scrub-secrets.py` | Literal `clientSecret` rule; `--check` exits nonzero on hits | security validation |
| `opencode.json` (repo) | `figma` MCP env-ref entry only | config (manual mirror to live) |
| `README.md`, `docs/ARCHITECTURE.md`, `docs/VALIDATION.md` | Docs (incl. `docs/ARCHITECTURE.md:195` compat statement) + post-pass validation evidence | documentation |
| `.ai/work/figma-to-ui-workflow/**`, `.ai/knowledge/features/figma-to-ui-workflow/**` | This change's artifacts | process/knowledge |

## Failure modes

| If this fails | System state | Handled how |
|---------------|--------------|-------------|
| Visual verification skipped (Figma-driven UI) | Fidelity claimed without evidence | review MUST_FIX (Full) + Standard summary citation + `verify.py` contract + command checklist |
| Scope creep of the MUST_FIX rule into T0/other workflows | False MUST_FIX on lightweight/non-Figma UI changes | D8 trigger definition (command or design artifacts present); T0 inline-only; review dimension applies only to Figma-driven UI |
| Pixel diff misleads | P1 layout error hidden or noisy failure | measurements primary; masked diff supporting (ratio over unmasked pixels); discrepancy table inspected visually |
| Shared EXTEND regresses consumers | Existing screens break | backward-compat rules; call sites/tests listed; ≥Standard for public-interface change; Full re-tier when cross-feature |
| Figma data incomplete / no mobile frame | Invented specs/layouts | explicit assumptions/`[?]`; edge-case matrix (not invented, excluded or owner-approved) |
| Design changes after G1 | Implementation of a stale spec | pinned file/node/frame IDs + date; re-run analysis + re-gate |
| Staging drift / literal secret | Config mismatch or leaked credential | env-ref only; `verify.py` structural assertion; `scrub-secrets.py` rule + nonzero `--check`; live rotation follow-up at G4 |
| Contract check fails | `verify.py` nonzero | `.lower()` normalized tokens; known-constraints checklist; sandbox verify before claiming |
| Loop runaway | Unbounded agent iterations | max 5 cycles/viewport, then report |
| Artifact bloat | Review fatigue / token cost | explicit line budgets; split when exceeded |
| Screenshot bloat / secret capture | Large or sensitive images in git | minimal image set per viewport; local/test data only; no cookies/headers; record URL path not query tokens; prune after close |

## Security

- No trust-boundary runtime code; no new secrets in the repo.
- Figma OAuth: the live config currently holds a literal `clientSecret` (and literal `clientId`);
  staging uses only `{env:FIGMA_CLIENT_ID}` / `{env:FIGMA_CLIENT_SECRET}`. `verify.py` asserts the
  env-ref shape; `scrub-secrets.py` detects literal `clientSecret` values. Rotation of the live
  secret, env-var setup, and live-config mirroring are tracked as a Gate 4 follow-up checklist
  (user action).
- Visual captures: local/test data only; never production or sensitive data; record URL path,
  not query tokens; never persist cookies/headers; no secrets in commits.
- Permission matrix untouched; `install.sh` never touches `opencode.json`.

## Rollback

Normal git revert of this repo; restore overwritten live files from
`~/.config/opencode/.backup-<timestamp>/` created by `install.sh`. No schema or data migration.
If the `figma` entry needs removal, remove it from staging and live `opencode.json` manually.

## Verification strategy

```bash
python scripts/verify.py                                        # pre-change: 14 pass; post-change expected 15 pass (new ui check), 0 fail
OPENCODE_CONFIG_DIR=<temp> bash scripts/install.sh              # sandbox install
OPENCODE_CONFIG_DIR=<temp> python scripts/verify.py             # expected 15 pass, 0 warn (incl. parity)
bash scripts/install.sh --dry-run
python scripts/scrub-secrets.py --check                         # clean; exits nonzero if literal clientSecret found
node --check skills/verify-ui-visuals/scripts/visual-diff.mjs
node --check skills/verify-ui-visuals/scripts/capture.mjs
rg -n "figma-to-ui|design-analysis|component-mapping|visual-verification|verify-ui-visuals" AGENTS.md commands skills prompts scripts
git diff --name-status                                          # scope-lock check
# tooling fixture in temp dir: visual-diff on synthetic PNGs (mask, dimension mismatch, --modules, missing deps);
# capture.mjs only if Playwright available/approved, else recorded UNTESTED
```

Scenarios: token/skill/command contract checks; sandbox install idempotence; visual script
fixture; spec-level walkthroughs for T0 inline, Standard, Full, shared-component re-tier, resume.

## Acceptance criteria

- [ ] 1 command + 3 skills + 3 templates + 2 scripts exist; `verify.py` schema/refs/UI checks PASS
      (`check_ui_workflow` lowercases template/command text); scripts pass `node --check`; runtime
      fixture tested or UNTESTED recorded.
- [ ] `AGENTS.md` UI addendum present with all T8 tokens (`/figma-to-ui`, `Design Understanding`,
      `Component Architecture`, `Implementation Plan`, `Visual Verification`, skill names, `.md`
      artifact names, `REUSE`, `EXTEND`, `BYPASS`, `P1`, `P5`, `95%`), D9 re-tier wording, and
      sections §1–§2, §3, §5, §6, §7, §9, §10, §11, §14; all existing required tokens intact.
- [ ] `commands/figma-to-ui.md` carries G1–G4 (G4 = completion review with visual evidence),
      the design-analysis → mapping → tasks → flows → implement → verify + visual verification →
      quality pass → review → knowledge sequence, references all three new skills,
      `refactor-changed-code`, P1–P5, 95%, `visual-verification.md`, D9 wording; quality pass
      wording present.
- [ ] `design-implementation-flows` + `transfer-implementation-knowledge` UI addenda include
      render-tree/state flow, D11 provenance fields; review MUST_FIX scoped to Figma-driven
      `/figma-to-ui` Standard/Full, loads `design-analysis.md` + `component-mapping.md` +
      `visual-verification.md`, cross-checks frame inventory vs viewport matrix, token map, and
      all-viewport post-pass re-capture; template compliance row + Gate 4 item.
- [ ] `verify.py`: `check_ui_workflow()` PASS, `figma-to-ui` in `QUALITY_PASS_COMMANDS`,
      `check_config()` figma env-ref assertion PASS; `scrub-secrets.py`: `clientSecret` rule +
      `--check` nonzero on hits; staging `opencode.json` has figma MCP env-ref only; config check
      PASS; permission matrix unchanged; sandbox install+verify 15 pass · 0 warn; default verify
      15 pass · 0 fail.
- [ ] Docs (`README.md`, `docs/ARCHITECTURE.md` incl. `:195`) match implementation; validation
      evidence recorded after the quality pass (`docs/VALIDATION.md` §10); work artifacts +
      knowledge package written within budgets; index updated; Gate 4 follow-up checklist records
      live secret rotation/manual mirror.
- [ ] No out-of-scope edits; the 14 pre-change PASS checks remain PASS; no new workflow-repo
      dependency.

## Non-goals

- Changing tier triggers/gate counts or adding a gate.
- Runtime gate enforcement or CI wiring.
- Enabling Playwright MCP, adding dependencies to the workflow repo, or changing the permission
  matrix beyond the `figma` MCP entry.
- Rewriting existing non-UI commands/skills/agents; greenfield phase changes;
  `penpot-uiux-design`, `fe-architecture`, `context/`, `_retired/`.
- Committing live config edits or secrets; installing to the live `~/.config/opencode` (user
  action).
- Automated visual regression suites in target projects (optional project-level follow-up).

## Approved baseline

Gate 1 approved 2026-12-25 (`APPROVE`). Gate 2 approved 2026-12-25 (`APPROVE`). Gate 2 delta
approved 2026-12-25: F2 scope — visual verification required only for Figma-driven
`/figma-to-ui` Standard/Full changes; T0 inline only; other workflows unaffected.

Revision 2 folds code-reviewer findings F1–F15 (2 MUST_FIX, 11 SHOULD_FIX, 2 OPTIONAL). Gate 3
approved 2026-12-25 (`APPROVE`), including the revision-2 wording and the `scripts/scrub-secrets.py`
scope addition (F7). Independent implementation review: APPROVED_WITH_COMMENTS (0 MUST_FIX,
6 SHOULD_FIX, 4 OPTIONAL); all findings fixed within scope with no decision or invariant change and
re-verified. Any later change to a decision, invariant, or scope requires a delta and re-approval.
