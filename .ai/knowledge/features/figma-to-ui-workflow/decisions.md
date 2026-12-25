# Figma-to-UI workflow — decisions

Mode: Full Engineering · Date: 2026-12-25 · Plan: `.ai/work/figma-to-ui-workflow/plan.md` (rev 2)

| ID | Decision | Alternative rejected | Reason / trade-off |
|----|----------|----------------------|--------------------|
| D1 | Extend existing lifecycle via one opt-in `/figma-to-ui` command; `/ai-workflow` gets a routing pointer only | Separate Figma workflow; inline lifecycle edit | Single policy source; zero impact on non-UI work |
| D2 | Reuse G1–G3 with labels Design Understanding / Component Architecture / Implementation Plan; G4 remains completion-review gate presenting Visual Verification evidence; T0 inline (0 gates, no artifact) | New Gate 5; rename G4 completion semantics | Preserves gate meaning/cost; four checkpoints already match |
| D3 | Three stage skills: `analyze-figma-design` (G1), `map-ui-components` (G2), `verify-ui-visuals` (Verify) | One mega-skill; two skills; fold into `design-implementation-flows` | Each owns one gate's evidence; single responsibility |
| D4 | Three artifacts + screenshots dir: `design-analysis.md` (≤120), `component-mapping.md` (≤80), `visual-verification.md` (≤80), `.ai/work/<slug>/visual/` (git-tracked while open, minimal set) | Fold into `plan.md`; gitignore screenshots; one combined doc | Keeps G1/G2 provenance reviewable; budgets intact |
| D5 | Decision order REUSE → EXTEND → BYPASS with thresholds; EXTEND backward-compatible only; token-gap policy (exact → nearest with deviation → new token in approved scope → literal with G2 justification); decomposition rules per level | "Always reuse"; "always new"; rubric without order/thresholds | Reuse preferred, never forced; consistent, reviewable decisions |
| D6 | Visual loop: viewport = Figma frame at matching DSF; DOM/computed-style measurements primary with tolerances (dimensions 2–3px, spacing 2px, typography/color/radius/shadow exact); masked Pixelmatch diff supporting only (`changedPixels/unmaskedPixels`); P1–P5 triage; ~95% = no open P1–P4 + in tolerance; residual P1–P4 human-accepted and recorded; 5-cycle cap; edge-case matrix | Pixel-diff-only; unbounded loop; mandatory Playwright dependency; undefined 95% | Objective + visual inspection; handles anti-aliasing/fonts; testable acceptance |
| D7 | Optional skill-bundled scripts `visual-diff.mjs` and `capture.mjs`; `createRequire` from `--modules`/cwd/project + dynamic import; actionable missing-dep errors; no repo dependency; fallbacks documented | Dependencies in workflow repo; docs-only; project-local only | Reusable, cross-platform, installs with skill; zero repo dependency |
| D8 | Enforcement scope = Figma-driven `/figma-to-ui` Standard/Full only (trigger: command or design artifacts present). Full review MUST_FIX; Standard summary cites record; `check_ui_workflow` normalizes with `.lower()`; `figma-to-ui` added to `QUALITY_PASS_COMMANDS` | Convention only; apply MUST_FIX to every UI edit; runtime gating | Preserves opt-in + T0 contract; mirrors quality-pass pattern |
| D9 | Shared-component variant/prop/public-interface change = public-interface change (at least Standard, never T0); shared across feature boundaries or contract change outside approved design scope → re-tier Full + re-gate; global tier table untouched | New global T2 trigger; leave T0 possible | Protects shared UI consumers without tier-contract churn |
| D10 | Staging `opencode.json` adds only `mcp.figma` (env-ref `clientId`/`clientSecret`); `verify.py` asserts env-ref shape; `scrub-secrets.py` scrubs literal `clientSecret` only inside `mcp.figma` and `--check` exits 1 on hits; playwright MCP stays disabled; live secret rotation/mirror is a Gate 4 follow-up | Copy live config incl. literal secret; enable Playwright MCP; unscoped `clientSecret` replacement | Staging fidelity without secrets; wrong-provider substitution avoided; minimal tool surface |
| D11 | UI knowledge addendum inside existing 4-file package: provenance (`fileKey`/URL, node IDs, frame names, retrieval date), frame sizes/responsive rules, mapping + token decisions, visual outcome + residual limitations | New UI knowledge type; links-only | Durable after `.ai/work` closes; budgets unchanged |

## Review-driven adjustments (no decision change)

- Prior plan review (F1–F15): added explicit `AGENTS.md` task, scoped visual MUST_FIX (D8), clarified
  gate labels (D2), defined P1–P5/tolerances/95% (D6), `.lower()` checks, 14→15 PASS expectation,
  secret detection (D10), edge cases (D6), tooling resolution (D7), review inputs/recapture,
  rubric order/token policy (D5), exact D9 wording, ARCHITECTURE compatibility fix, F14/F15.
- Independent implementation review: APPROVED_WITH_COMMENTS, 0 MUST_FIX, 6 SHOULD_FIX + 4 OPTIONAL
  — all fixed in scope: scoped figma secret scrub (D10 refinement; string-aware helper), capture
  prints URL path only, review dimensions 9–10 apply at all tiers, guarded config check, template
  `Status`, AGENTS "or" trigger, refreshed stale line refs, task/plan statuses.

## Limitations

- Gates and review MUST_FIX remain prompt-driven; `verify.py` enforces static contracts only.
- No real Figma page run yet: thresholds/edge-case policy and Figma MCP usage rules are validated on
  first real page.
- `capture.mjs` runtime (Playwright) unexercised; browser MCP fallback documented.
- Live config still needs manual mirror + secret rotation; staging cannot change `~/.config`.
