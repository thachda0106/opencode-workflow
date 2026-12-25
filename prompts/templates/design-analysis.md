# Template — design analysis (Figma → UI)

> Work artifact. Target: `.ai/work/<slug>/design-analysis.md`. Keep ≤120 lines.
> Structured Figma data is primary; screenshots are visual reference only. Never estimate a value
> that structured data provides. Unknowns are explicit `[?]`/ASSUMED, never silent guesses.
> Gate 1 (Design Understanding) freezes this artifact's scope and assumptions.

Mode: <Standard | Full Engineering> · Date: <YYYY-MM-DD>
Design source: <Figma URL / fileKey / node IDs / frame names> · Retrieved: <YYYY-MM-DD>
Tooling: <Figma MCP server / tool calls used / reference export scale>

## Frame inventory

| Frame | Viewport (PC/SP) | Width × Height | Notes |
|-------|------------------|----------------|-------|
| | PC | | |
| | SP | | |

## Figma component hierarchy

<indented tree or Mermaid of frames → sections → components → instances>

## Layout & Auto Layout

<per element: direction, alignment, wrap, sizing (fixed/hug/fill), min/max, gap, padding, margin>

## Dimensions

| Element | Width | Height | Padding | Margin | Gap | Note |
|---------|-------|--------|---------|--------|-----|------|

## Typography

| Element | Font family | Weight | Size | Line-height | Letter-spacing | Alignment | Style / token |
|---------|-------------|--------|------|-------------|----------------|-----------|---------------|

## Colors & tokens

| Property | Figma value / variable / style | Resolved value | Project token | Match? |
|----------|-------------------------------|----------------|---------------|--------|

## Borders & radius

| Element | Stroke weight | Stroke alignment / color | Radius (TL / TR / BR / BL) | Note |
|---------|---------------|--------------------------|------------------------------|------|

## Shadows & effects

| Element | Type | Offset (x, y) | Blur | Spread | Color / opacity | Blend / note |
|---------|------|---------------|------|--------|-----------------|--------------|

## Icons & assets

| Asset | Format (SVG/PNG) | Source / export path | Usage | Note |
|-------|------------------|----------------------|-------|------|

## States & variants

| Component | Figma states / variants | Missing states → project convention | Note |
|-----------|-------------------------|-------------------------------------|------|

## Responsive behaviour

<desktop vs mobile deltas, constraints, sizing rules; name frames inspected; state what is absent>

## Edge-case decisions

| Case | Rule applied | Evidence | Status (`[?]`/ASSUMED/decided) | Decision needed |
|------|--------------|----------|-------------------------------|-----------------|
| Missing viewport frame (e.g. no SP) | never invented; excluded from verification unless design supplied | | | |
| Unmapped variable / token | recorded; resolved at G2 token mapping | | | |
| Missing / substituted font | recorded limitation | | | |
| Dynamic / auth-gated data | local/test fixture plan | | | |
| Interactive states | Figma variants or project convention | | | |
| Frame width vs project breakpoint | verify both widths (G2) | | | |

## Assumptions & unknowns

| # | Item | Why assumed | Impact | Label (`[?]`/ASSUMED) | Decision needed |
|---|------|-------------|--------|-----------------------|-----------------|

## Open questions

- <question that changes the design — how to resolve>

## Source evidence

- <tool calls used (structure/metadata, design context, variables/styles, screenshot/export,
  assets); raw dump path if saved; screenshot files `visual/figma-<viewport>.png`>
