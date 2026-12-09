# Focused Explorer Report: inventory-discovered selector revalidation

**Scenario:** inventory-discovered  
**Type:** web  
**Folder:** inventory  
**Date:** 2026-12-09  
**Pipeline Stage:** Stage 1 — focused Playwright CLI live revalidation  
**Duration:** 3m 16s (2026-12-09T12:22:47.091Z–2026-12-09T12:26:02.987Z)  
**Outcome:** COMPLETE — 2 independent UI flows and 10 exact selector/state checks completed; 0 selector checks blocked.  
**Scope:** TC-002 three-unit order and TC-003 full-stock order only. No locator or scenario artifacts were edited.

## Artifact-first gate

**Path 1 insufficient:** before browser use, searched `output/test-results/**/error-context.md`; no failure-context file was present. No captured failure ARIA region was available for these selectors, so the gated live Playwright CLI probe was necessary. The absence was recorded here before opening the probe browser.

## Focused flow results

Each row represents the exact proposed fallback run through Playwright’s locator engine. `Count` is the live locator count; the matched value and immediate preceding `<dt>` text were also read live.

| Flow | UI state | Exact proposed selector | Count | Matched text | Associated label | Result |
|---|---|---|---:|---|---|---|
| TC-002 | Order form | `dt:has-text('Available stock') + dd` | 1 | `10` | `Available stock` | Unique; adjacent label matches |
| TC-002 | Order form | `dt:has-text('Unit price') + dd` | 1 | `£500.00` | `Unit price` | Unique; adjacent label matches |
| TC-002 | Confirmation | `dt:has-text('Quantity') + dd` | 1 | `3` | `Quantity` | Unique; adjacent label matches |
| TC-002 | Confirmation | `dt:has-text('Total') + dd` | 1 | `£1,500.00` | `Total` | Unique; adjacent label matches |
| TC-002 | Confirmation | `dt:has-text('Remaining stock') + dd` | 1 | `7` | `Remaining stock` | Unique; adjacent label matches |
| TC-003 | Order form | `dt:has-text('Available stock') + dd` | 1 | `10` | `Available stock` | Unique; adjacent label matches |
| TC-003 | Order form | `dt:has-text('Unit price') + dd` | 1 | `£500.00` | `Unit price` | Unique; adjacent label matches |
| TC-003 | Confirmation | `dt:has-text('Quantity') + dd` | 1 | `10` | `Quantity` | Unique; adjacent label matches |
| TC-003 | Confirmation | `dt:has-text('Total') + dd` | 1 | `£5,000.00` | `Total` | Unique; adjacent label matches |
| TC-003 | Confirmation | `dt:has-text('Remaining stock') + dd` | 1 | `0` | `Remaining stock` | Unique; adjacent label matches |

**Promotion assessment:** all five distinct exact selectors are safe to promote for their shown order-form or confirmation use, based on both independent clean-flow observations. Each selector resolved exactly once and the value node was immediately preceded by the intended label. This conclusion is limited to the tested seeded UI states.

## Runtime evidence and reset handling

- TC-002 was completed in a fresh authenticated browser session. Order ID displayed by the UI: `1` (runtime evidence only).
- TC-003 was completed in a separate fresh authenticated browser session after its own fixture reset. Order ID displayed by the UI: `1` (runtime evidence only).
- `node scripts/reset-inventory.js` completed before each independent flow and again after both flows. It reset only `applications/react-inventory-lab/data/inventory.db`; no direct SQL read/write was performed.
- Browser viewport followed `framework-config.json`: 1920 × 1080; browser sessions were closed after use.
- The first navigation attempt received `ERR_CONNECTION_REFUSED` because the local app was not running. The existing `npm run app:start` script was then used; both flows completed against `http://127.0.0.1:3000`. That script ran the app’s existing build (`tsc --noEmit && vite build`) and regenerated its `dist` output as a startup side effect; no app source was edited. The app process was stopped after exploration.

## SQL status

All SQL captures/assertions remain deferred to execution and were **not** validated. No database business or persistence claim is made. The observed order IDs above are UI-only runtime evidence.

## Observability

- Focused flows completed: 2
- Exact selector/state checks: 10/10 unique and label-adjacent
- Focused snapshot files during the timed window: 10
- Duration: 3m 16s
- Browser driver: Playwright CLI only; no MCP
- Metrics artifact: `output/reports/metrics/explorer-metrics-inventory-discovered.json` (deterministic full-trail baseline plus focused selector-probe fields)

## Issues and warnings

- Initial runtime blocker: app unavailable at first navigation; resolved by starting the existing local app script, then resetting before TC-002 and proceeding.
- Startup regenerated app `dist` build output; no application source, framework core, test data, expected values, locator JSON, enriched scenario, spec, feature, trace, receipt, or SQL was changed.
- SQL assertions are unverified and remain execution-stage work.
