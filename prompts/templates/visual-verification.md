# Template — visual verification (Figma → implementation)

> Work artifact. Target: `.ai/work/<slug>/visual-verification.md`. Keep ≤80 lines.
> Measurements are primary; masked pixel diff is supporting evidence only. Never claim the ~95%
> target without this record. The human accepts residual P1–P4 at Gate 4 (Full) or the Standard
> summary cites this record explicitly.

Mode: <Standard | Full Engineering> · Date: <YYYY-MM-DD> · Commit/ref: <...>
Route: <path> · Dev command: <...> · URL path: <http://localhost:...>
Tools: <browser / Playwright / diff tool versions · Figma MCP export scale>
Capture safety: local/test data only · URL path recorded (no query tokens) · no cookies or headers persisted

## Definitions

- Priorities: **P1** layout/dimensions · **P2** spacing/alignment · **P3** typography · **P4** colors, borders, radius, shadows · **P5** minor visual details.
- Tolerances: dimensions 2–3px · spacing 2px · typography family/weight/size/line-height/letter-spacing/alignment exact · colors/strokes/radius/shadows exact vs spec or token.
- ~95% target: no open P1–P4 on all designed viewports + measurements within tolerance; masked diff (`changedPixels / unmaskedPixels`) is reported as supporting evidence, not a pass gate.
- Acceptance authority: residual P1–P4 require explicit human acceptance and a recorded reason.

## Viewport matrix

| Viewport (W×H) | Design frame | Reference image | Implementation image | Diff image | Scale/DSF | changedPixels / unmaskedPixels | P1 | P2 | P3 | P4 | P5 | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|

## Objective measurements

| Element | Property | Expected (spec / token) | Actual (computed) | Delta | Tolerance | Verdict |
|---|---|---|---|---|---|---|

Measurement method: bounding boxes + computed styles via `<Playwright evaluate / browser MCP>`; captured with fonts ready, network idle, animations and caret disabled.

## Discrepancy list

| # | Priority (P1–P5) | Description | Evidence (viewport / region) | Status | Fix / iteration |
|---|------------------|-------------|------------------------------|--------|-----------------|

## Iteration log (cap 5 fix cycles per viewport)

| Iteration | Viewport | Findings | Fix applied | Result |
|-----------|----------|----------|-------------|--------|

## Masked / dynamic regions

| Region | Reason (dynamic data, font rendering, anti-aliasing) | Method |
|--------|--------------------------------------------------------|--------|

## Edge-case results

| Case | Handling used | Outcome |
|------|---------------|---------|
| Missing viewport frame | not invented / excluded unless design supplied | |
| Unmapped token | Gate 2 decision recorded | |
| Missing / substituted font | residual limitation recorded | |
| Auth / dynamic data | local or test fixture only | |
| Interactive states | captured if designed, else project conventions | |
| Frame width vs project breakpoint | verified at design width + project breakpoint | |

## Acceptance

| Category | Target | Result | Evidence |
|----------|--------|--------|----------|
| Layout / dimensions | matches structure; 2–3px | | |
| Spacing / alignment | 2px | | |
| Typography | exact spec | | |
| Styling (color, border, radius, shadow) | exact spec/token | | |
| Responsive | per designed PC/SP frames | | |
| Visual fidelity | ~95% (P1–P4 clear + in tolerance) | | |
## Residual discrepancies

| # | Description | Root cause | Technical limitation | Recommended next step |
|---|-------------|------------|----------------------|-----------------------|

## Post-quality-pass re-capture

| Date/commit | Viewports re-captured (all designed) | Diff vs accepted capture | Result |
|-------------|--------------------------------------|--------------------------|--------|

## Verdict

<meets target | below target — reason and next steps. Never claim fidelity without this record.>
