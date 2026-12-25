# Figma-to-UI workflow — investigation

Mode: Full Engineering (T2) · Date: 2026-12-25
Objective: extend the existing engineering-ownership workflow with a reusable, framework-aware
Figma-to-production UI path — structured design analysis, component decomposition and
REUSE/EXTEND/BYPASS mapping, implementation, and verified visual fidelity — reusing the existing
tiers, gates, artifacts, review, and knowledge contracts.

## Scope

- In scope: `AGENTS.md`; `commands/figma-to-ui.md` (new), `commands/ai-workflow.md`,
  `commands/review-implemented-files.md`; `skills/analyze-figma-design/`,
  `skills/map-ui-components/`, `skills/verify-ui-visuals/` (new),
  `skills/design-implementation-flows/`, `skills/transfer-implementation-knowledge/`;
  `prompts/templates/{design-analysis,component-mapping,visual-verification,review-implementation}.md`;
  `agents/frontend-architect.md`; `scripts/verify.py`; `opencode.json` (staging, `figma` MCP entry);
  `README.md`, `docs/ARCHITECTURE.md`, `docs/VALIDATION.md`; this feature's `.ai/work` + `.ai/knowledge`.
- Out of scope: tier table / gate counts; permission matrix; `_retired/`, `context/`,
  `penpot-uiux-design`, `fe-architecture`, greenfield command files, other agents/skills/commands;
  application code; live config install.
- Re-tier point: gate/tier change, new runtime dependency, new config key/permission change.

## What exists today

Lifecycle is `CLASSIFY → INVESTIGATE → PLAN → TASKS → FLOWS → IMPLEMENT → VERIFY → QUALITY PASS →
GATE 4 → KNOWLEDGE` (`commands/ai-workflow.md:11-19`). Tiers T0/T1/T2 map to 0/3/4 gates
(`AGENTS.md:23-25`, `AGENTS.md:99-121`). Artifacts live under `.ai/work/<slug>/`; durable knowledge
under `.ai/knowledge/features/<slug>/` (`AGENTS.md:312-348`). `design-implementation-flows` designs
pre-code Mermaid flows; `refactor-changed-code` runs the post-test quality pass; review is read-only
and treats missing/invalid quality-pass evidence as MUST_FIX
(`commands/review-implemented-files.md:66-70`). `scripts/verify.py` (baseline
`14 pass · 0 warn · 0 fail`, 144 in sync) enforces skill/command schema, gate policy, workflow
tokens, quality-pass coverage, config safety, context refs, and install parity. `scripts/install.sh`
copies `AGENTS.md`, skills, commands, prompts/templates, templates, and agents; it never touches
`opencode.json` (`scripts/install.sh:4,52-86`). Live `opencode.json` has a `figma` remote MCP;
staging does not; parity excludes `opencode.json` (`scripts/verify.py:384-400`).

## Observations

| # | Observation | Evidence (file:line) | Confidence |
|---|-------------|----------------------|------------|
| O1 | No Figma, design-analysis, component-mapping, or visual-verification assets exist in the workflow | repo grep for `figma` → 0 hits; `skills/` listing | high |
| O2 | Four gates and gate-free T0 already cover a UI-agnostic lifecycle; gates can carry UI content unchanged | `AGENTS.md:99-121`, `commands/ai-workflow.md:11-19` | high |
| O3 | Review enforces mandatory evidence via MUST_FIX; same mechanism can enforce visual evidence | `commands/review-implemented-files.md:66-70`, `AGENTS.md:182-196` | high |
| O4 | Quality pass is explicitly behavior-preserving with stop conditions and re-verification | `skills/refactor-changed-code/SKILL.md:69-96`, `AGENTS.md:285-308` | high |
| O5 | `install.sh` and `verify.py` pick up new skills/templates automatically; new commands must satisfy gate-policy and frontmatter checks | `scripts/install.sh:52-69`; `scripts/verify.py:55-127` | high |
| O6 | Staging `opencode.json` lacks `figma`; live config has it; live has a literal OAuth secret and extra MCP entries (`browse`, `google-drive`) | `opencode.json:215-224`; `~/.config/opencode/opencode.json:274-298` | high |
| O7 | Playwright MCP is disabled; chrome-devtools MCP enabled; Playwright/Pixelmatch not installed on this machine | `opencode.json:215-224`; `node --version` v22.22.3, `npm --version` 10.9.8 | high |
| O8 | Flows map every node to `[V]/[P]/[?]`; knowledge package has fixed budgets | `skills/design-implementation-flows/SKILL.md:56-77,131-146`; `skills/transfer-implementation-knowledge/SKILL.md:34-56` | high |
| O9 | `frontend-architect` is a generic subagent with two declared skills; `fe-architecture` is Next.js/cainz-specific; `penpot-uiux-design` designs in Penpot only | `agents/frontend-architect.md:9-20`; `commands/fe-architecture.md:12-21`; `skills/penpot-uiux-design/SKILL.md:1-6` | high |

## Findings

The workflow has strong gates, evidence discipline, review enforcement, and knowledge budgets, but
no UI/design pipeline. The missing chain is: structured Figma extraction (G1) → component
decomposition + codebase reuse/discovery mapping (G2) → tasks/flows/implementation (G3) → visual
comparison loop with P1–P5 triage and post-pass re-capture → G4 review enforcing the record.
Everything fits the existing architecture; nothing requires a new workflow, gate, or tier.

## Hypotheses

| # | Hypothesis | Why plausible | How to confirm |
|---|------------|---------------|----------------|
| H1 | UI-specific skills + artifacts make fidelity measurable and reviewable without new gates | Existing gate presentation/review mechanisms already enforce artifacts (quality-pass precedent) | contract check + first real UI implementation trial |
| H2 | A DOM-measurement-first loop with masked pixel diff is robust to font/anti-aliasing noise | Rendering noise affects pixels more than computed geometry/styles | fixture test + first Figma page run |
| H3 | Backward-compatible EXTEND + explicit mapping reduces regression risk vs open-ended shared-component edits | Mapping forces call-site/compat analysis before approval | review of mapping on first shared-component change |

## Assumptions

- `APPROVE` (2026-12-25) accepted the proposal with default decisions: `/figma-to-ui` command,
  3 skills, 3 templates, 4 gates reused with UI labels, optional skill-bundled scripts,
  shared-component re-tier clarification, review MUST_FIX enforcement, staging `figma` MCP env-ref
  entry, screenshots git-tracked under `.ai/work/<slug>/visual/`.
- The connected Figma MCP server's own usage rules are followed; official MCP and community
  equivalents expose the same capability categories (structure, context, variables, screenshot/export,
  assets).
- Target projects provide a runnable dev/preview command and either Playwright or browser MCP
  capture; Playwright/Pixelmatch tooling may need installation approval.
- Workflow gates remain prompt-driven, as today.

## Risks

- Gate/artifact drift or bloat in always-loaded `AGENTS.md` — keep addenda pointer-level, budgets.
- Visual verification skipped or rubber-stamped — review MUST_FIX + `verify.py` contract + command checklist.
- Raw pixel diff misleads — DOM/computed-style measurements primary; masked diff supporting.
- Shared-component EXTEND regressions — compatibility rules, call-site/test impact, re-tier on shared contract.
- Stale Figma source — record file/node/frame IDs + date; re-gate on design change.
- Config secret exposure — env-ref only; rotate live literal secret; manual mirror of `opencode.json`.

## Alternatives considered

| Alternative | Why it might work | Why it may lose |
|-------------|-------------------|-----------------|
| One new Figma workflow separate from the ownership lifecycle | purpose-built | duplicates gates/artifacts; breaks single-source policy; two workflows drift |
| Fold mapping into `plan.md`, drop extra artifacts | fewer files | plan budget breaks; G1/G2 evidence mixes; review cannot verify provenance of specs |
| Add visual verification as Gate 5 | explicit checkpoint | gate inflation → rubber stamps; Gate 4 already reviews results/evidence |
| Pixel-diff-only acceptance threshold | objective | font/anti-aliasing/dynamic-content noise; hides P1 layout errors masked by similarity |
| Enable Playwright MCP as required capture path | integrated automation | extra tool surface/dependency; still no diff; project may use another harness |
| Hard-code Figma MCP tool names | simple instructions | breaks on alternate Figma MCP servers; vendor lock-in |

## Open questions

- None blocking. The first real Figma page run will validate thresholds and skill wording
  (post-merge learning, not a blocker).

## Hand-off to Gate 1

- Presented 2026-12-25 in chat: existing workflow analysis, 8 gaps, architecture, file list, tools,
  plan, risks, 7 decisions. Scope requested: §Scope above.
- Evidence: 9 observations with `file:line`; baseline `python scripts/verify.py` →
  `14 pass · 0 warn · 0 fail` (144 in sync).
- Gate 1 approval: `APPROVE` received 2026-12-25 (proposal accepted with default decisions).
