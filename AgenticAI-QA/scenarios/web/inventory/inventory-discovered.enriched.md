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

## Detail Level: EXPLORER-VERIFIED
Steps verified during live exploration on 2026-12-09.
Element selectors are captured from Playwright CLI accessibility snapshots and validated against the live synthetic app DOM. Page sections map each scenario step to the observed route. ORIGINAL/EXPANDED/DISCOVERED provenance is preserved.

## App Behavior: unknown
Authentication submit and sign-out replace the document (the window marker was lost). In-app route and confirmation changes exposed their destination content by the next CLI snapshot, but no measurable asynchronous landmark delay was established; therefore the conservative classification remains unknown.

## Common Setup
1. FIXTURE: The synthetic inventory is reset before each scenario. <!-- ORIGINAL -->

## Steps

### Scenario: Find a product by a case-insensitive product ID
- **Scenario ID:** TC-001
- **Tags:** @TC-001
- **Graph Trace:** products-page, api-products, business-product-search, products-table, inventory-seed-fixture

### LoginPage (<variable>)
<!-- OBSERVED_PATHS: /, /products — the sign-in page is rendered at the root and on a protected Products-route request. -->
1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"LoginPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["label=Username","input[type='text']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["label=Password","input[type='password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["text=Sign in","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
	<!-- DISCOVERED: Sign-in submits through a full document navigation to /products; the marker-survival probe was lost and the destination landmark was present after navigation. -->
	<!-- LEDGER:END step=1 -->

### ProductsPage (/products)
2. Search the catalogue for product ID "prd-002". <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"ProductsPage","key":"productSearchInput","primary":"role=textbox[name='Search products']","fallbacks":["input[placeholder='Name or product ID']","label=Search products"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Name or product ID","cssPath":null}} -->
	<!-- ELEMENT: {"page":"ProductsPage","key":"searchButton","primary":"role=button[name='Search']","fallbacks":["text=Search","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Search","cssPath":null}} -->
	<!-- LEDGER:END step=2 -->
3. VERIFY: The matching product is "PRD-002" named "Monitor". <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"ProductsPage","key":"productsGridRows","primary":"table tbody tr","fallbacks":["tbody tr","table tr"],"type":"structural","multiple":true,"fingerprint":{"tag":"tr","id":null,"testId":null,"text":null,"cssPath":"table tbody tr"}} -->
	<!-- DISCOVERED: The case-insensitive search returned one matching table row; the ID and product name matched the scenario. Table rows are standard HTML tbody rows. -->
	<!-- LEDGER:END step=3 -->
4. SQL: Verify the displayed stock and price match the product record in SQLite for "PRD-002". <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

### Scenario: Place a three-unit Laptop order and verify its persisted effects
- **Scenario ID:** TC-002
- **Tags:** @TC-002
- **Graph Trace:** create-order-page, api-orders-post, successful-order-flow, business-order-total, business-stock-limit, business-atomic-order, inventory-seed-fixture, products-table, orders-table

### LoginPage (<variable>)
<!-- OBSERVED_PATHS: /, /products — the sign-in page is rendered at the root and on a protected Products-route request. -->

### ProductsPage (/products)
1. SQL: Capture the current SQLite stock for product "PRD-001" as {{startingStock}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
2. Place an order for 3 units of "PRD-001". <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"ProductsPage","key":"createOrderLink","primary":"role=link[name='Create order']","fallbacks":["nav a[href='/orders/new']","text=Create order"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"Create order","cssPath":null}} -->

### CreateOrderPage (/orders/new)
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"productSelect","primary":"#product","fallbacks":["role=combobox[name='Product']","select"],"type":"select","fingerprint":{"tag":"select","id":"product","testId":null,"text":null,"cssPath":"#product"}} -->
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"quantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["input[type='number']","label=Quantity"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["text=Place order","button"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Place order","cssPath":null}} -->
	<!-- DISCOVERED: The product selector is a native combobox whose option value is the product ID; the selected product ID is echoed in the order summary. -->
	<!-- LEDGER:END step=3 -->
### OrderConfirmationPage (/orders/new)
3. CAPTURE: The order ID displayed on the confirmation as {{orderId}}. <!-- EXPANDED -->
	<!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderIdValue","primary":"#root > main > section > dl > dd:nth-of-type(1)","fallbacks":["dl > dd:nth-of-type(1)","dd:nth-of-type(1)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":"#root > main > section > dl > dd:nth-of-type(1)"}} -->
	<!-- LEDGER:END step=4 -->
4. VERIFY: The confirmation displays an order ID, quantity 3, total £1,500.00, and the remaining stock. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderConfirmationHeading","primary":"role=heading[name='Order confirmation']","fallbacks":["h1","text=Order confirmation"],"type":"text","fingerprint":{"tag":"h1","id":null,"testId":null,"text":"Order confirmation","cssPath":null}} -->
	<!-- ELEMENT: {"page":"OrderConfirmationPage","key":"confirmedQuantity","primary":"#root > main > section > dl > dd:nth-of-type(3)","fallbacks":["dl > dd:nth-of-type(3)","dd:nth-of-type(3)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"3","cssPath":"#root > main > section > dl > dd:nth-of-type(3)"}} -->
	<!-- ELEMENT: {"page":"OrderConfirmationPage","key":"confirmedTotal","primary":"#root > main > section > dl > dd:nth-of-type(4)","fallbacks":["dl > dd:nth-of-type(4)","dd:nth-of-type(4)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"£1,500.00","cssPath":"#root > main > section > dl > dd:nth-of-type(4)"}} -->
	<!-- ELEMENT: {"page":"OrderConfirmationPage","key":"remainingStock","primary":"#root > main > section > dl > dd:nth-of-type(5)","fallbacks":["dl > dd:nth-of-type(5)","dd:nth-of-type(5)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"7","cssPath":"#root > main > section > dl > dd:nth-of-type(5)"}} -->
	<!-- DISCOVERED: Successful order submission replaces the form with an in-place confirmation at the same route; the confirmation exposes order ID, product, quantity, total, and remaining stock. -->
	<!-- LEDGER:END step=5 -->
5. SQL: Verify SQLite contains the order whose ID matches {{orderId}}, with product "PRD-001", quantity 3, and total 150000 pence. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
6. SQL: Verify SQLite shows product "PRD-001" stock reduced by 3 from {{startingStock}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

### Scenario: Complete an order for all remaining Laptop stock
- **Scenario ID:** TC-003
- **Tags:** @TC-003
- **Graph Trace:** create-order-page, api-orders-post, business-stock-limit, business-order-total, inventory-seed-fixture, products-table, orders-table

### LoginPage (<variable>)
<!-- OBSERVED_PATHS: /, /products — the sign-in page is rendered at the root and on a protected Products-route request. -->
1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"LoginPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["label=Username","input[type='text']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["label=Password","input[type='password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["text=Sign in","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
	<!-- LEDGER:END step=1 -->

### ProductsPage (/products)
2. SQL: Capture the current SQLite stock and price for product "PRD-001" as {{availableStock}} and {{unitPricePence}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
3. CALCULATE: {{expectedTotalPence}} = {{availableStock}} * {{unitPricePence}}. <!-- EXPANDED --> <!-- BLOCKED: Inputs are SQL-deferred; no database read was performed. -->
4. Place an order for exactly the captured available stock of "PRD-001". <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name='New order']","fallbacks":["main a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"New order","cssPath":null}} -->

### CreateOrderPage (/orders/new)
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"productSelect","primary":"#product","fallbacks":["role=combobox[name='Product']","select"],"type":"select","fingerprint":{"tag":"select","id":"product","testId":null,"text":null,"cssPath":"#product"}} -->
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"quantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["input[type='number']","label=Quantity"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["text=Place order","button"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Place order","cssPath":null}} -->
	<!-- DISCOVERED: The order summary exposes current available stock and unit price. UI values were used only to drive this browser interaction; the SQL capture remains deferred. -->
	<!-- LEDGER:END step=4 -->
### OrderConfirmationPage (/orders/new)
5. CAPTURE: The order ID displayed on the confirmation as {{orderId}}. <!-- EXPANDED -->
	<!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderIdValue","primary":"#root > main > section > dl > dd:nth-of-type(1)","fallbacks":["dl > dd:nth-of-type(1)","dd:nth-of-type(1)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":"#root > main > section > dl > dd:nth-of-type(1)"}} -->
	<!-- LEDGER:END step=5 -->
6. VERIFY: The confirmation displays the order ID, ordered quantity {{availableStock}}, calculated total, and zero remaining stock. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderConfirmationHeading","primary":"role=heading[name='Order confirmation']","fallbacks":["h1","text=Order confirmation"],"type":"text","fingerprint":{"tag":"h1","id":null,"testId":null,"text":"Order confirmation","cssPath":null}} -->
	<!-- ELEMENT: {"page":"OrderConfirmationPage","key":"confirmedQuantity","primary":"#root > main > section > dl > dd:nth-of-type(3)","fallbacks":["dl > dd:nth-of-type(3)","dd:nth-of-type(3)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"10","cssPath":"#root > main > section > dl > dd:nth-of-type(3)"}} -->
	<!-- ELEMENT: {"page":"OrderConfirmationPage","key":"confirmedTotal","primary":"#root > main > section > dl > dd:nth-of-type(4)","fallbacks":["dl > dd:nth-of-type(4)","dd:nth-of-type(4)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"£5,000.00","cssPath":"#root > main > section > dl > dd:nth-of-type(4)"}} -->
	<!-- ELEMENT: {"page":"OrderConfirmationPage","key":"remainingStock","primary":"#root > main > section > dl > dd:nth-of-type(5)","fallbacks":["dl > dd:nth-of-type(5)","dd:nth-of-type(5)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"0","cssPath":"#root > main > section > dl > dd:nth-of-type(5)"}} -->
	<!-- BLOCKED: The UI showed a confirmation and zero remaining stock, but the expected calculated total depends on SQL-deferred inputs; the complete VERIFY cannot be claimed. -->
7. SQL: Verify SQLite contains the order whose ID matches {{orderId}}, with quantity {{availableStock}} and total {{expectedTotalPence}} pence. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
8. SQL: Verify SQLite shows zero stock for product "PRD-001". <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

### Scenario: Reject a fractional order quantity without changing inventory
- **Scenario ID:** TC-004
- **Tags:** @TC-004
- **Graph Trace:** create-order-page, api-orders-post, validation-order-quantity, business-atomic-order, products-table, orders-table

### LoginPage (<variable>)
<!-- OBSERVED_PATHS: /, /products — the sign-in page is rendered at the root and on a protected Products-route request. -->
1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"LoginPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["label=Username","input[type='text']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["label=Password","input[type='password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["text=Sign in","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
	<!-- LEDGER:END step=1 -->

### ProductsPage (/products)
2. SQL: Capture the SQLite stock and order count before the attempt as {{startingStock}} and {{startingOrderCount}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
3. Try to place an order for 1.5 units of "PRD-001". <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name='New order']","fallbacks":["main a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"New order","cssPath":null}} -->

### CreateOrderPage (/orders/new)
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"productSelect","primary":"#product","fallbacks":["role=combobox[name='Product']","select"],"type":"select","fingerprint":{"tag":"select","id":"product","testId":null,"text":null,"cssPath":"#product"}} -->
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"quantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["input[type='number']","label=Quantity"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["text=Place order","button"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Place order","cssPath":null}} -->
	<!-- DISCOVERED: The quantity control accepts fractional input; submission keeps the form in place and renders an inline alert. -->
	<!-- LEDGER:END step=3 -->
4. VERIFY: The page reports that quantity must be a positive integer. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"quantityValidationAlert","primary":"#root > main > div:nth-of-type(2) > section > form > p","fallbacks":["[role='alert']","text=Quantity must be a positive integer"],"type":"text","fingerprint":{"tag":"p","id":null,"testId":null,"text":"Quantity must be a positive integer","cssPath":"#root > main > div:nth-of-type(2) > section > form > p"}} -->
	<!-- LEDGER:END step=4 -->
5. SQL: Verify SQLite shows the same stock {{startingStock}} and order count {{startingOrderCount}} captured before the rejected order. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

### Scenario: Require authentication before showing the product catalogue
- **Scenario ID:** TC-005
- **Tags:** @TC-005
- **Graph Trace:** products-page, api-session, business-auth-required, authentication-flow, products-table, orders-table

### LoginPage (<variable>)
<!-- OBSERVED_PATHS: /, /products — the unauthenticated sign-in page is rendered at the root and on a direct Products-route request. -->
1. Start unauthenticated. <!-- ORIGINAL -->
	<!-- LEDGER:END step=1 -->
2. Open the Products page. <!-- ORIGINAL -->
	<!-- LEDGER:END step=2 -->
3. VERIFY: The sign-in form is displayed instead of the product catalogue. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"LoginPage","key":"signInHeading","primary":"role=heading[name='Sign in']","fallbacks":["h2","text=Sign in"],"type":"text","fingerprint":{"tag":"h2","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["label=Username","input[type='text']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["label=Password","input[type='password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["text=Sign in","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
	<!-- DISCOVERED: The requested /products path remains in the URL while the app renders the sign-in form; the Products heading and product table are absent. -->
	<!-- LEDGER:END step=3 -->
4. SQL: Verify SQLite contains no orders created by this visit. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

### Scenario: End the authenticated session when signing out
- **Scenario ID:** TC-006
- **Tags:** @TC-006
- **Graph Trace:** authentication-flow, api-logout, api-session, business-session-lifetime

### LoginPage (<variable>)
<!-- OBSERVED_PATHS: /, /products — the sign-in page is rendered at the root and on a protected Products-route request. -->
1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"LoginPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["label=Username","input[type='text']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["label=Password","input[type='password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["text=Sign in","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
	<!-- LEDGER:END step=1 -->

### ProductsPage (/products)
2. Sign out. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"ProductsPage","key":"signOutLink","primary":"role=link[name='Sign out']","fallbacks":["a[href='/logout']","text=Sign out"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"Sign out","cssPath":null}} -->
	<!-- DISCOVERED: Sign out ends the authenticated session and performs a full document navigation to the root sign-in page. -->
	<!-- LEDGER:END step=2 -->
### LoginPage (<variable>)
<!-- OBSERVED_PATHS: /, /products — the same sign-in page is rendered at the root and on a protected Products-route request. -->
3. VERIFY: The sign-in form is displayed. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"LoginPage","key":"signInHeading","primary":"role=heading[name='Sign in']","fallbacks":["h2","text=Sign in"],"type":"text","fingerprint":{"tag":"h2","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["label=Username","input[type='text']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["label=Password","input[type='password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"LoginPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["text=Sign in","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
	<!-- LEDGER:END step=3 -->
4. VERIFY: The application session is unauthenticated. <!-- ORIGINAL -->
	<!-- DISCOVERED: Requesting the protected /products route after logout retains the sign-in form and does not render the Products heading. -->
	<!-- LEDGER:END step=4 -->

### Scenario: Show newly created orders first in order history
- **Scenario ID:** TC-007
- **Tags:** @TC-007
- **Graph Trace:** order-history-page, order-history-flow, api-orders-get, api-orders-post, business-history-join, business-order-total, business-atomic-order, products-table, orders-table

### LoginPage (<variable>)
<!-- OBSERVED_PATHS: /, /products — the sign-in page is rendered at the root and on a protected Products-route request. -->

### ProductsPage (/products)
1. SQL: Capture the starting stock for products "PRD-001" and "PRD-002" as {{startingStockPrd001}} and {{startingStockPrd002}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
2. Place an order for 1 unit of "PRD-001" and then 2 units of "PRD-002". <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name='New order']","fallbacks":["main a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"New order","cssPath":null}} -->

### CreateOrderPage (/orders/new)
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"productSelect","primary":"#product","fallbacks":["role=combobox[name='Product']","select"],"type":"select","fingerprint":{"tag":"select","id":"product","testId":null,"text":null,"cssPath":"#product"}} -->
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"quantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["input[type='number']","label=Quantity"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":null,"cssPath":null}} -->
	<!-- ELEMENT: {"page":"CreateOrderPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["text=Place order","button"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Place order","cssPath":null}} -->
	<!-- DISCOVERED: The scenario's two orders are submitted sequentially; each submission replaces the form with confirmation, and the same order form is then revisited for the next order. -->
	<!-- LEDGER:END step=3 -->

### OrderConfirmationPage (/orders/new)
3. Open order history. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"OrderConfirmationPage","key":"viewOrderHistoryLink","primary":"role=link[name='View order history']","fallbacks":["text=View order history","a[href='/orders']"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"View order history","cssPath":null}} -->
	<!-- LEDGER:END step=4 -->
### OrderHistoryPage (/orders)
4. VERIFY: Order history shows the latest order before the earlier order with their product names, quantities, and totals. <!-- ORIGINAL -->
	<!-- ELEMENT: {"page":"OrderHistoryPage","key":"orderHistoryRows","primary":"table tbody tr","fallbacks":["tbody tr","table tr"],"type":"structural","multiple":true,"fingerprint":{"tag":"tr","id":null,"testId":null,"text":null,"cssPath":"table > tbody > tr"}} -->
	<!-- DISCOVERED: Order history is a standard HTML table ordered newest first; each row displays the order ID, product, product ID, quantity, and total. -->
	<!-- LEDGER:END step=5 -->
5. CAPTURE: Capture the two order IDs shown in the interface, associating the latest order with {{latestOrderId}} and the earlier order with {{earlierOrderId}}. <!-- EXPANDED -->
	<!-- ELEMENT: {"page":"OrderHistoryPage","key":"orderHistoryRows","primary":"table tbody tr","fallbacks":["tbody tr","table tr"],"type":"structural","multiple":true,"fingerprint":{"tag":"tr","id":null,"testId":null,"text":null,"cssPath":"table > tbody > tr"}} -->
	<!-- LEDGER:END step=6 -->
6. SQL: Verify SQLite contains both orders using {{latestOrderId}} and {{earlierOrderId}} from the interface. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
7. SQL: Verify SQLite stock for "PRD-001" and "PRD-002" is reduced by the respective quantities ordered (1 and 2) from {{startingStockPrd001}} and {{startingStockPrd002}}. <!-- ORIGINAL --> <!-- SQL: deferred to execution -->

## Notes for Explorer
- Source: scenarios/web/inventory/featurefiles/inventory-discovered.feature.
- Graph trace and stable scenario IDs are copied from the approved feature and matching output/discovery/trace.json entries.
- The common reset step is a fixture precondition and must run before each scenario, not as a UI action.
- SQL steps are deferred to execution; no SQL result is claimed here. Correlate persisted orders with the order ID(s) captured from the UI.
- Selectors were captured from live Playwright CLI snapshots. The configured web app-context value is a URL, not a resolvable app-context filename; no context file was read or created.
