---
name: map-ui-components
description: Decompose a Figma design into page, section, reusable UI, and feature components; discover existing project components, variants, and tokens; and produce a REUSE / EXTEND / BYPASS mapping before implementation. Use after Gate 1 for Figma-driven UI work.
metadata:
  layer: design
  stage: pre-implementation
---

# Skill: map-ui-components

Decide what already exists, what must be extended, and what must be new — before code. Reuse is
preferred, never forced. Every Figma component gets an explicit decision with a reason, and the
result is approved at Gate 2 with the plan.

## When to use

- Figma-driven UI work after Gate 1 (`design-analysis.md`) and before the plan baseline (Gate 2).
- Re-run when the component mapping or design scope changes; then re-gate.
- Lightweight (T0): check for an existing component inline; no artifact.

Not for: implementing components, runtime flows, visual verification, or review verdicts.

## Inputs

1. `.ai/work/<slug>/design-analysis.md` — frame inventory, component hierarchy, tokens, states.
2. Codebase discovery using `analyze-project-structure`, `locate-code-patterns`, and
   `validate-architecture` when project rules exist.
3. Existing conventions: framework, styling system, component library, token source, breakpoints,
   icon system, test/story conventions. Detect them — do not assume React or a specific system.

## Procedure

### 1. Detect the stack and conventions

Record in `component-mapping.md`: framework/version, styling system, component library, design
token source(s), layout utilities, responsive breakpoints, icon system, test/storybook setup,
and naming conventions. If no conventions are documented, infer them from existing components
and say so.

### 2. Decompose the design

Build the tree using four levels:

| Level | Responsibility | Rule |
|-------|----------------|------|
| Page | Route/layout composition + data wiring | No visual detail beyond composition |
| Section | Cohesive visual region of the design | Maps to a named frame/region |
| Reusable UI | Patterns usable in ≥2 places or already a design-system/feature component | Extract only on a clear reuse opportunity or existing code match |
| Feature-specific | Screen/widget bound to this feature | Stays inside the feature boundary |

Rules: prioritize cohesion; avoid oversized components; avoid unnecessary fragmentation (no
single-use wrapper components); avoid premature abstraction; record any Figma component that
maps to a composite of several code components.

### 3. Discover existing components and tokens

Search for and inventory candidates: shared/design-system components, feature components,
variants and props, theme and design tokens, typography definitions, layout utilities, CSS
conventions, responsive breakpoints, icons, tests/stories. For each candidate record file path,
public props/variants, styling mechanism, existing usages (call sites), and tests.

### 4. Evaluate each Figma component — decision order REUSE → EXTEND → BYPASS

Use the first matching strategy:

- **REUSE** — structure and behaviour match and styling fits existing props/variants/tokens
  (≤2 incidental style adjustments).
- **EXTEND** — a backward-compatible variant/size/optional prop satisfies the design; defaults
  and behaviour stay unchanged; existing call sites and tests are unaffected. Record the exact
  API change, call sites, tests and compatibility evidence.
- **BYPASS** — structure or behaviour differs, >2 style override rules or wrapper DOM replacement
  would be needed, the component is coupled to another feature, or extending it risks existing
  consumers. Record the reason and the alternative rejected.

Do not modify shared components unnecessarily. Do not duplicate existing functionality without a
recorded justification. A public-interface change (variant/prop) is at least Standard, never T0;
a shared component used across feature boundaries re-tiers to Full and re-gates (`AGENTS.md`).

### 5. Map tokens

For every Figma variable/style record the Figma value, the project token, value, match status and
gap resolution. Gap policy: exact token → nearest token with recorded deviation → new token only
inside approved scope (public token/interface → D9) → literal value only with Gate 2
justification.

### 6. Write mapping + plan decisions

- Write `.ai/work/<slug>/component-mapping.md` using `prompts/templates/component-mapping.md`
  (≤80 lines): framework note, decomposition, mapping table, EXTEND details, BYPASS list, token
  map, discovery notes, risks.
- Record architecture decisions in `.ai/work/<slug>/plan.md` as `D#` entries with the rejected
  alternative (for example "EXTEND AppButton rejected because the new variant serves only this
  screen; BYPASS used").

## Quality gates

- Every Figma component has a strategy and a reason; every EXTEND has compatibility evidence.
- Token mapping covers every referenced variable/style; gaps resolved per policy.
- Decomposition follows the four levels and their rules; no invented framework assumptions.
- No code changes in this skill; the mapping + plan are reviewable at Gate 2.

## Non-goals

- Implementing components or styles.
- Designing runtime flows (`design-implementation-flows`).
- Visual comparison (`verify-ui-visuals`) or approval of residual visual discrepancies.
- Reviewing code (`review-implemented-files`).

## Output

| Artifact | Path |
|----------|------|
| Component mapping | `.ai/work/<slug>/component-mapping.md` |
| Plan decisions | `.ai/work/<slug>/plan.md` (`D#` entries) |
