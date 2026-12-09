Feature: Inventory Discovered

  @TC-001
  Scenario: Find a product by a case-insensitive product ID
    Given the synthetic inventory is reset
    And I am signed in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}
    When I search the catalogue for product ID "prd-002"
    Then the matching product is "PRD-002" named "Monitor"
    And the displayed stock and price match the product record in SQLite

  @TC-002
  Scenario: Place a three-unit Laptop order and verify its persisted effects
    Given the synthetic inventory is reset
    And I am signed in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}
    And I capture the current SQLite stock for product "PRD-001"
    When I place an order for 3 units of "PRD-001"
    Then the confirmation displays an order ID, quantity 3, total £1,500.00, and the remaining stock
    And SQLite contains the order whose ID matches the displayed order ID with product "PRD-001", quantity 3, and total 150000 pence
    And SQLite shows the product stock reduced by 3 from the captured starting stock

  @TC-003
  Scenario: Complete an order for all remaining Laptop stock
    Given the synthetic inventory is reset
    And I am signed in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}
    And I capture the current SQLite stock and price for product "PRD-001"
    When I place an order for exactly the captured available stock of "PRD-001"
    Then the confirmation displays the order ID, ordered quantity, calculated total, and zero remaining stock
    And SQLite contains the order whose ID matches the displayed order ID with the captured quantity and calculated total
    And SQLite shows zero stock for product "PRD-001"

  @TC-004
  Scenario: Reject a fractional order quantity without changing inventory
    Given the synthetic inventory is reset
    And I am signed in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}
    And I capture the SQLite stock and order count
    When I try to place an order for 1.5 units of "PRD-001"
    Then the page reports that quantity must be a positive integer
    And SQLite shows the same stock and order count captured before the rejected order

  @TC-005
  Scenario: Require authentication before showing the product catalogue
    Given the synthetic inventory is reset
    And I am not signed in
    When I open the Products page
    Then the sign-in form is displayed instead of the product catalogue
    And SQLite contains no orders created by this visit

  @TC-006
  Scenario: End the authenticated session when signing out
    Given the synthetic inventory is reset
    And I am signed in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}
    When I sign out
    Then the sign-in form is displayed
    And the application session is unauthenticated

  @TC-007
  Scenario: Show newly created orders first in order history
    Given the synthetic inventory is reset
    And I am signed in as {{ENV.TEST_USERNAME}} using {{ENV.TEST_PASSWORD}}
    And I capture the starting stock for products "PRD-001" and "PRD-002"
    When I place an order for 1 unit of "PRD-001" and then 2 units of "PRD-002"
    And I open order history
    Then the order history shows the latest order before the earlier order with their product names, quantities, and totals
    And SQLite contains both orders using the IDs shown in the interface
    And SQLite stock for each product is reduced by the quantity ordered
