# Figma-to-UI workflow — architecture

Mode: Full Engineering · Date: 2026-12-25
Scope: extension of the existing ownership workflow; no new policy layer, tier, or gate.

## Boundaries

| Layer | Owns | Location |
|-------|------|----------|
| Policy | tiers, UI addendum, gate labels, artifacts, review/verify/knowledge rules, never | `AGENTS.md:29-32,104-126,132-135,231-236,333-360` |
| Entry point | `/figma-to-ui` sequence + gate presentation + DoD | `commands/figma-to-ui.md` |
| Procedures | G1 extraction, G2 mapping, Verify visual loop | `skills/analyze-figma-design`, `skills/map-ui-components`, `skills/verify-ui-visuals` |
| Templates | artifact shapes + budgets | `prompts/templates/{design-analysis,component-mapping,visual-verification}.md` |
| Enforcement | contract/token/config/secret checks; review MUST_FIX | `scripts/verify.py`, `scripts/scrub-secrets.py`, `commands/review-implemented-files.md` |
| Reused stages | flows, quality pass, stress pass, review, knowledge | `design-implementation-flows`, `refactor-changed-code`, `stress-test-implementation`, `transfer-implementation-knowledge` |

## Dependencies (acyclic)

- Commands load skills; skills write `.ai/work/<slug>/` artifacts; review reads artifacts + diff.
- `verify.py` reads repo files only (tokens, templates, scripts, staging `opencode.json`); no
  network or runtime dependency.
- `verify-ui-visuals` depends on Figma MCP (reference screenshot), browser capture (Playwright
  preferred or browser MCP fallback), and optional Pixelmatch (`visual-diff.mjs`); each has a
  documented fallback.
- No application runtime, database, or new service dependency; `opencode.json` gains only `mcp.figma`.

## Artifact ownership

| Artifact | Written by | Read by | Lifetime |
|----------|-----------|---------|----------|
| `design-analysis.md` | `analyze-figma-design` | `map-ui-components`, `verify-ui-visuals`, review | `.ai/work` (git-tracked) |
| `component-mapping.md` | `map-ui-components` | flows, implementation, verify, review | `.ai/work` |
| `visual-verification.md` + `visual/` | `verify-ui-visuals` | review, Gate 4, knowledge input | `.ai/work` |
| `plan.md`, `tasks.md`, `implementation-flows.md`, `quality-pass.md`, `review.md` | existing owners | all gates | `.ai/work` |
| `.ai/knowledge/features/<slug>/*` | `transfer-implementation-knowledge` | future maintainers | durable, indexed |

## Integration points

- **Figma MCP:** capability categories (structure, design context, variables/styles,
  screenshot/export, assets); the connected server's own usage rules are followed; tool names are
  not hardcoded.
- **Browser tooling:** Playwright preferred; chrome-devtools MCP / browse MCP fallback;
  optional `capture.mjs` and `visual-diff.mjs` under `skills/verify-ui-visuals/scripts/`.
- **Existing contracts:** quality pass stays behavior- and visual-preserving with post-pass
  recapture; review stays read-only + MUST_FIX; knowledge budgets unchanged; tier table unchanged.
- **Config:** staging `opencode.json` adds `figma` remote MCP with `{env:FIGMA_CLIENT_ID}` /
  `{env:FIGMA_CLIENT_SECRET}`; live mirror + secret rotation are user actions.

## Patterns and invariants

- Mirrors the proven quality-pass pattern: dedicated stage skill + artifact template + `verify.py`
  contract check + review MUST_FIX.
- One skill owns one stage/artifact; no new generic abstraction layer.
- Scope qualification: Figma-driven `/figma-to-ui` Standard/Full only (trigger: command used, or
  `design-analysis.md` / `component-mapping.md` present); T0 inline and non-Figma UI unchanged.
- Framework-agnostic: stack/styling/components/tokens detected at runtime; MCP reference code is
  context only.

## Extensibility and limitations

- New Figma MCP vendors: map capabilities in `analyze-figma-design`; no `verify.py` change needed.
- Thresholds and edge cases live in `verify-ui-visuals` + template; tune on first real pages.
- Enforcement is prompt-driven for gates/MUST_FIX; deterministic `verify.py` checks cover static
  contracts (tokens, templates, config env refs, quality-pass list).
- `capture.mjs` runtime and live Figma MCP session behavior are unverified; fallbacks documented.
