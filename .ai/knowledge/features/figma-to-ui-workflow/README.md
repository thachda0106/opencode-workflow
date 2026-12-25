# Figma-to-UI workflow — README

Mode: Full Engineering · Date: 2026-12-25
Scope: Figma-driven UI path added to the engineering-ownership workflow (policy, command, 3 skills,
3 templates, optional scripts, review enforcement, contract checks, staging figma MCP entry).

## What it does

Extends the existing gated lifecycle with an opt-in `/figma-to-ui` path: extract a structured
Figma spec (G1 Design Understanding), decompose and map components REUSE/EXTEND/BYPASS against
existing code (G2 Component Architecture), plan tasks (G3 Implementation Plan), design flows,
implement, run a measurement-first visual verification loop, run the quality pass with
post-pass visual recapture, and present evidence at Gate 4 (Full) or in the Standard summary.

## Why it exists

The ownership workflow enforced engineering gates, tests, quality pass, and review, but had no UI
path: no structured design extraction, no reuse decision point, and no way to verify visual
fidelity. This path makes fidelity evidence-based without new gates or tier changes.

## Actors and triggers

| Trigger | What happens | Outcome |
|---------|--------------|---------|
| `/figma-to-ui <Figma link>` | CLASSIFY → design analysis → mapping → tasks → flows → implement → verify → quality pass → review → knowledge | Gated UI change with visual evidence |
| Figma-driven code reaches review | review validates `visual-verification.md` against design + mapping | missing/invalid = MUST_FIX (Full); Standard summary cites record |
| Design source changes after G1 | re-run analysis and re-gate | stale specs not implemented |

## Main components

| Component | Responsibility | Entry point |
|-----------|----------------|-------------|
| `AGENTS.md` | Policy: UI addendum, artifacts, gates, review, knowledge, never | always loaded |
| `/figma-to-ui` | UI lifecycle (gates G1–G4) | command |
| `analyze-figma-design` | Structured Figma spec + assumptions | skill (G1) |
| `map-ui-components` | Decomposition + REUSE/EXTEND/BYPASS + token map | skill (G2) |
| `verify-ui-visuals` | Capture, measure, masked diff, P1–P5 loop | skill (Verify) |
| `visual-diff.mjs` / `capture.mjs` | Optional bundled diff/capture helpers | skill scripts |
| `check_ui_workflow` + config check + scrub helper | Contract/config/secret validation | `scripts/verify.py`, `scripts/scrub-secrets.py` |
| `review-implemented-files` | Dimension 10 UI visual fidelity; scoped MUST_FIX | review command |

## Key artifacts

`.ai/work/<slug>/`: `design-analysis.md` (≤120), `component-mapping.md` (≤80),
`visual-verification.md` (≤80), `visual/` screenshots/diffs; existing `scratchpad.md`, `plan.md`,
`tasks.md`, `implementation-flows.md`, `quality-pass.md`, `review.md`.

## Read next

- [full-flow.md](full-flow.md) — execution flow, visual loop, review enforcement, debugging.
- [architecture.md](architecture.md) — boundaries, dependencies, integration points.
- [decisions.md](decisions.md) — decisions, alternatives, trade-offs, limitations.

## Top risks

- Visual loop skipped or rubber-stamped — review MUST_FIX + `verify.py` tokens; prompt-driven.
- Pixel diff noise — measurements primary, masked diff supporting with explicit tolerances.
- Shared EXTEND regressions — backward-compat rules; public-interface ≥ Standard; cross-feature → Full.
- Live Figma MCP / Playwright not yet exercised; live config mirror + secret rotation is user action.
