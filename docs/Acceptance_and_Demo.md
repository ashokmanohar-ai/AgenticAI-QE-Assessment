# Acceptance checklist and presentation sequence
**Datamatics | Automation Test Architect | 8 December 2026**

## Traceability and release gates

| ID | Preeti's request / quality gate | Implementation | Evidence / acceptance |
|---|---|---|---|
| R01 | Test Plan instead of top-level Test Suite | UAT Inventory acceptance test plan; Multi-Agent Application discovery and readiness plan | Verify both labels in Windows GUI |
| R02 | Multiple suites in dropdown | UAT six named suites and custom; Multi-Agent two bounded discovery scopes | Verify selection counts and discovery limits |
| R03 | Test data per suite | Server catalog maps complete validated synthetic data; partial upload inherits suite defaults; selection clears approval | UAT unit checks passed; Windows demo pending |
| R04 | Dashboard instead of HTML | UAT primary result dashboard, run history, per-case outcomes, links collapsed under technical evidence | Run all eight; verify actual results, no HTML needed |
| R05 | Complete Agentic AI dashboard tab | Separate tab shows discovery and agent history, plus optional imported UAT summaries | Run local authorised discovery, verify counts; export/import UAT result |
| R06 | New project setup document | Setup guide with paths, graph, model, approval, execution and troubleshooting | Follow from fresh extract on another authorised workstation |
| R07 | Tools and cost classification | Prerequisite table, official pricing/licensing links and entitlement checks | Verify local organisation entitlements |
| R08 | Management-ready PPT | New presentation with architecture, delivery, governance and evidence status | Present in the stated order |
| R09 | Explain each tab in recording | Script below | Record only after verifying actual runs |
| R10 | Clean installation, regression | 37 automated checks; original approval valid | Full Windows acceptance and live provider/graph checks outstanding |

## Windows acceptance (record each outcome with real run ID)

- [ ] Extract a fresh copy; install approved Node.js 22.13+ and npm, then run `Setup-UAT.cmd` and `Setup-Multi-Agent.cmd`. No secrets or preinstalled dependencies in release ZIP.
- [ ] Open UAT via `Start-UAT.cmd`; select All generated tests (8), Authentication (2), Catalogue/search (2), Orders (5), Negative (4), Smoke (2), and a custom selection. Check displayed counts and data defaults; switching suites or data requires reapproval.
- [ ] Upload valid partial JSON and CSV; invalid file or quantity must disable execution. Test suite data download and preview. Verify no unrelated data can be supplied.
- [ ] Execute the approved eight cases; capture actual status, duration, case outcomes and underlying SQL assertion evidence. Do not reuse earlier results as current evidence. If failure, diagnose and retest; record blocked/incomplete truthfully.
- [ ] Prepare natural-language instruction `Run negative tests`; verify proposed IDs, suite data and mandatory approval; execute only approved cases. Compare results with manual selection.
- [ ] Open run history, view completed dashboard and export result summary. Open multi-agent dashboard and import the exported JSON; confirm totals match, duplicate run ID is not double-counted, invalid summary is rejected, clear button works. Refresh resets imports by design.
- [ ] Open multi-agent Configuration & Execution; select landing-page scope, then bounded discovery; verify limits. Use approved non-production URL and rule-based provider. Review history and actual pages, not business passes.
- [ ] Configure Copilot account and exact SDK; verify model listing and a controlled inference, then run Explorer and Pipeline; review stage outcomes and evidence. No credential or raw customer data in model prompts. Record model and run ID.
- [ ] For fresh source discovery, run Neo4j ping, scan, author/validate graph, ingest/query, scenario trace and human approval; ensure no reuse of old receipts as new evidence. Verify graph and business review before automation generation.
- [ ] Confirm no secrets, customer evidence or runtime files in distributed archive; share only reviewed run evidence separately. Obtain customer authorisation before testing another application.

## Demonstration video script (approximately 7–9 minutes, do not claim completion unless actual)

**Opening — 45 sec.** “The challenge is to produce evidence-backed tests during a migration without existing BRDs or test cases. This solution separates source-grounded test generation, approved business execution, and application-independent discovery.”

**Prerequisites and costs — 60 sec.** Show Node and npm versions, Neo4j local database and GitHub Copilot entitlement. Explain free/open-source components versus organisation-approved cloud/enterprise licensing. Show a fresh C-drive extraction; no tokens or passwords on screen.

**Knowledge graph — 75 sec.** Explain source manifest, facts and relationships, validation, Neo4j ingest and retrieval, Gherkin trace and human approval. Open the graph and approved trace if verified. Explain source behaviour is not necessarily a correct business requirement. Show the graph ping and actual receipts when available.

**Configuration — 60 sec.** Open UAT Test Plan. Switch from all tests to negative and catalogue; show mapped data changing, and how an upload is validated. Explain approved case IDs and data constraints. Return to all tests and reapprove.

**Execution — 60 sec.** Launch the approved run. If execution takes longer, record a separate actual completed run segment, clearly showing its run ID and time. Explain selected vs reported, passed, failed, skipped and flaky; inspect an outcome in the dashboard. Do not imply historical evidence was just generated.

**AI execution assistant — 60 sec.** Enter `Run negative tests`. Review plan, data and approval, then execute. Explain the default rule-based planner and optional local model; no arbitrary shell execution. Export the summary after an actual final run.

**Multi-agent console — 90 sec.** Show authorised target, Test Plan/discovery scope, provider/model, selected Explorer or Pipeline, explicit consent and human approval. Demonstrate navigation on an approved sandbox; explain nine defined roles and 39 skills are role/skill definitions, not nine autonomous unrestricted processes. Open Test Result Dashboard, show real discovery and agent outcomes, then import the UAT summary. Explain the distinction between discovery completion and business tests.

**Close — 30 sec.** Show technical evidence available for QA, explain current limitations and customer acceptance steps. “This is a reusable, governed release candidate. It supports controlled discovery and approved regression; new customer tests require evidence, engineering and approval.”

## Evidence matrix

| Evidence | Current status |
|---|---|
| Original approval check | Valid for eight scenarios (current check) |
| UAT automated console checks | 9/9 passed (current; includes HTTP/mocks/data contracts) |
| Multi-agent automated checks | 26/26 passed (current; includes browser/SDK mocks and summary contract) |
| Original offline checks | 2/2 passed (current) |
| Original 5 December assessment results | Historical: 8/8 automated scenarios and 17/17 SQL assertions reported in earlier assessment; separate from current run |
| Browser UI smoke | Blocked by administrator policy on local browser navigation in this environment |
| Fresh Windows, real browser UAT, Copilot, Neo4j, customer URL | Pending; do not mark passed |
