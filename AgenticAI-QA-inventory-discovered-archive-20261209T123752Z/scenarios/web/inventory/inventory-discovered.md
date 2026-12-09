# Scenario: Inventory Discovered

## Metadata
- **Module:** Inventory
- **Priority:** P1
- **Type:** web
- **Tags:** web, regression, P1, inventory
- **Depends On:** None
- **Produces:** None

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** {{ENV.TEST_USERNAME}} / {{ENV.TEST_PASSWORD}}
- **Environment:** Synthetic React Inventory Lab with SQLite business assertions

## Graph Trace
- **Scope:** inventory-assessment:b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0:60b227c976839ec8490f702f79234da342c0c3149b4a819d546460b96912d28f
- **Revision:** b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0
- **Graph hash:** 60b227c976839ec8490f702f79234da342c0c3149b4a819d546460b96912d28f

## Common Setup
1. FIXTURE: Reset the synthetic inventory to its approved seed precondition before each scenario.

## Steps

### Scenario: Find a product by a case-insensitive product ID
- **Tags:** @TC-001, web, regression, P1
- **Traces:** TC-001
- **Graph fact IDs:** products-page, api-products, business-product-search, products-table, inventory-seed-fixture

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}.
2. Search the catalogue for product ID "prd-002".
3. VERIFY: The matching product is "PRD-002" named "Monitor".
4. SQL: Assert that the displayed stock and price match the SQLite product record for "PRD-002".

### Scenario: Place a three-unit Laptop order and verify its persisted effects
- **Tags:** @TC-002, web, regression, P1
- **Traces:** TC-002
- **Graph fact IDs:** create-order-page, api-orders-post, successful-order-flow, business-order-total, business-stock-limit, business-atomic-order, inventory-seed-fixture, products-table, orders-table

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}.
2. SQL: CAPTURE the current SQLite stock for product "PRD-001" as {{startingStock}}.
3. Place an order for 3 units of "PRD-001".
4. CAPTURE: The order ID displayed in the confirmation as {{orderId}}.
5. VERIFY: The confirmation displays {{orderId}}, quantity 3, total £1,500.00, and the remaining stock.
6. SQL: Assert that the order whose ID matches {{orderId}} has product "PRD-001", quantity 3, and total 150000 pence.
7. SQL: Assert that SQLite stock for "PRD-001" is reduced by 3 from {{startingStock}}.

### Scenario: Complete an order for all remaining Laptop stock
- **Tags:** @TC-003, web, regression, P1
- **Traces:** TC-003
- **Graph fact IDs:** create-order-page, api-orders-post, business-stock-limit, business-order-total, inventory-seed-fixture, products-table, orders-table

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}.
2. SQL: CAPTURE the current SQLite stock and price for product "PRD-001" as {{availableStock}} and {{unitPricePence}}.
3. Place an order for exactly {{availableStock}} units of "PRD-001".
4. CAPTURE: The order ID displayed in the confirmation as {{orderId}}.
5. VERIFY: The confirmation displays {{orderId}}, ordered quantity {{availableStock}}, the calculated total ({{availableStock}} multiplied by {{unitPricePence}} pence), and zero remaining stock.
6. SQL: Assert that the order whose ID matches {{orderId}} has quantity {{availableStock}} and total {{availableStock}} multiplied by {{unitPricePence}} pence.
7. SQL: Assert that SQLite shows zero stock for product "PRD-001".

### Scenario: Reject a fractional order quantity without changing inventory
- **Tags:** @TC-004, web, regression, P1
- **Traces:** TC-004
- **Graph fact IDs:** create-order-page, api-orders-post, validation-order-quantity, business-atomic-order, products-table, orders-table

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}.
2. SQL: CAPTURE the current SQLite stock and order count as {{startingStock}} and {{startingOrderCount}}.
3. Try to place an order for 1.5 units of "PRD-001".
4. VERIFY: The page reports that quantity must be a positive integer.
5. SQL: Assert that SQLite shows the same stock and order count captured before the rejected order ({{startingStock}} and {{startingOrderCount}}).

### Scenario: Require authentication before showing the product catalogue
- **Tags:** @TC-005, web, regression, P1
- **Traces:** TC-005
- **Graph fact IDs:** products-page, api-session, business-auth-required, authentication-flow, products-table, orders-table

1. PRECONDITION: The user is not signed in.
2. Open the Products page.
3. VERIFY: The sign-in form is displayed instead of the product catalogue.
4. SQL: Assert that SQLite contains no orders created by this visit.

### Scenario: End the authenticated session when signing out
- **Tags:** @TC-006, web, regression, P1
- **Traces:** TC-006
- **Graph fact IDs:** authentication-flow, api-logout, api-session, business-session-lifetime

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}.
2. Sign out.
3. VERIFY: The sign-in form is displayed.
4. VERIFY: The application session is unauthenticated.

### Scenario: Show newly created orders first in order history
- **Tags:** @TC-007, web, regression, P1
- **Traces:** TC-007
- **Graph fact IDs:** order-history-page, order-history-flow, api-orders-get, api-orders-post, business-history-join, business-order-total, business-atomic-order, products-table, orders-table

1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}.
2. SQL: CAPTURE the starting SQLite stock for products "PRD-001" and "PRD-002" as {{startingStock001}} and {{startingStock002}}.
3. Place an order for 1 unit of "PRD-001".
4. CAPTURE: The displayed order ID as {{earlierOrderId}}.
5. Place an order for 2 units of "PRD-002".
6. CAPTURE: The displayed order ID as {{latestOrderId}}.
7. Open order history.
8. VERIFY: Order history shows the latest order before the earlier order, with their product names, quantities, and totals.
9. SQL: Assert that SQLite contains both orders using {{latestOrderId}} and {{earlierOrderId}} from the interface.
10. SQL: Assert that SQLite stock for each product is reduced by its ordered quantity (1 for "PRD-001" and 2 for "PRD-002") from {{startingStock001}} and {{startingStock002}}.

## Detail Level
The approved Gherkin defines the scenario intent and expected outcomes. The Explorer discovers UI specifics; SQL steps remain explicit business assertions for execution.

## Notes for Explorer
- Treat each scenario as independent; execute the fixture reset before each scenario, not as a UI action.
- Preserve SQL: steps as database assertions/captures, not browser VERIFY steps. Do not claim SQL checks were executed during enrichment or exploration.
- Capture actual order IDs from the interface and use those values for SQLite correlation.
- Graph trace scope, revision, graph hash, per-scenario fact IDs, scenario titles, and @TC tags are preserved from the approved feature and retrieved discovery trace.
