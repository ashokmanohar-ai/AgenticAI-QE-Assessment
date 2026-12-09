# Scenario: SauceDemo Headed Full Run

## Metadata
- **Module:** SauceDemo Login and Inventory
- **Priority:** P1
- **Type:** web
- **Tags:** regression, P1, saucedemo, smoke
- **Depends On:** None
- **Produces:** None

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** {{TEST_DATA.username}} / {{TEST_DATA.password}}

## Test Data
| Field | Value | Notes |
|-------|-------|-------|
| username | {{TEST_DATA.username}} | Loaded from test-data/web/saucedemo-headed-full-run.json |
| password | {{TEST_DATA.password}} | Loaded from test-data/web/saucedemo-headed-full-run.json |

## Detail Level: EXPLORER-VERIFIED
Steps verified during live exploration on 2026-08-31.
Element data captured from the accessibility snapshot (role, name, ref) with DOM probe for id/testId enrichment.
Page sections map steps to pages for the Builder agent.
ORIGINAL/EXPANDED/DISCOVERED tags show provenance.
User may edit this file. Explorer will NOT modify it on future runs.

## App Behavior: server-rendered
Navigation from login (/) to inventory (/inventory.html) produced an immediate full-page load — URL and DOM content both changed together after the Login button click. The snapshot was available without any async landmark wait. No SPA route-change pattern observed; content is fully rendered at `domcontentloaded`.
Builder: use `page.waitForLoadState('load')` after login click; landmark VERIFY with `expect(loc).toBeVisible()` is sufficient — no extended timeout needed.

## Steps

### LoginPage (/)

1. Navigate to {{ENV.BASE_URL}} <!-- ORIGINAL -->

2. VERIFY: The login page is displayed <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"LoginPage","key":"usernameInput","primary":"testid=username","fallbacks":["#user-name","input[placeholder='Username']"],"type":"input","fingerprint":{"tag":"input","id":"user-name","testId":"username","text":null,"cssPath":"#user-name"}} -->
   <!-- LEDGER:END step=2 -->

3. Enter {{TEST_DATA.username}} in the username field <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"LoginPage","key":"usernameInput","primary":"testid=username","fallbacks":["#user-name","input[placeholder='Username']"],"type":"input","fingerprint":{"tag":"input","id":"user-name","testId":"username","text":null,"cssPath":"#user-name"}} -->
   <!-- LEDGER:END step=3 -->

4. Enter {{TEST_DATA.password}} in the password field <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"LoginPage","key":"passwordInput","primary":"testid=password","fallbacks":["#password","input[placeholder='Password']"],"type":"input","fingerprint":{"tag":"input","id":"password","testId":"password","text":null,"cssPath":"#password"}} -->
   <!-- LEDGER:END step=4 -->

5. Click the Login button <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"LoginPage","key":"loginButton","primary":"testid=login-button","fallbacks":["#login-button","input[type='submit']"],"type":"button","fingerprint":{"tag":"input","id":"login-button","testId":"login-button","text":null,"cssPath":"#login-button"}} -->
   <!-- LEDGER:END step=5 -->
   <!-- DISCOVERED: Login button is an input[type='submit'] element, not a native button. After click the page performs a full server-side navigation to /inventory.html. -->

### InventoryPage (/inventory.html)

6. VERIFY: The Products page is displayed <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"InventoryPage","key":"productsTitle","primary":"testid=title","fallbacks":["span.title",".title:has-text('Products')"],"type":"text","fingerprint":{"tag":"span","id":null,"testId":"title","text":"Products","cssPath":"span.title"}} -->
   <!-- LEDGER:END step=6 -->

7. VERIFY: At least one product is visible in the inventory list <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"InventoryPage","key":"inventoryItems","primary":"[data-test='inventory-item']","fallbacks":[".inventory_item","[data-test='inventory-list'] .inventory_item"],"type":"structural","fingerprint":{"tag":"div","id":null,"testId":"inventory-item","text":null,"cssPath":".inventory_list > .inventory_item"}} -->
   <!-- LEDGER:END step=7 -->
   <!-- DISCOVERED: Inventory list renders 6 product cards on page load. Each card has data-test='inventory-item'. The parent container has class 'inventory_list'. -->

8. VERIFY: The shopping cart icon is visible in the page header <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"InventoryPage","key":"shoppingCartIcon","primary":"testid=shopping-cart-link","fallbacks":["a.shopping_cart_link",".shopping_cart_container a"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":"shopping-cart-link","text":null,"cssPath":"a.shopping_cart_link"}} -->
   <!-- LEDGER:END step=8 -->
   <!-- DISCOVERED: Shopping cart icon is an anchor element (a.shopping_cart_link) in the top-right header. It does not appear in the accessibility snapshot by name — located via DOM query on class. data-test='shopping-cart-link' is the stable selector. -->
