# Scenario: Inventory Discovered

## Metadata
- **Module:** Inventory Assessment
- **Priority:** P1
- **Type:** web
- **Tags:** web, inventory, assessment
- **Depends On:** None
- **Produces:** None
- **Graph Scope:** inventory-assessment:b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0:60b227c976839ec8490f702f79234da342c0c3149b4a819d546460b96912d28f
- **Discovery Revision:** b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** {{ENV.TEST_USERNAME}} / {{ENV.TEST_PASSWORD}}

## Common Setup
1. FIXTURE: The synthetic inventory is reset before each scenario. <!-- ORIGINAL -->

## Steps

### Scenario: Find a product by a case-insensitive product ID
- **Scenario ID:** TC-001
- **Tags:** @TC-001
- **Graph Trace:** products-page, api-products, business-product-search, products-table, inventory-seed-fixture

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
2. Search the catalogue for product ID "prd-002". <!-- ORIGINAL -->
3. VERIFY: The matching product is "PRD-002" named "Monitor". <!-- ORIGINAL -->
4. SQL: Verify the displayed stock and price match the product record in SQLite for "PRD-002". <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

### Scenario: Place a three-unit Laptop order and verify its persisted effects
- **Scenario ID:** TC-002
- **Tags:** @TC-002
- **Graph Trace:** create-order-page, api-orders-post, successful-order-flow, business-order-total, business-stock-limit, business-atomic-order, inventory-seed-fixture, products-table, orders-table

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
2. SQL: Capture the current SQLite stock for product "PRD-001" as {{startingStock}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
3. Place an order for 3 units of "PRD-001". <!-- ORIGINAL -->
4. CAPTURE: The order ID displayed on the confirmation as {{orderId}}. <!-- EXPANDED -->
5. VERIFY: The confirmation displays an order ID, quantity 3, total £1,500.00, and the remaining stock. <!-- ORIGINAL -->
6. SQL: Verify SQLite contains the order whose ID matches {{orderId}}, with product "PRD-001", quantity 3, and total 150000 pence. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
7. SQL: Verify SQLite shows product "PRD-001" stock reduced by 3 from {{startingStock}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

### Scenario: Complete an order for all remaining Laptop stock
- **Scenario ID:** TC-003
- **Tags:** @TC-003
- **Graph Trace:** create-order-page, api-orders-post, business-stock-limit, business-order-total, inventory-seed-fixture, products-table, orders-table

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
2. SQL: Capture the current SQLite stock and price for product "PRD-001" as {{availableStock}} and {{unitPricePence}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
3. CALCULATE: {{expectedTotalPence}} = {{availableStock}} * {{unitPricePence}}. <!-- EXPANDED -->
4. Place an order for exactly the captured available stock of "PRD-001". <!-- ORIGINAL -->
5. CAPTURE: The order ID displayed on the confirmation as {{orderId}}. <!-- EXPANDED -->
6. VERIFY: The confirmation displays the order ID, ordered quantity {{availableStock}}, calculated total, and zero remaining stock. <!-- ORIGINAL -->
7. SQL: Verify SQLite contains the order whose ID matches {{orderId}}, with quantity {{availableStock}} and total {{expectedTotalPence}} pence. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
8. SQL: Verify SQLite shows zero stock for product "PRD-001". <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

### Scenario: Reject a fractional order quantity without changing inventory
- **Scenario ID:** TC-004
- **Tags:** @TC-004
- **Graph Trace:** create-order-page, api-orders-post, validation-order-quantity, business-atomic-order, products-table, orders-table

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
2. SQL: Capture the SQLite stock and order count before the attempt as {{startingStock}} and {{startingOrderCount}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
3. Try to place an order for 1.5 units of "PRD-001". <!-- ORIGINAL -->
4. VERIFY: The page reports that quantity must be a positive integer. <!-- ORIGINAL -->
5. SQL: Verify SQLite shows the same stock {{startingStock}} and order count {{startingOrderCount}} captured before the rejected order. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

### Scenario: Require authentication before showing the product catalogue
- **Scenario ID:** TC-005
- **Tags:** @TC-005
- **Graph Trace:** products-page, api-session, business-auth-required, authentication-flow, products-table, orders-table

1. Start unauthenticated. <!-- ORIGINAL -->
2. Open the Products page. <!-- ORIGINAL -->
3. VERIFY: The sign-in form is displayed instead of the product catalogue. <!-- ORIGINAL -->
4. SQL: Verify SQLite contains no orders created by this visit. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

### Scenario: End the authenticated session when signing out
- **Scenario ID:** TC-006
- **Tags:** @TC-006
- **Graph Trace:** authentication-flow, api-logout, api-session, business-session-lifetime

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
2. Sign out. <!-- ORIGINAL -->
3. VERIFY: The sign-in form is displayed. <!-- ORIGINAL -->
4. VERIFY: The application session is unauthenticated. <!-- ORIGINAL -->

### Scenario: Show newly created orders first in order history
- **Scenario ID:** TC-007
- **Tags:** @TC-007
- **Graph Trace:** order-history-page, order-history-flow, api-orders-get, api-orders-post, business-history-join, business-order-total, business-atomic-order, products-table, orders-table

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
2. SQL: Capture the starting stock for products "PRD-001" and "PRD-002" as {{startingStockPrd001}} and {{startingStockPrd002}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
3. Place an order for 1 unit of "PRD-001" and then 2 units of "PRD-002". <!-- ORIGINAL -->
4. Open order history. <!-- ORIGINAL -->
5. VERIFY: Order history shows the latest order before the earlier order with their product names, quantities, and totals. <!-- ORIGINAL -->
6. CAPTURE: Capture the two order IDs shown in the interface, associating the latest order with {{latestOrderId}} and the earlier order with {{earlierOrderId}}. <!-- EXPANDED -->
7. SQL: Verify SQLite contains both orders using {{latestOrderId}} and {{earlierOrderId}} from the interface. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
8. SQL: Verify SQLite stock for "PRD-001" and "PRD-002" is reduced by the respective quantities ordered (1 and 2) from {{startingStockPrd001}} and {{startingStockPrd002}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

## Detail Level: HIGH-LEVEL (approved Gherkin translated; Explorer will discover specifics)
The approved feature defines seven independent scenarios and their expected outcomes. UI interactions remain semantic; the Explorer will discover navigation and elements. SQLite assertions remain explicit SQL steps for execution-stage verification.

## Notes for Explorer
- Source: scenarios/web/inventory/featurefiles/inventory-discovered.feature.
- Graph trace and stable scenario IDs are copied from the approved feature and matching output/discovery/trace.json entries.
- The common reset step is a fixture precondition and must run before each scenario, not as a UI action.
- SQL steps are deferred to execution; no SQL result is claimed here. Correlate persisted orders with the order ID(s) captured from the UI.
- No application exploration or selectors were added during enrichment.
