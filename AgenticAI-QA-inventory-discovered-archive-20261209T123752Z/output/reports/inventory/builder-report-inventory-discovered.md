# Builder Report: inventory-discovered

**Scenario:** inventory-discovered
**Type:** web
**Date:** December 09, 2026, 11:25 AM UTC
**Pipeline Stage:** Stage 1b — Builder Revalidation
**Duration:** 6m 45s (computed from startTime → endTime in metrics JSON)
**Outcome:** PARTIAL
**Pages Generated:** 0 new; 5 existing page objects revalidated across 24 enriched.md page-section occurrences
**Spec Steps:** 41 test.step() blocks matching 41 scenario steps
**Fidelity:** 8 VERIFY, 11 CAPTURE values, 0 SCREENSHOT, 0 REPORT, 0 CALCULATE
**Missing Elements:** 0 steps flagged with test.fixme (element capture gaps)
**Blocked Steps:** 0 steps from Explorer's blocked list

---

## Files Generated
| File | Status | Details |
|------|--------|---------|
| scenarios/web/inventory/inventory-discovered.enriched.md | updated | Added structural fallback candidates to approved ELEMENT annotations; restored two original sign-in steps removed by the incremental cleanup utility |
| output/locators/inventory/order-form-page.locators.json | updated | Added the approved structural candidates to 3 requested keys; all primaries unchanged |
| output/locators/inventory/order-confirmation-page.locators.json | updated | Added the approved structural candidates to 5 requested keys; all primaries unchanged |
| output/locators/inventory/sign-in-page.locators.json | revalidated | 5 keys; unchanged |
| output/locators/inventory/products-page.locators.json | revalidated | 5 keys; the two TC-001 cell-specific entries were already absent |
| output/locators/inventory/order-history-page.locators.json | revalidated | 6 keys; unchanged |
| output/pages/inventory/SignInPage.ts | revalidated | 5 existing methods; unchanged |
| output/pages/inventory/ProductsPage.ts | revalidated | 6 existing methods; unchanged |
| output/pages/inventory/OrderFormPage.ts | revalidated | 4 existing methods; unchanged |
| output/pages/inventory/OrderConfirmationPage.ts | revalidated | 5 existing methods; unchanged |
| output/pages/inventory/OrderHistoryPage.ts | revalidated | 1 existing method; unchanged |
| output/tests/web/inventory/inventory-discovered.spec.ts | revalidated | 7 approved tests; 41 steps and all 13 SQL steps retained; unchanged |
| output/test-data/web/inventory/inventory-discovered.json | revalidated | Exists and parses as JSON; unchanged |
| output/reports/metrics/builder-metrics-inventory-discovered.json | updated | Revalidation metrics v2.1.0 |
| output/reports/inventory/builder-report-inventory-discovered.md | updated | This revalidation report |

---

## Locator JSON Usage
| Locator File | Page Object | Keys Used | Keys Available | Coverage |
|-------------|-------------|-----------|----------------|----------|
| sign-in-page.locators.json | SignInPage.ts | 5 | 5 | 100% |
| products-page.locators.json | ProductsPage.ts | 5 | 5 | 100% |
| order-form-page.locators.json | OrderFormPage.ts | 6 | 6 | 100% |
| order-confirmation-page.locators.json | OrderConfirmationPage.ts | 10 | 10 | 100% |
| order-history-page.locators.json | OrderHistoryPage.ts | 5 | 6 | 83% |
| **Total** | **5 page objects** | **31** | **32** | **97%** |

## Structural Fallback Candidate Audit (Live Confirmation Pending)
| Key | Preserved Primary | Added Candidate Fallback | Fallback Count |
|-----|------------------|----------------|----------------|
| availableStockDisplay | role=definition[name='10'] | aside dl > dt:nth-of-type(2) + dd | 3 |
| unitPriceDisplay | role=definition[name='£500.00'] | aside dl > dt:nth-of-type(3) + dd | 3 |
| quantityValidationAlert | role=alert | form p[role='alert'] | 3 |
| orderQuantityValue | role=definition[name='3'] | main dl > dd:nth-of-type(3) | 3 |
| orderQuantityValueForAvailableStock | role=definition[name='10'] | main dl > dd:nth-of-type(3) | 3 |
| orderTotalValue | role=definition[name='£1,500.00'] | main dl > dd:nth-of-type(4) | 3 |
| orderTotalValueForAvailableStock | role=definition[name='£5,000.00'] | main dl > dd:nth-of-type(4) | 3 |
| remainingStockValueAfterFullOrder | role=definition[name='0'] | main dl > dd:nth-of-type(5) | 3 |

## Missing Elements (Capture Gaps)
No missing UI captures or `test.fixme()` blocks. SQL steps intentionally have no ELEMENT annotations. The only unused locator key is `orderHistoryRows`.

## Decisions Made
1. Added exactly one structural fallback candidate to each of the eight approved keys. Existing primary selectors and existing fallback order were preserved. All 32 locator entries now satisfy the minimum two-fallback floor; each of the eight remediation keys has three fallbacks.
2. The added selectors map to the app's observed definition-list and form-alert structure (`aside`/`main` + `dl`/`dd`, and `form p[role='alert']`). No scenario IDs, quantities, names, prices, or captured values were embedded in these fallbacks.
3. This Builder has no browser access and no formal Playwright test was run, as requested. The additions were structurally audited against the app source and prior Explorer evidence, but were **not independently live-probed in this revalidation**; this remains the completion blocker.
4. The two unused TC-001 cell-specific locator entries/annotations were already absent in the re-read files (zero entries, zero annotations). No page-object or assertion code was changed; the existing `td` traversal is row-scoped from the LocatorLoader-backed product row.
5. The incremental detector returned `INCREMENTAL (EXPLORER_REQUIRED)` for 30 modified and 2 added scenario steps. Per scope, the generated spec, SQL/assertion code, page objects, test data, app source, core, helpers, and approved feature file were not regenerated or edited.
6. The incremental cleanup utility removed two repeated sign-in steps from the enriched artifact; those exact original steps and their positional numbering were restored from the approved flow before the final fidelity audit. The approved feature file itself was not edited.

## Self-Audit Results
- Step count match: **YES** (41/41 across exactly 7 approved tests; fixture reset remains `beforeEach`, not a UI step)
- Approved title/tag match: **YES** (@TC-001 through @TC-007)
- SQL step match: **YES** (13/13 SQL steps; spec retains 10 `assertSql` calls)
- VERIFY fidelity: **YES** (8/8 source VERIFY steps represented)
- CAPTURE fidelity: **YES** (8 source capture steps; 11 values assigned)
- SCREENSHOT count match: **YES** (0/0); REPORT and CALCULATE: **0/0**
- Raw selectors in spec: **0** (target: 0)
- Raw selector bases in page objects: **0** (target: 0; row-scoped `td` chain starts from LocatorLoader)
- ELEMENT primary fidelity: **PASS** (all 71 remaining annotation primaries are represented verbatim in same-page locator JSONs; all approved primary baselines unchanged)
- Locator metadata: **PASS** (32 entries include `primary`, `type`, and all fingerprint fields)
- Structural fallback/floor audit: **PASS** (32/32 entries have at least 2 fallbacks; all 8 requested additions present and data-independent)
- TC-001 cell-specific cleanup: **PASS** (0 matching locator entries and 0 matching annotations)
- Page-object key references: **PASS** (all referenced keys resolve; 31/32 keys used)
- TypeScript check: **PASS** (`npx.cmd tsc --noEmit` from `output/`; no formal Playwright tests were run)
- Test-data check: **PASS** (scenario JSON exists and parses)
- Live fallback validation: **NOT VERIFIED in this Builder run** (no browser probe permitted/available)

## Observability
| Metric | Value |
|--------|-------|
| Duration | 6m 45s |
| New pages / existing pages reviewed | 0 / 5 |
| New methods / existing methods reviewed | 0 / 21 |
| Locator keys used | 31 of 32 |
| Scenario step blocks | 41 of 41 |
| SQL evidence code | 13 SQL steps; 10 `assertSql` calls; unchanged |
| TypeScript validation | PASS; no tests executed |
| Token usage | N/A — platform does not expose token counts |

## Eval Metrics
| Metric | Value |
|--------|-------|
| Step count match | YES (41 vs 41) |
| Locator coverage | 97% (31 / 32 keys used / available) |
| Raw selector leakage | 0 in spec, 0 in page objects (target: 0) |
| Capture-gap rate | 0% (0 / 41 steps flagged with `test.fixme()`) |
| Incremental mode | INCREMENTAL requested; classified EXPLORER_REQUIRED, so no broad spec regeneration |
| Completion gate | **PARTIAL** — the eight additions pass the structural/floor audit, but their live selector behavior was not independently verified in this Builder run |
