---
name: analyze-figma-design
description: Extract a structured UI specification from Figma through Figma MCP — frames, Auto Layout, dimensions, typography, tokens, borders, shadows, assets, states, responsive frames — and record explicit assumptions before code is planned. Use for Figma-driven UI work at Gate 1.
metadata:
  layer: design
  stage: pre-implementation
---

# Skill: analyze-figma-design

Turn a Figma design into an explicit, structured specification the plan can be approved against.
Structured Figma data is the primary source of truth; screenshots are visual reference only.
Never estimate a value that structured data provides, and never hide an unknown — record it as
`[?]` or an explicit assumption.

## When to use

- Figma-driven UI work through `/figma-to-ui` at Standard or Full: mandatory before Gate 1.
- Lightweight (T0) UI tweaks: read the structured data inline and note assumptions in the reply;
  no artifact.
- Re-run when the design source changes after Gate 1 (then re-gate).

Not for: component mapping and reuse decisions (`map-ui-components`), implementation, visual
comparison (`verify-ui-visuals`), or review verdicts.

## Inputs

1. The Figma source: URL, `fileKey`, `nodeId`(s) or frame names, and the target route/page.
2. The connected Figma MCP server. Follow that server's own usage rules (for example: create a
   session for the file first; load its design-to-code skill before fetching design context).
3. Project conventions via `analyze-project-structure` (framework, styling system, tokens,
   breakpoints) — never assume React, Next.js, or Tailwind.
4. The investigation notes in `.ai/work/<slug>/scratchpad.md` if they already exist.

Capability categories to map to whatever Figma MCP tools are available (official Figma MCP or a
community equivalent):

| Need | Capability |
|------|------------|
| Structure | file/pages/nodes, frame metadata, dimensions |
| Design data | layout, Auto Layout, typography, fills, strokes, effects, component properties |
| Variables/styles | variable defs, paint/text/effect styles, token names and values |
| Visual reference | rendered PNG export/screenshot of the frame |
| Assets | SVG/PNG exports of icons, images, illustrations |

## Procedure

1. **Resolve the source.** Record Figma URL, `fileKey`, node IDs, frame names and retrieval date.
   Identify every frame that belongs to the task: desktop/PC, mobile/SP, states, breakpoints.
2. **Fetch structured data first.** Pull metadata/structure, design context, variables/styles,
   and asset references for each frame. Keep raw tool output if useful (path in Source evidence).
3. **Extract the specification.** Cover every section of the `design-analysis.md` template:
   frame inventory; component hierarchy; per-element dimensions; Auto Layout (direction,
   alignment, wrap, sizing fixed/hug/fill, min/max, gap, padding, margin); typography (family,
   weight, size, line-height, letter-spacing, alignment, transform, truncation); colors and
   design tokens; borders and per-corner radius; shadows/effects (type, offset, blur, spread,
   color, opacity); icons/assets (format, export path); states/variants; responsive behaviour.
4. **Fetch reference screenshots.** Export each frame with Figma MCP at a known scale and save it
   under `.ai/work/<slug>/visual/figma-<viewport>.png`. Screenshots are for visual comparison,
   not a substitute for values.
5. **Treat MCP reference code as context only.** Figma MCP often returns React/Tailwind-ish
   snippets. Do not copy them as the implementation template; record the spec and let
   `map-ui-components` map to the project's detected stack.
6. **Handle PC and SP independently.** Extract both when present; record deltas and responsive
   rules. If a frame is missing, do not invent it (see Edge cases).
7. **Write the artifact.** Use `.ai/work/<slug>/design-analysis.md` (template
   `prompts/templates/design-analysis.md`, ≤120 lines). Fill Assumptions & unknowns and
   Open questions before Gate 1.

## Edge cases — decide and record, never guess

| Case | Rule |
|------|------|
| Missing viewport frame (for example no SP design) | Never invent it. Record `[?]`/ASSUMED with impact and "decision needed"; exclude that viewport from verification unless a design is supplied. |
| Figma variable/style not exposed or not present in project tokens | Record the raw value and variable name; resolve mapping at Gate 2 (`map-ui-components` token-gap policy). |
| Missing or substituted font | Record family/weight/fallback and mark as a potential residual limitation for visual verification. |
| Dynamic, auth-gated, or data-dependent content | Plan local/test fixture data for capture; never use production screenshots or sensitive data. |
| Interactive states (hover/focus/active/disabled/loading/empty/error) | Extract Figma variants when present; otherwise record "project convention" as an assumption needing Gate 1/2 confirmation. |
| Figma frame width differs from project breakpoints | Record both; the plan's verification strategy verifies at the design-frame width and the project breakpoint. |
| Raster-only / unsupported effect (blend modes, complex vectors) | Record the limitation and closest structured approximation as `[?]`. |

## Quality gates

- Every extracted value cites its source (MCP field/tool) or is marked `[?]`/ASSUMED.
- No value estimated when structured data provides it.
- Every frame has dimensions, layout, typography, color, radius, shadow and assets covered (or
  explicitly "none").
- Assumptions table is complete and falsifiable; design-changing ambiguity is asked as one
  question, not guessed.
- Artifact stays within its 120-line budget; screenshots stored under `visual/`.

## Non-goals

- Choosing or mapping code components (`map-ui-components`).
- Writing code, tests, or the plan.
- Running the browser comparison loop (`verify-ui-visuals`).
- Grading the design or reviewing an implementation.

## Output

| Artifact | Path |
|----------|------|
| Design analysis | `.ai/work/<slug>/design-analysis.md` |
| Reference screenshots | `.ai/work/<slug>/visual/figma-<viewport>.png` |
| Raw dump (optional) | `.ai/work/<slug>/visual/figma-raw-<frame>.json` or `.md` |
