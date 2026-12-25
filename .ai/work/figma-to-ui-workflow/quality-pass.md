# Figma-to-UI workflow — quality pass (post-test)

Mode: Full Engineering (T2) · Date: 2026-12-25 · Skill: `refactor-changed-code`
Scope: 12 changed + 9 new config files (+ work artifacts) · Plan: `.ai/work/figma-to-ui-workflow/plan.md` (rev 2)

## Baseline verification (before any pass edit)
| Check | Command | Result |
|-------|---------|--------|
| Default contract | `python scripts/verify.py` | 14 pass · 8 warn · 0 fail (warn = pre-install parity only) |
| Sandbox install+verify | `OPENCODE_CONFIG_DIR=<temp> bash scripts/install.sh` then `verify.py` | 153 installed; 15 pass · 0 warn · 0 fail (`PASS ui`, parity 153 in sync) |
| Secrets, syntax, fixture | `scrub-secrets.py --check`; `node --check`; temp `visual-diff` (`pixelmatch@8.0.0`, `pngjs@7.0.0`) | clean; ok; 100/10000, mask 0/9900 (100 masked), mismatch exit 1 |

## Files audited
- `AGENTS.md`, `README.md`, `docs/ARCHITECTURE.md`, `scripts/verify.py`, `scripts/scrub-secrets.py`, `opencode.json`, `agents/frontend-architect.md`, `commands/{figma-to-ui,ai-workflow,review-implemented-files}.md`
- `prompts/templates/{design-analysis,component-mapping,visual-verification,review-implementation}.md`; `skills/{analyze-figma-design,map-ui-components,verify-ui-visuals,design-implementation-flows,transfer-implementation-knowledge}/SKILL.md`; `skills/verify-ui-visuals/scripts/{visual-diff,capture}.mjs`

## Dimension outcomes
| # | Dimension | Outcome | Evidence / reason |
|---|-----------|---------|-------------------|
| 1 | Dead code / leftovers | no change | No unused branches/imports; `--json` accepted/documented |
| 2 | Duplication / abstraction | no change | UI token lists centralized in `verify.py`; scrub helper single-purpose |
| 3 | Function shape / naming | no change | `check_ui_workflow` mirrors `check_quality_phase`; helpers small |
| 4 | Architecture / boundaries | applied | Policy `AGENTS.md`, procedure skills, enforcement `verify.py`/review (review depth note, post-review) |
| 5 | Error handling / contracts | applied | Actionable script errors; guarded config check; scoped scrub helper |
| 6 | Types / validation | no change | Env-ref shape assertion; script arg validation |
| 7 | State / transactions | N/A | No runtime state or transactions |
| 8 | Test quality | no change | No repo test suite; fixture evidence recorded; capture UNTESTED |
| 9 | Comments / docs | applied | Typo, script-location wording, AGENTS/README wrapping, template Status |
| 10 | Style | applied | Template 81→80 lines; ARCHITECTURE box padding |

## Changes applied
| # | File:line | Dimension | Change | Why behavior is preserved | Verified |
|---|-----------|-----------|--------|---------------------------|----------|
| 1 | `commands/figma-to-ui.md:172-173`; `scripts/scrub-secrets.py:2-8`; `skills/verify-ui-visuals/SKILL.md:92-95`; `prompts/templates/visual-verification.md:68`; `AGENTS.md:104-108`; `README.md:78-79`; `docs/ARCHITECTURE.md:54,61-63` | 9–10 | Typo fix, docstring exit code, skill script paths, template 81→80 lines, rewrapping, box padding | Wording/formatting only | verify.py, wc -l |
| 2 | `scripts/scrub-secrets.py:32-85`; `scripts/verify.py:420-465`; `skills/verify-ui-visuals/scripts/capture.mjs:135-145` | 5 | Post-review: Figma-block-scoped secret scrub (string-aware); guarded config parse/assert; capture prints URL path only | Valid config output unchanged; unrelated provider secrets untouched; tokenized URLs not echoed | scrub fixtures, verify.py |
| 3 | `commands/review-implemented-files.md:46-48`; `prompts/templates/component-mapping.md:8`; `AGENTS.md:231-232` | 4–9 | Post-review: dims 9–10 apply at every tier; template `Status`; "or" trigger match | Policy/template wording only | verify.py |

## Considered, not changed
| File:line | Issue | Reason |
|-----------|-------|--------|
| `docs/ARCHITECTURE.md:51-52,56,64`; `scripts/verify.py` helpers | Pre-existing over-width lines | Untouched lines; matches file style; no reformat sweep |

## Re-verification after pass (and post-review fixes)
| Check | Command | Result |
|-------|---------|--------|
| Default contract | `python scripts/verify.py` | 14 pass · 8 warn · 0 fail (parity warns expected pre-install) |
| Sandbox sync + verify | `OPENCODE_CONFIG_DIR=<temp> bash scripts/install.sh` then `verify.py` | 4 updated · 149 unchanged; **15 pass · 0 warn · 0 fail**; re-install 0/153 |
| Secrets scope fixtures | temp copies: figma literal / other-provider literal / mixed / live-like | figma literal `--check` exit 1 → replaced to env-ref; other provider untouched; mixed only figma replaced |
| Syntax + budgets | `node --check` both; `wc -l` templates + quality-pass | ok; 89 / 61 / 80 / 60 (limits 120 / 80 / 80 / 60) |

## Coverage and assumptions
- Covers: `PASS ui` tokens/templates/skills/command/review; config env-ref shape; scrub scoped to figma block (figma-only, other-provider, mixed, live-like); `visual-diff` diff/mask/mismatch/missing-deps/cwd/`--modules`; sandbox parity + idempotence.
- Deferred / ASSUMED: prompt-driven gate adherence; live Figma MCP behavior; `{env:}` expansion inside `oauth` fields. UNTESTED: `capture.mjs` runtime (Playwright absent; missing-dep path verified; path-only output verified by syntax/inspection only).
- Flow/doc refs updated: `implementation-flows.md` reconciliation (T11) and final line refs (post-review).

## Residual risks
- Live config stale + literal Figma clientId/clientSecret — user action: rotate secret, set env vars, replace live literals with env refs, mirror `figma` block, run `install.sh`, restart (Gate 4 checklist).
- No real Figma page exercised; visual-evidence review relies on prompt discipline + `verify.py` tokens — first run validates thresholds, MCP rules, capture path, review enforcement.
