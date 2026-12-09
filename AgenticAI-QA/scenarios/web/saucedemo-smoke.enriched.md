# Scenario: SauceDemo Smoke Test

**Type:** web
**URL:** https://www.saucedemo.com/
**Tags:** @smoke @P0
**Priority:** P0
**Browser:** chromium
**Explored:** 2026-08-31
**App-Pacing:** server-rendered (no SPA framework detected; pages are full reloads on login)

---

## Description

Smoke test that verifies the core SauceDemo login flow and validates the Products inventory page is accessible after login.

---

## Steps

1. Navigate to https://www.saucedemo.com/
<!-- ELEMENT
{
  "key": "loginPage",
  "description": "Login page root / page load verification",
  "selector": "https://www.saucedemo.com/",
  "selectorType": "url",
  "locatorStrategy": "navigation",
  "page": "LoginPage",
  "verified": true
}
-->

2. VERIFY the login page is displayed (username input, password input, and login button are visible)
<!-- ELEMENT
{
  "key": "usernameInput",
  "description": "Username text input on login page",
  "selector": "[data-test=\"username\"]",
  "selectorType": "data-test",
  "locatorStrategy": "data-test attribute — stable, semantic",
  "page": "LoginPage",
  "verified": true
}
-->
<!-- ELEMENT
{
  "key": "passwordInput",
  "description": "Password text input on login page",
  "selector": "[data-test=\"password\"]",
  "selectorType": "data-test",
  "locatorStrategy": "data-test attribute — stable, semantic",
  "page": "LoginPage",
  "verified": true
}
-->
<!-- ELEMENT
{
  "key": "loginButton",
  "description": "Login submit button",
  "selector": "[data-test=\"login-button\"]",
  "selectorType": "data-test",
  "locatorStrategy": "data-test attribute — stable, semantic",
  "page": "LoginPage",
  "verified": true
}
-->

3. Fill username field with `standard_user` and password field with `secret_sauce`, then click the Login button

4. VERIFY the Products page header is displayed (text "Products" is visible)
<!-- ELEMENT
{
  "key": "productsTitle",
  "description": "Products page title heading",
  "selector": "[data-test=\"title\"]",
  "selectorType": "data-test",
  "locatorStrategy": "data-test attribute — stable, semantic",
  "page": "InventoryPage",
  "verified": true,
  "expectedText": "Products"
}
-->

5. VERIFY at least one product card is visible in the inventory list
<!-- ELEMENT
{
  "key": "inventoryItem",
  "description": "Individual product card in inventory list (6 found in live probe)",
  "selector": "[data-test=\"inventory-item\"]",
  "selectorType": "data-test",
  "locatorStrategy": "data-test attribute — stable, semantic",
  "page": "InventoryPage",
  "verified": true,
  "count": 6
}
-->
<!-- ELEMENT
{
  "key": "inventoryList",
  "description": "Inventory list container",
  "selector": ".inventory_list",
  "selectorType": "css-class",
  "locatorStrategy": "CSS class — stable SauceDemo class",
  "page": "InventoryPage",
  "verified": true
}
-->

6. VERIFY the shopping cart icon is visible in the page header
<!-- ELEMENT
{
  "key": "shoppingCartLink",
  "description": "Shopping cart icon link in page header",
  "selector": "[data-test=\"shopping-cart-link\"]",
  "selectorType": "data-test",
  "locatorStrategy": "data-test attribute — stable, semantic",
  "page": "InventoryPage",
  "verified": true
}
-->
<!-- ELEMENT
{
  "key": "headerContainer",
  "description": "Page header container wrapping logo, cart icon, menu button",
  "selector": ".header_container",
  "selectorType": "css-class",
  "locatorStrategy": "CSS class — stable SauceDemo class",
  "page": "InventoryPage",
  "verified": true
}
-->

---

## DISCOVERED: App Behavior Patterns

- **Login URL:** https://www.saucedemo.com/ — full page (no SPA routing)
- **Post-login URL:** https://www.saucedemo.com/inventory.html — full reload navigation
- **Page title (browser):** "Swag Labs"
- **Login page logo text:** "Swag Labs" (`.login_logo`)
- **Inventory page logo text:** "Swag Labs" (`.app_logo`)
- **Inventory items:** 6 products loaded on first page load (no pagination)
- **Shopping cart badge:** absent when cart is empty (`.shopping_cart_badge` not present)
- **Selector quality:** All primary selectors use `[data-test="*"]` attributes — highest stability tier
- **Pacing:** domcontentloaded sufficient; no async data loading detected

---

## Detail Level

Explored all 6 steps. All interactions verified against live DOM.

## App Behavior

Standard server-rendered web app. Login redirects to inventory.html. No SSO, no CAPTCHA, no cookie banners detected.
