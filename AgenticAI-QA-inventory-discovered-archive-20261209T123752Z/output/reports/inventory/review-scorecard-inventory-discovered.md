# QE Review Scorecard
**Scenario:** inventory-discovered  
**Type:** web  
**Date:** December 09, 2026, 11:42 AM UTC  
**Pipeline Stage:** Stage 3 — Reviewer (post-Executor)  
**Duration:** 3m 49s (computed from startTime → endTime in metrics JSON)  
**Explorer Status:** COMPLETE (28/28 UI steps verified; 13 SQL steps deferred to execution)  
**Executor Status:** FAILING (2 cycles, 0 fixes applied)  
**Test Execution:** 5/7 tests passing (0 test.fixme in the recorded run; 2 test-level `test.fixme(true, ...)` guards were added to the current spec after that run)  
**Overall Score:** 29/40 (72.5%; Dimension 8 is N/A for pure web)

| # | Dimension | Weight | Score | Key Finding |
|---|---|---|---:|---|
| 1 | Locator Quality | High | 2/5 | Most entries have semantic primaries and 2+ structural fallbacks, but `orderQuantityValue` and `availableStockDisplay` have failing value-derived primaries; the loader never evaluates fallbacks. See [order-confirmation locators](../../locators/inventory/order-confirmation-page.locators.json#L14-L22), [order-form locators](../../locators/inventory/order-form-page.locators.json#L20-L22), and [LocatorLoader](../../core/locator-loader.ts#L6). |
| 2 | Wait Strategy | High | 5/5 | Route changes use `waitForURL`, sign-out waits for document load, and confirmation/form landmarks and VERIFY assertions use bounded retrying waits; no fixed sleeps or network-idle waits found. See [page objects](../../pages/inventory/ProductsPage.ts#L13-L24), [SignInPage](../../pages/inventory/SignInPage.ts#L10-L40), and [OrderConfirmationPage](../../pages/inventory/OrderConfirmationPage.ts#L8-L18). |
| 3 | Test Architecture | Medium | 5/5 | Seven tagged tests use page objects, `loadTestData`, and `beforeEach(resetInventory)`; UI and SQL evidence are attached to tests. See [spec setup and test-data loading](../../tests/web/inventory/inventory-discovered.spec.ts#L1-L5) and [fixture hook](../../tests/web/inventory/inventory-discovered.spec.ts#L77-L80). |
| 4 | Configuration | Medium | 3/5 | Timeout, trace, and baseURL handling exist, but the project uses `browserName: 'chromium'` rather than `channel: 'chrome'`, screenshots are configured as `on` rather than `only-on-failure`, and no explicit navigation timeout is set in Playwright config. See [Playwright config](../../playwright.config.ts#L14). |
| 5 | Code Quality | Low | 4/5 | TypeScript is consistent, awaits are used, and `@types/node` is present; public page-object methods lack JSDoc and `dotenv` is absent from dependencies (the config instead uses Node's `process.loadEnvFile`). The TS6 `moduleResolution: Node` editor diagnostic is recorded separately below, not treated as a Playwright failure. See [page objects](../../pages/inventory/OrderFormPage.ts#L1-L29), [package](../../package.json#L13-L16), and [tsconfig](../../tsconfig.json#L1). |
| 6 | Maintainability | Medium | 3/5 | Selectors and scenario data are externalized, but value-specific locator keys duplicate selectors and the shared loader returns only `primary`; consequently fallback additions do not recover these failures. See [locator JSON](../../locators/inventory/order-confirmation-page.locators.json#L14-L35) and [LocatorLoader](../../core/locator-loader.ts#L6). |
| 7 | Security | High | 5/5 | Scenario credentials resolve through `{{ENV.*}}`/`process.env`, `.env` is ignored, and the sample values are explicitly synthetic lab credentials—not production secrets. See [scenario credentials](../../scenarios/web/inventory/inventory-discovered.md#L13-L18), [spec environment access](../../tests/web/inventory/inventory-discovered.spec.ts#L131-L139), [.gitignore](../../../.gitignore#L1-L4), and [sample environment](../../.env.example#L1-L4). |
| 8 | API Test Quality | Medium | N/A | Not applicable: this is a pure web scenario; no API test steps are specified. |
| 9 | Scenario-to-Code Fidelity | **HIGH** | 2/5 | Hard-capped at 2/5 because the actual final run is FAILING. The 41 scenario steps are represented; the common fixture reset maps to `beforeEach`. However, TC-002/TC-003 failed on primary selectors and four required post-action SQL assertions were never executed. See [scenario](../../../scenarios/web/inventory/inventory-discovered.md#L21-L107), [spec](../../tests/web/inventory/inventory-discovered.spec.ts#L121-L252), and [actual Playwright results](../../test-results/results.json). |

## TEST EXECUTION STATUS: FAILING

The authoritative cycle-2 Playwright results are 5 passed / 2 failed; `last-run-parsed.json` independently reports the same counts and `allPassing: false`. TC-002 failed because `role=definition[name='3']` did not match the unnamed `definition: "3"`; TC-003 failed because `role=definition[name='10']` did not match the unnamed `definition: "10"`. The expected values were present in the failure ARIA contexts, so this is a primary-selector mismatch, not evidence of an application business-value bug. The configured executor budget is exhausted at 2/2; no third run or Healer action was performed.

The current [spec](../../tests/web/inventory/inventory-discovered.spec.ts#L122) and [spec](../../tests/web/inventory/inventory-discovered.spec.ts#L190) contain two test-level `test.fixme(true, ...)` guards, added after the recorded cycle-2 run. The results therefore show the earlier executed source state (0 fixme), not a rerun of the guarded source; the guards would skip those tests on a later run. This does not convert the recorded failures into passes.

The [output TypeScript config](../../tsconfig.json#L1) editor diagnostic says `moduleResolution: "Node"` resolves to deprecated `node10` under TypeScript 6 and recommends migration/suppression. The [executor report](executor-report-inventory-discovered.md) records `npx tsc --noEmit` as PASS and the actual Playwright failures are locator assertions. Treat the TS6 editor deprecation as a separate configuration/tooling diagnostic, not as the cause of the two test failures.

## Scenario-to-Code Fidelity Summary
Source steps: 42 (41 approved scenario steps plus the common fixture reset) | Spec `test.step()` calls: 41 | Match: YES — all 41 scenario steps are wrapped; the approved reset fixture is implemented by `test.beforeEach()` rather than a UI step.

Blocked steps (`test.fixme`): 0 in the recorded execution. Current source has two test-level fixme guards added after that execution; no scenario step is represented by a `test.fixme()` step.

VERIFY: 8/8 | VERIFY_SOFT: 0/0 | CAPTURE: 4/4 UI capture steps (SQL captures are also represented) | SCREENSHOT: 0/0  
REPORT: 0/0 | SAVE: 0/0 | CALCULATE: 0/0 | API steps: 0/0  
SQL: 13/13 source SQL steps are present in the spec. The run executed all 5 SQL capture queries and 6/10 `assertSql` business assertions successfully; the 4 TC-002/TC-003 post-order assertions were not reached and are NOT counted as passed.  
Lifecycle hooks: beforeAll=NA beforeEach=Y (approved reset fixture) afterEach=NA afterAll=NA

Approval/source trace: the approved feature contains seven scenario cases; the approval receipt records count 7 and the trace carries the corresponding fact IDs without assumptions. See the [approved feature](../../../scenarios/web/inventory/featurefiles/inventory-discovered.feature), [approval receipt](../../discovery/approval.json), and [source trace](../../discovery/trace.json).

Missing or incorrect items: The source-to-spec step mapping is complete, but execution fidelity is incomplete: TC-002's SQL order-row and stock-delta assertions, and TC-003's SQL order-row and zero-stock assertions, lack execution evidence because their preceding UI VERIFY steps failed. The scenario-stated values/assertions were not weakened. TC-007 correlated UI-captured order IDs 1 and 2 with matching SQLite rows; its actual stock delta was PRD-001 10→9 and PRD-002 15→13. TC-004's negative case retained stock 10 and order count 0; TC-005 observed zero orders after the unauthenticated visit.

## Cross-Validation Summary
- Explorer MCP ratio: 68 minimum-counted interactions / 28 browser-touching steps = 2.43 (threshold: >= 1.0; pass)
- Explorer ledger entries: 28 / 28 claimed verified UI steps (pass; per-scenario marker occurrences are counted, not the 8 repeated local step numbers)
- Explorer snapshot ratio: 28 browser-touching steps / 40 snapshots = 0.70:1 (threshold: <= 8:1; pass)
- Executor cycle count: 2 report headers / 2 metrics cycles / 2 max allowed; integer labels; auth reruns 0/1 (pass)
- Fabrication signals: None. The main Explorer report and metrics agree on 28 verified UI steps, 13 deferred SQL steps, 40 snapshots, and 28 LEDGER occurrences. The focused fallback audit is supplemental (17/17 candidates live-verified), not a replacement scenario walk. The precheck's executor status is UNKNOWN, so the final status is taken from the cycle-2 report plus raw results and [parsed failures](../../test-results/last-run-parsed.json).

## Critical Issues (must fix)
1. **Two failing primary selectors block TC-002 and TC-003.** `orderQuantityValue` and `availableStockDisplay` use accessible-name primaries based on displayed values that are not accessible names. Although structurally sound fallback candidates were live-verified as unique, `LocatorLoader.get()` returns only the primary and never consumes fallbacks. The exact proposed primary-selector promotions are **not approved**; do not edit or heal them without human approval. Evidence: [confirmation locator definitions](../../locators/inventory/order-confirmation-page.locators.json#L14-L22), [available-stock locator](../../locators/inventory/order-form-page.locators.json#L20-L24), [loader implementation](../../core/locator-loader.ts#L6), and [cycle-2 failure report](executor-report-inventory-discovered.md).
2. **Actual suite is failing at the exhausted executor limit.** The raw results and parsed report show TC-002/TC-003 failures and 5/7 passes; this mandates verdict TESTS FAILING and caps Dimension 9 at 2/5. Do not invoke Healer or report approval. Failure assertions are at [spec lines 156–162](../../tests/web/inventory/inventory-discovered.spec.ts#L156-L162) and [spec lines 211–216](../../tests/web/inventory/inventory-discovered.spec.ts#L211-L216); evidence is in [results.json](../../test-results/results.json), [parsed failures](../../test-results/last-run-parsed.json), and [executor report](executor-report-inventory-discovered.md).
3. **Four required SQL business assertions remain unexecuted.** TC-002 order-row and stock-delta assertions and TC-003 order-row and zero-stock assertions follow the failing UI checks; there are no expected/actual attachments for them. Do not infer success from the UI or from TC-007. The required SQL checks remain in [TC-002 spec steps](../../tests/web/inventory/inventory-discovered.spec.ts#L165-L184) and [TC-003 spec steps](../../tests/web/inventory/inventory-discovered.spec.ts#L237-L250); executed attachment evidence is in [results.json](../../test-results/results.json).

## Recommendations (nice to have / follow-up)
1. After explicit human approval, apply only the approved primary-selector corrections and obtain a fresh exact-spec run; then require actual expected/actual SQL attachments for every inventory assertion before any approval. The fallback additions alone cannot repair the current failures.
2. Review Playwright config alignment (`channel: 'chrome'`, screenshot policy, explicit navigation timeout) and separately modernize the TS6-deprecated `moduleResolution: "Node"` setting. The deprecation is an editor/config diagnostic, not a test failure.
3. Improve executor metrics parsing for Playwright's typed `test.fixme(condition, description)` overload so the current two guards and the two approval-gated escalations are not reported as zero escalated/unfixable issues; the current executor report documents this parser limitation.

## Verdict: TESTS FAILING

The verdict is required by the actual 5/7 cycle-2 result after 2/2 allowed executor cycles. The applicable score is 29/40 (72.5%), Dimension 1 and Dimension 9 are below 3, and four inventory SQL assertions have no execution evidence. Locator primary changes are unapproved; no application, scenario, source, selector, or test fixes were made during this read-only review.

## Reviewer Observability

| Metric | Value |
|--------|-------|
| Tokens used | Platform does not expose token count |
| Context window | Platform does not expose context window usage |
| Duration | 3m 49s |
| Files examined | 52 |
| Precheck script used | Yes — 38 checks; generated at 2026-12-09T11:40:22.757Z |
| Dimensions scored | 8 (N/A: Dimension 8 — API Test Quality) |
| Parallel subagents | 0 |

## Eval Metrics

| Metric | Value |
|--------|-------|
| Overall score | 29/40 |
| Verdict | TESTS FAILING |
| Critical issues raised | 3 |
| Recommendations raised | 3 |
| Dimensions at ceiling (5/5) | 3 |
| Dimensions below threshold (<3) | 2 |
| Dimension 9 score | 2/5 (hard gate — capped because TESTS_STATUS=FAILING) |
| Cross-validation flags | None; precheck executor status UNKNOWN was overridden by authoritative report and raw results |

---

## Report Self-Validation

- Date and UTC time present; duration populated and matched to reviewer metrics.
- All 9 dimensions reported, with Dimension 8 marked N/A and excluded from the denominator.
- Scenario-to-code counts and keyword counts compared against the approved source and generated spec; common setup fixture mapping is explicit.
- Critical findings include relevant workspace file links and source line references where applicable.
- Test execution gate, SQL evidence gaps, selector approval boundary, and final TESTS FAILING verdict are explicit.
