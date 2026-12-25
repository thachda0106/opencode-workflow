---
name: verify-ui-visuals
description: Compare a running UI implementation against Figma reference frames at exact viewports using DOM/computed-style measurements and a masked pixel diff, triage discrepancies P1–P5, iterate within a cap, and record visual-verification evidence for Gate 4. Use for Figma-driven UI work after code verification.
metadata:
  layer: verify
  stage: post-implementation
---

# Skill: verify-ui-visuals

Prove the implementation matches the approved design before review. Measurements are primary;
masked pixel diff is supporting evidence. A visual fidelity claim without this record is not
allowed.

## When to use

- Figma-driven `/figma-to-ui` Standard/Full work after code verification is green and before the
  quality pass.
- After the quality pass: re-capture every designed viewport and record it in the post-pass
  section.
- Lightweight (T0): inline single-screenshot check; no artifact.

Not for: non-Figma UI changes (optional), review verdicts, backend verification, or approving
residual P1–P4 on behalf of the human.

## Inputs

1. `.ai/work/<slug>/design-analysis.md` (specs, frames, edge cases, assumptions).
2. `.ai/work/<slug>/component-mapping.md` + `.ai/work/<slug>/plan.md` (approved design, viewports,
   tolerances, mapping).
3. Reference screenshots `.ai/work/<slug>/visual/figma-<viewport>.png` (Figma MCP export).
4. A running app (project's real dev/preview command) and a target route with deterministic
   local/test data.
5. Browser + diff tooling: Playwright preferred; chrome-devtools MCP or browse MCP fallback;
   Pixelmatch/Playwright built-in/equivalent diff.

## Procedure

1. **Preconditions.** Code verification is green. Record dev command, URL path (never query
   tokens), date/commit, tool versions, capture method. Use only local/test fixtures; never
   production or sensitive data; never persist cookies or headers. Note capture safety in the
   record.
2. **Set viewports.** One per designed frame: viewport = frame width × height. Set device scale
   factor to match the Figma export scale. When a frame width differs from a project breakpoint,
   verify at the design-frame width and the project breakpoint (record both). Never invent a
   viewport for a missing design frame.
3. **Capture the implementation.** Prefer Playwright (project harness/CLI or the bundled
   `capture.mjs`). Fallback: chrome-devtools MCP / browse MCP screenshot after viewport
   emulation. Make capture deterministic: fonts ready, network idle, animations/transitions off,
   caret hidden, reduced motion, fixed clock/random/data where possible; capture the viewport
   region matching the frame.
4. **Get the reference.** Export the Figma frame through Figma MCP at the same scale as the
   capture; store `figma-<viewport>.png`, `impl-<viewport>.png`, `diff-<viewport>.png` under
   `.ai/work/<slug>/visual/`.
5. **Measure first (primary).** Compare DOM bounding boxes and computed styles against
   `design-analysis.md` using the tolerance table:

   | Property | Tolerance |
   |----------|-----------|
   | Dimensions | within 2–3px |
   | Spacing / gaps / alignment | within 2px |
   | Typography | family, weight, size, line-height, letter-spacing, alignment exact |
   | Colors / fills / borders | exact spec or token value |
   | Radius / shadows | exact spec or token value |

   Record expected, actual, delta, tolerance, verdict per element/property.
6. **Pixel diff (supporting only).** Run Pixelmatch or an equivalent (bundled `visual-diff.mjs`
   when dependencies are available) with masks for dynamic content, font-rendering and
   anti-aliasing regions. `changedRatio = changedPixels / unmaskedPixels`; never use the ratio as
   the only pass criterion. If the tool is unavailable, use browser tooling + visual inspection
   and record the method and limitation.
7. **Triage discrepancies.** Priority order: **P1** layout/dimensions → **P2** spacing/alignment
   → **P3** typography → **P4** colors, borders, radius, shadows → **P5** minor visual details.
   Record each with evidence (viewport/region) and status.
8. **Fix and iterate.** Fix within approved scope; if a fix needs a new decision, scope expansion,
   or dependency, stop and re-gate. Re-run code verification, recapture, and repeat. Cap: 5 fix
   cycles per viewport. At the cap, stop and report residual discrepancies, root cause, technical
   limitations, recommended next steps.
9. **Handle edge cases** (record in the template): missing viewport frame (not invented; excluded
   unless design supplied); unmapped token (Gate 2 decision); missing/substituted font (residual
   limitation); dynamic/auth data (fixtures only); interactive states (capture if designed, else
   project convention); breakpoint mismatch (both widths).
10. **Acceptance.** ~95% target = no open P1–P4 on all designed viewports + measurements within
    tolerance; masked diff reported as supporting. Residual P1–P4 require explicit human
    acceptance with a recorded reason (Gate 4 for Full, Standard summary for Standard). Write
    `.ai/work/<slug>/visual-verification.md` using `prompts/templates/visual-verification.md`
    (≤80 lines). After the quality pass, recapture all designed viewports and fill the
    post-quality-pass section before Gate 4.

## Tooling

- Playwright preferred; run this skill's `scripts/capture.mjs`:
  `capture.mjs --url ... --out ... --viewport WxH --dsf 1`.
- Diff: run this skill's `scripts/visual-diff.mjs`:
  `visual-diff.mjs <ref> <actual> <diff> [--threshold 0.1] [--mask x,y,w,h]... [--modules <dir>]`.
  If `pixelmatch`/`pngjs` are missing, install them in the project or a temp dir (dependency
  approval required) and pass `--modules`; otherwise use the project's own diff tool and document
  it. `--threshold` is Pixelmatch's color tolerance, not the acceptance threshold.
- Fallbacks: chrome-devtools MCP (`emulate` viewport + `take_screenshot`, `evaluate_script` for
  measurements); browse MCP (`emulate` + `screenshot` + `eval`).

## Stop conditions

- Fix requires a scope change, new decision, or new dependency → stop, return to Gate 2/3.
- Code verification is red → fix before visual work.
- 5 fix cycles per viewport reached, or capture is impossible → stop and report with evidence.

## Quality gates

- Every designed viewport has reference/implementation/diff artifacts or a recorded reason it is
  excluded (missing design).
- Measurements within tolerances or listed with explicit human acceptance.
- P1–P5 triage complete; iteration log complete; residual table has root cause + limitation +
  next step.
- `visual-verification.md` within 80 lines; post-quality-pass recapture present before Gate 4.

## Non-goals

- Reviewing or approving the change (review is read-only).
- Changing approved designs or component-mapping decisions.
- Adding dependencies or widening scope without approval.
- Replacing project tests; this is visual evidence, not a regression-test suite.
