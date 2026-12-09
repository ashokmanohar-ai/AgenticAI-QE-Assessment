# Reviewer runbook — inventory assessment

**Status:** implementation package / skeleton, not a signed-off live agentic execution. Original 9 agents and 37 skills retained, 2 skills added. No new agent, MCP server, Docker or separate DB server needed. The uploaded framework did not contain its generated runtime; this ZIP includes a minimal replacement runtime for the local web assessment, not the full original installer product. The application source is unchanged. Original unrelated run logs, intermediate script output and VFS booking examples were removed from the reviewer package; retained SauceDemo examples are not inputs to this assessment.

## 1. One-time setup (Windows PowerShell, open AgenticAI as VS Code workspace)

Use Node 22.13+ (22 LTS recommended), npm, GitHub Copilot Chat with custom agents and terminal/subagent tools, and Neo4j Desktop. An internet connection is needed for npm and browser download. Use a dedicated synthetic local environment, not production. Run from the ZIP's `AgenticAI` folder:

```powershell
npm install
npm run app:install
npm run setup
Copy-Item .env.example .env
# output/.env is created by setup; if not, Copy-Item output/.env.example output/.env
playwright-cli --help
npm --prefix output exec -- playwright --version
npm run check:offline
```

`npm run setup` installs output dependencies, Chromium and Playwright CLI (global). If CLI install fails, run `npm install -g @playwright/cli`, ensure it is on PATH, and use its help. It may require its own browser install per `playwright-cli --help` / official CLI instructions. No npm lock files were available or generated offline; after successful installation retain the generated lock files and switch CI installs to `npm ci` for reproducibility. Use VS Code terminal `npm.cmd` / `npx.cmd` if PowerShell script execution is blocked. Linux/macOS: use `cp .env.example .env` instead of Copy-Item.

In Neo4j Desktop use your running instance `InventoryKnowledgeGraph`. Verify a database is available in Query (`RETURN 1 AS connection_test;`). Edit root `.env` with your own Neo4j URI (screenshot shows `neo4j://127.0.0.1:7687`), username, password and database name. Do not share `.env`. Execute:

```powershell
npm run graph -- ping
```

Sign in to GitHub Copilot in VS Code with your own account. Copilot authorization is managed by the IDE, not an LLM API key in this repository. The fixed model was removed from each existing agent to allow your available selected model; use a capable coding/reasoning model and confirm custom agents/tool names resolve in your IDE. Keep MCP tools disabled for this assessment; legacy Jira/ADO/Figma modes are retained only for other workflows. Allow subagents if supported; otherwise use manual handoff below. Never give agents approval to install packages or read secrets automatically.

## 2. Start the application

In a separate terminal at repository root:

```powershell
npm run app:start
```

Open http://127.0.0.1:3000. The synthetic demo login is `demo` / `demo-password` (output/.env.example). The database is `applications/react-inventory-lab/data/inventory.db`. Keep this default path and origin, do not override via app `.env` or DB_PATH. `node scripts/reset-inventory.js` resets ONLY the bundled lab database. Do not use simultaneous browser/execution sessions against it. The Playwright runner can also start the server itself if it is not running; in CI it owns the server.

## 3. Zero-documentation discovery (live Copilot required)

Do not supply an existing test file, the application README, the reference suite, this runbook's examples, or an existing scenario as source input. Select **BDD Scenario Author** in Copilot Chat and paste:

> Execute repository discovery mode for applications/react-inventory-lab. Load .github/skills/knowledge-graph-discovery/SKILL.md. Use only manifest-listed application source. Ingest facts into my running Neo4j instance, retrieve them from Neo4j, generate 5–10 plain Gherkin scenarios with SQL business assertions and graph trace, and STOP for human approval. Do not read the reference suite or use MCP.

The agent runs `npm run graph -- scan`, writes `output/discovery/graph.json` with source references, calls `validate`, `ingest`, `query`, then authors the Gherkin from `context.json`. No scenario is pre-populated for this live path. The graph is scoped by repository revision and graph hash; no destructive Cypher. Show graph in Neo4j Query:

```cypher
MATCH (r:QEGraph)-[:HAS_FACT]->(n:QEFact)
RETURN r.scope, n.kind, count(*) ORDER BY r.scope, n.kind;
```

For a visual graph, copy the exact `scope` from `output/discovery/ingestion.json` into the parameter in Neo4j Query (or use `:param scope => '...'` where supported):

```cypher
MATCH (a:QEFact {scope:$scope})-[r]->(b:QEFact {scope:$scope})
RETURN a,r,b LIMIT 100;
```

Review `context.json`, `trace.json`, and `scenarios/web/inventory/featurefiles/inventory-discovered.feature`. Check actual graph/source evidence, correct business expectations (implementation is not a BRD), 5–10 independent test cases and expected DB effects, order ID correlation, and no hardcoded secrets. Then **YOU**, not the agent, run:

```powershell
npm run graph -- validate-scenarios
npm run graph -- approve --reviewed
npm run graph -- check-approval
```

This approval is bound to source, feature, retrieved context and trace hashes. It is a local review gate, not an authorization system. Re-run discovery and reapprove after changes. Do not manually write or fake context/receipts. If an old generated scenario exists, archive only its generated inventory outputs outside the repo before rerunning discovery; never overwrite team-owned core or existing unrelated scenarios.

## 4. Existing agentic pipeline

Select **Pipeline Orchestrator** and paste:

> Execute the approved repository-generated scenarios/web/inventory/featurefiles/inventory-discovered.feature, type=web, folder=inventory, scenario=inventory-discovered. Verify graph approval, delegate Enrichment → Explorer (Playwright CLI only, live) → Builder → Executor → Reviewer; use db-validation skill, reset after exploration, preserve scenario IDs and SQL assertions. Stop for approval before any locator healing. Produce the existing pipeline summary and actual Playwright report. Do not use the reference suite, do not fabricate evidence, and never mark approved on failures.

If IDE subagent delegation is unavailable, select each existing custom agent in this order, using the same scenario/type/folder and the previous output path. Explicitly ask it to load the db-validation skill and run its normal gates. Enrichment reads approved .feature; Explorer reads generated `scenarios/web/inventory/inventory-discovered.md`; Builder reads `.enriched.md`; Executor runs exact `output/tests/web/inventory/inventory-discovered.spec.ts`; Reviewer reads actual test results; Healer only on approved evidence-backed locator-only change. If any stage is incomplete, stop and report it rather than replacing it manually. All generated outputs must be produced locally by agents. The Explorer must obtain live locator evidence, not use source-derived selectors. Reset after exploration before formal execution.

## 5. Deterministic run and reports

After Builder has created the approved generated spec:

```powershell
npm run graph -- check-approval
node scripts/reset-inventory.js
npm run test:generated
npm run report
```

The configured reports include HTML, JSON, JUnit, screenshots, trace/video on failures. Use `test.describe()` grouping by business feature. SQL helper attaches expected/actual/parameters as JSON even on mismatch; no secrets or production data. Review `output/playwright-report/index.html`, `output/test-results/results.json`, `junit.xml`, and `output/reports/inventory/` pipeline reports. The HTML report is the dashboard; no separate React dashboard is needed. Actual totals must come from execution, not illustrative slides. Reuse existing metrics/scripts for agent timing and usage only where genuinely available.

Optional smoke before or after discovery: `npm run test:reference` (eight **hand-authored** reference checks). This suite is clearly separate in `output/tests/reference/`; it cannot demonstrate AI generation or CLI discovery. Run it only separately and reset after. No generated test suite is shipped, because a live Copilot and Neo4j run is required to generate it. `npm run test:generated` will fail until the agent creates it.

## 6. Azure DevOps

Create a YAML pipeline from `azure-pipelines.yml`. Default parameter `generated` requires checked-in **reviewed** generated spec, pages, locators and data; run discovery locally with Copilot, approve, review generated code and commit only non-secret artifacts. `reference` runs the separate hand-authored suite for infrastructure smoke. CI does not need Neo4j or Copilot; it executes deterministic browser regression + SQLite, publishes JUnit and HTML/evidence and fails if tests fail. Do not commit credentials, live reports or runtime auth state. CI YAML has not been run on a hosted agent.

## 7. Verification status and handover

| Check | Status |
|---|---|
| Source scan and graph validation rejects bad source refs / relationship type | Offline verified |
| Real local backend/SQLite login, stock 10 → 8, actual order row, rejection leaves stock unchanged | Offline verified (API, not browser) |
| Live Neo4j authentication/ingestion/retrieval | Requires reviewer machine |
| Copilot scenario generation / human approval | Requires reviewer machine |
| Playwright CLI exploration, Builder output, UI execution, healing and dashboard | Requires reviewer machine |
| ADO execution | YAML provided, not executed |

See `assessment/offline-test-results.txt`, `assessment/sql-utility-results.txt` and `assessment/typescript-syntax-results.txt` for real offline output. The SQL utility was also tested against the actual lab DB, with a stub attachment object (not Playwright); TypeScript syntax transpilation passed, not full type checking. No fabricated live graph, scenario, browser screenshot or report included. The npm registry was inaccessible in the authoring environment; dependencies/browser install and full TypeScript type checking could not be performed. The supplied runtime is a minimal compatibility implementation and may require adjustments for generated code beyond this assessment scope.

Official references: [Neo4j JavaScript driver](https://neo4j.com/docs/javascript-manual/current/connect/), [Playwright reporters](https://playwright.dev/docs/test-reporters), [Copilot custom agents](https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/use-copilot-agents/use-custom-agents), [Playwright CI](https://playwright.dev/docs/ci-intro).
