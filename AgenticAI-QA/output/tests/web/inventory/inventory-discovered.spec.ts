import {expect, test, type TestInfo} from '@playwright/test';
import {assertSql, queryDatabase, resetInventory} from '../../../core/database';
import {LoginPage} from '../../../pages/inventory/LoginPage';
import {ProductsPage} from '../../../pages/inventory/ProductsPage';
import {CreateOrderPage} from '../../../pages/inventory/CreateOrderPage';
import {OrderConfirmationPage} from '../../../pages/inventory/OrderConfirmationPage';
import {OrderHistoryPage} from '../../../pages/inventory/OrderHistoryPage';
import inventoryData from '../../../test-data/web/inventory/inventory-discovered.json';

function parseGbpToPence(value: string): number {
  return Math.round(Number(value.replace(/[£,\s]/g, '')) * 100);
}

function formatPenceAsGbp(value: number): string {
  return new Intl.NumberFormat('en-GB', {style: 'currency', currency: 'GBP'}).format(value / 100);
}

async function attachTrace(testInfo: TestInfo, scenarioId: string, factIds: string[]): Promise<void> {
  await testInfo.attach(`Graph trace ${scenarioId}`, {
    body: JSON.stringify({scenarioId, factIds}, null, 2),
    contentType: 'application/json'
  });
}

async function attachSqlCapture(testInfo: TestInfo, label: string, sql: string, params: unknown[], rows: Record<string, unknown>[]): Promise<void> {
  await testInfo.attach(`SQL capture — ${label}`, {
    body: JSON.stringify({sql, params, rows}, null, 2),
    contentType: 'application/json'
  });
}

test.describe('Inventory Discovered', () => {
  test.beforeEach(async () => {
    await test.step('[Before Each] FIXTURE: Reset the synthetic inventory', async () => {
      console.log(`[${new Date().toISOString()}] [Before Each] FIXTURE: Reset the synthetic inventory`);
      resetInventory();
    });
  });

  test('Find a product by a case-insensitive product ID', {tag: ['@web', '@inventory', '@assessment', '@TC-001']}, async ({page}, testInfo) => {
    await attachTrace(testInfo, 'TC-001', ['products-page', 'api-products', 'business-product-search', 'products-table', 'inventory-seed-fixture']);
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const tc001 = inventoryData['TC-001'];

    await test.step('Step 1 — Sign in using the configured credentials', async () => {
      console.log(`[${new Date().toISOString()}] Step 1 — Sign in using the configured credentials`);
      await loginPage.navigate(process.env.BASE_URL!);
      await loginPage.fillUsername(process.env.TEST_USERNAME!);
      await loginPage.fillPassword(process.env.TEST_PASSWORD!);
      await loginPage.submitSignIn();
      await productsPage.waitForOrderLink('newOrderLink');
    });

    await test.step(`Step 2 — Search the catalogue for product ID "${tc001.searchProductId}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 2 — Search the catalogue for product ID "${tc001.searchProductId}"`);
      await productsPage.search(tc001.searchProductId);
    });

    await test.step(`Step 3 — VERIFY: The matching product is "${tc001.expectedProductId}" named "${tc001.expectedProductName}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 3 — VERIFY: The matching product is "${tc001.expectedProductId}" named "${tc001.expectedProductName}"`);
      const cells = await productsPage.getProductRowCells(tc001.expectedProductId);
      expect(cells[0]).toBe(tc001.expectedProductId);
      expect(cells[1]).toBe(tc001.expectedProductName);
    });

    await test.step(`Step 4 — SQL: Verify displayed stock and price match SQLite for "${tc001.expectedProductId}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 4 — SQL: Verify displayed stock and price match SQLite for "${tc001.expectedProductId}"`);
      const cells = await productsPage.getProductRowCells(tc001.expectedProductId);
      if (cells.length < 4) {
        throw new Error('The captured product row did not expose the expected stock and price cells.');
      }
      await assertSql(
        testInfo,
        'TC-001 displayed stock and price match the product record',
        'SELECT stock, price_pence FROM products WHERE id = ?',
        [tc001.expectedProductId],
        [{stock: Number(cells[3]), price_pence: parseGbpToPence(cells[2])}]
      );
    });
  });

  test('Place a three-unit Laptop order and verify its persisted effects', {tag: ['@web', '@inventory', '@assessment', '@TC-002']}, async ({page}, testInfo) => {
    await attachTrace(testInfo, 'TC-002', ['create-order-page', 'api-orders-post', 'successful-order-flow', 'business-order-total', 'business-stock-limit', 'business-atomic-order', 'inventory-seed-fixture', 'products-table', 'orders-table']);
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const createOrderPage = new CreateOrderPage(page);
    const confirmationPage = new OrderConfirmationPage(page);
    const tc002 = inventoryData['TC-002'];
    let startingStock: number;
    let orderId!: string;

    await test.step('Step 1 — Sign in using the configured credentials', async () => {
      console.log(`[${new Date().toISOString()}] Step 1 — Sign in using the configured credentials`);
      await loginPage.navigate(process.env.BASE_URL!);
      await loginPage.fillUsername(process.env.TEST_USERNAME!);
      await loginPage.fillPassword(process.env.TEST_PASSWORD!);
      await loginPage.submitSignIn();
      await productsPage.waitForOrderLink('createOrderLink');
    });

    await test.step(`Step 2 — SQL: Capture current SQLite stock for "${tc002.productId}" as startingStock`, async () => {
      console.log(`[${new Date().toISOString()}] Step 2 — SQL: Capture current SQLite stock for "${tc002.productId}" as startingStock`);
      const rows = queryDatabase('SELECT stock FROM products WHERE id = ?', tc002.productId);
      if (rows.length !== 1) {
        throw new Error(`Expected one starting-stock row for ${tc002.productId}; received ${rows.length}.`);
      }
      await attachSqlCapture(testInfo, 'TC-002 starting stock', 'SELECT stock FROM products WHERE id = ?', [tc002.productId], rows);
      startingStock = Number(rows[0].stock);
    });

    await test.step(`Step 3 — Place an order for ${tc002.quantity} units of "${tc002.productId}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 3 — Place an order for ${tc002.quantity} units of "${tc002.productId}"`);
      await productsPage.openCreateOrder();
      await createOrderPage.waitForForm();
      await createOrderPage.selectProduct(tc002.productId);
      await createOrderPage.fillQuantity(tc002.quantity);
      await createOrderPage.placeOrder();
      await confirmationPage.waitForConfirmation();
    });

    await test.step('Step 4 — CAPTURE: The order ID displayed on the confirmation as orderId', async () => {
      console.log(`[${new Date().toISOString()}] Step 4 — CAPTURE: The order ID displayed on the confirmation as orderId`);
      orderId = await confirmationPage.getText('orderIdValue');
    });

    await test.step(`Step 5 — VERIFY: The confirmation displays the order ID, quantity ${tc002.quantity}, total ${formatPenceAsGbp(tc002.expectedTotalPence)}, and remaining stock`, async () => {
      console.log(`[${new Date().toISOString()}] Step 5 — VERIFY: The confirmation displays the order ID, quantity ${tc002.quantity}, total ${formatPenceAsGbp(tc002.expectedTotalPence)}, and remaining stock`);
      expect(await confirmationPage.getText('orderConfirmationHeading')).toBe('Order confirmation');
      expect(await confirmationPage.getText('orderIdValue')).toBe(orderId);
      expect(await confirmationPage.getText('confirmedQuantity')).toBe(String(tc002.quantity));
      expect(await confirmationPage.getText('confirmedTotal')).toBe(formatPenceAsGbp(tc002.expectedTotalPence));
      expect(Number(await confirmationPage.getText('remainingStock'))).toBe(startingStock - tc002.quantity);
    });

    await test.step(`Step 6 — SQL: Verify SQLite order ${orderId} has product "${tc002.productId}", quantity ${tc002.quantity}, and total ${tc002.expectedTotalPence} pence`, async () => {
      console.log(`[${new Date().toISOString()}] Step 6 — SQL: Verify persisted order by the captured interface ID`);
      await assertSql(
        testInfo,
        'TC-002 persisted order matches the confirmation',
        'SELECT id, product_id, quantity, total_pence FROM orders WHERE id = ? AND product_id = ?',
        [Number(orderId), tc002.productId],
        [{id: Number(orderId), product_id: tc002.productId, quantity: tc002.quantity, total_pence: tc002.expectedTotalPence}]
      );
    });

    await test.step(`Step 7 — SQL: Verify SQLite stock for "${tc002.productId}" is reduced by ${tc002.quantity} from startingStock`, async () => {
      console.log(`[${new Date().toISOString()}] Step 7 — SQL: Verify the product stock reduction from startingStock`);
      await assertSql(
        testInfo,
        'TC-002 product stock is reduced by the ordered quantity',
        'SELECT stock FROM products WHERE id = ?',
        [tc002.productId],
        [{stock: startingStock - tc002.quantity}]
      );
    });
  });

  test('Complete an order for all remaining Laptop stock', {tag: ['@web', '@inventory', '@assessment', '@TC-003']}, async ({page}, testInfo) => {
    await attachTrace(testInfo, 'TC-003', ['create-order-page', 'api-orders-post', 'business-stock-limit', 'business-order-total', 'inventory-seed-fixture', 'products-table', 'orders-table']);
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const createOrderPage = new CreateOrderPage(page);
    const confirmationPage = new OrderConfirmationPage(page);
    const tc003 = inventoryData['TC-003'];
    let availableStock!: number;
    let unitPricePence!: number;
    let expectedTotalPence!: number;
    let orderId!: string;

    await test.step('Step 1 — Sign in using the configured credentials', async () => {
      console.log(`[${new Date().toISOString()}] Step 1 — Sign in using the configured credentials`);
      await loginPage.navigate(process.env.BASE_URL!);
      await loginPage.fillUsername(process.env.TEST_USERNAME!);
      await loginPage.fillPassword(process.env.TEST_PASSWORD!);
      await loginPage.submitSignIn();
      await productsPage.waitForOrderLink('newOrderLink');
    });

    await test.step(`Step 2 — SQL: Capture current SQLite stock and price for "${tc003.productId}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 2 — SQL: Capture current SQLite stock and price for "${tc003.productId}"`);
      const rows = queryDatabase('SELECT stock, price_pence FROM products WHERE id = ?', tc003.productId);
      if (rows.length !== 1) {
        throw new Error(`Expected one stock-and-price row for ${tc003.productId}; received ${rows.length}.`);
      }
      await attachSqlCapture(testInfo, 'TC-003 available stock and unit price', 'SELECT stock, price_pence FROM products WHERE id = ?', [tc003.productId], rows);
      availableStock = Number(rows[0].stock);
      unitPricePence = Number(rows[0].price_pence);
    });

    await test.step('Step 3 — CALCULATE: expectedTotalPence = availableStock * unitPricePence', async () => {
      console.log(`[${new Date().toISOString()}] Step 3 — CALCULATE: expectedTotalPence = availableStock * unitPricePence`);
      expectedTotalPence = availableStock * unitPricePence;
    });

    await test.step(`Step 4 — Place an order for exactly the captured available stock of "${tc003.productId}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 4 — Place an order for exactly the captured available stock of "${tc003.productId}"`);
      await productsPage.openNewOrder();
      await createOrderPage.waitForForm();
      await createOrderPage.selectProduct(tc003.productId);
      await createOrderPage.fillQuantity(availableStock);
      await createOrderPage.placeOrder();
      await confirmationPage.waitForConfirmation();
    });

    await test.step('Step 5 — CAPTURE: The order ID displayed on the confirmation as orderId', async () => {
      console.log(`[${new Date().toISOString()}] Step 5 — CAPTURE: The order ID displayed on the confirmation as orderId`);
      orderId = await confirmationPage.getText('orderIdValue');
    });

    await test.step('Step 6 — VERIFY: The confirmation displays the order ID, captured quantity, calculated total, and zero remaining stock', async () => {
      console.log(`[${new Date().toISOString()}] Step 6 — VERIFY: The confirmation displays the order ID, captured quantity, calculated total, and zero remaining stock`);
      expect(await confirmationPage.getText('orderConfirmationHeading')).toBe('Order confirmation');
      expect(await confirmationPage.getText('orderIdValue')).toBe(orderId);
      expect(await confirmationPage.getText('confirmedQuantity')).toBe(String(availableStock));
      expect(await confirmationPage.getText('confirmedTotal')).toBe(formatPenceAsGbp(expectedTotalPence));
      expect(Number(await confirmationPage.getText('remainingStock'))).toBe(0);
    });

    await test.step(`Step 7 — SQL: Verify persisted order ${orderId} has quantity ${availableStock} and total ${expectedTotalPence} pence`, async () => {
      console.log(`[${new Date().toISOString()}] Step 7 — SQL: Verify the persisted order against the captured order ID and calculated values`);
      await assertSql(
        testInfo,
        'TC-003 persisted order matches captured stock and calculated total',
        'SELECT id, product_id, quantity, total_pence FROM orders WHERE id = ? AND product_id = ?',
        [Number(orderId), tc003.productId],
        [{id: Number(orderId), product_id: tc003.productId, quantity: availableStock, total_pence: expectedTotalPence}]
      );
    });

    await test.step(`Step 8 — SQL: Verify SQLite shows zero stock for "${tc003.productId}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 8 — SQL: Verify zero stock for "${tc003.productId}"`);
      await assertSql(
        testInfo,
        'TC-003 product stock is zero after ordering all available units',
        'SELECT stock FROM products WHERE id = ?',
        [tc003.productId],
        [{stock: 0}]
      );
    });
  });

  test('Reject a fractional order quantity without changing inventory', {tag: ['@web', '@inventory', '@assessment', '@TC-004']}, async ({page}, testInfo) => {
    await attachTrace(testInfo, 'TC-004', ['create-order-page', 'api-orders-post', 'validation-order-quantity', 'business-atomic-order', 'products-table', 'orders-table']);
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const createOrderPage = new CreateOrderPage(page);
    const tc004 = inventoryData['TC-004'];
    let startingStock: number;
    let startingOrderCount: number;

    await test.step('Step 1 — Sign in using the configured credentials', async () => {
      console.log(`[${new Date().toISOString()}] Step 1 — Sign in using the configured credentials`);
      await loginPage.navigate(process.env.BASE_URL!);
      await loginPage.fillUsername(process.env.TEST_USERNAME!);
      await loginPage.fillPassword(process.env.TEST_PASSWORD!);
      await loginPage.submitSignIn();
      await productsPage.waitForOrderLink('newOrderLink');
    });

    await test.step(`Step 2 — SQL: Capture stock and order count before the attempt for "${tc004.productId}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 2 — SQL: Capture stock and order count before the attempt`);
      const rows = queryDatabase(
        'SELECT stock, (SELECT COUNT(*) FROM orders) AS order_count FROM products WHERE id = ?',
        tc004.productId
      );
      if (rows.length !== 1) {
        throw new Error(`Expected one pre-attempt inventory row for ${tc004.productId}; received ${rows.length}.`);
      }
      await attachSqlCapture(testInfo, 'TC-004 pre-attempt stock and order count', 'SELECT stock, (SELECT COUNT(*) FROM orders) AS order_count FROM products WHERE id = ?', [tc004.productId], rows);
      startingStock = Number(rows[0].stock);
      startingOrderCount = Number(rows[0].order_count);
    });

    await test.step(`Step 3 — Try to place an order for ${tc004.fractionalQuantity} units of "${tc004.productId}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 3 — Try to place an order for ${tc004.fractionalQuantity} units of "${tc004.productId}"`);
      await productsPage.openNewOrder();
      await createOrderPage.waitForForm();
      await createOrderPage.selectProduct(tc004.productId);
      await createOrderPage.fillQuantity(tc004.fractionalQuantity);
      await createOrderPage.placeOrder();
    });

    await test.step(`Step 4 — VERIFY: The page reports "${tc004.expectedValidationMessage}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 4 — VERIFY: The page reports "${tc004.expectedValidationMessage}"`);
      expect(await createOrderPage.getValidationAlertText()).toBe(tc004.expectedValidationMessage);
    });

    await test.step(`Step 5 — SQL: Verify SQLite retains starting stock and order count for "${tc004.productId}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 5 — SQL: Verify SQLite retains starting stock and order count`);
      await assertSql(
        testInfo,
        'TC-004 rejected fractional order leaves stock and order count unchanged',
        'SELECT stock, (SELECT COUNT(*) FROM orders) AS order_count FROM products WHERE id = ?',
        [tc004.productId],
        [{stock: startingStock, order_count: startingOrderCount}]
      );
    });
  });

  test('Require authentication before showing the product catalogue', {tag: ['@web', '@inventory', '@assessment', '@TC-005']}, async ({page}, testInfo) => {
    await attachTrace(testInfo, 'TC-005', ['products-page', 'api-session', 'business-auth-required', 'authentication-flow', 'products-table', 'orders-table']);
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const tc005 = inventoryData['TC-005'];

    await test.step('Step 1 — Start unauthenticated', async () => {
      console.log(`[${new Date().toISOString()}] Step 1 — Start unauthenticated`);
      // Each Playwright test receives a fresh browser context; no authenticated state is reused.
    });

    await test.step(`Step 2 — Open the Products page at ${tc005.productsPath}`, async () => {
      console.log(`[${new Date().toISOString()}] Step 2 — Open the Products page at ${tc005.productsPath}`);
      await loginPage.openProducts(tc005.productsPath);
    });

    await test.step('Step 3 — VERIFY: The sign-in form is displayed instead of the product catalogue', async () => {
      console.log(`[${new Date().toISOString()}] Step 3 — VERIFY: The sign-in form is displayed instead of the product catalogue`);
      expect(await loginPage.isSignInFormVisible()).toBe(true);
      expect(await productsPage.getProductRowCount()).toBe(0);
    });

    await test.step('Step 4 — SQL: Verify SQLite contains no orders created by this visit', async () => {
      console.log(`[${new Date().toISOString()}] Step 4 — SQL: Verify SQLite contains no orders created by this visit`);
      await assertSql(
        testInfo,
        'TC-005 unauthenticated visit creates no orders',
        'SELECT COUNT(*) AS order_count FROM orders',
        [],
        [{order_count: 0}]
      );
    });
  });

  test('End the authenticated session when signing out', {tag: ['@web', '@inventory', '@assessment', '@TC-006']}, async ({page}, testInfo) => {
    await attachTrace(testInfo, 'TC-006', ['authentication-flow', 'api-logout', 'api-session', 'business-session-lifetime']);
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);

    await test.step('Step 1 — Sign in using the configured credentials', async () => {
      console.log(`[${new Date().toISOString()}] Step 1 — Sign in using the configured credentials`);
      await loginPage.navigate(process.env.BASE_URL!);
      await loginPage.fillUsername(process.env.TEST_USERNAME!);
      await loginPage.fillPassword(process.env.TEST_PASSWORD!);
      await loginPage.submitSignIn();
      await productsPage.waitForOrderLink('newOrderLink');
    });

    await test.step('Step 2 — Sign out', async () => {
      console.log(`[${new Date().toISOString()}] Step 2 — Sign out`);
      await productsPage.signOut();
      await loginPage.waitForSignInForm();
    });

    await test.step('Step 3 — VERIFY: The sign-in form is displayed', async () => {
      console.log(`[${new Date().toISOString()}] Step 3 — VERIFY: The sign-in form is displayed`);
      expect(await loginPage.isSignInFormVisible()).toBe(true);
    });

    await test.step('Step 4 — VERIFY: The application session is unauthenticated', async () => {
      console.log(`[${new Date().toISOString()}] Step 4 — VERIFY: The application session is unauthenticated`);
      await loginPage.openProducts(inventoryData['TC-005'].productsPath);
      expect(await loginPage.isSignInFormVisible()).toBe(true);
      expect(await productsPage.getProductRowCount()).toBe(0);
    });
  });

  test('Show newly created orders first in order history', {tag: ['@web', '@inventory', '@assessment', '@TC-007']}, async ({page}, testInfo) => {
    await attachTrace(testInfo, 'TC-007', ['order-history-page', 'order-history-flow', 'api-orders-get', 'api-orders-post', 'business-history-join', 'business-order-total', 'business-atomic-order', 'products-table', 'orders-table']);
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const createOrderPage = new CreateOrderPage(page);
    const confirmationPage = new OrderConfirmationPage(page);
    const orderHistoryPage = new OrderHistoryPage(page);
    const tc007 = inventoryData['TC-007'];
    let startingStockPrd001: number;
    let startingStockPrd002: number;
    let latestOrderId: string;
    let earlierOrderId: string;
    let latestDisplayedTotal: string;
    let earlierDisplayedTotal: string;

    await test.step('Step 1 — Sign in using the configured credentials', async () => {
      console.log(`[${new Date().toISOString()}] Step 1 — Sign in using the configured credentials`);
      await loginPage.navigate(process.env.BASE_URL!);
      await loginPage.fillUsername(process.env.TEST_USERNAME!);
      await loginPage.fillPassword(process.env.TEST_PASSWORD!);
      await loginPage.submitSignIn();
      await productsPage.waitForOrderLink('newOrderLink');
    });

    await test.step(`Step 2 — SQL: Capture starting stocks for "${tc007.firstProductId}" and "${tc007.secondProductId}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 2 — SQL: Capture starting stocks for both products`);
      const rows = queryDatabase(
        'SELECT id, stock FROM products WHERE id IN (?, ?) ORDER BY id ASC',
        tc007.firstProductId,
        tc007.secondProductId
      );
      if (rows.length !== 2) {
        throw new Error(`Expected starting inventory for both products; received ${rows.length} rows.`);
      }
      const firstProduct = rows.find((row) => row.id === tc007.firstProductId);
      const secondProduct = rows.find((row) => row.id === tc007.secondProductId);
      if (!firstProduct || !secondProduct) {
        throw new Error('The starting inventory query did not return both requested product IDs.');
      }
      await attachSqlCapture(
        testInfo,
        'TC-007 starting stocks',
        'SELECT id, stock FROM products WHERE id IN (?, ?) ORDER BY id ASC',
        [tc007.firstProductId, tc007.secondProductId],
        rows
      );
      startingStockPrd001 = Number(firstProduct.stock);
      startingStockPrd002 = Number(secondProduct.stock);
    });

    await test.step(`Step 3 — Place an order for ${tc007.firstQuantity} unit of "${tc007.firstProductId}" and then ${tc007.secondQuantity} units of "${tc007.secondProductId}"`, async () => {
      console.log(`[${new Date().toISOString()}] Step 3 — Place the two orders sequentially`);
      await productsPage.openNewOrder();
      await createOrderPage.waitForForm();
      await createOrderPage.selectProduct(tc007.firstProductId);
      await createOrderPage.fillQuantity(tc007.firstQuantity);
      await createOrderPage.placeOrder();
      await confirmationPage.waitForConfirmation();
      await createOrderPage.reopenOrderForm();
      await createOrderPage.selectProduct(tc007.secondProductId);
      await createOrderPage.fillQuantity(tc007.secondQuantity);
      await createOrderPage.placeOrder();
      await confirmationPage.waitForConfirmation();
    });

    await test.step('Step 4 — Open order history', async () => {
      console.log(`[${new Date().toISOString()}] Step 4 — Open order history`);
      await confirmationPage.openOrderHistory();
      await orderHistoryPage.waitForRows();
    });

    await test.step('Step 5 — VERIFY: Order history shows the latest order before the earlier order with their product names, quantities, and totals', async () => {
      console.log(`[${new Date().toISOString()}] Step 5 — VERIFY: Order history shows the latest order before the earlier order with names, quantities, and totals`);
      const rows = await orderHistoryPage.getRows();
      const latestCells = await orderHistoryPage.getRowCells(0);
      const earlierCells = await orderHistoryPage.getRowCells(1);
      expect(rows).toHaveLength(2);
      expect(latestCells[1]).toBe('Monitor');
      expect(latestCells[2]).toBe(tc007.secondProductId);
      expect(latestCells[3]).toBe(String(tc007.secondQuantity));
      expect(earlierCells[1]).toBe('Laptop');
      expect(earlierCells[2]).toBe(tc007.firstProductId);
      expect(earlierCells[3]).toBe(String(tc007.firstQuantity));
      expect(latestCells[4]).toMatch(/£[\d,]+\.\d{2}/);
      expect(earlierCells[4]).toMatch(/£[\d,]+\.\d{2}/);
      latestDisplayedTotal = latestCells[4];
      earlierDisplayedTotal = earlierCells[4];
    });

    await test.step('Step 6 — CAPTURE: Capture the two interface order IDs as latestOrderId and earlierOrderId', async () => {
      console.log(`[${new Date().toISOString()}] Step 6 — CAPTURE: Capture the two interface order IDs in display order`);
      const orderIds = await orderHistoryPage.getOrderIds();
      if (orderIds.length !== 2 || !orderIds[0] || !orderIds[1]) {
        throw new Error(`Expected two displayed order IDs; received ${orderIds.length}.`);
      }
      latestOrderId = orderIds[0];
      earlierOrderId = orderIds[1];
    });

    await test.step('Step 7 — SQL: Verify SQLite contains both orders using the IDs captured from the interface', async () => {
      console.log(`[${new Date().toISOString()}] Step 7 — SQL: Verify both orders using the interface-captured IDs`);
      await assertSql(
        testInfo,
        'TC-007 both interface-captured orders are persisted',
        'SELECT id, product_id, quantity, total_pence FROM orders WHERE id IN (?, ?) ORDER BY id DESC',
        [Number(latestOrderId), Number(earlierOrderId)],
        [
          {id: Number(latestOrderId), product_id: tc007.secondProductId, quantity: tc007.secondQuantity, total_pence: parseGbpToPence(latestDisplayedTotal)},
          {id: Number(earlierOrderId), product_id: tc007.firstProductId, quantity: tc007.firstQuantity, total_pence: parseGbpToPence(earlierDisplayedTotal)}
        ]
      );
    });

    await test.step('Step 8 — SQL: Verify both product stocks are reduced by their respective ordered quantities', async () => {
      console.log(`[${new Date().toISOString()}] Step 8 — SQL: Verify stock reductions for both products`);
      await assertSql(
        testInfo,
        'TC-007 both product stocks reflect the ordered quantities',
        'SELECT id, stock FROM products WHERE id IN (?, ?) ORDER BY id ASC',
        [tc007.firstProductId, tc007.secondProductId],
        [
          {id: tc007.firstProductId, stock: startingStockPrd001 - tc007.firstQuantity},
          {id: tc007.secondProductId, stock: startingStockPrd002 - tc007.secondQuantity}
        ]
      );
    });
  });
});
