# Explorer Report: inventory-discovered — Live Fallback Audit

**Scenario:** inventory-discovered  
**Type:** web  
**Folder:** inventory  
**Pipeline Stage:** Focused live locator-candidate verification (Playwright CLI)  
**Date:** 2026-12-09  
**Duration:** 5m 6s (2026-12-09T11:27:15Z–2026-12-09T11:32:21Z)  
**Outcome:** COMPLETE — all 17 requested candidate probes were unique and matched the intended semantic target.

## Scope and Method

Live verification was limited to the already human-approved fallback candidates and explicitly requested selector variants in the latest Builder report. The browser was Playwright CLI only, against `http://127.0.0.1:3000` (synthetic local lab), with three fresh browser sessions and configured headed viewport. Exact CSS result counts used `document.querySelectorAll`; XPath result counts used `document.evaluate`. For each match, visible text and the adjacent definition label or alert context were checked. No app source, scenario, locator, test, SQL, graph, trace, or approval file was edited; no locator was changed. The app start script ran its configured production build as startup plumbing.

## Candidate Results

| # | Locator key / view | Candidate selector | Exact count | Observed text | Semantic relation | Result |
|---:|---|---|---:|---|---|---|
| 1 | `availableStockDisplay` — order form | `aside dl > dt:nth-of-type(2) + dd` | 1 | `10` | Immediately preceded by `Available stock` | PASS |
| 2 | `availableStockDisplay` — order form | `aside dl dd:nth-of-type(2)` | 1 | `10` | Immediately preceded by `Available stock` | PASS |
| 3 | `unitPriceDisplay` — order form | `aside dl > dt:nth-of-type(3) + dd` | 1 | `£500.00` | Immediately preceded by `Unit price` | PASS |
| 4 | `unitPriceDisplay` — order form | `aside dl dd:nth-of-type(3)` | 1 | `£500.00` | Immediately preceded by `Unit price` | PASS |
| 5 | `quantityValidationAlert` — order form | `form p[role='alert']` | 1 | `Quantity must be a positive integer` | The sole matching paragraph has `role=alert` and is inside the order form | PASS |
| 6 | `quantityValidationAlert` — order form | `form [role='alert']` | 1 | `Quantity must be a positive integer` | Same alert paragraph; inside the order form | PASS |
| 7 | `quantityValidationAlert` — order form | `main [role='alert']` | 1 | `Quantity must be a positive integer` | Same alert paragraph; inside both `main` and the order form | PASS |
| 8 | `orderQuantityValue` — 3-unit confirmation | `main dl > dd:nth-of-type(3)` | 1 | `3` | Immediately preceded by `Quantity` | PASS |
| 9 | `orderQuantityValue` — 3-unit confirmation | `xpath=//dt[normalize-space(.)='Quantity']/following-sibling::dd[1]` | 1 | `3` | XPath targets the `dd` following the `Quantity` term | PASS |
| 10 | `orderTotalValue` — 3-unit confirmation | `main dl > dd:nth-of-type(4)` | 1 | `£1,500.00` | Immediately preceded by `Total` | PASS |
| 11 | `orderTotalValue` — 3-unit confirmation | `xpath=//dt[normalize-space(.)='Total']/following-sibling::dd[1]` | 1 | `£1,500.00` | XPath targets the `dd` following the `Total` term | PASS |
| 12 | `orderQuantityValue` — full-stock confirmation | `main dl > dd:nth-of-type(3)` | 1 | `10` | Immediately preceded by `Quantity` | PASS |
| 13 | `orderQuantityValue` — full-stock confirmation | `xpath=//dt[normalize-space(.)='Quantity']/following-sibling::dd[1]` | 1 | `10` | XPath targets the `dd` following the `Quantity` term | PASS |
| 14 | `orderTotalValue` — full-stock confirmation | `main dl > dd:nth-of-type(4)` | 1 | `£5,000.00` | Immediately preceded by `Total` | PASS |
| 15 | `orderTotalValue` — full-stock confirmation | `xpath=//dt[normalize-space(.)='Total']/following-sibling::dd[1]` | 1 | `£5,000.00` | XPath targets the `dd` following the `Total` term | PASS |
| 16 | `remainingStockValueAfterFullOrder` — full-stock confirmation | `main dl > dd:nth-of-type(5)` | 1 | `0` | Immediately preceded by `Remaining stock` | PASS |
| 17 | `remainingStockValueAfterFullOrder` — full-stock confirmation | `xpath=//dt[normalize-space(.)='Remaining stock']/following-sibling::dd[1]` | 1 | `0` | XPath targets the `dd` following the `Remaining stock` term | PASS |

## Flows and Isolation

- Three-unit order: reset the bundled DB before the flow, submitted the scenario-requested 3-unit order through the UI, captured the confirmation values above, and reset the bundled DB afterward.
- Full-stock order: fresh reset/session; the order form showed 10 available units, so the UI order used exactly 10; confirmation values above were captured; bundled DB reset afterward.
- Validation-only flow: fresh reset/session; submitted the scenario-requested fractional quantity `1.5`; the expected alert rendered; no order was placed; bundled DB reset afterward.
- `node scripts/reset-inventory.js` was run six times (before and after each independent flow). Browser sessions were closed. The lab server was stopped, and a final local-port check found no listener on port 3000.

## Issues and Warnings

No candidate was unmatched, non-unique, or associated with the wrong semantic label. The fractional-quantity submission surfaced one browser console error in the CLI output while the expected alert was visible; the console entry was not inspected, so no conclusion is claimed about that console event. Two malformed probe invocations were corrected before candidate evaluation and did not produce candidate results.

## Evidence Boundaries

- **SQL assertions:** none executed or claimed. The approved reset script was the only DB utility used.
- **App source, scenario, locator, test, SQL, graph, trace, and approval files:** unchanged by this audit. The configured app startup build emitted its normal build output.
- **Decision:** COMPLETE for the scoped live candidate audit (17/17 unique and semantically correct). This is not a new full-scenario exploration or test execution.
