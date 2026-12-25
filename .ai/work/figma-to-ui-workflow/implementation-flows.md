# Figma-to-UI workflow — implementation flows

Mode: Full Engineering (T2) · Date: 2026-12-25 · Plan: `.ai/work/figma-to-ui-workflow/plan.md` (revision 2)
Legend: `[V]` verified existing behavior with `file:line` · `[P]` planned behavior with task ID · `[?]` unknown

## Diagram inventory

| Diagram | Why it exists | Risk tier |
|---------|---------------|-----------|
| 1. `/figma-to-ui` execution flow | End-to-end gated UI lifecycle, gate labels, artifact ownership | B |
| 2. Artifact ownership and review enforcement | Shows who writes what and how MUST_FIX is scoped | B |
| 3. Visual verification loop | Iteration cap, measurement-first rule, acceptance/stop rules | B |
| 4. Change validation pipeline | Contract/config/secret checks used to verify this workflow change | C |

## 1. Feature execution flow

```mermaid
flowchart TD
  C["[P] CLASSIFY T4 · D1/D2/D9<br/>tier + re-tier points"] --> T0{"[P] T0 Lightweight?<br/>T4 · D2"}
  T0 -->|yes| I0["[P] inline Figma read + implement<br/>single screenshot check · no artifacts/gates<br/>T4 · INV5"]
  T0 -->|no| A["[P] DESIGN ANALYSIS · analyze-figma-design<br/>design-analysis.md + visual/figma-*.png<br/>T2,T3,T4 · D3/D4"]
  A --> G1["[P] GATE 1 — Design Understanding<br/>specs, assumptions [?], scope<br/>T4 · D2"]
  A --> S["[V] scratchpad.md investigation<br/>AGENTS.md:48,79"]
  S --> G1
  G1 --> M["[P] COMPONENT ARCHITECTURE · map-ui-components<br/>component-mapping.md + plan.md D#/INV#<br/>T2,T3,T4 · D5"]
  M --> G2["[P] GATE 2 — Component Architecture<br/>mapping + alternatives + verification strategy<br/>T4 · D2"]
  G2 --> K["[P] TASKS · tasks.md incl. visual-verify task<br/>T4 · D2"]
  K --> G3["[P] GATE 3 — Implementation Plan<br/>T4 · D2"]
  G3 --> FL["[V] FLOWS · design-implementation-flows<br/>AGENTS.md:165-176 · T1/T6"]
  FL --> IM["[P] IMPLEMENT per mapping + project conventions<br/>T4 · D5/D9"]
  IM --> VF["[V] VERIFY code: typecheck/lint/tests/build<br/>AGENTS.md:333-360"]
  VF --> VV["[P] VISUAL VERIFICATION loop · verify-ui-visuals<br/>visual-verification.md + visual/*<br/>T2,T3 · D6"]
  VV --> QP["[V] QUALITY PASS · refactor-changed-code<br/>commands/ai-workflow.md:150-169 · AGENTS.md:67-71,91-95"]
  QP --> RV["[P] re-verify code + recapture all designed viewports<br/>T4/T7 · D8/INV7"]
  RV --> ST["[V] Full: stress-test + flow reconcile<br/>AGENTS.md:95-96"]
  ST --> G4["[P] GATE 4 — Completion Review<br/>visual evidence + quality-pass + risks<br/>T4/T7 · D2/D8"]
  RV --> STD["[P] Standard: final summary cites<br/>visual-verification.md + quality-pass.md<br/>T4/T7 · D8"]
  G4 --> KN["[V] KNOWLEDGE package + index<br/>AGENTS.md:99-102,262-290 · T6"]
  STD --> KN
```

## 2. Artifact ownership and review enforcement

```mermaid
sequenceDiagram
  autonumber
  actor H as Human
  participant AG as AGENTS.md (policy) [T5]
  participant SK1 as analyze-figma-design [T3]
  participant SK2 as map-ui-components [T3]
  participant SK3 as verify-ui-visuals [T3]
  participant RV as review-implemented-files [T7]
  participant VP as verify.py [T8]

  H->>AG: classify tier / scope
  SK1->>SK1: Figma MCP structured data + screenshot reference
  SK1-->>H: design-analysis.md + assumptions (GATE 1)
  H-->>AG: APPROVE GATE 1
  SK2->>SK2: decompose + discover components/tokens
  SK2-->>H: component-mapping.md + plan.md decisions (GATE 2)
  H-->>AG: APPROVE GATE 2
  H-->>AG: GATE 3 tasks approved
  SK3->>SK3: capture, measure, diff, triage P1–P5 (max 5 cycles)
  SK3-->>RV: visual-verification.md + visual/*
  RV->>RV: frame inventory vs viewport matrix, token map, mapping decisions, post-pass recapture
  alt Figma-driven UI and missing or invalid evidence
    RV-->>H: MUST_FIX (CHANGES_REQUESTED)
  else evidence valid
    RV-->>H: Gate 4 evidence [V pattern commands/review-implemented-files.md:70-86]
  end
  VP->>AG: UI token check [P T8]
  VP->>VP: config env-ref assertion + scrub RULES [P T8]
```

## 3. Visual verification loop

```mermaid
flowchart TD
  S["[V] code verification green<br/>AGENTS.md:333-360"] --> P["[P] start app with project command<br/>local/test data only · T3/D6"]
  P --> V["[P] viewport = Figma frame WxH; DSF matches export<br/>T3/D6"]
  V --> C["[P] capture implementation screenshot<br/>Playwright preferred / browser MCP fallback<br/>T3/D7"]
  C --> R["[P] Figma reference screenshot export<br/>T3"]
  R --> M["[P] measure DOM boxes + computed styles vs spec<br/>dims 2–3px · spacing 2px · typography/colors exact<br/>T2/T3/D6"]
  M --> D["[P] masked pixel diff (supporting only)<br/>changedPixels / unmaskedPixels · T2/T3/D7"]
  D --> T{"[P] open P1–P4 discrepancy?<br/>T3/D6"}
  T -->|"yes, cycles < 5"| FIX["[P] fix within approved scope<br/>re-run code verify · T4"]
  FIX --> C
  T -->|"yes, cycles = 5"| STOP["[P] stop and report<br/>residual + root cause + limitations + next steps<br/>T3/D6"]
  T -->|no| ACC["[P] acceptance: P1–P4 clear + in tolerance<br/>95% target met; residual P1–P4 human-accepted only<br/>T2/T3/D6"]
  ACC --> POST["[P] after quality pass: recapture all designed viewports<br/>T2/T4/D8"]
  POST --> OK["[P] visual-verification.md finalized for Gate 4<br/>T2/T7"]
  E["[P] edge cases: missing frame not invented · token gap G2 · fonts residual<br/>fixtures for auth/dynamic · breakpoints both widths<br/>T3/D6"] -.-> M
```

## 4. Change validation pipeline (this workflow change)

```mermaid
flowchart LR
  D["[V] T2–T9 files on disk<br/>T0–T12 tasks"] --> V["[V] python scripts/verify.py<br/>scripts/verify.py:503-518"]
  D --> S["[V] scrub-secrets rule + --check exit<br/>scripts/scrub-secrets.py:63-86,88-107"]
  V --> U{"[V] ui check + config check PASS<br/>scripts/verify.py:343-389,420-463"}
  U -->|fail| FIX["[P] fix in scope"]
  FIX --> V
  U -->|pass| SB["[V] sandbox install<br/>scripts/install.sh:52-86"]
  SB --> SV["[V] sandbox verify 15 pass / 0 warn"]
  SV --> QP["[V] quality pass + re-verify<br/>.ai/work/figma-to-ui-workflow/quality-pass.md"]
  QP --> G4["[P] Gate 4 evidence + knowledge package<br/>T12"]
```

## Reconciliation (post-implementation, 2026-12-25)

- **Flow 4 verified:** `verify.py` `PASS ui` (3 skills + 3 templates + command/review), sandbox
  install 153 files → 15 pass / 0 warn / 0 fail, idempotent re-install 0/153, scrub literal
  fixture exit 1 and env-ref exit 0, `visual-diff` fixture (`pixelmatch@8.0.0`, `pngjs@7.0.0`)
  normal 100/10000 (0.01), mask 0/9900 (100 masked), dimension mismatch exit 1, missing-deps
  exit 1, cwd resolution 100/10000.
- **Flows 1–3 remain `[P]`:** the `/figma-to-ui` lifecycle, review enforcement, and visual loop
  are prompt-driven runtime behavior; nothing is upgraded to `[V]` until the first real Figma
  page run (template/command/check existence is verified only).
- **Deviations:** tasks T5–T12 renumbered after reviewer F1 added the `AGENTS.md` task; scope
  added `scripts/scrub-secrets.py` (F7); no deviation from approved plan revision 2.
- **Untested:** `capture.mjs` runtime (Playwright not installed/approved); its missing-dependency
  path is verified.

## State and data

Not applicable — no runtime state machine or persistent data. Process states: gate approval
(`pending` → `APPROVED GATE n`), iteration count (0–5 per viewport), and task status
(`pending` → `done`). Artifacts are Markdown/PNG files under `.ai/work/<slug>/`.

## Business logic and critical decisions

| Decision | Condition | Behavior | Plan ref |
|----------|-----------|----------|----------|
| Review scope | `/figma-to-ui` used, or `design-analysis.md` / `component-mapping.md` present | Figma-driven UI path; visual evidence required at Standard/Full | D8 · INV5 |
| Review MUST_FIX | Figma-driven UI; `visual-verification.md` missing/invalid; frame inventory vs viewport matrix gap; open P1–P4 without human acceptance; post-pass recapture missing | MUST_FIX → CHANGES_REQUESTED (review read-only) | T7 · D8 |
| T0 short-circuit | ≤2 files, no critical surface, no new public interface | Inline Figma read, implement, code/build verify, inline quality pass, single screenshot check; no artifacts/gates; artifact MUST_FIX rule not applied | T4 · D2/D8 |
| Shared component public API | Variant/prop/public-interface addition or change | At least Standard (not T0); shared across feature boundaries or outside approved design scope → re-tier to Full and re-gate | D9 · T5 |
| REUSE / EXTEND / BYPASS | Decision order REUSE → EXTEND → BYPASS | REUSE: structure/behaviour match + ≤2 incidental style adjustments via existing props/variants/tokens. EXTEND: backward-compatible variant/size/optional prop; defaults/behaviour unchanged; call sites/tests unaffected. BYPASS: structure/behaviour differs, >2 override rules or wrapper DOM replacement, coupling or regression risk. Reason + rejected alternative recorded | D5 · T3 |
| Token gap | No exact project token | nearest token with recorded deviation → new token only in approved scope (public token/interface change → D9) → literal with G2 justification | D5 · T2/T3 |
| Missing SP frame | No mobile frame in Figma | Not invented; recorded `[?]` and excluded from viewport verification unless design supplied | D6 · T3 |
| Iteration cap | 5 fix cycles per viewport | Stop and report residual discrepancies, root cause, technical limitations, recommended next steps | D6 · T3 |
| 95% acceptance | P1–P4 clear on all designed viewports + measurements in tolerance | Pass; masked diff reported as supporting only; residual P1–P4 only with human acceptance recorded | D6 · INV6 |
| Secret detection | staging `mcp.figma.oauth.*` not `{env:...}`; literal `clientSecret` | `verify.py` config FAIL; scrub rule replaces/`--check` exit 1 | D10 · T8 |
| Gate count | Any `/figma-to-ui` run | Tier logic unchanged: T0 0 / T1 3 / T2 4; labels only; G4 remains completion review | INV1 · T4/T5 |

## Error propagation

| Trigger | Symptom | Handled by |
|---------|---------|------------|
| Missing/ambiguous Figma data (no mobile frame, unmapped variable) | Cannot implement exact spec | Explicit `[?]`/ASSUMED in `design-analysis.md`; decision needed at G1/G2 (T3) |
| Design changes after G1 | Approved spec becomes stale | Re-run design analysis; re-gate G1/G2 (T4/D6) |
| Mapping needs a new shared contract | Scope/regression risk | EXTEND compatibility rules; public-interface → ≥Standard; cross-feature → Full re-tier; else BYPASS (T3/D9) |
| Visual mismatch after quality pass | Visual regression introduced in cleanup | Not a refactor → return to implementation; post-pass recapture blocks Gate 4 (T4/T7) |
| Missing Figma-driven UI evidence at review | MUST_FIX finding | Reviewer stays read-only; author returns to visual loop (T7) |
| `verify.py` UI contract fails | Non-zero verifier | Fix in scope; checks normalize with `.lower()`; sandbox verify (T8/T10) |
| Literal secret in config | Config check FAIL / `--check` exit 1 | Env refs only; rotate in Figma; live mirror follow-up at G4 (T8/T12/D10) |
| Playwright/Pixelmatch unavailable | Capture/diff tooling missing | Browser MCP fallback (chrome-devtools/browse); documented diff alternatives; record UNTESTED (T3/T10) |

## External services and database interactions

| Service | Use | Failure/limits |
|---------|-----|----------------|
| Figma MCP `[P]` | Structured design metadata, variables/styles, screenshots, assets | Follow the connected server's own usage rules; MCP reference code is context only; missing fields become assumptions; capability mapping stays vendor-neutral |
| Local app runtime `[V]` | Render the target route/page for capture (project's own start command) | Auth/dynamic data → local/test fixtures only |
| Browser tooling `[V]` chrome-devtools MCP enabled (`opencode.json:222-226`); browse MCP in live config; Playwright `[P]` preferred | Capture + DOM measurement fallback | Unavailable → fallback path; record UNTESTED |
| Database | None | N/A |

## Task → behavior mapping

| Task | Behavior | Flow node | Files | Acceptance |
|------|----------|-----------|-------|------------|
| T1 | Flows in this file | all | `.ai/work/figma-to-ui-workflow/implementation-flows.md` | Mermaid + labels + task map |
| T2 | Artifact shapes (design analysis, component mapping, visual verification) | design analysis, mapping, visual loop, acceptance | `prompts/templates/{design-analysis,component-mapping,visual-verification}.md` | Required fields, budgets, normalized tokens |
| T3 | Extraction/mapping/visual-loop procedures + helper scripts | all loops, edge cases | `skills/{analyze-figma-design,map-ui-components,verify-ui-visuals}/SKILL.md`, `skills/verify-ui-visuals/scripts/*.mjs` | Skills schema-valid; `node --check`; fixture/UNTESTED |
| T4 | Command policy, gate labels, routing, agent declarations | execution flow; gate labels | `commands/figma-to-ui.md`, `commands/ai-workflow.md`, `agents/frontend-architect.md` | Tokens, gate policy, skill refs |
| T5 | Always-loaded UI policy | gate/decision rows | `AGENTS.md` | Existing tokens preserved + new tokens |
| T6 | Flows/knowledge addenda | knowledge node; render flow | `skills/design-implementation-flows/SKILL.md`, `skills/transfer-implementation-knowledge/SKILL.md` | Addenda + D11 provenance fields |
| T7 | Review enforcement + scope | review rows, MUST_FIX row | `commands/review-implemented-files.md`, `prompts/templates/review-implementation.md` | Scoped MUST_FIX; load list |
| T8 | Contract/config/secret validation | validation sequence | `scripts/verify.py`, `scripts/scrub-secrets.py`, `opencode.json` | 15 PASS; config PASS; scrub rule + `--check` |
| T9 | Docs | — | `README.md`, `docs/ARCHITECTURE.md` | Docs match implementation |
| T10 | Quality pass + tooling fixture | loop tooling | `.ai/work/figma-to-ui-workflow/quality-pass.md` | Outputs quoted; fixture or UNTESTED |
| T11 | Stress pass + flow reconciliation + validation evidence | error rows, validation sequence | `docs/VALIDATION.md`, this file | 10 surfaces; post-pass outputs |
| T12 | Review + knowledge package + Gate 4 | knowledge node | `.ai/knowledge/features/figma-to-ui-workflow/*`, `.ai/work/figma-to-ui-workflow/review.md` | Budgets; verdict; G4 evidence |

## Invariant coverage

| Invariant | Where represented |
|-----------|-------------------|
| INV1 | Execution flow gate labels; decision row gate count |
| INV2 | Validation pipeline; T10 verification commands |
| INV3 | Design analysis node; missing-data error row |
| INV4 | Mapping node; REUSE/EXTEND/BYPASS decision row; token-gap row |
| INV5 | Review scope and MUST_FIX rows; sequence diagram |
| INV6 | Visual verification loop; iteration cap; 95% acceptance row |
| INV7 | Quality pass → re-verify + recapture nodes |
| INV8 | Secret detection row; validation sequence config/scrub steps |
| INV9 | Analysis/mapping skill rules (framework detection; MCP code context only) |
| INV10 | Validation pipeline; verify.py constraints; T10 commands |
| INV11 | Template budgets (T2); artifact tree row in T11 mapping |
| INV12 | Scope lock check in T10 commands; T0 scope lock |

## Open questions

- `[?]` Live target-session behavior of the connected Figma MCP (server-specific usage rules) — confirm on the first real Figma page.
- `[?]` Playwright/Pixelmatch availability in target projects — browser MCP fallback and UNTESTED recording cover absence.
