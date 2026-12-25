# Template — component mapping (Figma → code)

> Work artifact. Target: `.ai/work/<slug>/component-mapping.md`. Keep ≤80 lines.
> Decomposition and discovery are complete before implementation. Reuse is preferred, never
> forced. Decision order REUSE → EXTEND → BYPASS. Every Figma component gets a decision and reason.
> Gate 2 (Component Architecture) freezes this mapping and the matching `plan.md` decisions.

Mode: <Standard | Full Engineering> · Date: <YYYY-MM-DD> · Status: <draft | approved at Gate 2>
Design source: <fileKey / node IDs> · Plan: `.ai/work/<slug>/plan.md`

## Framework & conventions detected

Framework/version: <...> · Styling: <...> · Component library: <...> · Tokens: <file> ·
Breakpoints: <...> · Icons: <...> · Tests/stories: <...>

## Decomposition

<Page → Section → Reusable UI → Feature-specific tree. Note the rule applied per level:
Page = route/layout composition + data wiring; Section = cohesive visual region;
Reusable UI = used in ≥2 places or existing design-system/feature component;
Feature-specific = one screen/feature within its boundary. No god components, no single-use
wrappers, no premature abstraction.>

## Component mapping

| Figma component / node | Figma props / variants | Existing component (file:line) | Strategy | Change required / reason | Risk | Plan decision |
|---|---|---|---|---|---|---|

Decision order and thresholds:

- **REUSE** — structure and behaviour match; styling fits existing props/variants/tokens (≤2 incidental style adjustments).
- **EXTEND** — backward-compatible variant, size, or optional prop; defaults and behaviour unchanged; existing call sites and tests unaffected.
- **BYPASS** — structure/behaviour differs, >2 override rules or wrapper DOM replacement needed, coupling to another feature, or regression risk. Reason and rejected alternative required.

## EXTEND details

| Component | API change (backward compatible) | Existing call sites | Tests | Default unchanged? | Notes |
|-----------|----------------------------------|---------------------|-------|--------------------|-------|

## BYPASS decisions

| Figma component | New component path | Reason | Alternative rejected |
|-----------------|--------------------|--------|----------------------|

## Token mapping

| Figma variable / style | Figma value | Project token | Project value | Match? | Gap resolution |
|------------------------|-------------|---------------|---------------|--------|----------------|

Gap policy: exact existing token → nearest token with recorded deviation → new token only inside
approved scope (public token/interface change follows D9) → literal value only with Gate 2
justification.

## Discovery notes

<candidates inspected: shared components, feature components, variants/props, theme tokens,
typography, layout utilities, CSS conventions, breakpoints, icon system, tests/stories>

## Open risks / assumptions

- <risk or assumption — impact — plan decision or follow-up>
