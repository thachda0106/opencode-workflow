---
description: Figma-to-production UI workflow — structured design analysis, component decomposition and REUSE/EXTEND/BYPASS mapping, implementation, visual verification, quality pass, and Gate 4 evidence
agent: frontend-architect
subtask: false
---

# Figma to UI — Gated UI Implementation Workflow

Implement a Figma design as production UI with verified visual fidelity inside the engineering
ownership lifecycle. Effort and gates scale with consequence; the mode table and gate rules live in
`AGENTS.md`. The workflow is framework-aware: detect the project's framework, styling system,
components, and tokens at runtime — never assume React or copy Figma MCP reference code as the
template.

Design source: **$ARGUMENTS** (Figma URL / node; if empty, ask for the Figma link and target route
and stop).

## 0 · CLASSIFY

Print one line before anything else:

```
Mode: Standard (T1) — trigger: one feature module, 5 files, no critical surface
Scope lock: src/features/dashboard/**; no shared components outside the approved mapping.
Re-tier point: shared-component variant/prop/public-interface change → at least Standard (never T0);
shared component used across feature boundaries or contract change outside approved design scope →
re-tier to Full (T2) and re-gate.
```

- **Lightweight (T0)** — ≤2 files, no critical surface, no new public interface: inline Figma read
  (structured data, note assumptions), implement, code/build verify, inline quality pass, one
  screenshot check; no artifacts, no gates. Never claim fidelity without looking at the rendered result.
- **Standard (T1)** — one module, 2–6 files: Gates 1–3; visual verification evidence cited in the
  final summary.
- **Full (T2)** — authz/money/transaction/migration/concurrency/external contract/state machine/
  deletion/cross-service/trust-boundary/crypto, >6 files, or >1 module boundary: Gates 1–4.
- Shared-component public interface (variant/prop) additions or changes are public-interface
  changes: at least Standard, never T0. A shared component used across feature boundaries, or a
  contract change outside the approved design scope, re-tiers to Full and re-gates.

## 1 · DESIGN ANALYSIS + INVESTIGATE — Standard / Full

No code, no plan text yet.

1. Load `analyze-figma-design` and write `.ai/work/<slug>/design-analysis.md` using
   `prompts/templates/design-analysis.md` (≤120 lines).
   - Structured Figma data from Figma MCP is the primary source of truth; screenshots are visual
     references only. Never estimate a property that structured data provides.
   - Save reference screenshots to `.ai/work/<slug>/visual/figma-<viewport>.png`.
   - Extract for every frame: dimensions and viewport (PC/SP), component hierarchy, width/height,
     padding/margin/gap, Auto Layout, typography, colors and design tokens, borders and per-corner
     radius, shadows/effects, icons/assets, states/variants, responsive behaviour.
   - Missing or ambiguous information (for example no mobile frame, unmapped variable, missing
     font) becomes an explicit `[?]`/ASSUMED entry with impact and whether a decision is needed.
     Ask one question only if it changes the design.
2. In `.ai/work/<slug>/scratchpad.md`, trace the existing page/route/components with
   `analyze-project-structure` and `locate-code-patterns`. Note the detected framework, styling
   system, component locations, tokens, breakpoints, and the reference pattern to follow.
3. Treat Figma MCP reference code as context only; never paste it as final code.

**GATE 1 — Design Understanding — WAIT.** Present the extracted specification summary, frame and
viewport coverage, assumptions/unknowns, risks, and scope lock. Require explicit `APPROVE GATE 1`
before continuing. If the design source changes later, re-run the analysis and re-gate.

## 2 · COMPONENT ARCHITECTURE — Standard / Full

Load `map-ui-components` and write `.ai/work/<slug>/component-mapping.md` using
`prompts/templates/component-mapping.md` (≤80 lines).

1. Decompose into Page → Section → Reusable UI → Feature-specific components; avoid oversized
   components, unnecessary fragmentation, and premature abstractions.
2. Discover existing shared/feature components, variants and props, tokens, typography, layout
   utilities, CSS conventions, breakpoints, icons, and tests/stories. Detect the stack; do not
   assume a framework.
3. Give every Figma component a strategy in decision order **REUSE → EXTEND → BYPASS**, with a
   reason: REUSE when structure/behaviour match (≤2 incidental style adjustments); EXTEND only
   when a backward-compatible variant/size/optional prop suffices with defaults, call sites, and
   tests unaffected; BYPASS when structure/behaviour differs, >2 override rules or wrapper DOM
   replacement is needed, or coupling/regression risk exists.
4. Map tokens and resolve gaps (exact token → nearest token with recorded deviation → new token
   only inside approved scope → literal with Gate 2 justification). Public token/interface changes
   follow the re-tier rules above.
5. Write `.ai/work/<slug>/plan.md` using `prompts/templates/plan.md`: objective, scope, invariants
   (INV#), findings summary, architecture decisions (D#) with rejected alternatives (including
   each REUSE/EXTEND/BYPASS choice), trade-offs, impacted components, failure modes, security,
   rollback, verification strategy (viewports, tools, tolerances, visual acceptance criteria),
   non-goals, acceptance criteria.

**GATE 2 — Component Architecture — WAIT.** Present the decomposition tree, mapping table,
token gaps, decisions and alternatives, invariants, and verification strategy. Require explicit
`APPROVE GATE 2`. Freeze the plan baseline; later changes require a delta and re-approval.

## 3 · TASKS — Standard / Full

Write `.ai/work/<slug>/tasks.md` using `prompts/templates/tasks.md`. Include a task for each
section/component (REUSE/EXTEND/BYPASS), shared-component EXTEND tasks with backward-compatibility
and test checks, and a visual verification task. Every task lists objective, status, dependencies,
impacted files, instructions, acceptance criteria, verification steps, risk, and plan-decision
reference.

**GATE 3 — Implementation Plan — WAIT.** Present tasks, dependencies, order, and risk levels.
Require explicit `APPROVE GATE 3`. Gate 3 authorizes implementation-flow generation, not source
changes.

## 4 · IMPLEMENTATION FLOWS — Standard / Full

Load `design-implementation-flows` and write `.ai/work/<slug>/implementation-flows.md`. For UI
work, the flow is the render tree from `component-mapping.md` plus data/state branches (loading,
empty, error, interaction/state transitions). Label every element `[V]` existing with `file:line`,
`[P]` planned with task ID, or `[?]` unknown. No source changes before this file exists. If flows
expose a new decision or contradict the plan, return to Gate 2; if they expose a new task, return
to Gate 3.

## 5 · IMPLEMENT

- Implement in task order; follow the approved mapping and project conventions (naming, styling
  system, tokens, layout utilities, icons, tests). Do not add unrelated changes, dependencies, or
  excessive CSS overrides.
- Implement each designed viewport (PC/SP) independently; do not squeeze desktop to fit mobile.
  Follow the approved edge-case decisions (missing frame, token gap, fonts, states, breakpoints).
- Reuse business logic and existing components as mapped; preserve existing behaviour.
- If reality contradicts the plan, stop, state the delta in three lines, and wait. New dependency
  or scope expansion needs approval.

## 6 · VERIFY (code) + VISUAL VERIFICATION

1. Run the project's code verification for the mode: typecheck, lint, targeted tests, build (Full:
   full suite). Quote results.
2. Load `verify-ui-visuals` and run the visual loop:
   - Start the app with the project's real dev/preview command; use local/test fixtures only.
   - For each designed frame: set viewport = frame width × height and DSF matching the Figma
     export scale; capture the implementation; export the matching Figma reference.
   - Measure DOM bounding boxes and computed styles against `design-analysis.md` (dimensions
     2–3px, spacing 2px, typography/colors/borders/radius/shadows exact per spec/token). Run a
     masked pixel diff only as supporting evidence (`changedPixels / unmaskedPixels`).
   - Triage discrepancies P1 → P2 → P3 → P4 → P5: **P1** layout/dimensions, **P2** spacing/
     alignment, **P3** typography, **P4** colors/borders/radius/shadows, **P5** minor details.
   - Fix in scope, re-verify, recapture, repeat. Cap: 5 fix cycles per viewport; then stop and
     report residual discrepancies, root causes, technical limitations, and next steps.
   - `~95%` target = no open P1–P4 on all designed viewports plus measurements within tolerance;
     residual P1–P4 require explicit human acceptance and a recorded reason.
   - Write `.ai/work/<slug>/visual-verification.md` using `prompts/templates/visual-verification.md`
     (≤80 lines) with screenshots/diffs under `.ai/work/<slug>/visual/`.
3. Never claim the 95% target without `visual-verification.md` and its captured evidence. If the
   target cannot be reached, report remaining discrepancies, root causes, technical limitations,
   and recommended next steps.

## 7 · QUALITY PASS

After code verification and visual verification pass and before review/Gate 4:

- Load `refactor-changed-code`; audit every changed file and changed test file. Apply
  behavior-preserving (and visually preserving) refactors only inside approved scope; never
  weaken, delete, or alter existing assertions.
- Stop and re-gate on a behavior change, public API/schema/dependency change, new file, or
  out-of-scope edit.
- Re-run the mode's code verification and recapture **all designed viewports**; record the
  post-quality-pass re-capture in `visual-verification.md`.
- Write `.ai/work/<slug>/quality-pass.md` using `prompts/templates/quality-pass.md` (≤60 lines).
  Lightweight: inline pass, no artifact.

## 8 · REVIEW

- **Full:** load `stress-test-implementation` on the final post-pass code; reconcile
  `implementation-flows.md` against the code; write `.ai/work/<slug>/review.md` and present
  **GATE 4 — Completion Review** with: implementation results, code verification evidence,
  visual verification evidence (`visual-verification.md`, reference/implementation/diff
  screenshots, P1–P5 outcomes, iteration count, residual discrepancies with root cause and
  limitations), quality-pass record and post-pass re-capture, stress findings, deviations,
  updated flows, remaining risks, knowledge links. Wait for explicit `APPROVE GATE 4`.
- **Standard:** final summary includes code verification evidence, the visual verification record
  (`visual-verification.md` citation, P1–P5 outcomes, residual discrepancies), the
  `quality-pass.md` record, post-pass re-verification, deviations, updated flows, remaining risks.
  If a deviation or risk escalation occurred, promote to Full and run Gate 4.
- `review-implemented-files` validates visual evidence read-only; missing or invalid
  `visual-verification.md` for Figma-driven UI work is a MUST_FIX finding (Full) and must be
  cited in the Standard summary.

## 9 · KNOWLEDGE

Load `transfer-implementation-knowledge`. Record durable UI facts in the existing package
(Standard: `README.md` + `full-flow.md`; Full: all four files): Figma source (`fileKey`/URL, node
IDs, frame names, retrieval date), frame sizes/responsive rules, REUSE/EXTEND/BYPASS and token
decisions, visual verification outcome and residual visual limitations. Update
`.ai/knowledge/index.md`. Full mode offers the `verify-ownership` check once.

## Completion block

```
VERIFIED:      <command> → <result>
TESTED:        <behavior covered by tests>
ASSUMED:       <reasoned, not executed>
UNTESTED RISK: <highest-impact unexercised thing>
```

## Definition of done

- [ ] Mode, scope lock, and re-tier points stated.
- [ ] Gates 1–3 approved (Full: Gate 4 approved); plan baseline unchanged or deltas approved.
- [ ] `design-analysis.md` covers every designed frame with explicit assumptions/unknowns; no
      value estimated where structured data exists.
- [ ] `component-mapping.md` gives every Figma component a REUSE/EXTEND/BYPASS decision with
      reason; EXTEND is backward compatible; token gaps resolved per policy.
- [ ] `implementation-flows.md` exists before code and matches the final implementation.
- [ ] Code verification passed (typecheck, lint, tests, build; Full: full suite).
- [ ] Visual verification completed: `visual-verification.md` + `visual/` evidence; all designed
      viewports verified (or explicitly excluded for a missing design); no open P1–P4, or residual
      P1–P4 human-accepted and recorded.
- [ ] Quality pass completed after visual verification; behavior- and visually-preserving;
      re-verified and all designed viewports recaptured; `quality-pass.md` recorded (Standard/Full).
- [ ] Full: stress pass + flow reconciliation done; Gate 4 evidence complete.
- [ ] Knowledge package updated (Standard `README` + `full-flow`; Full all four files); index
      updated.
- [ ] Target acceptance: component architecture maintainable; compatible components reused;
      bypasses justified; layout matches Figma structure; dimensions within 2–3px; spacing within
      2px; typography/styles match spec or token; PC/SP responsive designs implemented; ~95%
      visual fidelity target with evidence; otherwise residual gaps, root causes, limitations, and
      next steps reported.
