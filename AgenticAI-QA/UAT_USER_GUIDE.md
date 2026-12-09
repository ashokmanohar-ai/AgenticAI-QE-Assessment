> Release v1.2: select the Test Plan suite, review its mapped data, and inspect the Test Result Dashboard. Export final result summary JSON for import into Multi-Agent v4.1. The dashboard is primary; technical evidence is available separately.

# AgenticAI QA — UAT Business User Guide

**Version:** 1.3 | **Target:** Windows 10/11 x64 | **Environment:** local synthetic inventory lab only

## 1. Purpose

The UAT Execution Console runs only scenarios present in the currently approved feature and trace. Before showing the selector, it validates the graph approval receipt and asks Playwright to collect the generated tests. The console maps the approved scenario IDs and titles to the collected tests in the real generated spec; it does not invent per-scenario spec filenames. This remains a local assessment MVP, not a production UAT service.

## 2. First-time setup

1. Extract the complete ZIP to a writable folder; do not run from inside a ZIP or move the EXE separately.
2. Install Node.js 22 LTS (22.13 or later) and ensure `node` and `npm` are on PATH.
3. Ensure Edge or Chrome is available, or run the setup script to install the configured Playwright browser. Follow corporate security policy.
4. Run `Setup-UAT.cmd` and wait for `Setup complete`.
5. Close other inventory lab/test sessions, then launch `AgenticAI-QA.exe` or `Start-UAT.cmd`. For troubleshooting, use the console script to see terminal output.

Neo4j and Copilot are not needed for repeat execution of already-generated, approved tests. Fresh discovery, trace generation, review and explicit approval are a separate architect workflow.

## 3. Run approved scenarios

1. On startup, the console validates graph approval and live-collects the generated Playwright tests. If the approval is stale, a scenario is missing, or the collected IDs/titles do not match, the catalog fails closed.
2. Choose a derived suite or select individual checkboxes to create a custom selection. The suite list is based on the currently approved feature; it is not a fixed eight-case catalog.
3. Review the generated scenario data shown in the preview. JSON and Excel-compatible CSV templates are available. Uploads are accepted only when every supplied value matches the generated scenario data; business inputs and expected results are intentionally immutable in UAT. This prevents a test from being weakened or a displayed override from being ignored.
4. Optionally select **Show the browser during execution**.
5. Read and tick the approval checkbox. Every test resets only the bundled synthetic SQLite database; never run against real or shared production data.
6. Select **Run selected tests**. The runner performs the graph gate and Playwright collection again, then runs the matching tags from the real collected spec. Evidence is stored automatically.

Manual execution and natural-language plans both require this explicit human approval. The optional local model can suggest only currently approved suite IDs; it cannot execute commands or change test data.

## 4. Data and assertions

The default template is copied from `output/test-data/web/inventory/inventory-discovered.json`, which is the data source loaded by the generated spec. Data uploads are validation inputs, not assertion overrides: unknown fields, changed product IDs, quantities, expected values, malformed CSV/JSON and files larger than 32 KB are rejected. Partial uploads are allowed only when each supplied field matches the corresponding approved value. The run snapshot records the complete generated scenario data actually consumed by the test. Demo credentials and the local database path are controlled by the runner, not the uploaded file.

CSV uses a `key,value` header and dotted JSON paths such as `scenarios.TC-002.quantity`. Excel users should save as UTF-8 CSV; native `.xlsx` is not supported.

## 5. Natural-language planning

Type a request in **AI execution assistant**, select **Prepare execution plan**, review the selected IDs, then tick approval and choose **Approve plan and run**.

Examples:

- `Run it` — uses the current selection.
- `Run all approved scenarios` — selects the full current approved feature.
- `Run TC-003` — selects that approved ID only.
- `Run orders` — selects the currently approved scenarios whose titles match the derived order group.

The default planner is a constrained rule-based intent mapper. An optional Ollama model runs locally and is not required for normal use. Model output is validated against the current catalog and still requires human approval.

## 6. Results and evidence

Each run is isolated under `uat-runs/<run-id>/` and retains Playwright HTML, JSON and JUnit reports when produced, artifacts, an execution log, the canonical data snapshot and run metadata. **Run history** reopens prior runs. Do not share the private console session URL or launcher log.

Dashboard outcomes are independent: **Passed**, **Failed**, **Skipped**, **Flaky** and **Blocked**. A Playwright `test.fixme` guard is reported as **Blocked**, not as a pass or an ordinary skipped test. A run with any blocked, skipped, flaky or missing result is not reported as Passed. `Incomplete` means the selected run did not produce a complete all-passing result; inspect the per-case table and technical evidence. `Blocked` also covers approval or prerequisite failures that prevent execution.

## 7. Troubleshooting

| Symptom | Action |
|---|---|
| Approval stale or catalog unavailable | Ask the QA architect to repeat discovery/review and explicit approval. Do not edit the receipt. |
| Collected tests do not match approved IDs/titles | Stop and ask the QA owner to review generated artifacts. Do not run stale tests. |
| Browser blocked by administrator | Ask IT to verify loopback application navigation; do not disable policy. |
| Node/browser/dependencies missing | Run `Setup-UAT.cmd` and follow the reported prerequisite guidance. |
| Invalid data file | Use the downloaded template and keep every value unchanged, or select suite defaults. |
| Run is Incomplete or Blocked | Inspect the per-case results, execution log and Playwright report. Do not describe it as a pass. |
| Console does not open | Run `Start-UAT.cmd` and inspect its terminal output. |

## 8. Scope boundaries

The console does not alter approved feature/trace/receipt files, generated assertions, SQL, expected values, locator primaries or `test.fixme` guards. It is limited to the approved local inventory scenario and bundled synthetic database. New scenarios require the normal source discovery, review and explicit approval workflow before they can appear in the console.
