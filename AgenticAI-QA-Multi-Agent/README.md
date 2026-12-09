> Release v4.1: the corrected Copilot provider is integrated. Use Configuration & Execution and Test Result Dashboard tabs; the latter shows actual discovery/agent history and optional imported UAT summaries, which are not independently verified. See the release guide for current acceptance status.

# AgenticAI QA — Multi-Agent Console v4.0

Application-independent Package 2 for controlled web discovery, agent-role selection and evidence-based review. No predefined business test cases, credentials, private application configuration or customer evidence are supplied. This is a hybrid engineering MVP, not nine unrestricted autonomous AI processes.

## Quick start (Windows x64)

1. Extract the entire ZIP into a new folder, separate from v3.0.
2. Install Node.js LTS 22.13 or later. Run `Setup-Multi-Agent.cmd` (locked base dependencies, Playwright Chromium and automated checks).
3. Double-click `AgenticAI-QA-Multi-Agent.exe` or run `npm start`. The unsigned EXE is a Node.js launcher with a local browser GUI; it is not a standalone installer. Keep the entire folder together. No fixed port is required.
4. Select **Rule-based** initially and check a permitted testing sandbox. To select an AI provider, use the provider dropdown in Agent workspace.

## Enable GitHub Copilot models (optional)

Copilot SDK now uses the package `@microsoft/copilot-sdk` (v2 API). The older `@github/copilot-sdk` is deprecated. This build targets the documented SDK release `2.0.8-preview.2` and the v2 nested options contract. Preview software may change or be restricted by your organisation. The package is deliberately installed separately from the verified base lockfile so offline/core setup is not blocked by Copilot. **SDK installation and live authentication were not verified in the build environment.**

- Install an approved GitHub Copilot CLI if not already available. See https://docs.github.com/en/copilot/how-tos/copilot-cli/install-copilot-cli .
- In PowerShell run `copilot login` and complete the official GitHub login. VS Code sign-in alone may not be sufficient. No access token should be typed into this console. A supported Copilot entitlement and organisation policy are required.
- Run `Setup-Copilot.cmd`. It installs the optional SDK in `providers/node_modules` and performs an SDK authentication/model-list check. If npm cannot install the pinned preview, stop and consult the compatibility guide before changing versions. Do not bypass enterprise restrictions.
- Launch the EXE; choose **GitHub Copilot SDK**, then **Check connection / load models**. Choose an available model. The list is fetched from the authenticated SDK; model IDs are not hardcoded. The provider status is not a promise of inference availability.
- Approve the separate cloud-data checkbox before preparing a plan. It permits transmission of the typed instruction, bounded excerpts of bundled agent and mapped skill guidance, and numeric/enum aggregate evidence for advisory analysis. Never enter credentials, customer names, application URLs or confidential content in the instruction. The target field is kept out of model input by design. Copilot provider billing/retention policies still apply.
- Select Explorer or Pipeline, enter the authorised target separately, enter `Discover application pages and navigation links`, prepare the plan, review its immutable scope, and approve before browser execution. Select a different available Reviewer model in Pipeline if desired. Model choices per selected agent are retained in the current GUI session when changed explicitly; they are not persistent profiles.
- If a Copilot request fails, no automatic fallback occurs. Choose Rule-based or Ollama explicitly and prepare a new plan.

## Ollama and offline use

Rule-based mode requires no model, API key or AI subscription. Ollama mode requires a local approved Ollama service and installed model. Select Ollama, load models, and select one. Requests go to `127.0.0.1:11434`. `Start-Multi-Agent-AI.cmd` starts the GUI; select Ollama there. CLI/environment use of `DISCOVERY_OLLAMA_MODEL` remains supported for the existing runtime. Do not use unapproved prompts or confidential data.

## Demonstration

1. Target URL: `https://books.toscrape.com/` (public test sandbox); no authentication; bounded discovery, depth 2, maximum 10 page attempts, 1000–2000 ms render wait. Screenshots only if authorised. Do not automate production systems without approval.
2. Explorer Agent: `Discover application pages and navigation links`. Approve the generated plan and watch the browser visit eligible same-origin links. No button clicking, automatic form submission or business transactions.
3. Reviewer Agent: select the completed discovery evidence; `Review discovery evidence`; prepare and approve. Deterministic checks determine PASS/PARTIAL/FAIL. Model commentary cannot override the verdict. PARTIAL is normal when links remain unvisited.
4. Pipeline Orchestrator: use the same discovery instruction. The fixed sequence is Setup → Explorer → Reviewer. Copilot classifies the plan and can provide Explorer/Reviewer advisory output. A separate reviewer model is optional. The executor stops before generating or executing business tests.

## Agent roles

| Role | Actual implementation |
|---|---|
| Pipeline | Deterministic sequence; optional model classification and stage advisory |
| Setup | Local runtime readiness, optional advisory |
| Explorer | Bounded Playwright engine, optional model intent and advisory |
| Reviewer | Independent deterministic evidence checks, optional advisory |
| BDD | Candidate scenario drafts, optional advisory |
| Enrichment | Assertion/data/traceability checklist, optional advisory |
| Builder | Design blueprint, optional advisory; no executable tests |
| Executor | Readiness gate; blocked without approved suite; no LLM call |
| Healer | Diagnosis and recommended changes; no automatic edits |

Nine IDE definitions and 39 skills remain under `.github`. The Copilot adapter reads selected role and mapped skill excerpts (4000 characters per role, 2400 per skill) as prompt guidance; it does not automatically execute the skills, launch nine independent processes, or register the entire library as SDK tools. Use IDE agents separately for approved future authoring. Arbitrary shell, file, browser and MCP tools are intentionally unavailable to the model. Playwright is invoked only by the local approved dispatcher. No automatic SQL/database mutation is implemented; graph exports are Neo4j-compatible, not live imports.

## Reports and safeguards

`output/discovery-runs/<run>/`: HTML, discovery JSON, graph JSON/Cypher, log and optional screenshots. `output/agent-runs/<run>/`: HTML and JSON, model/provider, plan, approval and stage evidence. Provider failure is explicit. No usage/cost counters are claimed; inspect the provider account for billing. Raw prompts may be retained by SDK/runtime/provider according to their policies. The app does not store login credentials or pass raw discovery records to Copilot. SDK uses empty mode, no tool allowlist, explicit rejection of permission requests, no configured MCP, and model output is parsed and constrained. These are application safeguards, not a substitute for network isolation or enterprise security review. Manual login opens a browser with normal authentication traffic; return to the approved origin before continuing. Even GET requests can have effects. Scope is same-origin links, up to 30 page attempts/depth 3. Some dynamic menus, authenticated dependencies and SPA flows may be inaccessible.

## Verification and limitations

`npm run check` — 25 automated checks; includes mock browser and mock SDK integration. `npx tsc --noEmit` — base TypeScript configuration. SDK optional installation is not covered by the base lockfile. Windows launcher cross-compiled, not launched here. npm registry resolution failed in the build environment. No actual Copilot inference, SDK binary compatibility, model listing with a real account, Windows GUI acceptance or v4.0 live navigation has been verified. See `VALIDATION.md`. Do not present mock output as live customer evidence.

## Official references

- https://github.com/microsoft/copilot-sdk
- https://github.com/microsoft/copilot-sdk/blob/main/docs/v2-breaking-changes.md
- https://github.com/microsoft/copilot-sdk/blob/main/nodejs/README.md
- https://docs.github.com/en/copilot/how-tos/copilot-sdk/auth/authenticate
