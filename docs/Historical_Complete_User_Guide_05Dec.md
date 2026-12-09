# AgenticAI QA — Complete Setup and User Guide

**Datamatics | Automation Test Architect technical assessment**  
**Prepared by:** Ashok Kumar Manohar  
**Audience:** Assessment panel, QA architects, Senior Testers, UAT business owners and IT administrators  
**Document version:** 1.0 | 5 December 2026  
**Repository:** <https://github.com/ashokmanohar-ai/AgenticAI-QA>

> **Start here:** This guide covers the original technical assessment and both subsequent enhancements requested by Preethi. Follow the path appropriate to your role. You do not need to repeat source discovery to run the already-approved UAT tests. Package 2 has no predefined business test cases and does not automatically generate or execute new customer tests.
>
> **Important release note:** The original v4.0 ZIP contains the pre-hotfix Copilot provider. Apply the supplied `copilot-json-fix.cjs` replacement in Section 9 before testing Copilot. The validated laptop run used the corrected provider. Do not assume a fresh extraction of the original ZIP has those fixes.

## Table of contents

1. [Assessment overview and delivery packages](#1-assessment-overview-and-delivery-packages)
2. [Prerequisites and safety](#2-prerequisites-and-safety)
3. [Download and extract](#3-download-and-extract)
4. [Original assessment — setup](#4-original-assessment--setup)
5. [Original assessment — fresh source discovery and approval](#5-original-assessment--fresh-source-discovery-and-approval)
6. [Original assessment — generate execute and review](#6-original-assessment--generate-execute-and-review)
7. [Package 1 — UAT execution console](#7-package-1--uat-execution-console)
8. [Package 2 — application-independent multi-agent console](#8-package-2--application-independent-multi-agent-console)
9. [Package 2 — configure GitHub Copilot](#9-package-2--configure-github-copilot)
10. [Package 2 — run agents and discovery](#10-package-2--run-agents-and-discovery)
11. [Customer application acceptance](#11-customer-application-acceptance)
12. [Reports and evidence](#12-reports-and-evidence)
13. [Troubleshooting](#13-troubleshooting)
14. [Assessment acceptance checklist](#14-assessment-acceptance-checklist)
15. [Known limitations and security](#15-known-limitations-and-security)
16. [References and handover](#16-references-and-handover)

---

## 1. Assessment overview and delivery packages

### 1.1 Original assessment

**Business challenge:** During a technology migration (for example, .NET to React), discover application flows, navigation, rules and dependencies and produce executable automation without BRDs, wireframes, existing test cases or manually documented processes.

The original demonstration uses a synthetic React inventory application with a Node.js backend and SQLite. It discovers source-backed facts, persists and retrieves them through Neo4j, proposes Gherkin scenarios, obtains human approval, captures live browser evidence, generates Playwright TypeScript tests and verifies UI and database outcomes. Source behaviour is evidence, not proof that every inferred business expectation is correct. This is a representative assessment lab, not a completed migration of an actual .NET application.

### 1.2 Follow-up assessment

Preethi requested a Markdown guide, a Windows GUI for non-technical UAT users, selection of test suites and data files, one-click execution and saved reports, natural-language operation, and a separate skeleton that her Senior Tester can navigate against an unfamiliar application without predefined tests. Copilot-powered multi-model selection was added to the skeleton as an enhancement.

| Delivery | Purpose | Primary audience | Required software |
|---|---|---|---|
| Original source-to-test assessment | Discover source facts → Neo4j → approved scenarios → UI/SQL tests | QA architect / engineer | Node.js, VS Code, Copilot Chat, Neo4j Desktop, Playwright CLI and test runner |
| Package 1: `AgenticAI-QA-UAT-Console.zip` (v1.1) | Execute existing eight approved inventory tests | UAT business owner | Node.js, browser, local lab dependencies; no live Neo4j or Copilot needed for repeat runs |
| Package 2: `AgenticAI-QA-Multi-Agent-v4.0.zip` + provider hotfix | Configure an application and discover pages, run agents, independently review evidence | Senior Tester / QA architect | Node.js, Playwright Chromium; optional Copilot CLI/SDK or Ollama |

### 1.3 Architecture at a glance

```mermaid
flowchart TD
    S[Application source] --> G[Source facts and Neo4j]
    G --> B[BDD Scenario Author]
    B --> H[Human approval]
    H --> E[Enrichment and live Explorer]
    E --> T[Builder: Playwright TypeScript]
    T --> X[Executor: UI and SQLite checks]
    X --> R[Independent Reviewer and reports]
    R --> U[Package 1: self-service repeat execution]
    N[New authorised application URL] --> P[Package 2: Setup, Explorer, Reviewer]
    P --> D[Bounded browser discovery and graph export]
    D --> Q[Evidence and candidate observations]
```

The original IDE agent pipeline and Package 2 desktop handlers are separate implementations. The latter uses deterministic Playwright operations, with optional model-assisted planning and advisory analysis; it does not invoke nine IDE agent processes.

### 1.4 Demonstrated outcomes (historical evidence)

| Evidence | Observed result |
|---|---|
| Original batch, 4 Dec 2026 | Eight generated tests passed, 17/17 SQL assertions passed, approximately 23.2 seconds batch duration |
| Package 1 Windows manual run, 5 Dec 2026 | 8 selected, 8 passed, 0 failed, 0 skipped, 0 flaky |
| Package 1 natural-language UI | Eight-case plan generated; separate completed natural-language execution report not supplied |
| Package 2 Windows Copilot catalogue | 16 available models retrieved; your account may return a different list |
| Package 2 pipeline, 09:38 on 5 Dec | Setup and Explorer completed, 10 pages observed, Explorer and Reviewer Copilot advisory responses completed, deterministic review PARTIAL |
| Package 2 standalone Explorer, 09:42 on 5 Dec | Completed, 10 pages, Claude Haiku 5.5 advisory response received |
| Package 2 internal checks | 25/25 baseline checks on original v4.0 (includes mocks); separate hotfix 9/9 simulated response checks |

These are recorded results, not guaranteed results for a new installation. The latest hotfixed distribution has not been independently requalified from a clean Windows installation. Re-run acceptance tests before customer deployment.

## 2. Prerequisites and safety

### 2.1 Workstation

- Windows x64 (the demonstration used Windows, Node.js 22.21.0 and npm 10.9.4). Node.js 22 LTS, at least 22.13.0, is the supported baseline for this framework.
- A writable project folder; sufficient disk space for Node dependencies, Chromium and reports.
- Internet access to the approved npm registry and browser download endpoints for installation; Copilot requires its approved cloud connectivity.
- Edge or Chrome for the local console window; Playwright Chromium for discovery. The EXEs are unsigned launchers, not standalone installers. Keep all package files together.
- VS Code and GitHub Copilot Chat/custom-agent access for the original fresh generation workflow. Terminal and subagent tools require approval; manual handoffs are possible.
- Neo4j Desktop and a running test database only for fresh source-to-graph discovery. SQLite is embedded in the original local lab; no separate SQL server is required.
- GitHub Copilot entitlement, CLI and permitted SDK use for Package 2 cloud mode. Ollama is optional, not required for rule-based execution.
- Administrator assistance if installation, unsigned EXE, proxy, browser or enterprise policy blocks an approved workflow. Never disable endpoint protection or bypass company policy.

Install Node.js from <https://nodejs.org/> using approved IT procedures. Verify in PowerShell:

```powershell
node --version
npm --version
node -p "process.platform + ' ' + process.arch"
```

If PowerShell blocks the npm `.ps1` shim, use `npm.cmd` and `npx.cmd` in place of `npm` and `npx` throughout the guide. Do not alter organisation-wide execution policy.

### 2.2 Security prerequisites

Use synthetic/local test data or an explicitly authorised non-production application. Do not place credentials in natural-language prompts, source control or reports. Review all evidence before sharing it. Package 1 resets the bundled inventory database per case; never point it at customer data. Package 2 permits bounded navigation, not arbitrary transactions. Even GET requests can cause side effects. Obtain written scope/permission where required. Use manual login only with approved test credentials and return to the authorised origin before continuing.

## 3. Download and extract

Obtain the reviewed packages from the assessment handover. The repository link is a reference; the exact contents of its current branch are not assumed to match the ZIPs. Use the supplied versioned archives rather than mixing files from different releases.

Suggested layout (adjust paths to your machine):

```text
C:\QA\
  Original-Assessment\           # clean reviewed source copy for fresh IDE discovery
  UAT\AgenticAI-QA\               # Package 1 extracted folder
  MultiAgent\AgenticAI-QA-Multi-Agent\  # Package 2 extracted folder
  Guide-Support\                  # supplied hotfix and diagnostics
```

Example commands, assuming packages are downloaded to your Windows Downloads directory:

```powershell
$downloads = Join-Path $env:USERPROFILE 'Downloads'
New-Item -ItemType Directory -Force C:\QA | Out-Null
Expand-Archive -LiteralPath (Join-Path $downloads 'AgenticAI-QA-UAT-Console.zip') -DestinationPath C:\QA\UAT
Expand-Archive -LiteralPath (Join-Path $downloads 'AgenticAI-QA-Multi-Agent-v4.0.zip') -DestinationPath C:\QA\MultiAgent
```

For the original assessment, use a separately reviewed clean source copy or copy the extracted Package 1 framework to `C:\QA\Original-Assessment` (before making changes or running the UAT console). Package 1 contains the original source-discovery scripts, generated scenario/spec files and approval artefacts, plus UAT changes. The raw original working archive is not a distribution package and may contain credentials, dependencies or runtime data: do not forward it without sanitisation. A clean fresh generation demonstration must not reuse previous generated artefacts as inputs (Section 5).

Confirm the root directory contains `package.json`, `.github`, `scripts` (original/Package 1) or `discovery` (Package 2). Do not run commands from the ZIP viewer. Use independent folders; never overwrite the successful reference evidence.

## 4. Original assessment — setup

### 4.1 Install the original runtime

Open PowerShell at the original source copy. Use an isolated lab workspace. Review `assessment/README.md` and `framework-config.json` before executing.

```powershell
Set-Location C:\QA\Original-Assessment
npm install
if ($LASTEXITCODE -ne 0) { throw 'Root dependency installation failed' }
npm run app:install
if ($LASTEXITCODE -ne 0) { throw 'Application installation failed' }
npm run setup
if ($LASTEXITCODE -ne 0) { throw 'Runtime setup failed' }
if (!(Test-Path .env)) { Copy-Item .env.example .env }
if (!(Test-Path output/.env)) { Copy-Item output/.env.example output/.env }
playwright-cli --help
npm --prefix output exec -- playwright --version
npm run check:offline
```

`npm run setup` installs the generated runtime dependencies, Chromium and global `@playwright/cli`; the Explorer uses the CLI, not Playwright MCP. If the global CLI is unavailable, use approved installation `npm install -g @playwright/cli`, reopen the terminal and check its help/browser installation requirements. CLI installation can fail without failing every setup step, so explicitly check it. If lockfiles are supplied, prefer `npm ci` at the corresponding dependency roots for repeatable installs; retain reviewed lockfiles. Do not substitute a new runtime/version mid-assessment without retesting.

### 4.2 Configure Neo4j Desktop (fresh discovery only)

1. Install Neo4j Desktop from <https://neo4j.com/download/> through IT.
2. Create or open a dedicated local instance (e.g. `InventoryKnowledgeGraph`) and start it. Create a database/account authorised for this lab. Use the actual Bolt/Neo4j connection URI and database name shown in Desktop.
3. Open the Query panel and verify `RETURN 1 AS connection_test;`.
4. Edit the root `.env` locally; use the template below. Replace the password placeholder with the actual local password without sharing it.

```dotenv
NEO4J_URI=neo4j://127.0.0.1:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=<your-local-Neo4j-password>
NEO4J_DATABASE=neo4j
```

```powershell
npm run graph -- ping
```

Expected: `Neo4j connected`. No need to repeat this step when simply executing previously approved tests from Package 1. Do not confuse the root Neo4j `.env` with `output/.env`, which is for the synthetic lab runtime.

### 4.3 Configure the synthetic application

`output/.env.example` specifies only demo credentials:

```dotenv
BASE_URL=http://127.0.0.1:3000
TEST_USERNAME=demo
TEST_PASSWORD=demo-password
```

Keep the bundled DB path `applications/react-inventory-lab/data/inventory.db` and local URL. Do not change `DB_PATH` or use a real account. The password above is a deliberately synthetic lab credential.

In a separate terminal at the same root:

```powershell
npm run app:start
```

Open <http://127.0.0.1:3000> in your browser. Verify the login and catalogue; use the synthetic credentials above. Check health if required:

```powershell
Invoke-RestMethod http://127.0.0.1:3000/health
```

For live IDE exploration keep the application running. Stop the terminal with Ctrl+C before formal isolated execution, especially before Package 1 UAT execution. Do not run simultaneous sessions against the shared synthetic DB.

### 4.4 Configure VS Code and Copilot Chat

Install VS Code and the approved GitHub Copilot extension; sign in to your own Copilot-enabled account. Open the actual project root, not its parent. Use `code .` if the command is available, otherwise File → Open Folder. Open Copilot Chat and choose the custom agent from the agent picker (the UI label may vary by VS Code version). Verify `.github/agents/*.agent.md` and `.github/skills/*/SKILL.md` are present. Use the Setup Agent for readiness checks, but approve package installs manually. Do not enable broad MCP or shell privileges. Fresh source discovery uses the IDE Copilot account; a Package 2 SDK login is a separate concern.

## 5. Original assessment — fresh source discovery and approval

There are two valid paths: **reproduce existing approved tests** (skip to Section 6.3) or **demonstrate fresh discovery from source** (continue here). Do not claim a repeat test run proves fresh AI scenario generation.

### 5.1 Prepare a clean discovery workspace

The supplied original working archive and Package 1 actually contain previously generated inventory scenarios, eight per-case specs and graph receipts. Some original runbook statements describe the initial empty starting state, not the delivered snapshot. For a genuinely fresh demonstration, archive old inventory-generated artefacts and evidence outside the new workspace, including the previous feature/trace/context, graph/approval receipts, generated scenario files, specs, page objects, locators and associated reports where applicable. Review the exact files before moving them. Keep the application source, core framework, unrelated team-owned files and the separate reference suite intact. Do not supply reference tests, old generated tests, old scenarios, the application README or example workflows to the discovery agent. Never delete the reference evidence or edit it to simulate a new run.

### 5.2 Invoke BDD Scenario Author

Select **BDD Scenario Author** in VS Code. Paste the following instruction:

```text
Execute repository discovery mode for applications/react-inventory-lab.
Load .github/skills/knowledge-graph-discovery/SKILL.md.
Use only manifest-listed application source as input. Do not read the
reference suite, prior generated scenarios, test files or application README.
Scan the source, extract evidence-backed facts and relationships, validate,
ingest into my running Neo4j instance, retrieve the facts from Neo4j, and
produce 5–10 independent plain Gherkin scenarios with SQL business assertions
and graph traceability. Distinguish observed behaviour from inferred rules.
STOP for human approval. Do not use MCP or read credentials.
```

The agent should execute the following stages. These are not a standalone scenario-generator command: a graph and scenario must actually be authored by the agent before the dependent commands succeed.

| Stage | Command / action | Required output |
|---|---|---|
| Scan | `npm run graph -- scan` | `output/discovery/manifest.json` |
| Author graph | Agent reads only manifest-listed source | `output/discovery/graph.json` (source references) |
| Validate | `npm run graph -- validate` | Graph and references validated |
| Ingest | `npm run graph -- ingest` | `output/discovery/ingestion.json` (scope and receipt) |
| Retrieve | `npm run graph -- query` | `output/discovery/context.json` (actual Neo4j retrieval) |
| Author feature | Agent uses retrieved graph context | `scenarios/web/inventory/featurefiles/inventory-discovered.feature` |
| Trace | Agent maps scenarios to fact IDs | `output/discovery/trace.json` |

Do not invent receipts, generate a false graph from previous tests, or treat source code alone as final business approval.

### 5.3 Visualise Neo4j graph

In Neo4j Desktop Query:

```cypher
MATCH (r:QEGraph)-[:HAS_FACT]->(n:QEFact)
RETURN r.scope, n.kind, count(*) ORDER BY r.scope, n.kind;
```

Use the exact scope from `output/discovery/ingestion.json` as parameter `$scope` in the next query (configure via Desktop parameters):

```cypher
MATCH (a:QEFact {scope:$scope})-[r]->(b:QEFact {scope:$scope})
RETURN a,r,b LIMIT 100;
```

This queries the original graph; Package 2 exports a different navigation graph and does not automatically import it into Neo4j.

### 5.4 Human approval gate

Review source references, retrieved context, trace and Gherkin. Validate the expected business behaviour with the appropriate reviewer; check SQL assertions, actual order-ID correlation, expected stock movement, independence of cases and absence of secrets. Confirm the scenario set is suitable for execution. Then the human reviewer, not the agent, runs:

```powershell
npm run graph -- validate-scenarios
npm run graph -- approve --reviewed
npm run graph -- check-approval
```

This creates or updates `output/discovery/approval.json`, bound to the current source, feature, trace and retrieved-context hashes. If changed, regenerate/review as appropriate and approve again. Do not manually edit hashes or bypass this gate. Approval of scenarios is not authorisation to access a production system.

## 6. Original assessment — generate execute and review

### 6.1 Invoke Pipeline Orchestrator in VS Code

After source discovery and human approval, select **Pipeline Orchestrator** in the IDE (not the Package 2 GUI). Use this instruction:

```text
Execute the approved repository-generated
scenarios/web/inventory/featurefiles/inventory-discovered.feature,
type=web, folder=inventory, scenario=inventory-discovered.
Verify graph approval. Delegate Enrichment → Explorer (live Playwright CLI
only) → Builder → Executor → Reviewer. Use the db-validation skill, preserve
scenario IDs and SQL assertions, and reset the bundled synthetic lab after
exploration before formal execution. Do not use the reference suite.
Require human approval before any healing or changed business assertions.
Produce actual Playwright reports and pipeline evidence. Stop and report any
incomplete or failed gate; never fabricate execution or mark failed tests passed.
```

If subagent delegation is unavailable, hand off manually in the following order; provide the exact previous output and approved scenario identifiers. Review each output before continuing. The delivered snapshot uses eight individual specs `inventory-discovered-tc001.spec.ts` through `inventory-discovered-tc008.spec.ts`; the fresh builder may use a reviewed equivalent structure. Do not assume a nonexistent combined spec exists.

| Agent | Responsibility / expected handoff |
|---|---|
| Setup Agent | Check framework readiness and permissions |
| BDD Scenario Author | Approved feature and graph trace from Section 5 |
| Enrichment Agent | Reviewed scenario Markdown and enriched Markdown, assertions and data |
| Explorer Agent | Live browser observations, locator evidence and discovery report; not guessed selectors |
| Builder Agent | Playwright TypeScript specs under `output/tests/web/inventory/`, supporting page/locator/data files |
| Executor Agent | Actual test results and SQL expected/actual attachments |
| Reviewer Agent | Independent scorecard, coverage and execution evidence review |
| Healer Agent | Evidence-backed diagnosis; only approved locator-only repair, no altered business oracle |
| Pipeline Orchestrator | Coordinates stages, stops on incomplete gates, consolidated report |

For live exploration, verify the lab is running. After exploration, stop any separately started lab before running isolated tests and reset only the bundled DB. Review generated tests before running. Never accept an automatic fix that changes expected business results to make a failing test pass.

### 6.2 Eight approved demonstration scenarios (delivered snapshot)

| ID | Scenario | Validation focus |
|---|---|---|
| TC-001 | Valid sign-in and catalogue | UI catalogue and expected seeded records |
| TC-002 | Invalid sign-in | Rejection and no unintended inventory change |
| TC-003 | Case-insensitive catalogue search | UI search and SQL matching records |
| TC-004 | Two-unit Laptop order | Actual order ID, £1,000 total, stock 10 → 8 |
| TC-005 | Monitor stock boundary | 15 units, £2,250 total, stock → 0 |
| TC-006 | Out-of-stock Keyboard | Rejected order and no unintended writes |
| TC-007 | Laptop over-stock rejection | Rejection above available stock |
| TC-008 | Zero quantity rejection | Invalid quantity and no unintended writes |

The exact assertions are defined by the reviewed feature and generated specs. These are not inputs to a fresh zero-documentation discovery exercise.

### 6.3 Deterministic repeat execution (original assessment)

If the supplied approved artefacts are intact, no live Neo4j or Copilot session is required for this repeat run. Ensure dependencies and browser from Section 4 are installed. Run from the framework root after stopping any competing lab:

```powershell
npm run graph -- check-approval
if ($LASTEXITCODE -ne 0) { throw 'Approval invalid: stop and review' }
node scripts/reset-inventory.js
if ($LASTEXITCODE -ne 0) { throw 'Synthetic reset failed' }
Push-Location output
try { npx tsc --noEmit } finally { Pop-Location }
if ($LASTEXITCODE -ne 0) { throw 'TypeScript validation failed' }
npm run test:generated
# Inspect the test command's exit status; a non-zero result is not a pass.
npm run report
```

The root `test:generated` script verifies approval again and targets the generated inventory test directory. It is separate from `npm run test:reference`, which runs hand-authored reference checks; reference results cannot be used as evidence of AI-generated automation. Do not run both concurrently. CI can use the supplied `azure-pipelines.yml` after reviewing generated files and environment policy; hosted CI was not validated in the assessment.

### 6.4 Original report locations

- `output/playwright-report/index.html` — interactive Playwright HTML report.
- `output/test-results/results.json` and `output/test-results/junit.xml` — runner results.
- `output/reports/inventory/` — agent stage summaries, scorecards and dashboards when produced.
- Original historical batch: `output/reports/inventory/executor-report-inventory-discovered-tc001-tc008-batch.md` and `dashboard-inventory-discovered-tc001-tc008.html` in the original working archive. These are historical, not a new run; the sanitised UAT package excludes historical reports.

---

## 7. Package 1 — UAT execution console

### 7.1 First-time installation (IT / QA)

```powershell
Set-Location C:\QA\UAT\AgenticAI-QA
.\Setup-UAT.cmd
```

Expected: `Setup complete. Double-click AgenticAI-QA.exe.` The setup checks Node, installs missing locked dependencies, builds the application, checks the bundled approval and installs/detects a browser. If any step fails, resolve the error before proceeding. Keep all extracted files together.

Close any running original inventory lab on port 3000. The UAT runner owns the server and intentionally does not reuse an existing instance. Do not run `npm run app:start` before using this console.

```powershell
.\AgenticAI-QA.exe
# Alternative if the unsigned launcher is restricted:
# .\Start-UAT.cmd
```

### 7.2 Business-user manual execution

1. Select **All generated tests (8)** in Test suite.
2. Select **Use defaults**, or click **Choose File** and browse to `uat\data\default.json` or `uat\data\default.csv` under the extracted root.
3. Confirm the preview. Select **Show the browser during execution** if you want to observe automation.
4. Tick **I approve execution and reset of the local synthetic inventory database**.
5. Click **Run selected tests**. Playwright starts the lab, runs selected tests and saves reports.
6. Observe results and click **Open HTML report**. Reopen any prior run via Run history.

| Suite | Case IDs |
|---|---|
| All generated tests | TC-001–TC-008 |
| Authentication | TC-001, TC-002 |
| Catalogue / search | TC-001, TC-003 |
| Order management | TC-004–TC-008 |
| Negative and validation | TC-002, TC-006–TC-008 |
| Smoke tests | TC-001, TC-004 |
| Custom | Any selected approved case(s) |

### 7.3 Test data formats and examples

Default JSON (already included):

```json
{
  "searchFragment": "LAP",
  "outOfStockQuantity": 1,
  "overStockQuantity": 11
}
```

Alternative Excel-compatible CSV (save as CSV UTF-8, not native XLSX):

```csv
key,value
searchFragment,Lap
outOfStockQuantity,2
overStockQuantity,12
```

| Field | Accepted values | Impact |
|---|---|---|
| searchFragment | `lap` in any letter case | TC-003 |
| outOfStockQuantity | Integer 1–100 | TC-006 |
| overStockQuantity | Integer 11–100 | TC-007 |

Only these three inputs are configurable; other reviewed case quantities/products remain fixed. Unknown fields, duplicate keys, invalid ranges and files over 32 KB are rejected. Omitted fields use defaults. Do not upload real credentials, customer records or merchant data. Each execution saves the normalised data snapshot. Native `.xlsx` upload is not implemented.

### 7.4 Natural-language execution

Use the right-hand **AI execution assistant**. Select the intended test data first. Type one instruction, click **Prepare execution plan**, verify the IDs, tick the approval checkbox and click **Approve plan and run** on the right (not manual Run selected tests).

| Example instruction | Expected plan |
|---|---|
| `Run it` | Current selected suite or custom selection |
| `Run all inventory tests and save the report` | All eight |
| `Run negative tests` | Four negative/validation cases |
| `Run TC-003` | Single catalogue search test |

The default planner is rule-based, not Copilot. Optional local Ollama planning may be enabled using an approved installed model, e.g. `$env:UAT_OLLAMA_MODEL = 'qwen2.5:7b'` before launching the EXE. The local service must be available at `127.0.0.1:11434`; `Start-UAT-AI.cmd` is also provided. Live Ollama operation is not yet demonstrated. No silent fallback or model permission to run arbitrary commands.

### 7.5 Evidence and result interpretation

The historical Windows manual run passed 8/8 (100%). Repeat the run and use your actual numbers. Check the Natural-language plan separately, and capture a completed run showing its execution mode before marking that mode fully verified.

| Result | Interpretation |
|---|---|
| Passed | All selected tests passed; runner returned success |
| Failed | One or more actual test failures; investigate evidence |
| Blocked | Environment or approval prevented execution |
| Incomplete / interrupted | Missing totals or abnormal termination; not a pass |

Every run is stored in `uat-runs/<run-id>/`; see Section 12. Close the console via **Close console**, not simply by closing the browser window. The local backend may otherwise remain running.

---

## 8. Package 2 — application-independent multi-agent console

This package addresses the Senior Tester evaluation without existing business tests. It is deliberately independent of the inventory lab and needs neither Neo4j nor SQLite for basic navigation. It preserves nine agent definitions and 39 reusable skill definitions. The executable hosts a local GUI and does not require VS Code to run the desktop agent roles.

### 8.1 Install the base framework

```powershell
Set-Location C:\QA\MultiAgent\AgenticAI-QA-Multi-Agent
.\Setup-Multi-Agent.cmd
```

This restores locked dependencies, installs Chromium and invokes the baseline `npm run check` self-checks (25 in the original package, including mocked integrations). The suite belongs to the baseline package; its mock fixtures may need updating to account for the newer runtime constructor used in the hotfix. Do not claim baseline tests prove a patched clean release passed. Also check syntax/configuration when required:

```powershell
npx tsc --noEmit
```

Launch:

```powershell
.\AgenticAI-QA-Multi-Agent.exe
# Alternatives: .\Start-Multi-Agent.cmd or npm start
```

The console uses a dynamically assigned local port; it does not require port 3000. Keep the launcher with the source files and dependencies. Use Close console when finished.

### 8.2 First smoke test (without cloud AI)

Choose **Rule-based / No LLM**, select Explorer Agent, configure the authorised target in Section 10.1 and execute. This separates the Playwright runtime from Copilot setup. A successful base navigation is a prerequisite for meaningful discovery. No API key, Copilot account or local LLM is needed in this mode.

### 8.3 Provider choices

| Provider | Setup | Use |
|---|---|---|
| Rule-based | None beyond base installation | Deterministic intent interpretation and agent workflows |
| Ollama | Approved local Ollama service and downloaded model | Optional local model-assisted planning/advice; select model in UI |
| GitHub Copilot SDK | Section 9 | Cloud model catalogue, constrained intent classification, advisory analysis and separate Reviewer model |

Ollama discovery requests use `127.0.0.1:11434`. Check `ollama list`, start the approved local service if necessary, select Ollama and load models. The optional live Ollama run remains pending. The provider is an explicit selection; failures do not silently switch to another model.

## 9. Package 2 — configure GitHub Copilot

### 9.1 Apply the validated provider hotfix

**Do this before installing/testing the optional SDK.** The original v4.0 ZIP was built before the Windows fixes; it is not the exact code used in the successful 09:38 and 09:42 runs. Use the supplied companion `copilot-json-fix.cjs` from the guide support ZIP or from the handover, which incorporates both the runtime directory and JSON response changes. The earlier file named `copilot.cjs` fixes only initialization and is not the final replacement.

Close the console. From the Package 2 root, after extracting the guide support bundle into `C:\QA\Guide-Support`:

```powershell
Copy-Item .\providers\copilot.cjs .\providers\copilot.cjs.bak
Copy-Item C:\QA\Guide-Support\copilot-json-fix.cjs .\providers\copilot.cjs -Force
node --check .\providers\copilot.cjs
```

If downloaded separately, use the actual path to `copilot-json-fix.cjs` in the Copy-Item command. The replacement keeps the existing exports and tool denial settings, uses `RuntimeConnection.forDefault({ baseDirectory })` in empty mode, and validates the planning/advisory response format with a bounded retry. It uses the current user's Copilot home (or configured `COPILOT_HOME`) for single-user local operation. Never distribute that directory or assume the same storage arrangement is suitable for a shared server.

### 9.2 Install and authenticate the Copilot CLI

Verify the approved GitHub Copilot CLI is available:

```powershell
copilot --version
```

If it is missing, use the official installation guidance (Section 16) or an approved npm global installation:

```powershell
npm install -g @github/copilot
```

Use the CLI's login command (the demonstrated version was 1.0.121):

```powershell
copilot login
```

Complete the browser authorisation using your own Copilot-enabled GitHub account. Do not paste the OAuth URL or tokens into reports. VS Code Copilot login alone may not authenticate the SDK. Do not repeatedly reinstall the CLI if authentication succeeds.

### 9.3 Install the exact SDK used in the assessment

The original `Setup-Copilot.cmd` installs the pinned `@microsoft/copilot-sdk@2.0.8-preview.2`, then attempts a model-listing check. Its printed login instruction may be stale; use the demonstrated `copilot login` command above. You can either run that script or install the same pinned dependency directly (not both unless repairing a failed installation):

```powershell
npm install --prefix providers --save-exact @microsoft/copilot-sdk@2.0.8-preview.2 --include=optional
npm list --prefix providers @microsoft/copilot-sdk
```

Do not casually upgrade to a different major or stable version; the observed working integration targeted the preview API, and compatibility must be verified if changed. SDK installation alone does not guarantee authentication or inference.

### 9.4 Verify SDK authentication

The companion diagnostics are optional files not shipped in the original v4.0 ZIP. Copy them into `providers` to access the same provider code. They are also provided inline in Section 13.

```powershell
Copy-Item C:\QA\Guide-Support\diagnose.cjs .\providers\diagnose.cjs -Force
Copy-Item C:\QA\Guide-Support\diagnose-inference.cjs .\providers\diagnose-inference.cjs -Force
node .\providers\diagnose.cjs
```

Expected successful status: `authenticated: true` and a non-empty `models` array. The original demonstration retrieved 16 models. Model availability depends on the signed-in account and policy.

**If CLI login succeeds but the SDK reports false:** use the approved GitHub CLI (`gh`) authentication route used during troubleshooting. Install if necessary:

```powershell
winget install --id GitHub.cli --exact
```

Close/reopen PowerShell so PATH updates; or append the installed location temporarily after verifying it exists:

```powershell
if (Test-Path 'C:\Program Files\GitHub CLI\gh.exe') {
    $env:Path += ';C:\Program Files\GitHub CLI'
}
gh --version
gh auth login --hostname github.com --web
gh auth status
```

If the SDK still cannot use the logged-in credentials, and your organisation permits using the GitHub CLI OAuth credential for Copilot, supply it only in the current PowerShell process. Never print it, hardcode it, save it to `.env`, or commit it:

```powershell
$token = gh auth token --hostname github.com
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($token)) {
    Remove-Variable token -ErrorAction SilentlyContinue
    throw 'GitHub CLI token unavailable'
}
$env:COPILOT_GITHUB_TOKEN = $token.Trim()
Remove-Variable token -ErrorAction SilentlyContinue
node .\providers\diagnose.cjs
```

Use your own permitted account and entitlement. Do not attempt to bypass enterprise restrictions. If an approved token is not accepted, consult IT and official SDK authentication guidance or choose rule-based mode explicitly.

### 9.5 Verify live inference separately

Use an actual model ID returned by the status diagnostic (the example below was present in the demonstrated account):

```powershell
node .\providers\diagnose-inference.cjs claude-haiku-5.5
node .\providers\check.cjs
```

For the safe sample instruction the expected classification is `{"mode":"discover"}`. Model listing proves connection only; a valid inference response is needed to prove the model session works. A `reject` classification must be respected. The CLI diagnostic does not browse the target or generate tests.

### 9.6 Launch with the working credentials

If using the temporary environment token, run from the **same PowerShell session**:

```powershell
.\AgenticAI-QA-Multi-Agent.exe
```

In Agent workspace choose **GitHub Copilot SDK → Check connection / load models**. Select a returned model, choose a role, and tick cloud consent only if authorised. Enter only non-sensitive instructions; enter the target URL in the separate URL field, not the prompt. When finished close the console and remove the temporary credential from the parent shell:

```powershell
Remove-Item Env:COPILOT_GITHUB_TOKEN -ErrorAction SilentlyContinue
```

Closing the shell removes its temporary environment, but does not revoke provider credentials or guarantee deletion of existing provider session data. Follow corporate retention/logout requirements.

## 10. Package 2 — run agents and discovery

### 10.1 Configure a first application discovery run

The demonstrated target is a public web automation practice sandbox: <https://books.toscrape.com/>. Use it only for the intended low-volume testing purpose. For a customer application, use the authorised UAT URL and Section 11 instead.

In **Configure discovery target** (below the Agent workspace), enter:

| Field | Value for the bookstore demonstration |
|---|---|
| Target application URL | `https://books.toscrape.com/` |
| Authentication | No authentication / controlled navigation |
| Discovery mode | Bounded discovery |
| Maximum depth | 2 |
| Maximum page attempts | 10 |
| Render wait (ms) | 2000 |
| Run without displaying browser | Unchecked |
| Capture screenshots | Checked only if authorised |
| Authorise access | Read and tick after finalising the target and scope |

For simple URL accessibility, choose **Navigation check – landing page only**, depth 0, one page attempt. A multi-page run follows eligible links discovered at runtime. Depth is link distance from the entry page; page attempts are a ceiling, not a guarantee of distinct successful pages. The policy caps discovery at depth 3 and 30 page attempts per run. Avoid increasing limits simply to obtain a PASS verdict.

### 10.2 Standalone Explorer Agent (recommended first operational agent)

1. In the upper **Agent workspace**, choose the desired provider. For the live Copilot example, choose GitHub Copilot SDK, load models, select `claude-haiku-5.5` if available (or another authorised returned model), and tick the separate cloud consent checkbox.
2. Select **Explorer Agent**. Its mapped skills are `web-navigate`, `web-element-capture`, `knowledge-graph-discovery`, and `knowledge-guardrails`.
3. Configure the discovery target as in Section 10.1. Changing target settings can invalidate approval and plans; recheck them after edits.
4. Enter this in the **upper** Natural-language instruction box:

```text
Discover application pages and navigation links.
```

5. Click **Prepare agent plan**. Check the resolved mode, authorised scope, provider and model.
6. Approve the prepared agent plan and click **Approve plan and execute agent**. Confirm any required target approval. Observe Playwright navigating pages in the browser.
7. Check **Agent execution monitor**, **Agent output**, **Agent HTML report** and **Agent JSON**. The discovery report is a separate artefact from the agent report. Use the history/evidence selectors to locate the discovery run ID in the agent output.

Expected result for the bounded demonstration: the actual run records up to the configured number of pages, with discovery artefacts and advisory commentary if the selected model call succeeds. The 09:42 historical Explorer run completed with ten recorded pages and Claude Haiku 5.5 advisory output. This does not mean all application workflows were discovered or validated.

### 10.3 Standalone Reviewer Agent

The Reviewer does not execute new business tests. It reads an existing completed discovery record and independently checks saved evidence.

1. Select **Reviewer Agent** in the upper workspace.
2. Select the discovery evidence run from the dropdown (not merely the agent report ID). Use the latest intended Explorer discovery run.
3. For Copilot, choose an available review model, e.g. `claude-haiku-4.5`, and confirm cloud consent.
4. Enter:

```text
Review discovery evidence.
```

5. Prepare the plan, review the evidence reference, approve and execute.
6. Open the Agent HTML/JSON report. Verify deterministic checks and verdict separately from any LLM recommendations.

Reviewer checks include recorded authorised configuration, run identity, timestamps, page/depth limits, observed origins, page uniqueness, graph consistency, required files, screenshots where applicable, HTTP errors, unvisited links and evidence hashes. Hashes identify the files inspected; they are not a cryptographic attestation of customer authorisation. A model summary receives aggregate counts, not the full customer DOM or screenshots, and cannot override the deterministic result.

### 10.4 Pipeline Orchestrator — recommended final demonstration

The pipeline automatically runs the fixed sequence **Setup → Explorer → Reviewer** and stops before business test generation. This directly addresses the follow-up requirement. Use the same target configuration as Section 10.1.

| Upper agent workspace field | Example |
|---|---|
| AI provider | GitHub Copilot SDK |
| Model for selected agent | Claude Haiku 5.5 (if available) |
| Pipeline Reviewer model | Claude Haiku 4.5 (if available) |
| Cloud consent | Checked if authorised |
| Select agent | Pipeline Orchestrator |
| Natural-language instruction | `Discover application pages and navigation links.` |

Click **Prepare agent plan → review scope → approve plan → execute agent**. Do not click the lower manual Start discovery button for this demonstration: it bypasses the multi-agent dispatcher. The expected operational sequence is:

```mermaid
flowchart LR
    A[Prepare constrained plan] --> B[Human approval]
    B --> C[Setup readiness]
    C --> D[Explorer: Playwright]
    D --> E[Optional Copilot Explorer advice]
    E --> F[Independent deterministic Reviewer]
    F --> G[Optional separate Copilot Reviewer advice]
    G --> H[Consolidated HTML and JSON]
    H --> I[Stop before generating business tests]
```

In the 09:38 historical run, Setup and Explorer completed, ten pages were observed and both model advisory calls completed. The Reviewer verdict was PARTIAL because the configured discovery limit left links unexplored. The pipeline overall reported Partial, not Passed. The separate 09:42 Explorer-only run completed; it did not provide a standalone Reviewer verdict. These are two separate runs, not 20 unique pages of coverage.

### 10.5 All nine desktop roles: prompts, inputs and expected outputs

All roles use the upper workspace and the plan approval control. For evidence-dependent roles, select an existing appropriate discovery run first. For Setup or Executor, no target is required. For the advisory roles, do not interpret a generated recommendation as an approved test or executed action.

| Role | Example prompt | Required input | Actual output / limit |
|---|---|---|---|
| Pipeline Orchestrator | Discover application pages and navigation links. | Target URL, scope | Setup, Explorer, Reviewer stages and consolidated evidence |
| Setup Agent | Check framework readiness. | Local installed workspace | Readiness checks; browser presence is not proof of successful navigation |
| Explorer Agent | Discover application pages and navigation links. | Target URL, scope | Actual bounded navigation, page/link inventory, graph/report, optional model advice |
| Reviewer Agent | Review discovery evidence. | Saved discovery run | Deterministic PASS/PARTIAL/FAIL and optional model commentary |
| BDD Scenario Author | Draft candidate scenarios from reviewed discovery. | Saved discovery run | Candidate observations for review; no executable tests |
| Enrichment Agent | Enrich discovery observations with validation needs. | Saved discovery run | Assertion, data and traceability checklist; no invented business rules |
| Builder Agent | Prepare an automation implementation blueprint. | Saved discovery run | Blueprint, not executable Playwright specs |
| Executor Agent | Check whether business automation is ready to execute. | Local framework readiness | Readiness gate; no automatic business execution in the skeleton |
| Healer Agent | Diagnose navigation failures. | Saved discovery run including failure evidence | Recommendations, no automatic file modification or test healing |

Nine `.github/agents/*.agent.md` files and 39 `.github/skills/*/SKILL.md` definitions support IDE reuse and desktop model guidance. The desktop provider reads bounded excerpts of the selected role and its mapped skills. It does not grant unrestricted filesystem, browser, shell or MCP tools to the LLM. The local dispatcher performs authorised operations. Do not claim each skill is an independently executable service or that nine autonomous Copilot processes run together.

### 10.6 Lower discovery panel — navigation without agent pipeline

For a quick Senior Tester URL check, use **Start discovery** in the lower-left panel after approving the target. For a natural-language-only navigation plan, use the lower-right assistant: `Navigate to the application` / `Run it` for landing page, or `Discover application pages and navigation links` for bounded discovery; prepare, check scope, approve and run. The UI distinguishes this from the upper agent pipeline. To preserve a clear assessment audit trail, use the upper Explorer or Pipeline path when demonstrating agent roles.

### 10.7 Optional CLI for controlled no-login discovery

From the Package 2 root:

```powershell
npm run discover -- https://books.toscrape.com/ --authorised
npm run discover -- https://books.toscrape.com/ --authorised --discover
```

The first command checks the landing page; the second uses the bounded mode. Optional `--headless` is supported. Only run these commands after authorising the actual target. Use the GUI for custom page/depth limits and manual login. The CLI is deterministic browser discovery, not the Copilot agent pipeline.

## 11. Customer application acceptance

### 11.1 Senior Tester workflow

1. Obtain an authorised non-production URL, scope, account and network/VPN access from the customer.
2. Start with rule-based landing-page navigation and one page attempt. Confirm the page loads; a sign-in page is not proof of post-login navigation.
3. If authentication is required, select **Manual login / SSO**, leave headless unchecked, launch discovery, and complete approved login/MFA in the visible browser. During manual login normal authentication traffic is allowed. Do not perform business actions. Return to the approved application origin and click Continue in the console.
4. Review the resulting evidence, including whether the observed page is the intended authenticated application page rather than an error or login page.
5. Move to bounded discovery (depth 1–2, 5–10 attempts initially). Confirm the eligible links and evidence. Do not automate write operations or enlarge the approved scope without review.
6. If approved by customer security, enable Copilot using your organisation's account, verify model listing and inference, run Explorer or Pipeline with a non-sensitive instruction. Otherwise stay in rule-based mode.
7. Run Reviewer against the discovery record and record coverage gaps and limitations. Compare navigation evidence with the Senior Tester's manual knowledge. Obtain separate approval for any new test creation.

### 11.2 Success criteria

| Acceptance criterion | Evidence required |
|---|---|
| New application without predefined tests | Empty business test directory; actual target configured at runtime |
| Basic navigation | Actual expected page URL/HTTP/access outcome and observed UI |
| Authenticated navigation, if required | Senior Tester confirms intended post-login page with approved credentials |
| Multiple-page navigation | Distinct observed same-origin pages, eligible links and graph export |
| Governance | Approved scope and plan; limits observed; no unapproved transactions |
| Independent review | Actual Reviewer verdict and check details |
| Reproducibility | Version, model, target scope, run ID, timestamps and saved evidence |

Navigation can be blocked by network restrictions, cross-origin dependencies, JS menus without anchors, SSO conditions or site-specific behaviour. A PARTIAL result may be acceptable for the agreed bounded evaluation; it is not evidence of complete coverage. Do not present customer compatibility as verified until the Senior Tester has completed this check.

## 12. Reports and evidence

### 12.1 Package 1 files

`uat-runs/<run-id>/` contains:

| File | Content |
|---|---|
| `html/index.html` | Playwright HTML report and attachments |
| `results.json` | Machine-readable test outcomes |
| `junit.xml` | CI-compatible results |
| `artifacts/` | Screenshots/traces and videos where configured |
| `execution.log` | Approval check and actual execution output |
| `data.json` | Normalised selected test data |
| `run.json` | Run selection, timestamps, execution mode, counts and status |

Use the UI links or open the HTML report via the runtime:

```powershell
# Replace <run-id> with the actual directory name.
node output/node_modules/playwright/cli.js show-report "uat-runs/<run-id>/html"
```

### 12.2 Package 2 files

| Directory / file | Purpose |
|---|---|
| `output/discovery-runs/<discovery-id>/report.html` | Browser discovery summary |
| `.../discovery.json` | Actual pages, structural observations, links and metadata |
| `.../graph.json` | Derived navigation graph |
| `.../graph.cypher` | Neo4j-compatible export; import not automatically performed |
| `.../execution.log` | Discovery activity and errors |
| `.../screenshots/` | Optional visual evidence, only if selected and permitted |
| `output/agent-runs/<agent-id>/agent-run.json` | Agent plan, provider/model, stages, results and advisory output |
| `output/agent-runs/<agent-id>/report.html` | Agent HTML report |

Use the GUI history to select the intended run, then copy the whole corresponding directory for review. Agent run IDs and discovery run IDs are not identical. In Explorer/Pipeline output, the `discovery.id` field links to the underlying discovery report. Verify the files actually exist before citing them. For a Reviewer, the check results and graph consistency are deterministic; AI commentary is explicitly advisory. For a standalone Explorer, a null verdict is expected if no independent review has yet been run.

List recent run directories in PowerShell from the corresponding package root:

```powershell
# Package 1
Get-ChildItem .\uat-runs -Directory | Sort-Object LastWriteTime -Descending | Select-Object -First 5 Name,LastWriteTime
# Package 2
Get-ChildItem .\output\discovery-runs -Directory | Sort-Object LastWriteTime -Descending | Select-Object -First 5 Name,LastWriteTime
Get-ChildItem .\output\agent-runs -Directory | Sort-Object LastWriteTime -Descending | Select-Object -First 5 Name,LastWriteTime
```

### 12.3 Interpret outcomes correctly

- **Completed (Explorer):** the discovery operation ended within its approved scope. It does not establish complete business or navigation coverage.
- **PASS (Reviewer):** the implemented evidence checks met the pass conditions; it is not product-wide UAT sign-off.
- **PARTIAL (Reviewer/Pipeline):** evidence or coverage is incomplete, e.g. page limits or unvisited links; examine deterministic checks and errors. Do not replace this status with PASS.
- **FAIL / Blocked / Cancelled:** investigate the recorded failure or incomplete operation and rerun after correcting the legitimate cause.
- **Advisory only (Copilot):** a model response was received and validated structurally. It cannot independently verify business workflows from aggregate counts.

### 12.4 Evidence handover

Capture actual screenshots of the UAT result, natural-language plan and completed run if performed, model list, agent selection, discovery target settings, Explorer output, Reviewer result and pipeline stages. Preserve the original numbers and statuses. Redact private target data, local session URLs, paths where confidential, OAuth links, tokens and credentials. Do not distribute `uat-launch.log`, console session-bearing URLs, `.env`, `.copilot` state, dependency caches or unauthorised reports. Use approved secure transfer. Do not commit raw customer evidence to a public repository.

## 13. Troubleshooting

### 13.1 Setup, application and browser

| Symptom | Recommended corrective action |
|---|---|
| `node` or `npm` not recognised | Install approved Node.js 22.13+ x64, reopen PowerShell, verify PATH |
| npm PowerShell script blocked | Use `npm.cmd` / `npx.cmd`; follow IT policy |
| npm registry or Chromium download fails | Check proxy/approved network and package registry, ask IT; do not disable TLS checks |
| EXE restricted by policy | Ask IT to approve the unsigned launcher or use its provided `.cmd` start script |
| Neo4j connection fails | Start the dedicated DB, check local URI/account/database, run graph ping; never expose password |
| Stale approval | Restore verified unchanged source or repeat graph discovery and human review; never alter hashes manually |
| Playwright CLI not recognised | Check `playwright-cli --help`; install approved `@playwright/cli` and follow CLI browser setup |
| Browser navigation blocked by administrator | Ask IT to verify permitted target/loopback access; no policy bypass |
| UAT test data rejected | Use defaults or correct the documented fields, ranges and CSV format |
| Prepare agent plan disabled | Select a ready provider/model, required target or evidence, and ensure no active run; check consent and approval |
| UAT run button disabled | Select valid tests/data and tick database reset approval |
| Discovery returns one page only | Check mode is Bounded discovery, page/depth limits and presence of eligible same-origin links |
| Reviewer is Partial | Inspect unvisited links, HTTP errors and other checks; do not force a PASS |
| Console already running | Close via Close console; avoid multiple runs on shared state |

### 13.2 Resolve Package 1 port 3000 conflict

If the error is `http://127.0.0.1:3000/health is already used`, the UAT runner has not started the tests. Close the other lab's terminal with Ctrl+C if possible. Otherwise identify the owner first:

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen | Select-Object LocalAddress,OwningProcess
# Replace 12345 with the actual observed process ID (not an example number).
$labPid = 12345
Get-CimInstance Win32_Process -Filter "ProcessId = $labPid" | Select-Object Name,CommandLine
```

Only if you confirm it is your own disposable synthetic inventory process and safe to stop:

```powershell
Stop-Process -Id $labPid
Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
```

Restart Package 1 and rerun. Do **not** set `reuseExistingServer: true` for UAT execution; server isolation is intentional. Never kill an unknown or shared production process.

### 13.3 Copilot-specific issues and known fixes

| Error or behaviour | Action |
|---|---|
| `Copilot SDK unavailable` | Verify pinned installation and corrected provider; run a physical diagnostic file |
| `ERR_INVALID_ARG_VALUE` / Received `[eval]` | Avoid `node -e` for SDK imports; use `node .\providers\diagnose.cjs` |
| Empty mode requires `baseDirectory` or `sessionFs` | Apply final hotfix in Section 9.1; retain empty mode and explicit runtime base directory |
| SDK started but `authenticated: false` | Follow Section 9.4, approved CLI/gh credentials, same-shell launch |
| `gh` not recognised after installation | Refresh by reopening PowerShell or append verified GitHub CLI installation directory |
| npm `EPERM` cleanup warning while CLI works | Avoid repeated reinstall; close any process locking the old binary and ask IT if necessary |
| Models listed but plan fails | Run the live inference diagnostic; inspect stage, session or JSON parsing failure |
| `Invalid Copilot JSON output` | Ensure final JSON hotfix installed; use a supported model returned by the account and bounded non-sensitive prompt |
| `Copilot request timed out` | Check connection, model/service availability and provider timing; no unlimited retries; use explicit alternative provider if approved |
| Generic `Copilot request failed` in GUI | `providers/worker.cjs` intentionally masks the underlying error; direct diagnostics show stages without changing permissions |

The original user successfully resolved module import, empty-mode persistence, SDK authentication and JSON formatting issues on Windows. The companion hotfix is the tested provider replacement, not a reason to weaken permissions or change to unrestricted agent mode. The original worker timeout is 90 seconds; the provider's bounded request retry may still hit that outer deadline. If it does, inspect timing and requalify any engineering change instead of relaxing safeguards silently.

### 13.4 Diagnostic scripts (also supplied in the support ZIP)

If the companion files are unavailable, save the following exactly as `providers/diagnose.cjs`:

```javascript
'use strict';
const copilot = require('./copilot.cjs');
(async () => {
  try {
    console.log('Node:', process.version, process.platform, process.arch);
    const result = await copilot.status();
    console.log(JSON.stringify(result, null, 2));
    if (!result.authenticated || !result.models.length) process.exitCode = 1;
  } catch (error) {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  }
})();
```

Save the following as `providers/diagnose-inference.cjs`:

```javascript
'use strict';
const copilot = require('./copilot.cjs');
(async () => {
  try {
    const result = await copilot.status();
    if (!result.authenticated) throw Error('SDK authentication unavailable.');
    const model = process.argv[2] || 'claude-haiku-4.5';
    if (!result.models.some(m => m.id === model)) throw Error('Choose a model returned by diagnose.cjs.');
    const response = await copilot.ask({
      agent: {
        id: 'pipeline', name: 'Pipeline Orchestrator',
        file: 'pipeline-orchestrator',
        skills: ['knowledge-pipeline-plan', 'knowledge-quality-gates', 'knowledge-guardrails']
      },
      model, prompt: 'Discover application pages and navigation links.', kind: 'plan'
    });
    console.log(JSON.stringify(response, null, 2));
    if (response?.mode !== 'discover' || Object.keys(response).length !== 1) {
      throw Error('Expected discover classification; do not override a rejection.');
    }
    console.log('SUCCESS: live inference returned a valid discovery plan.');
  } catch (error) {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  }
})();
```

Run these only with authorisation to send the bundled role/skill excerpts and sample instruction to Copilot. Do not use confidential content or enable raw response debugging for customer evidence. If using the hotfix's opt-in debug preview for the synthetic sandbox, set `$env:COPILOT_DEBUG_RESPONSE = '1'` temporarily and remove it afterwards with `Remove-Item Env:COPILOT_DEBUG_RESPONSE -ErrorAction SilentlyContinue`. Redact diagnostic logs before sharing. The supplied diagnostics are syntax-checked helper scripts; actual account-dependent results must be verified locally.

## 14. Assessment acceptance checklist

### A — Original source-to-test assessment

- [ ] Approved isolated lab, Node.js and Playwright runtime installed.
- [ ] Neo4j instance reachable for fresh discovery; dedicated test credentials configured locally.
- [ ] Copilot IDE custom agents visible, relevant skills available, no broad tool permissions.
- [ ] Fresh discovery used only source manifest, not previous scenarios/tests or reference suite.
- [ ] Actual graph validated, ingested and retrieved from Neo4j with receipts.
- [ ] Gherkin and source/graph trace reviewed; business assertions explicitly approved.
- [ ] Live Explorer locator evidence, reviewed generated TypeScript and execution reports available.
- [ ] Actual UI and SQL results inspected; historical numbers distinguished from new ones.

### B — Package 1: UAT business user

- [ ] Windows launcher opens after setup.
- [ ] All eight generated tests are selectable; custom selection works.
- [ ] JSON and CSV data templates accepted; invalid input rejected.
- [ ] Reset/execute approval required; no real database configured.
- [ ] Complete manual test run, actual outcomes and report saved.
- [ ] Natural-language plan correctly selects approved cases; complete a separate `Run it` run and capture actual results.
- [ ] Report history opens; evidence copied; console closed.

### C — Package 2: Senior Tester

- [ ] Base installation and rule-based navigation work.
- [ ] No predefined executable business test files exist in `tests/generated/`.
- [ ] Final Copilot hotfix applied before SDK verification, if cloud mode is authorised.
- [ ] Actual model list and live inference succeed with own account.
- [ ] Explorer completes a bounded run and saves evidence.
- [ ] Standalone Reviewer checks the selected actual discovery run.
- [ ] Pipeline executes Setup → Explorer → Reviewer; actual model IDs and verdict preserved.
- [ ] Customer UAT URL validated by Senior Tester; authenticated navigation reviewed where needed.
- [ ] No automatic business test generation/execution or unapproved writes occurred.

### D — Final handover

- [ ] Corrected Package 2 provider included in the actual distribution, or hotfix supplied and clearly required.
- [ ] Versioned packages, guide and support files match the release being evaluated.
- [ ] Clean installation tested; post-hotfix self-checks and live acceptance recorded separately.
- [ ] Customer security/retention approvals documented, credentials and private URLs excluded.
- [ ] Actual evidence, final presentation and remaining limitations shared.

## 15. Known limitations and security

- Package 1 supports JSON and Excel-compatible CSV, not native XLSX. Its data model is intentionally limited to three parameters and approved synthetic scenarios.
- Package 1 default natural-language mode is a rule-based interpreter. Successful plan generation and successful natural-language test execution are distinct milestones. The documented Windows 8/8 evidence is manual.
- Package 2 is bounded structural navigation, not exhaustive business-flow reconstruction. Same-origin anchor traversal does not automatically click menu buttons, submit forms, conduct business transactions or discover every JavaScript-driven route.
- Package 2 does not generate or execute new business tests automatically; advisory BDD/Enrichment/Builder outputs need separate engineering and approval. The Executor is a readiness gate.
- Copilot model reasoning is constrained to approved instruction text, role/skill excerpts and aggregate facts. Never include sensitive information in prompts. Raw customer DOM, credentials and screenshots are not intended model inputs in this workflow. Provider and SDK retention/billing policies still apply.
- Empty-mode runtime and denied tool permissions reduce risk but are not a formal sandbox or proof of isolation. The demonstrated Copilot home configuration is single-user. Obtain dedicated storage, credential and network isolation for multi-user deployment.
- Package 2 exports graph JSON and Neo4j-compatible Cypher; live Neo4j import remains unverified. It is different from the original source-fact Neo4j integration.
- Copilot SDK preview compatibility and account-specific model availability can change; the demonstrated version was pinned. The EXEs are unsigned launchers requiring Node.js and installed dependencies, not self-contained installers.
- 25/25 baseline internal checks and 9/9 hotfix mock checks are not live customer acceptance evidence. Customer application compatibility, complete navigation coverage, live local Ollama use, standalone validation of other advisory roles and clean patched release qualification remain pending.

## 16. References and handover

### 16.1 Supplied assessment artefacts

| File | Purpose |
|---|---|
| `AgenticAI-QA-UAT-Console.zip` | Package 1 — approved local lab and UAT console |
| `AgenticAI-QA-Multi-Agent-v4.0.zip` | Package 2 — original v4.0 skeleton; apply provider hotfix |
| `AgenticAI_QA_Complete_User_Guide.md` | This consolidated guide |
| `AgenticAI_QA_Guide_Support.zip` | Guide, final Copilot provider hotfix, helper diagnostics, example screenshots |
| `AgenticAI_QA_Automation_Framework_Datamatics_Final_Assessment.pptx` / `.pdf` | Executive and technical assessment presentation |

Provider hotfix SHA-256 (for file integrity verification): `9b9f7fc65d2f500406823d84a4c15f9f657f68e6690046bdd6cda729f7e29b6d`.

The support bundle is not a replacement for either framework ZIP and does not contain dependencies, credentials or a rebuilt EXE. Extract its contents to the guide-support directory as instructed. Keep the Markdown file beside the `screenshots/` directory if you want to view the example screenshots below (the support ZIP has this layout).

### 16.2 Source references used to prepare this guide

- Original assessment archive: `assessment/README.md`, `package.json`, `scripts/setup.js`, `scripts/knowledge-graph.js`, generated scenario and test paths, historical executor batch report.
- Package 1: `Setup-UAT.cmd`, `UAT_USER_GUIDE.md`, `UAT_TECHNICAL_GUIDE.md`, test data templates and Playwright configuration.
- Package 2: `README.md`, `APPLICATION_DISCOVERY_GUIDE.md`, `TECHNICAL_ARCHITECTURE.md`, `VALIDATION.md`, `Setup-Multi-Agent.cmd`, `Setup-Copilot.cmd`, `discovery/agents.cjs`, `discovery/cli.cjs`, `providers/index.cjs`, `providers/worker.cjs` and the final `copilot-json-fix.cjs`.
- Actual user-provided Windows execution screenshots and Explorer report, 5 December 2026.
- External setup references (verify organisation-approved versions before installing):
  - [Node.js](https://nodejs.org/)
  - [VS Code](https://code.visualstudio.com/)
  - [Neo4j Desktop](https://neo4j.com/download/)
  - [Playwright installation](https://playwright.dev/docs/intro)
  - [GitHub Copilot CLI installation](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/install-copilot-cli)
  - [Copilot CLI authentication](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/authenticate-copilot-cli)
  - [GitHub Copilot SDK authentication](https://docs.github.com/en/copilot/how-tos/copilot-sdk/auth/authenticate)
  - [Microsoft Copilot SDK](https://github.com/microsoft/copilot-sdk) and [runtime isolation options](https://github.com/microsoft/copilot-sdk/blob/main/docs/setup/multi-tenancy.md)
  - [GitHub CLI](https://cli.github.com/)
  - [Ollama](https://ollama.com/)

### 16.3 Example screenshots (optional companion bundle)

The screenshots are actual historical execution evidence, not mockups. Paths below work when viewing the guide extracted from the support bundle. The standalone Markdown remains usable without them.

**Package 1 — Windows manual test run (8/8 passed)**

![Actual UAT execution result on 5 December 2026](screenshots/01-uat-eight-tests-passed.png)

**Package 1 — Natural-language plan (eight cases selected)**

![Actual prepared natural-language plan, not a completed execution](screenshots/02-uat-natural-language-plan.png)

**Package 2 — Copilot model catalogue (16 available)**

![Actual Copilot connection and model selection](screenshots/03-copilot-model-catalogue.png)

**Package 2 — Pipeline Orchestrator (PARTIAL coverage verdict)**

![Actual pipeline run showing completed discovery and Copilot advisory stages](screenshots/04-pipeline-execution.png)

**Package 2 — Standalone Explorer (Completed, 10 pages)**

![Actual Explorer Agent run with report access](screenshots/05-explorer-execution.png)

---

**Final assessment statement:** The original source-to-test workflow and the two follow-up packages demonstrate an evidence-driven approach to reusable AI-assisted QA engineering. The historical Windows and Copilot runs establish practical feasibility. The Senior Tester should independently verify the supplied release, actual customer application navigation and the agreed acceptance scope before customer deployment.
