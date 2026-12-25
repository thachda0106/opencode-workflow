# Figma-to-UI workflow — tasks

Mode: Full Engineering (T2) · Plan: `.ai/work/figma-to-ui-workflow/plan.md` (revision 2)

| ID | Objective | Status | Depends on | Impacted files | Implementation instructions | Acceptance criteria | Verification | Risk | Plan ref |
|----|-----------|--------|------------|----------------|---------------------------|---------------------|--------------|------|----------|
| T0 | Work artifacts: scratchpad, plan, tasks | done | — | `.ai/work/figma-to-ui-workflow/{scratchpad,plan,tasks}.md` | Scratchpad + plan written; Gate 1 `APPROVE` and Gate 2 `APPROVE` recorded 2026-12-25; `code-reviewer` review (CHANGES_REQUESTED, 2 MUST_FIX / 11 SHOULD_FIX / 2 OPTIONAL) folded into plan revision 2 + revised tasks; Gate 2 delta for F2 scope approved 2026-12-25 | Plan revision 2 frozen pending Gate 3 approval of revision-2 wording + `scripts/scrub-secrets.py` scope; tasks map to plan | read-through | low | INV12 |
| T1 | Implementation flows | done | T0 | `.ai/work/figma-to-ui-workflow/implementation-flows.md` | Load `design-implementation-flows`; compact flows: (a) `/figma-to-ui` lifecycle with gate labels G1 Design Understanding / G2 Component Architecture / G3 Implementation Plan / G4 Completion Review (visual verification evidence); (b) design-analysis → mapping → plan → tasks → implement → verify + Visual Verification loop → quality pass → G4 sequence; (c) visual loop + failure/re-gate paths; (d) Figma-driven scope rule for review/MUST_FIX vs T0 inline vs other workflows; (e) task → behavior map for T2–T12; (f) invariant coverage. `[V]` existing mechanisms with file:line, `[P]` planned with task IDs, `[?]` unknowns. No source changes before file exists | Mermaid blocks valid; labels present; flows match plan; every task mapped; no invented behavior | read-through + label check | low | D1–D8, INV1–INV7 |
| T2 | Templates ×3 | done | T1 | `prompts/templates/design-analysis.md`, `prompts/templates/component-mapping.md`, `prompts/templates/visual-verification.md` | Write per "T2 template spec" below; budgets ≤120 / ≤80 / ≤80 lines; no secrets or real data | Files exist with every required field incl. edge-case matrix, decision order/thresholds, token-gap policy, tolerance/acceptance tables; normalized tokens for T8 check present | read-through; field grep | low | D4, D5, D6, D11, INV3–INV6, INV11 |
| T3 | Skills ×3 + optional scripts | done | T2 | `skills/analyze-figma-design/SKILL.md`, `skills/map-ui-components/SKILL.md`, `skills/verify-ui-visuals/SKILL.md`, `skills/verify-ui-visuals/scripts/{visual-diff,capture}.mjs` | Write per "T3 skill spec" below. Frontmatter: name = dir, description 40–1024 chars, metadata only. No unconditional `context/*.md` refs; use `analyze-project-structure` / `locate-code-patterns` / `validate-architecture`. Scripts: Node ESM, strict arg parsing, actionable missing-dependency/version errors, no shell-only commands | Each skill owns one stage with inputs/outputs/procedure/quality gates/edge cases/non-goals; scripts pass `node --check`; fixture behavior per T10 | `verify.py` skills/refs; `node --check`; fixture T10 | medium | D3, D5, D6, D7, INV3, INV4, INV6, INV7, INV9, INV10 |
| T4 | `/figma-to-ui` command + routing + agent | done | T2, T3 | `commands/figma-to-ui.md`, `commands/ai-workflow.md`, `agents/frontend-architect.md` | Write command per "T4 command spec"; frontmatter `description` + `agent: frontend-architect` + `subtask: false`; use `**GATE n — WAIT.**` style; no literal `HARD STOP`. `ai-workflow`: one routing pointer only. `frontend-architect`: add the 3 new skills to Declared skills; add framework-neutral + "MCP reference code is context only" note | Command carries G1–G4 with labels (G4 = Completion Review with visual verification evidence), all 3 skills referenced, quality pass + `refactor-changed-code`, P1–P5, 95%, `visual-verification.md`, T0 inline rule, D9 re-tier wording; existing `ai-workflow` tokens intact; gate policy passes | `verify.py` commands/quality/refs; grep | medium | D1, D2, D8, D9, INV1, INV5, INV9, INV10 |
| T5 | `AGENTS.md` UI addendum (reviewer F1) | done | T1–T4 | `AGENTS.md` | Add pointer-level UI policy per "T5 AGENTS.md checklist"; preserve all existing tokens/tier table/gates; use `/figma-to-ui` and full `.md` filenames in backticks; include every T8 AGENTS token; no new gate, no tier-table edit | All existing required tokens intact; all T8 AGENTS tokens present; D9 wording exact; no literal `HARD STOP`; no unconditional `context/` refs; no bare backticked unknown kebab names | `verify.py` contract/workflow/UI checks; grep | medium | D2, D4, D8, D9, INV1, INV5, INV10 |
| T6 | Flows + knowledge skill addenda | done | T2 | `skills/design-implementation-flows/SKILL.md`, `skills/transfer-implementation-knowledge/SKILL.md` | Flows addendum: UI render tree from `component-mapping.md` with `[P]` nodes + task IDs; loading/empty/error/interaction branches; static UI may use component tree as compact flow; no diagram for boilerplate. Knowledge addendum: explicit provenance fields (Figma fileKey/URL, node IDs, frame names, retrieval date — F15), frame sizes/responsive rules, mapping decisions + token decisions, visual verification outcome, residual limitations, edge-case assumptions; durable facts in package not only work links; budgets unchanged | Addenda concise; existing rules/budgets/labels preserved; D11 fields explicit; no ownership duplication | read-through; grep; `verify.py` | low | D11, INV3, INV11 |
| T7 | Review enforcement (scoped) | done | T2, T4 | `commands/review-implemented-files.md`, `prompts/templates/review-implementation.md` | Command: load `design-analysis.md`, `component-mapping.md`, `visual-verification.md` for Figma-driven UI changes (trigger: `/figma-to-ui` used, or design artifacts present); add dimension 10 "UI visual fidelity" per "T7 review spec"; missing/invalid = MUST_FIX **for Figma-driven `/figma-to-ui` Standard/Full only**; T0/non-Figma UI not subject; review stays read-only. Template: blocking visual-verification compliance row + Gate 4 checklist item | Missing/invalid Figma-driven visual evidence = MUST_FIX; frame inventory vs viewport matrix cross-check; token map + mapping decisions + all-viewport post-pass re-capture checked; existing dimensions/rows intact | grep; `verify.py` checks (T8) | medium | D8, INV5, INV6 |
| T8 | `verify.py` UI contract + staging Figma MCP + scrub rule | done | T2–T7 | `scripts/verify.py`, `opencode.json`, `scripts/scrub-secrets.py` | `verify.py` per "T8 check spec": add `figma-to-ui` to `QUALITY_PASS_COMMANDS`; `check_ui_workflow()` (normalize template/command text with `.lower()`, matching `check_quality_phase`); `check_config()` structural assertion for `mcp.figma` env refs; wire into `main()`. `opencode.json`: `figma` remote MCP (`https://mcp.figma.com/mcp`, enabled, OAuth `{env:FIGMA_CLIENT_ID}` / `{env:FIGMA_CLIENT_SECRET}`, redirect `http://127.0.0.1:19876/callback`, scope `mcp:connect`); no literal secret/machine path; permission matrix + playwright disabled untouched. `scrub-secrets.py`: literal `clientSecret` rule (skip `{env:` refs); `--check` exits nonzero on hits | default verify: pre-change 14 PASS preserved → post-change 15 PASS, 0 fail; UI check PASS; `check_config` PASS; `scrub-secrets --check` exit 0 on staging, exit 1 with hits; sandbox 15 pass/0 warn; permission matrix unchanged | `python scripts/verify.py`; sandbox install+verify; `python scripts/scrub-secrets.py --check`; failure-path test in temp; grep | medium | D8, D10, INV2, INV8, INV10 |
| T9 | Docs | done | T4–T8 | `README.md`, `docs/ARCHITECTURE.md` | README: mention `/figma-to-ui` + UI artifacts/skills; artifacts tree adds `design-analysis.md`, `component-mapping.md`, `visual-verification.md`, `visual/`; layout adds 3 skills; env list adds `FIGMA_CLIENT_ID`, `FIGMA_CLIENT_SECRET`; design paragraph. ARCHITECTURE: UI fidelity principle; layers skill list; lifecycle UI path + gate labels; artifact contract rows; skill map rows; **fix `:195` compatibility statement** (permission matrix unchanged; staged `figma` MCP env-ref entry added; live config mirrored manually) | Docs match implementation; no dangling refs; existing statements corrected only where contradicted | read-through; `verify.py` refs | low | D1–D4, D10, D11, INV9 |
| T10 | Verify + quality pass (dogfood) + tooling fixture | done | T2–T9 | `.ai/work/figma-to-ui-workflow/quality-pass.md`; temp fixtures outside repo | Baseline verification set (pre-change baseline recorded 14 PASS; post-change expected 15 PASS); sandbox install+verify; dry-run; `scrub-secrets --check`; `node --check`; grep coverage. Fixture in temp dir (npm install there requires approval; record versions or UNTESTED): `visual-diff` normal diff, `--mask` (excludes block), `--modules`, missing-deps message, dimension mismatch failure, threshold semantics; `capture` only if Playwright available/approved else UNTESTED. Load `refactor-changed-code`: audit every changed file across 10 dimensions; behavior-preserving cleanup only in scope; record ≤60 lines; re-run full verification after pass | Record complete; baseline (14 PASS) + post-pass (15 PASS) outputs quoted; scripts tested or UNTESTED recorded; no stale evidence | commands run; outputs quoted | medium | D7, D8, INV2, INV7, INV11, INV12 |
| T11 | Stress pass + flow reconciliation + validation evidence | done | T10 | `.ai/work/figma-to-ui-workflow/implementation-flows.md`, `docs/VALIDATION.md` | Load `stress-test-implementation`: all 10 surfaces (N/A where no runtime); record prompt-driven adherence + tooling gaps as UNTESTED; reconcile flows `[P]`→`[V]` only with evidence; append `docs/VALIDATION.md` §10 with post-pass outputs (baseline 14 → post 15, sandbox 15/0/0, fixture results) + walkthroughs (T0 inline, Standard citation, Full G4, shared-component re-tier, missing mobile frame, token gap, resume) + verified/assumed | 10 surfaces addressed; flows reconciled; validation uses post-pass outputs only | read-through; outputs quoted; `verify.py` | medium | D8, INV2, INV5, INV7 |
| T12 | Independent review + knowledge package + Gate 4 | done | T11 | `.ai/knowledge/features/figma-to-ui-workflow/{README,full-flow,architecture,decisions}.md`, `.ai/knowledge/index.md`, `.ai/work/figma-to-ui-workflow/review.md` | Write package via `transfer-implementation-knowledge` from final post-pass diff (budgets ≤60/≤200/≤100/≤100); update index once; run `review-implemented-files` read-only to author `review.md`; verify quality-pass + validation vs diff; include Gate 4 follow-up checklist: rotate live Figma secret, set `FIGMA_CLIENT_ID`/`FIGMA_CLIENT_SECRET`, replace live literal clientId/clientSecret with env refs, mirror `figma` MCP block, `bash scripts/install.sh`, restart OpenCode; state visual verification N/A for this workflow-only change; present Gate 4 | Package complete within budgets; index updated; review verdict + findings; Gate 4 evidence complete incl. follow-up checklist | file/budget check; `verify.py`; Gate 4 | medium | D8, D10, D11, INV2, INV5, INV11 |

---

## T2 — template spec

**`design-analysis.md`** (≤120 lines): header (mode, date, design source: Figma URL/fileKey, node
IDs, frame names, retrieval date, MCP/tool used); frame inventory table (frame | viewport PC/SP |
W×H); Figma component hierarchy; layout & Auto Layout (direction, alignment, wrap, sizing
fixed/hug/fill, gap, padding, margin); dimensions table; typography table (family | weight | size |
line-height | letter-spacing | alignment | style/token); color & token mapping table; borders &
radius (per corner); shadows & effects (type, offset, blur, spread, color, opacity); icons &
assets (format, source/export path); states & variants (interactive states present/absent);
responsive behaviour & missing-frame notes; **edge-case decisions** (missing viewport frame,
unmapped variable, missing/substituted font, dynamic/auth data, states, breakpoint mismatch —
each: rule applied | evidence | `[?]`/ASSUMED | decision needed); assumptions & unknowns table;
open questions; source evidence. Required normalized tokens: `source`, `frame`, `viewport`,
`auto layout`, `typography`, `shadow`, `responsive`, `assumption`.

**`component-mapping.md`** (≤80 lines): header (design source, status); decomposition tree
(Page → Section → Reusable UI → Feature-specific) with applicable decomposition rule per level;
component mapping table (Figma component/node | Figma props/variants | existing component `file` |
strategy REUSE/EXTEND/BYPASS | change required or reason | risk | plan decision); decision order note
(REUSE → EXTEND → BYPASS + thresholds); EXTEND details table (component | API change | existing
call sites | tests | default unchanged? | notes); BYPASS list (Figma component | new component
path | reason | alternative rejected); token mapping table (Figma variable | value | project token
| value | match? | gap resolution per D5 policy); discovery notes (framework, styling, candidate
inventory); open risks. Required normalized tokens: `decomposition`, `reuse`, `extend`, `bypass`,
`call site`, `token`.

**`visual-verification.md`** (≤80 lines): header (route/URL path, dev command, date/commit, tool
versions/environment); **P1–P5 definitions**; **tolerance table** (dimension 2–3px; spacing 2px;
typography family/weight/size/line-height/letter-spacing/alignment exact; colors/strokes/radius/
shadows exact); viewport matrix (viewport | design frame | reference image | implementation image |
diff image | scale/DSF | changedPixels/unmaskedPixels | P1 | P2 | P3 | P4 | P5 | status);
measurement procedure + objective measurements table (element | property | expected | actual |
delta | tolerance | verdict); discrepancy list (# | priority P1–P5 | description | evidence |
status | fix/iteration); iteration log (cap 5 per viewport); masked/dynamic regions (region |
reason | method); acceptance table (categories + ~95% definition: no open P1–P4 on designed
viewports + in-tolerance measurements, masked diff supporting); acceptance authority (residual
P1–P4 human-accepted + recorded); edge-case results; residual discrepancies (description | root
cause | technical limitation | recommended next step); post-quality-pass re-capture (date/commit |
all designed viewports | result); capture-safety note; verdict. Required normalized tokens:
`viewport`, `discrepancy`, `iteration`, `p1`, `p5`, `tolerance`, `acceptance`, `residual`,
`post-quality-pass`, `95%`.

## T3 — skill spec

- **`analyze-figma-design`** — when (Figma-driven UI Standard/Full via `/figma-to-ui`; T0 inline
  note); inputs (Figma URL/node IDs, connected Figma MCP following that server's own usage rules,
  project conventions via `analyze-project-structure`); procedure: resolve source + record
  fileKey/URL, node IDs, frame names, retrieval date → fetch structure metadata, design context,
  variables/styles, screenshots/export, assets → map MCP capability categories (official Figma MCP,
  community equivalents) → extract all §Scratchpad categories → PC/SP frames independently →
  responsive + edge-case matrix (missing frame not invented, unmapped variable recorded, missing
  font noted, dynamic/auth data fixture rule, states, breakpoint mismatch) → assumptions/unknowns
  → write `design-analysis.md` + `visual/figma-<viewport>.png`. Rules: structured data primary;
  never estimate when exact values exist; MCP reference code is context only, never the template;
  detect framework/styling; no invented mobile design; quality gates; non-goals (mapping,
  implementation).
- **`map-ui-components`** — when (after G1, before plan freeze); inputs (`design-analysis.md`,
  codebase via `analyze-project-structure` / `locate-code-patterns` / `validate-architecture`);
  detect framework/styling/tooling; decomposition levels + rules (Page = route/layout composition +
  data wiring; Section = cohesive visual region; Reusable UI = used ≥2 places or existing
  design-system/feature component; Feature-specific = one screen/feature, stays in boundary);
  discovery checklist (shared components, feature components, variants/props, theme/tokens,
  typography, layout utilities, CSS conventions, breakpoints, icon system, tests/stories);
  decision order REUSE → EXTEND → BYPASS with thresholds (REUSE: structure/behaviour match +
  styling via existing props/variants/tokens, ≤2 incidental style adjustments; EXTEND:
  backward-compatible variant/size/optional prop, defaults/behaviour unchanged, call sites/tests
  unaffected; BYPASS: structure/behaviour differs, >2 override rules or wrapper DOM replacement,
  feature coupling, or regression risk; reason + rejected alternative); token-gap policy (exact
  token → nearest token with recorded deviation → new token only in approved scope; public
  token/interface change → D9; literal only with G2 justification); required tables; output
  `component-mapping.md` + plan `D#` decisions with rejected alternatives; quality gates;
  non-goals (code edits, runtime flows, review).
- **`verify-ui-visuals`** — when (Figma-driven UI after code verify; post-quality-pass re-capture;
  T0 inline); inputs (`design-analysis.md`, `component-mapping.md`, approved plan, running app);
  procedure: start app, fixed viewport/DSF matching Figma export, deterministic capture, Figma
  reference, measurements first (bounding boxes + computed styles via Playwright evaluate or
  browser MCP), masked diff supporting (`changedRatio = changedPixels/unmaskedPixels`),
  P1–P5 triage, fix within approved scope, re-verify, cap 5 cycles/viewport, stop and report;
  tolerance table; ~95% definition; acceptance authority (human accepts residual P1–P4 at G4 /
  Standard summary); edge-case matrix; noise handling (font rendering, anti-aliasing, dynamic
  content, animations); tooling hierarchy (Playwright project harness/CLI preferred;
  chrome-devtools MCP / browse MCP fallback; Pixelmatch/Playwright built-in/equivalent diff;
  script usage + missing-package guidance); output `visual-verification.md`; capture safety
  (local/test data only, no secrets, URL path not query tokens, never persist cookies/headers);
  stop conditions; non-goals.
- **`scripts/visual-diff.mjs`** — args `<reference.png> <actual.png> <diff.png>`,
  `--threshold` (Pixelmatch color tolerance, default 0.1), `--mask x,y,w,h` in image pixels
  (repeatable), `--modules <dir>`, `--json`; resolve `pngjs` + `pixelmatch` via `createRequire`
  anchored at `--modules`, cwd, project root, then load CJS/ESM via dynamic
  `import(pathToFileURL(resolved))`; fail on dimension mismatch; `changedRatio =
  changedPixels/unmaskedPixels`; writes diff PNG; prints metrics JSON (`changedPixels`,
  `unmaskedPixels`, `maskedPixels`, `changedRatio`, dimensions, threshold, masks); actionable
  install hint on missing deps.
- **`scripts/capture.mjs`** — args `--url`, `--out`, `--viewport WxH` (required), `--dsf`
  (default 1), `--wait-for <selector>`, `--modules <dir>`; resolve `playwright`/`playwright-core`
  via same resolution; hide caret, disable animations/transitions, reduced motion, wait fonts +
  load, screenshot viewport (no `--full-page`), print JSON; browser-install hint on missing
  browser; actionable error when Playwright missing.

## T4 — command spec (`commands/figma-to-ui.md`)

Frontmatter: description + `agent: frontend-architect` + `subtask: false`. Sections:
**0 CLASSIFY** (example mode block; T0 inline short-circuit: no artifacts, no gates; re-tier points:
shared-component variant/prop/public-interface addition/change → at least Standard (not T0);
shared component used across feature boundaries or contract change outside approved design scope →
re-tier to Full and re-gate) → **1 DESIGN ANALYSIS + INVESTIGATE** (`scratchpad.md` +
`design-analysis.md`; `analyze-figma-design`; reference screenshots; **GATE 1 — Design
Understanding**: specs, assumptions, unknowns, scope) → **2 COMPONENT ARCHITECTURE**
(`map-ui-components`; `component-mapping.md` + `plan.md` with D#/INV#/verification/failure
modes/security/rollback/non-goals/acceptance; **GATE 2 — Component Architecture**) → **3 TASKS**
(`tasks.md`, visual-verify task, EXTEND tasks, risk, deps; **GATE 3 — Implementation Plan**) →
**4 IMPLEMENTATION FLOWS** (`design-implementation-flows`; `implementation-flows.md`; no source
before it exists) → **5 IMPLEMENT** (mapping + project conventions; viewports independently; no
unrelated changes; scope/re-gate rules; MCP reference code not copied) → **6 VERIFY** (code:
typecheck/lint/tests/build; then VISUAL VERIFICATION via `verify-ui-visuals`; P1–P5; tolerances;
cap 5 cycles/viewport; stop/report if target unmet; never claim 95% without `visual-verification.md`)
→ **7 QUALITY PASS** (`refactor-changed-code`; behavior- and visual-preserving; re-verify code +
recapture all designed viewports; `quality-pass.md`; stop conditions) → **8 REVIEW** (Full:
`stress-test-implementation` + flow reconcile + **GATE 4 — Completion Review** presenting visual
verification evidence incl. `visual-verification.md`, screenshots, residual discrepancies,
quality-pass record; Standard: final summary cites `visual-verification.md` and `quality-pass.md`;
promote on deviation) → **9 KNOWLEDGE** (`transfer-implementation-knowledge` + UI addendum; index
update) → completion block → Definition of done incl. acceptance table (component architecture,
reuse, bypass, layout, dimensions 2–3px, spacing 2px, typography, styling, responsive, ~95%
fidelity, evidence required).

## T5 — AGENTS.md checklist (reviewer F1)

Edits (pointer-level only; keep existing text/tokens/tier table intact):

- **§1:** add re-tier note under the tier table — shared-component variant/prop/public-interface
  change = at least Standard, never T0; shared component across feature boundaries or contract
  change outside approved design scope = re-tier to Full (T2) and re-gate. Tier table itself
  unchanged.
- **§2:** add a short "UI implementation addendum" after the Full Engineering block: Figma-driven
  UI work uses `/figma-to-ui`; G1 Design Understanding (`design-analysis.md`), G2 Component
  Architecture (`component-mapping.md`), G3 Implementation Plan (`tasks.md`); Visual Verification
  is the Verify-stage activity (`visual-verification.md`) with P1–P5 triage and 95% target; G4
  remains the completion review carrying visual evidence; T0 stays inline/no artifact; note
  REUSE/EXTEND/BYPASS mapping and Figma-driven scope for review.
- **§3 (flows):** one line — UI work uses a render tree + data/state flow from `component-mapping.md`.
- **§5 (review):** one line — missing/invalid `visual-verification.md` for Figma-driven
  `/figma-to-ui` Standard/Full changes is MUST_FIX.
- **§6 (recovery):** add reading order entries for `design-analysis.md`, `component-mapping.md`,
  and `visual-verification.md` (when present).
- **§7 (knowledge):** one line — UI features record design source/frames, mapping/token decisions,
  verification outcome and residual visual limitations in the package.
- **§9 (Never):** add two items — never estimate design properties when structured data exists;
  never claim the ~95% fidelity target without a `visual-verification.md` record.
- **§10 (verification):** add a bullet — UI changes add visual verification (measurements +
  masked diff); post-quality-pass re-verification re-captures all designed viewports.
- **§11 (artifact tree):** add `design-analysis.md`, `component-mapping.md`, `visual-verification.md`,
  and `visual/` under `.ai/work/<slug>/`.
- **§14 (assets):** add rows for `/figma-to-ui`, `analyze-figma-design` skill,
  `map-ui-components` skill, `verify-ui-visuals` skill.

Required AGENTS tokens for T8 check (must appear verbatim): `/figma-to-ui`, `Design Understanding`,
`Component Architecture`, `Implementation Plan`, `Visual Verification`, `analyze-figma-design`,
`map-ui-components`, `verify-ui-visuals`, `design-analysis.md`, `component-mapping.md`,
`visual-verification.md`, `REUSE`, `EXTEND`, `BYPASS`, `P1`, `P5`, `95%`.
Avoid bare backticked kebab names not resolvable by `check_skill_refs`; use slash-prefixed command
and `.md` filenames; no literal `HARD STOP`; no unconditional `context/` refs.

## T7 — review spec (`review-implemented-files.md` + template)

- Load list adds (when Figma-driven UI artifacts exist): `design-analysis.md`,
  `component-mapping.md`, `visual-verification.md`.
- New dimension 10 **UI visual fidelity** (applies only to Figma-driven `/figma-to-ui`
  Standard/Full changes; trigger: command used, or `design-analysis.md` / `component-mapping.md`
  present):
  - record exists for the final diff; frame inventory (design-analysis) vs viewport matrix
    (visual-verification) covers every designed viewport;
  - measurements within tolerance; no open P1–P4 or human-accepted residual recorded with reason;
  - masked diff reported as supporting only (ratio over unmasked pixels), not sole evidence;
  - mapping decisions realized (REUSE/EXTEND/BYPASS); EXTEND backward compatible (defaults, call
    sites, tests); BYPASS reasons recorded; token mapping rows implemented;
  - post-quality-pass re-capture covers all designed viewports;
  - missing or invalid record = **MUST_FIX** for these changes; T0 and non-Figma UI changes are not
    subject to this artifact requirement.
- Review stays read-only; existing dimensions 1–9 unchanged.
- Output: add compliance row (`Visual verification recorded for Figma-driven UI changes;
  missing/invalid = MUST_FIX`); Gate 4 hand-off lists visual evidence.
- Template `review-implementation.md`: matching blocking compliance row + Gate 4 checklist item.

## T8 — `verify.py` / `scrub-secrets.py` / config spec

- `QUALITY_PASS_COMMANDS += ("figma-to-ui",)`.
- `check_ui_workflow()` (wired into `main()`; normalize template/command/review text with `.lower()`
  before matching, same pattern as `check_quality_phase`):
  - skills exist: `analyze-figma-design`, `map-ui-components`, `verify-ui-visuals`;
  - scripts exist: `skills/verify-ui-visuals/scripts/visual-diff.mjs`,
    `skills/verify-ui-visuals/scripts/capture.mjs`;
  - template normalized fields: design-analysis (`source`, `frame`, `viewport`, `auto layout`,
    `typography`, `shadow`, `responsive`, `assumption`), component-mapping (`decomposition`,
    `reuse`, `extend`, `bypass`, `call site`, `token`), visual-verification (`viewport`,
    `discrepancy`, `iteration`, `p1`, `p5`, `tolerance`, `acceptance`, `residual`,
    `post-quality-pass`, `95%`);
  - AGENTS.md tokens (exact case): `/figma-to-ui`, `Design Understanding`,
    `Component Architecture`, `Implementation Plan`, `Visual Verification`,
    `analyze-figma-design`, `map-ui-components`, `verify-ui-visuals`, `design-analysis.md`,
    `component-mapping.md`, `visual-verification.md`, `REUSE`, `EXTEND`, `BYPASS`, `P1`, `P5`,
    `95%`;
  - `commands/figma-to-ui.md` normalized tokens: `gate 1`, `gate 2`, `gate 3`, `gate 4`,
    `design understanding`, `component architecture`, `implementation plan`,
    `analyze-figma-design`, `map-ui-components`, `verify-ui-visuals`, `refactor-changed-code`,
    `visual-verification.md`, `p1`, `p5`, `95%`, `quality pass`;
  - `commands/review-implemented-files.md` contains `visual-verification.md` and
    `design-analysis.md`; `prompts/templates/review-implementation.md` contains
    `visual-verification.md` and normalized `must_fix`;
  - FAIL itemized problems; PASS summary otherwise.
- `check_config()`: parse JSONC; assert `mcp.figma` exists, `type == "remote"`,
  `url == "https://mcp.figma.com/mcp"`, and `oauth.clientId` / `oauth.clientSecret` match
  `^\{env:[A-Z0-9_]+\}$` (env refs only); FAIL otherwise. Keep existing scrub RULES scan.
- `scrub-secrets.py`: add rule for literal `"clientSecret": "<not {env:...}>"` →
  `{env:FIGMA_CLIENT_SECRET}`; `--check` returns exit code 1 when hits found (0 when clean);
  keep RULES shape compatible with `verify.py` import.
- `opencode.json`: add after `penpot` (or near other remote MCPs):
  ```json
  "figma": {
    "type": "remote",
    "url": "https://mcp.figma.com/mcp",
    "enabled": true,
    "oauth": {
      "clientId": "{env:FIGMA_CLIENT_ID}",
      "clientSecret": "{env:FIGMA_CLIENT_SECRET}",
      "redirectUri": "http://127.0.0.1:19876/callback",
      "scope": "mcp:connect"
    }
  }
  ```
  No other config changes; permission matrix and `playwright` untouched.

## T10 — tooling fixture spec

- Temp workspace outside repo (e.g., `C:\temp\opencode\figma-ui-fixture-20261225`); no changes to
  repo `package.json`/lockfiles (repo has none).
- `visual-diff.mjs`: install `pixelmatch` + `pngjs` in temp (requires approval; record versions);
  generate two 100×100 PNGs (one with a 10×10 changed block) via temp Node script; run diff;
  verify metrics (`changedPixels`, `unmaskedPixels`, `changedRatio`) + diff PNG; test `--mask`
  excludes the block; test `--modules <temp>/node_modules` resolution; test dimension mismatch
  failure; test missing-deps error message; test `--threshold` semantics.
- `capture.mjs`: run against a local fixture page if Playwright is available or after approval to
  install; otherwise record UNTESTED with reason + manual browser-MCP fallback path.
- Record exact commands, outputs, versions in `quality-pass.md` and `docs/VALIDATION.md`.

## Verification commands (all tasks)

```bash
python scripts/verify.py                                        # pre-change 14 pass; post-change 15 pass, 0 fail
OPENCODE_CONFIG_DIR=<temp> bash scripts/install.sh
OPENCODE_CONFIG_DIR=<temp> python scripts/verify.py             # 15 pass, 0 warn
bash scripts/install.sh --dry-run
python scripts/scrub-secrets.py --check                         # exit 0 clean; exit 1 on hits
node --check skills/verify-ui-visuals/scripts/visual-diff.mjs
node --check skills/verify-ui-visuals/scripts/capture.mjs
rg -n "figma-to-ui|design-analysis|component-mapping|visual-verification|verify-ui-visuals" AGENTS.md commands skills prompts scripts
git diff --name-status
```

## Gate 2 delta / Gate 3 approval

- Gate 1 approved 2026-12-25 · Gate 2 approved 2026-12-25 · Gate 2 delta (F2 scope) approved
  2026-12-25
- Revision 2 (reviewer F1–F15 folded) + scope addition `scripts/scrub-secrets.py` approved with Gate 3
- Tasks presented: 13 (T0–T12) · Highest risk: medium (T3, T4, T5, T7, T8, T10, T11, T12)
- Order: T0 → T1 → T2 → T3 → T4 → T5 → T6 → T7 → T8 → T9 → T10 → T11 → T12
- T0–T12 done; independent review + post-review fixes + re-verification complete (see `review.md`)
- Gate 3 approved 2026-12-25 (`APPROVE`)
