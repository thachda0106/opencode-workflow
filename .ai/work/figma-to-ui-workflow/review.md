# Review — Figma-to-UI workflow (T2)

Mode: Full Engineering (T2) · Tier: B (workflow policy/config/scripts; no runtime state) · Scope: 12 changed + 9 new config files (+ work/knowledge artifacts)
Base: uncommitted working tree on 5cc94b9 · Verdict: **APPROVED_WITH_COMMENTS** — independent review found 0 MUST_FIX, 6 SHOULD_FIX, 4 OPTIONAL; all fixed in scope and re-verified (no open findings)

## Findings (independent `code-reviewer`, 2026-12-25)

| # | Severity | Evidence | File:line | Finding | Resolution |
|---|----------|----------|-----------|---------|------------|
| 1 | SHOULD_FIX | CONFIRMED | `.ai/work/figma-to-ui-workflow/implementation-flows.md` | `[V]` line refs stale after AGENTS/command growth | 11 refs updated to final line numbers (`AGENTS.md:48,79`, `:333-360`, `:150-169`, `review…:70-86`, `verify.py:503-518`, `scrub-secrets.py:63-86,88-107`); grep re-checked |
| 2 | SHOULD_FIX | CONFIRMED | `scripts/scrub-secrets.py:63-86` | Generic `clientSecret` rule rewrote other providers with `FIGMA_CLIENT_SECRET` | Replaced with string-aware `scrub_figma_secret()` scoped to `"figma": { ... }` blocks; verified figma literal → exit 1/replaced to `{env:FIGMA_CLIENT_SECRET}`, other-provider literal untouched, mixed only figma replaced, live-like literal clientId + secret replaced |
| 3 | SHOULD_FIX | CONFIRMED | `skills/verify-ui-visuals/scripts/capture.mjs:135-146` | JSON output echoed full URL incl. query/fragment | Prints `urlPath` (pathname only, query/fragment stripped); syntax-checked; runtime UNTESTED (Playwright absent) |
| 4 | SHOULD_FIX | CONFIRMED | `commands/review-implemented-files.md:46-48` | Tier B/C depth omitted dimensions 10 (and 9) | Added all-tier note: dims 9 and 10 apply regardless of path tier |
| 5 | SHOULD_FIX | CONFIRMED | `.ai/work/figma-to-ui-workflow/{tasks,plan}.md` | Statuses/approvals stale | T1–T12 marked done; Gate 3 approved 2026-12-25; plan status = approved rev 2, post-review fixes applied |
| 6 | SHOULD_FIX | CONFIRMED | `docs/VALIDATION.md` §10.5 row 3 | Wrong capture.mjs line ref | Corrected to `skills/verify-ui-visuals/scripts/capture.mjs:113,123` |
| 7 | OPTIONAL | CONFIRMED | `.ai/work/figma-to-ui-workflow/quality-pass.md` | Wrong README/command line refs; post-review fixes unreported | Corrected to `commands/figma-to-ui.md:172-173`, `README.md:78-79`; post-review fixes recorded in changes/re-verification; record 58 lines (≤60) |
| 8 | OPTIONAL | CONFIRMED | `scripts/verify.py:420-463` | `check_config` assumed `mcp` is a dict; PASS emitted before Figma assertion | Guarded `mcp`/`figma` dict checks; collects problems, emits PASS only when clean; credential count includes figma literal |
| 9 | OPTIONAL | CONFIRMED | `prompts/templates/component-mapping.md:8` | Header lacked `Status` required by task spec | Added `Status: <draft | approved at Gate 2>` |
| 10 | OPTIONAL | CONFIRMED | `AGENTS.md:231-232` | "and" trigger vs D8 "or" | Changed to "or `design-analysis.md` / `component-mapping.md` present" |

## Plan / task / flow / quality compliance

| Item | Status | Evidence |
|------|--------|----------|
| Plan decisions D1–D11 implemented | pass | independent review compliance table D1–D11 pass; `decisions.md` |
| Invariants INV1–INV12 hold | pass | independent review INV1–INV12 pass; final re-run below |
| Every approved task implemented or deferred | pass | T0–T12 done in `tasks.md` |
| Implementation flows match code | pass | `implementation-flows.md` reconciled; final line refs updated |
| Diagrams updated `[P]` → `[V]` where verified | pass | Flow 4 `[V]` with verified refs; flows 1–3 runtime remain `[P]` until first real page |
| Quality pass recorded, behavior-preserving, in scope (missing/invalid = MUST_FIX) | pass | `quality-pass.md` (58 lines) matches diff; post-review fixes appended + re-verified |
| UI visual verification evidence | N/A | workflow-only change, no UI surface; UI path behavior verified via contract + fixtures only |

## Deviations
| Planned | Actual | Reason | Approved? |
|---------|--------|--------|-----------|
| T1–T12 numbering (original) | T5 inserted for `AGENTS.md`; old T5–T11 → T6–T12 | plan-review F1 | yes — Gate 2 revision 2 + Gate 3 |
| Scope without scrub scripting | + `scripts/scrub-secrets.py` | plan-review F7; implementation review scoping | yes — Gate 2 delta + Gate 3; post-review fix in scope |
| Implementation as reviewed | post-review SHOULD_FIX/OPTIONAL fixes | independent implementation review | in approved scope; no decision/invariant change; re-verified |

## Verification evidence
| Check | Command | Result |
|-------|---------|--------|
| Default contract | `python scripts/verify.py` | 14 pass · 8 warn · 0 fail (warn = pre-install parity only) |
| Sandbox install+verify | `OPENCODE_CONFIG_DIR=C:/temp/opencode/figma-ui-verify-20261225a bash scripts/install.sh` then `python scripts/verify.py` | 153 in sync; 15 pass · 0 warn · 0 fail; re-install 0 updated / 153 unchanged |
| Secret scope fixtures | temp `scrub-secrets.py --check` on figma literal / other provider / mixed / live-like | figma literal exit 1 → replaced to env ref; other provider untouched; mixed only figma; live-like clientSecret replaced; staging clean exit 0 |
| visual-diff fixture | temp `pixelmatch@8.0.0`, `pngjs@7.0.0`, 100×100 PNGs | normal 100/10000 (0.01); mask 0/9900 (100 masked); mismatch exit 1; missing-deps exit 1; cwd + `--modules` ok |
| Syntax + budgets | `node --check` both scripts; `wc -l` templates + quality pass | ok; 89/61/80 (limits 120/80/80); quality pass 58/60 |
| Validation record | `docs/VALIDATION.md` §10 (+ §10.7) | post-pass + post-review outputs and walkthroughs recorded |

## What tests actually cover
| Scenario | Evidence |
|----------|----------|
| Static workflow contract | `PASS ui` (3 skills, 3 templates, command/review), `PASS quality` 13 workflows, config x2, skills 19, commands 26, refs 17 |
| Installer parity/idempotence | sandbox 153 files in sync; re-install 0 updated |
| Scoped secret scrub | figma literal, other-provider, mixed, live-like fixtures above |
| Pixel diff helper | normal, mask, dimension mismatch, missing deps, cwd/`--modules` |
| Tier/gate walkthroughs | spec-level T0/T1/T2, shared re-tier, missing frame, token gap, resume (`docs/VALIDATION.md` §10.4) |

## What is assumed, not verified
- Prompt-driven gate approvals, review MUST_FIX adherence, and real-session `/figma-to-ui` execution.
- Live Figma MCP behavior + `{env:}` expansion inside OAuth fields; live config mirror/rotation.
- `capture.mjs` runtime with Playwright (missing-dependency path verified; URL-path output syntax-checked only).

## Remaining risks
| Risk | Impact | Mitigation / follow-up |
|------|--------|------------------------|
| Visual loop skipped/rubber-stamped | fidelity claim without evidence | review MUST_FIX + `verify.py` tokens; first real UI trial; `verify-ownership` offered |
| Thresholds/edge policy untuned on real design | false pass/fail | measurements primary; tune after first real Figma page |
| `capture.mjs` runtime untested | capture helper failure on first use | browser MCP / Playwright CLI fallback; `--modules` hint |
| Live config stale / literal Figma secret | old workflow or secret exposure | rotate secret; set env vars; mirror `figma` block; `install.sh`; restart; verify |

## Questions for the author
- None blocking.

## Gate 4 decision
- [ ] Results reviewed
- [ ] Verification evidence reviewed
- [ ] Deviations accepted or rejected
- [ ] Quality-pass evidence reviewed
- [ ] UI visual verification evidence reviewed (N/A — workflow-only change)
- [ ] Flows updated
- [ ] Knowledge links: `.ai/knowledge/features/figma-to-ui-workflow/{README,full-flow,architecture,decisions}.md`
- [ ] Remaining risks accepted
- [ ] Gate 4 follow-up checklist accepted

Approved: pending `APPROVE GATE 4` · Date: 2026-12-25

## Gate 4 follow-up checklist (user action)
1. Rotate the live Figma OAuth secret in Figma; set `FIGMA_CLIENT_ID` / `FIGMA_CLIENT_SECRET`.
2. Replace live `~/.config/opencode/opencode.json` literal `clientId` / `clientSecret` with `{env:...}` refs.
3. Mirror the staging `figma` MCP block (`opencode.json:260-270`) into the live config.
4. Run `bash scripts/install.sh`; restart OpenCode; re-run `python scripts/verify.py` (expect 15 pass · 0 warn · 0 fail once installed).
5. Run one real `/figma-to-ui` page to validate thresholds, Figma MCP usage rules, capture path, and review enforcement.
