# Scenario: SauceDemo Smoke Test

**Type:** web
**URL:** https://www.saucedemo.com/
**Tags:** @smoke @P0
**Priority:** P0
**Browser:** chromium

---

## Description

Smoke test that verifies the core SauceDemo login flow and validates the Products inventory page is accessible after login.

---

## Steps

1. Navigate to https://www.saucedemo.com/
2. VERIFY the login page is displayed (username input, password input, and login button are visible)
3. Fill username field with `standard_user` and password field with `secret_sauce`, then click the Login button
4. VERIFY the Products page header is displayed (text "Products" is visible)
5. VERIFY at least one product card is visible in the inventory list
6. VERIFY the shopping cart icon is visible in the page header
