# AgenticAI QA — UAT Technical Implementation and Handover

## Scope

The UAT console is a local presentation and execution layer for the approved inventory assessment. It does not replace discovery/generation, edit approved artifacts, heal tests, or claim that UAT changes make scenario assertions pass. The Windows Go launcher starts the adjacent Node server; its source and EXE are unchanged by this work.

## Runtime flow

```mermaid
flowchart TD
  U[UAT business owner] --> H[Local browser console]
  H --> N[Loopback Node server and session]
  N --> F[Read approved feature, trace and receipt]
  F --> G[Graph approval command]
  G --> C[Playwright collection-only preflight]
  C --> M[Map approved IDs and titles to actual spec tags]
  M --> A[Human execution approval]
  A --> G2[Recheck graph approval]
  G2 --> C2[Repeat Playwright collection preflight]
  C2 --> E[Run selected tags from collected spec]
  E --> R[Bundled local inventory lab and synthetic SQLite DB]
  E --> O[Run-isolated Playwright reports and evidence]
  O --> H
```

## Implementation map

| Path | Responsibility |
|---|---|
| `uat/server.cjs` | Loopback HTTP server, random session token, session-bound POST operations, report serving |
| `uat/engine.cjs` | Feature/trace/receipt consistency, current catalog derivation, immutable test-data validation, Playwright collection/mapping, tagged execution, result classification and run history |
| `uat/public/` | Console UI, custom scenario selection, planning, dashboard and result export |
| `uat/data/` | Downloadable copies of the generated scenario JSON and dotted-path CSV template |
| `uat/engine.test.cjs` | Approval/catalog/collection/data/planner/security/result-contract regressions |
| `output/playwright.config.ts` | Per-run artifact/report routing through `UAT_RUN_DIR` |
| `output/tests/web/inventory/inventory-discovered.spec.ts` | Existing generated spec; test assertions and fixme guards are out of UAT scope |

## Execution and safety contract

1. `GET /api/catalog` reads the approved feature, trace and approval receipt, checks scope/count/title consistency, runs `node scripts/knowledge-graph.js check-approval`, and executes collection-only Playwright `--list` with the configured reporters in a temporary directory. It validates one-to-one approved ID/title/tag mapping and the expected real generated spec file before returning the catalog.
2. The selector and planner use only those live approved IDs. Suites are derived from currently approved titles; custom selection is restricted to that ID set. Test titles and groups are not a fixed eight-case list.
3. Run requests require the explicit human `approved: true` control and are single-run serialized within a server instance. Before execution, the runner repeats graph approval and collection, confirms the chosen IDs remain approved, then invokes Playwright on the collected spec file with a tag grep for the selection.
4. Playwright reporter output is isolated per run via `UAT_RUN_DIR`. The runner does not construct split per-ID spec filenames, override configured reporters, or accept user-supplied test filters.
5. The generated test reads `output/test-data/web/inventory/inventory-discovered.json` through its existing loader. UAT data uploads are accepted only as matching partial validations of that canonical object; modified or unknown values fail closed. The run snapshot is the canonical generated object actually consumed by the test. Framework-owned `output/core/*` is unchanged.
6. Existing `test.fixme` annotations are classified as **Blocked**. Passed, failed, skipped, flaky and blocked are independently counted. A missing test/result cannot produce a pass; any non-passing or incomplete selection is not labeled Passed.
7. The runner forces the bundled app URL and synthetic SQLite DB path, removes `DEMO_RESET_KEY`, and retains the graph approval gate. Database reset remains within the generated test lifecycle. No app, scenario, trace, receipt, SQL assertion, expected value or locator is changed here.
8. The local HTTP session uses a random path and POST header token, rejects invalid hosts, and binds reports to run IDs. It is not an OS-authenticated enterprise access-control boundary.

## Verification

From the repository root:

```powershell
node --test uat/engine.test.cjs
node --test assessment/offline.test.cjs
node scripts/knowledge-graph.js check-approval
node output/node_modules/typescript/bin/tsc --noEmit -p output/tsconfig.json
```

Collection/catalog preflight can be checked without executing tests or resetting the database by requesting the local catalog or calling `getCatalog()` from the engine. A real UAT execution still requires the human approval control and uses the bundled synthetic lab.

## Known boundaries

- This console is scoped to the current inventory feature layout and generated-spec convention; a materially different app/type needs an explicit adapter rather than silently broadening execution.
- Browser execution is subject to machine policy. A blocked browser is evidence of an infrastructure restriction, not a passing application test.
- JSON and Excel-compatible CSV are supported; native `.xlsx` is not.
- The optional Ollama planner is local and constrained by the dynamic catalog, but a live model service is not required for normal execution.
- The Go launcher binary is not rebuilt unless `uat/launcher/main.go` changes.
