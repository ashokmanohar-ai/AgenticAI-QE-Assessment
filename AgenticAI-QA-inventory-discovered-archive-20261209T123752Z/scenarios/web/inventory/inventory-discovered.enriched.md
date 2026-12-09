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

## Detail Level: EXPLORER-VERIFIED
All UI steps across the seven approved scenarios were verified live on 2026-12-09. Element selectors were captured from scoped Playwright CLI accessibility snapshots and validated against the live DOM or successful strict-role interactions. SQL assertions and captures remain deferred to execution.

## App Behavior: unknown
The login flow changed the URL from / to /products, and the New order link changed it to /orders/new; both destination landmarks were present in the returned snapshots. Submitting an order changed the page content in place without changing /orders/new. Sign out removed the planted window marker and navigated to /, confirming a real document navigation. Because the route transitions showed mixed behavior and no measurable asynchronous render delay or hydration interval was established, the rendering class remains unknown. Prefer URL and landmark waits; do not assume networkidle.

## Common Setup
1. FIXTURE: Reset the synthetic inventory to its approved seed precondition before each scenario.

## Steps

### Scenario: Find a product by a case-insensitive product ID
- **Tags:** @TC-001, web, regression, P1
- **Traces:** TC-001
- **Graph fact IDs:** products-page, api-products, business-product-search, products-table, inventory-seed-fixture

### SignInPage (/)
1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["#username","input[autocomplete='username']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Username","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["#password","input[autocomplete='current-password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Password","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["button:has-text('Sign in')","text=Sign in"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=1 -->

### ProductsPage (/products)
2. Search the catalogue for product ID "prd-002". <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"productSearchInput","primary":"role=textbox[name='Search products']","fallbacks":["input[placeholder='Name or product ID']","text=Search products"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Search products","cssPath":null}} -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"productSearchButton","primary":"role=button[name='Search']","fallbacks":["button:has-text('Search')","text=Search"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Search","cssPath":null}} -->
   <!-- LEDGER:END step=2 -->
3. VERIFY: The matching product is "PRD-002" named "Monitor". <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"productResultsRows","primary":"tbody tr","fallbacks":["table tbody tr","main table tbody tr"],"type":"structural","fingerprint":{"tag":"tr","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- LEDGER:END step=3 -->
4. SQL: Assert that the displayed stock and price match the SQLite product record for "PRD-002".

### Scenario: Place a three-unit Laptop order and verify its persisted effects
- **Tags:** @TC-002, web, regression, P1
- **Traces:** TC-002
- **Graph fact IDs:** create-order-page, api-orders-post, successful-order-flow, business-order-total, business-stock-limit, business-atomic-order, inventory-seed-fixture, products-table, orders-table

### SignInPage (/)
1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["#username","input[autocomplete='username']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Username","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["#password","input[autocomplete='current-password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Password","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["button:has-text('Sign in')","text=Sign in"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=1 -->
2. SQL: CAPTURE the current SQLite stock for product "PRD-001" as {{startingStock}}. <!-- ORIGINAL -->
   <!-- SQL: deferred to execution -->
### ProductsPage (/products)
3. Place an order for 3 units of "PRD-001". <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name='New order']","fallbacks":["a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"New order","cssPath":null}} -->

### OrderFormPage (/orders/new)
   <!-- ELEMENT: {"page":"OrderFormPage","key":"orderProductSelect","primary":"role=combobox[name='Product']","fallbacks":["label=Product","select"],"type":"select","fingerprint":{"tag":"select","id":null,"testId":null,"text":"Product","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"orderQuantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["input[type='number']","label=Quantity"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Quantity","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["button:has-text('Place order')","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Place order","cssPath":null}} -->
   <!-- LEDGER:END step=3 -->
   <!-- DISCOVERED: The order form is reached from Products through the New order link. Submitting the form replaces the main content with an order confirmation without changing the /orders/new URL. -->

### OrderConfirmationPage (/orders/new)
4. CAPTURE: The order ID displayed in the confirmation as {{orderId}}. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderIdValue","primary":"dt:has-text('Order ID') + dd","fallbacks":["dd:nth-of-type(1)","xpath=//dt[normalize-space(.)='Order ID']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"1","cssPath":null}} -->
   <!-- LEDGER:END step=4 -->
5. VERIFY: The confirmation displays {{orderId}}, quantity 3, total £1,500.00, and the remaining stock. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderConfirmationHeading","primary":"role=heading[name='Order confirmation']","fallbacks":["h1:has-text('Order confirmation')","text=Order confirmation"],"type":"text","fingerprint":{"tag":"h1","id":null,"testId":null,"text":"Order confirmation","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderIdValue","primary":"dt:has-text('Order ID') + dd","fallbacks":["dd:nth-of-type(1)","xpath=//dt[normalize-space(.)='Order ID']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"1","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderQuantityValue","primary":"role=definition[name='3']","fallbacks":["dt:has-text('Quantity') + dd","xpath=//dt[normalize-space(.)='Quantity']/following-sibling::dd[1]","main dl > dd:nth-of-type(3)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"3","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderTotalValue","primary":"role=definition[name='£1,500.00']","fallbacks":["dt:has-text('Total') + dd","xpath=//dt[normalize-space(.)='Total']/following-sibling::dd[1]","main dl > dd:nth-of-type(4)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"£1,500.00","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"remainingStockValue","primary":"role=definition[name='7']","fallbacks":["dt:has-text('Remaining stock') + dd","dd"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"7","cssPath":null}} -->
   <!-- LEDGER:END step=5 -->
6. SQL: Assert that the order whose ID matches {{orderId}} has product "PRD-001", quantity 3, and total 150000 pence. <!-- ORIGINAL -->
   <!-- SQL: deferred to execution -->
7. SQL: Assert that SQLite stock for "PRD-001" is reduced by 3 from {{startingStock}}. <!-- ORIGINAL -->
   <!-- SQL: deferred to execution -->

### Scenario: Complete an order for all remaining Laptop stock
- **Tags:** @TC-003, web, regression, P1
- **Traces:** TC-003
- **Graph fact IDs:** create-order-page, api-orders-post, business-stock-limit, business-order-total, inventory-seed-fixture, products-table, orders-table

### SignInPage (/)
1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["#username","input[autocomplete='username']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Username","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["#password","input[autocomplete='current-password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Password","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["button:has-text('Sign in')","text=Sign in"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=1 -->
2. SQL: CAPTURE the current SQLite stock and price for product "PRD-001" as {{availableStock}} and {{unitPricePence}}. <!-- ORIGINAL -->
   <!-- SQL: deferred to execution -->
### ProductsPage (/products)
3. Place an order for exactly {{availableStock}} units of "PRD-001". <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name='New order']","fallbacks":["a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"New order","cssPath":null}} -->

### OrderFormPage (/orders/new)
   <!-- ELEMENT: {"page":"OrderFormPage","key":"orderProductSelect","primary":"role=combobox[name='Product']","fallbacks":["label=Product","select"],"type":"select","fingerprint":{"tag":"select","id":null,"testId":null,"text":"Product","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"orderQuantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["input[type='number']","label=Quantity"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Quantity","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["button:has-text('Place order')","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Place order","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"availableStockDisplay","primary":"role=definition[name='10']","fallbacks":["dt:has-text('Available stock') + dd","aside dl dd:nth-of-type(2)","aside dl > dt:nth-of-type(2) + dd"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"10","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"unitPriceDisplay","primary":"role=definition[name='£500.00']","fallbacks":["dt:has-text('Unit price') + dd","aside dl dd:nth-of-type(3)","aside dl > dt:nth-of-type(3) + dd"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"£500.00","cssPath":null}} -->
   <!-- LEDGER:END step=3 -->
   <!-- DISCOVERED: The order summary exposes current availability and unit price; changing quantity recalculates the estimated total before submission. -->

### OrderConfirmationPage (/orders/new)
4. CAPTURE: The order ID displayed in the confirmation as {{orderId}}. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderIdValue","primary":"dt:has-text('Order ID') + dd","fallbacks":["dd:nth-of-type(1)","xpath=//dt[normalize-space(.)='Order ID']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"1","cssPath":null}} -->
   <!-- LEDGER:END step=4 -->
5. VERIFY: The confirmation displays {{orderId}}, ordered quantity {{availableStock}}, the calculated total ({{availableStock}} multiplied by {{unitPricePence}} pence), and zero remaining stock. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderConfirmationHeading","primary":"role=heading[name='Order confirmation']","fallbacks":["h1:has-text('Order confirmation')","text=Order confirmation"],"type":"text","fingerprint":{"tag":"h1","id":null,"testId":null,"text":"Order confirmation","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderIdValue","primary":"dt:has-text('Order ID') + dd","fallbacks":["dd:nth-of-type(1)","xpath=//dt[normalize-space(.)='Order ID']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"1","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderQuantityValue","primary":"role=definition[name='10']","fallbacks":["dt:has-text('Quantity') + dd","xpath=//dt[normalize-space(.)='Quantity']/following-sibling::dd[1]","main dl > dd:nth-of-type(3)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"10","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderTotalValue","primary":"role=definition[name='£5,000.00']","fallbacks":["dt:has-text('Total') + dd","xpath=//dt[normalize-space(.)='Total']/following-sibling::dd[1]","main dl > dd:nth-of-type(4)"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"£5,000.00","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"remainingStockValue","primary":"role=definition[name='0']","fallbacks":["dt:has-text('Remaining stock') + dd","xpath=//dt[normalize-space(.)='Remaining stock']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"0","cssPath":null}} -->
   <!-- LEDGER:END step=5 -->
6. SQL: Assert that the order whose ID matches {{orderId}} has quantity {{availableStock}} and total {{availableStock}} multiplied by {{unitPricePence}} pence. <!-- ORIGINAL -->
   <!-- SQL: deferred to execution -->
7. SQL: Assert that SQLite shows zero stock for product "PRD-001". <!-- ORIGINAL -->
   <!-- SQL: deferred to execution -->

### Scenario: Reject a fractional order quantity without changing inventory
- **Tags:** @TC-004, web, regression, P1
- **Traces:** TC-004
- **Graph fact IDs:** create-order-page, api-orders-post, validation-order-quantity, business-atomic-order, products-table, orders-table

### SignInPage (/)
1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["#username","input[autocomplete='username']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Username","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["#password","input[autocomplete='current-password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Password","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["button:has-text('Sign in')","text=Sign in"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=1 -->
2. SQL: CAPTURE the current SQLite stock and order count as {{startingStock}} and {{startingOrderCount}}. <!-- ORIGINAL -->
   <!-- SQL: deferred to execution -->
### ProductsPage (/products)
3. Try to place an order for 1.5 units of "PRD-001". <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name='New order']","fallbacks":["a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"New order","cssPath":null}} -->

### OrderFormPage (/orders/new)
   <!-- ELEMENT: {"page":"OrderFormPage","key":"orderProductSelect","primary":"role=combobox[name='Product']","fallbacks":["label=Product","select"],"type":"select","fingerprint":{"tag":"select","id":null,"testId":null,"text":"Product","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"orderQuantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["input[type='number']","label=Quantity"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Quantity","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["button:has-text('Place order')","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Place order","cssPath":null}} -->
   <!-- LEDGER:END step=3 -->
4. VERIFY: The page reports that quantity must be a positive integer. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"quantityValidationAlert","primary":"role=alert","fallbacks":["form [role='alert']","main [role='alert']","form p[role='alert']"],"type":"text","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Quantity must be a positive integer","cssPath":null}} -->
   <!-- LEDGER:END step=4 -->
5. SQL: Assert that SQLite shows the same stock and order count captured before the rejected order ({{startingStock}} and {{startingOrderCount}}). <!-- ORIGINAL -->
   <!-- SQL: deferred to execution -->

### Scenario: Require authentication before showing the product catalogue
- **Tags:** @TC-005, web, regression, P1
- **Traces:** TC-005
- **Graph fact IDs:** products-page, api-session, business-auth-required, authentication-flow, products-table, orders-table

### SignInPage (<variable>)
<!-- OBSERVED_PATHS: /, /products — the unauthenticated sign-in view is rendered at the root and remains visible on the protected Products route. -->
1. PRECONDITION: The user is not signed in. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInHeading","primary":"role=heading[name='Sign in']","fallbacks":["h2:has-text('Sign in')","text=Sign in"],"type":"text","fingerprint":{"tag":"h2","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=1 -->
2. Open the Products page. <!-- ORIGINAL -->
   <!-- LEDGER:END step=2 -->
3. VERIFY: The sign-in form is displayed instead of the product catalogue. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInHeading","primary":"role=heading[name='Sign in']","fallbacks":["h2:has-text('Sign in')","text=Sign in"],"type":"text","fingerprint":{"tag":"h2","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"productCatalogueTable","primary":"table","fallbacks":["main table","[role='table']"],"type":"structural","fingerprint":{"tag":"table","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- LEDGER:END step=3 -->
4. SQL: Assert that SQLite contains no orders created by this visit. <!-- ORIGINAL -->
   <!-- SQL: deferred to execution -->

### Scenario: End the authenticated session when signing out
- **Tags:** @TC-006, web, regression, P1
- **Traces:** TC-006
- **Graph fact IDs:** authentication-flow, api-logout, api-session, business-session-lifetime

### SignInPage (<variable>)
<!-- OBSERVED_PATHS: /, /products — the unauthenticated sign-in view appears at the root and on the protected Products route after logout. -->
1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["#username","input[autocomplete='username']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Username","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["#password","input[autocomplete='current-password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Password","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["button:has-text('Sign in')","text=Sign in"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=1 -->

### ProductsPage (/products)
2. Sign out. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"signOutLink","primary":"role=link[name='Sign out']","fallbacks":["a[href='/logout']","text=Sign out"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"Sign out","cssPath":null}} -->
   <!-- LEDGER:END step=2 -->
   <!-- DISCOVERED: Clicking Sign out clears the authenticated state and performs a real document navigation; the resulting view is the sign-in form at the root route. -->

### SignInPage (<variable>)
<!-- OBSERVED_PATHS: /, /products — both routes render the unauthenticated sign-in view. -->
3. VERIFY: The sign-in form is displayed. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInHeading","primary":"role=heading[name='Sign in']","fallbacks":["h2:has-text('Sign in')","text=Sign in"],"type":"text","fingerprint":{"tag":"h2","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=3 -->
4. VERIFY: The application session is unauthenticated. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"productCatalogueTable","primary":"table","fallbacks":["main table","[role='table']"],"type":"structural","fingerprint":{"tag":"table","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- LEDGER:END step=4 -->

### Scenario: Show newly created orders first in order history
- **Tags:** @TC-007, web, regression, P1
- **Traces:** TC-007
- **Graph fact IDs:** order-history-page, order-history-flow, api-orders-get, api-orders-post, business-history-join, business-order-total, business-atomic-order, products-table, orders-table

### SignInPage (/)
1. Sign in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["#username","input[autocomplete='username']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Username","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["#password","input[autocomplete='current-password']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Password","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["button:has-text('Sign in')","text=Sign in"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=1 -->
2. SQL: CAPTURE the starting SQLite stock for products "PRD-001" and "PRD-002" as {{startingStock001}} and {{startingStock002}}. <!-- ORIGINAL -->
   <!-- SQL: deferred to execution -->
### ProductsPage (/products)
3. Place an order for 1 unit of "PRD-001". <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name='New order']","fallbacks":["a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"New order","cssPath":null}} -->

### OrderFormPage (/orders/new)
   <!-- ELEMENT: {"page":"OrderFormPage","key":"orderProductSelect","primary":"role=combobox[name='Product']","fallbacks":["label=Product","select"],"type":"select","fingerprint":{"tag":"select","id":null,"testId":null,"text":"Product","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"orderQuantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["input[type='number']","label=Quantity"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Quantity","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["button:has-text('Place order')","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Place order","cssPath":null}} -->
   <!-- LEDGER:END step=3 -->
   <!-- DISCOVERED: Form submission updates the order confirmation in place at the /orders/new route. -->

### OrderConfirmationPage (/orders/new)
4. CAPTURE: The displayed order ID as {{earlierOrderId}}. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderIdValue","primary":"dt:has-text('Order ID') + dd","fallbacks":["dd:nth-of-type(1)","xpath=//dt[normalize-space(.)='Order ID']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"1","cssPath":null}} -->
   <!-- LEDGER:END step=4 -->
5. Place an order for 2 units of "PRD-002". <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"createOrderLink","primary":"role=link[name='Create order']","fallbacks":["text=Create order","a[href='/orders/new']"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"Create order","cssPath":null}} -->

### OrderFormPage (/orders/new)
   <!-- ELEMENT: {"page":"OrderFormPage","key":"orderProductSelect","primary":"role=combobox[name='Product']","fallbacks":["label=Product","select"],"type":"select","fingerprint":{"tag":"select","id":null,"testId":null,"text":"Product","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"orderQuantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["input[type='number']","label=Quantity"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Quantity","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderFormPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["button:has-text('Place order')","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Place order","cssPath":null}} -->
   <!-- LEDGER:END step=5 -->

### OrderConfirmationPage (/orders/new)
6. CAPTURE: The displayed order ID as {{latestOrderId}}. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderIdValue","primary":"dt:has-text('Order ID') + dd","fallbacks":["dd:nth-of-type(1)","xpath=//dt[normalize-space(.)='Order ID']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":"2","cssPath":null}} -->
   <!-- LEDGER:END step=6 -->
7. Open order history. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"viewOrderHistoryLink","primary":"role=link[name='View order history']","fallbacks":["a[href='/orders']","text=View order history"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"View order history","cssPath":null}} -->
   <!-- LEDGER:END step=7 -->

### OrderHistoryPage (/orders)
8. VERIFY: Order history shows the latest order before the earlier order, with their product names, quantities, and totals. <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderHistoryPage","key":"orderHistoryHeading","primary":"role=heading[name='Order history']","fallbacks":["h1:has-text('Order history')","text=Order history"],"type":"text","fingerprint":{"tag":"h1","id":null,"testId":null,"text":"Order history","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderHistoryPage","key":"orderHistoryRows","primary":"tbody tr","fallbacks":["table tbody tr","main table tbody tr"],"type":"structural","fingerprint":{"tag":"tr","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderHistoryPage","key":"orderHistoryOrderIds","primary":"tbody tr td:first-child","fallbacks":["table tbody tr td:first-child","main table tbody tr td:first-child"],"type":"structural","fingerprint":{"tag":"td","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderHistoryPage","key":"orderHistoryProductNames","primary":"tbody tr td:nth-child(2)","fallbacks":["table tbody tr td:nth-child(2)","main table tbody tr td:nth-child(2)"],"type":"structural","fingerprint":{"tag":"td","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderHistoryPage","key":"orderHistoryQuantities","primary":"tbody tr td:nth-child(4)","fallbacks":["table tbody tr td:nth-child(4)","main table tbody tr td:nth-child(4)"],"type":"structural","fingerprint":{"tag":"td","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderHistoryPage","key":"orderHistoryTotals","primary":"tbody tr td:nth-child(5)","fallbacks":["table tbody tr td:nth-child(5)","main table tbody tr td:nth-child(5)"],"type":"structural","fingerprint":{"tag":"td","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- LEDGER:END step=8 -->
   <!-- DISCOVERED: Order history is a standard HTML table whose newest transaction appears first; product, quantity, and total use consistent columns. -->
9. SQL: Assert that SQLite contains both orders using {{latestOrderId}} and {{earlierOrderId}} from the interface. <!-- ORIGINAL -->
   <!-- SQL: deferred to execution -->
10. SQL: Assert that SQLite stock for each product is reduced by its ordered quantity (1 for "PRD-001" and 2 for "PRD-002") from {{startingStock001}} and {{startingStock002}}. <!-- ORIGINAL -->
    <!-- SQL: deferred to execution -->

## Notes for Explorer
- Each scenario is independent and requires the approved fixture reset before execution.
- SQL assertions/captures are deferred to execution; no SQL was executed during exploration.
- Order IDs are captured from the live confirmation UI where present.
