# Figma-to-UI workflow — full flow

Feature: opt-in Figma-driven UI path inside the engineering-ownership workflow.
Mode: Full Engineering (T2) · Date: 2026-12-25
Legend: `[V]` verified file:line · `[P]` planned/runtime behavior not yet exercised end-to-end · `[?]` unknown

## A. Feature overview

Trigger: `/figma-to-ui <Figma URL>` for a Figma-driven UI change. Outcome: gated Standard/Full
implementation with structured design spec, REUSE/EXTEND/BYPASS mapping, measurement-first visual
verification (P1–P5, ~95% target), quality pass with recapture, and review evidence. T0 stays
inline with no artifacts.

## B. Full execution flow

```mermaid
flowchart TD
  C["[V] CLASSIFY · command §0<br/>commands/figma-to-ui.md:18-39"] --> T{"[P] T0? ≤2 files,<br/>no critical surface"}
  T -->|yes| I0["[P] inline Figma read + implement<br/>single screenshot check · no artifact"]
  T -->|no| A["[P] §1 DESIGN ANALYSIS<br/>analyze-figma-design · design-analysis.md<br/>commands/figma-to-ui.md:41-63"]
  A --> G1["[V] GATE 1 — Design Understanding<br/>commands/figma-to-ui.md:61-63 · AGENTS.md:132"]
  G1 --> M["[P] §2 COMPONENT ARCHITECTURE<br/>map-ui-components · component-mapping.md + plan.md<br/>commands/figma-to-ui.md:65-91"]
  M --> G2["[V] GATE 2 — Component Architecture<br/>commands/figma-to-ui.md:89-91 · AGENTS.md:133"]
  G2 --> K["[P] §3 TASKS · tasks.md"]
  K --> G3["[V] GATE 3 — Implementation Plan<br/>commands/figma-to-ui.md:101-103"]
  G3 --> FL["[V] §4 FLOWS · implementation-flows.md<br/>skills/design-implementation-flows/SKILL.md:57-65"]
  FL --> IM["[P] §5 IMPLEMENT · per mapping + project conventions"]
  IM --> VF["[P] §6 VERIFY code: typecheck/lint/tests/build"]
  VF --> VV["[P] VISUAL VERIFICATION loop<br/>verify-ui-visuals · visual-verification.md + visual/*<br/>commands/figma-to-ui.md:125-146"]
  VV --> QP["[V] §7 QUALITY PASS · refactor-changed-code<br/>commands/figma-to-ui.md:148-161 · AGENTS.md:67-71,91-95"]
  QP --> RC["[P] re-verify + recapture all designed viewports"]
  RC --> ST["[V] Full: stress-test + flow reconcile<br/>AGENTS.md:95-96"]
  ST --> G4["[V] GATE 4 — Completion Review<br/>commands/figma-to-ui.md:162-177 · AGENTS.md:231-236"]
  RC --> STD["[P] Standard: summary cites visual-verification.md + quality-pass.md"]
  G4 --> KN["[V] §9 KNOWLEDGE package + index<br/>commands/figma-to-ui.md:179-185 · AGENTS.md:262-290"]
  STD --> KN
```

## C. Sequence — artifacts, ownership, review enforcement

```mermaid
sequenceDiagram
  autonumber
  actor H as Human
  participant CMD as /figma-to-ui [V]
  participant SK1 as analyze-figma-design [V]
  participant SK2 as map-ui-components [V]
  participant SK3 as verify-ui-visuals [V]
  participant RV as review-implemented-files [V]
  participant VP as verify.py [V]

  H->>CMD: Figma URL + target route
  CMD->>SK1: structured spec + screenshots
  SK1-->>H: GATE 1 Design Understanding
  H-->>CMD: APPROVE GATE 1
  CMD->>SK2: decomposition + reuse mapping
  SK2-->>H: GATE 2 Component Architecture
  H-->>CMD: APPROVE GATE 2 + GATE 3 tasks
  CMD->>SK3: capture · measure · masked diff · triage
  SK3-->>RV: visual-verification.md + visual/*
  alt missing or invalid evidence (Figma-driven Standard/Full)
    RV-->>H: MUST_FIX (commands/review-implemented-files.md:70-86)
  else valid
    RV-->>H: Gate 4 evidence (or Standard summary citation)
  end
  VP->>VP: PASS ui + config figma env-ref assertion (scripts/verify.py:343-389,420-463)
```

## D. Visual verification loop (iteration state)

```mermaid
flowchart LR
  S["[P] start app · local/test fixture"] --> V["[P] viewport = Figma frame WxH; DSF = export scale"]
  V --> C["[P] capture impl (Playwright or browser MCP)"]
  C --> R["[P] Figma reference export (Figma MCP)"]
  R --> M["[P] DOM boxes + computed styles vs tolerance table"]
  M --> D["[P] masked pixel diff (supporting only)"]
  D --> T{"[P] open P1–P4?"}
  T -->|"yes & cycles < 5"| FIX["[P] fix in approved scope → reverify"]
  FIX --> C
  T -->|"yes & cycles = 5"| STOP["[P] stop + report residual/root cause/limits/next steps"]
  T -->|no| ACC["[P] acceptance: P1–P4 clear + in tolerance; residual P1–P4 human-accepted"]
  ACC --> POST["[P] post-quality-pass recapture all designed viewports"]
```

## E. Critical decision points

| Decision | Condition | Behavior | Source |
|----------|-----------|----------|--------|
| Tier | ≤2 files, no critical surface, no new public interface | T0 (0 gates, inline, no artifact) | commands/figma-to-ui.md:30-32; AGENTS.md:23-25 |
| Re-tier | shared-component variant/prop/public interface | ≥ Standard; cross-feature / outside approved design scope → Full + re-gate | commands/figma-to-ui.md:36-39; AGENTS.md:29-32 |
| Reuse strategy | REUSE → EXTEND → BYPASS thresholds | REUSE ≤2 incidental adjustments; EXTEND backward compatible only; BYPASS justified | skills/map-ui-components/SKILL.md:66-73 |
| Token gap | no exact project token | nearest token w/ deviation → new token in scope → literal w/ G2 justification | skills/map-ui-components/SKILL.md:80-85 |
| Missing design frame | no SP frame | not invented; `[?]`/ASSUMED; excluded unless design supplied | skills/analyze-figma-design/SKILL.md:70-78 |
| Visual target | all designed viewports | ~95% = P1–P4 clear + in tolerance; masked diff supporting; human accepts residual P1–P4 | prompts/templates/visual-verification.md:13-18,58-66 |
| Iteration cap | 5 fix cycles/viewport | stop and report residual, root cause, limitations, next steps | skills/verify-ui-visuals/SKILL.md:76-81,106 |
| Visual evidence | review Figma-driven UI | missing/invalid = MUST_FIX (Full); Standard summary cites record; T0/non-Figma excluded | commands/review-implemented-files.md:75-86; AGENTS.md:231-236 |
| Secret detection | figma block literal clientSecret / non-env OAuth | scrub replacement (`--check` exit 1); `verify.py` config FAIL | scripts/scrub-secrets.py:63-86,88-107; scripts/verify.py:420-463 |

## F. Source code mapping

| Step | File:line | Responsibility | Task |
|------|-----------|----------------|------|
| Lifecycle | commands/figma-to-ui.md:18-186 | Gates, labels, T0 branch, verify/quality/review/knowledge | T4 |
| Policy | AGENTS.md:29-32,104-126,132-135,231-236,333-360 | UI addendum, re-tier, review/verification, knowledge, never | T5 |
| Spec extraction | skills/analyze-figma-design/SKILL.md:46-80 | Figma MCP categories, extraction checklist, edge cases | T3 |
| Mapping | skills/map-ui-components/SKILL.md:31-100 | Decomposition, discovery, REUSE/EXTEND/BYPASS, tokens | T3 |
| Visual loop | skills/verify-ui-visuals/SKILL.md:37-119 | Capture, measurements, mask/diff, acceptance, stop rules | T3 |
| Scripts | skills/verify-ui-visuals/scripts/{visual-diff,capture}.mjs | Optional diff + capture helpers | T3 |
| Templates | prompts/templates/{design-analysis,component-mapping,visual-verification}.md | Artifact shapes, budgets | T2 |
| Review | commands/review-implemented-files.md:46-48,70-86; prompts/templates/review-implementation.md:30,66 | Dimension 10, all-tier note, MUST_FIX row | T7 |
| Flows/knowledge | skills/design-implementation-flows/SKILL.md:57-65; skills/transfer-implementation-knowledge/SKILL.md:109-127 | Render tree; UI knowledge fields | T6 |
| Contract | scripts/verify.py:343-389,420-463,505-518 | `check_ui_workflow`, config env-ref assertion, main | T8 |
| Secrets | scripts/scrub-secrets.py:63-86,88-107 | Scoped Figma clientSecret scrub + `--check` exit | T8 |
| Config | opencode.json:260-270 | Staging `figma` MCP env-ref entry | T7/T8 |

## G. Production debugging guide

| Symptom | Start at | Then |
|---------|----------|------|
| `verify.py` prints `FAIL ui ...` | scripts/verify.py:343-389 | itemized message lists missing skill/template field/token/review ref |
| Figma config check fails | scripts/verify.py:420-463 | confirm `mcp.figma` url and `{env:FIGMA_CLIENT_ID}` / `{env:FIGMA_CLIENT_SECRET}`; restart OpenCode |
| Literal secret found | scripts/scrub-secrets.py:88-107 | run without `--check` (replaces only inside `mcp.figma` block); rotate secret in Figma; rerun `--check` |
| Visual helper errors | skills/verify-ui-visuals/scripts/{visual-diff,capture}.mjs | pass `--modules <dir>` containing `node_modules`, or use project Playwright/browser MCP |
| Review says MUST_FIX visual evidence | commands/review-implemented-files.md:70-86 | check frame inventory vs viewport matrix; recapture all designed viewports after quality pass |
| Quality pass changed visuals | skills/refactor-changed-code/SKILL.md | not a refactor → return to implementation; recapture before G4 |
| `/figma-to-ui` skipped a gate | commands/figma-to-ui.md:61,89,101,166 | explicit approvals only; re-present from the missed gate |

## H. Engineering ownership checklist

- **Verified facts:** contract (`PASS ui`), config env-ref assertion, scoped scrub fixtures,
  `visual-diff` fixtures (normal 100/10000, mask 0/9900, mismatch/missing-deps/cwd/`--modules`),
  sandbox install/verify/idempotence, template budgets, post-quality-pass re-verification; see
  `.ai/work/figma-to-ui-workflow/quality-pass.md` and `docs/VALIDATION.md` §10.
- **Assumed:** prompt-driven gate/MUST_FIX adherence; Figma MCP target-session usage rules;
  `{env:}` expansion inside OAuth fields; interrupted-install recovery.
- **Untested:** `capture.mjs` runtime with Playwright; first real `/figma-to-ui` page run; live
  config mirror + secret rotation.
- **Remaining risks:** review must enforce visual evidence; pixel thresholds may need tuning on
  the first real design; live config secret remains until user action.

Ownership questions to answer without looking:
1. Which three artifacts carry a Figma-driven UI change through G1/G2/G4, and where do they live?
2. What makes an EXTEND decision legal, and when does a shared-component change re-tier?
3. How is ~95% defined, which signals are primary, and what happens at the 5-cycle cap?
4. Which changes are exempt from the `visual-verification.md` MUST_FIX rule, and why?
5. What does `check_ui_workflow` verify, and what does `scrub_figma_secret` change?
