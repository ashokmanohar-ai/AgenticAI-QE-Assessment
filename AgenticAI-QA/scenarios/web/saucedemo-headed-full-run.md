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

## Steps

1. Navigate to {{ENV.BASE_URL}}
2. VERIFY: The login page is displayed
3. Enter {{TEST_DATA.username}} in the username field
4. Enter {{TEST_DATA.password}} in the password field
5. Click the Login button
6. VERIFY: The Products page is displayed
7. VERIFY: At least one product is visible in the inventory list
8. VERIFY: The shopping cart icon is visible in the page header

## Detail Level: MEDIUM (Explorer will confirm selectors and waits)
Steps are based on the known SauceDemo application flow. The Explorer will verify exact selectors and wait strategies during live exploration. An enriched version will be saved at saucedemo-headed-full-run.enriched.md after exploration.

## Notes for Explorer
- Application is SauceDemo (https://www.saucedemo.com/) — a standard demo e-commerce site
- Login page has a username input, password input, and a Login button
- After login, the inventory page (Products) should appear with product cards
- Shopping cart icon is in the top-right header area
- Credentials must be read from test-data JSON, not embedded in the spec or page objects

## Original Description
> Application: SauceDemo
> URL: https://www.saucedemo.com/
> Credentials: Username = standard_user, Password = secret_sauce
>
> Scenario steps (preserve ALL 8 steps, exact order, do NOT merge or omit any):
> 1. Open the SauceDemo application.
> 2. Verify that the login page is displayed.
> 3. Enter the username.
> 4. Enter the password.
> 5. Click Login.
> 6. Verify that the Products page is displayed.
> 7. Verify that at least one product is visible.
> 8. Verify that the shopping cart icon is visible.
