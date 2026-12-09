import { type Locator, type Page } from '@playwright/test';
import frameworkConfig from '../../../framework-config.json';
import { BasePage } from '../../core/base-page';

export class OrderConfirmationPage extends BasePage {
  constructor(page: Page) {
    super(page, 'inventory/order-confirmation-page.locators.json');
  }

  async waitForConfirmation(): Promise<void> {
    await this.page.locator(this.loc.get('orderConfirmationHeading')).waitFor({
      state: 'visible',
      timeout: frameworkConfig.timeouts.navigationTimeoutMs,
    });
  }

  async getOrderId(): Promise<string> {
    const orderId = await this.page.locator(this.loc.get('orderIdValue')).textContent();
    if (orderId === null || orderId.trim() === '') {
      throw new Error('Order confirmation did not expose an order ID');
    }
    return orderId.trim();
  }

  async openCreateOrder(): Promise<void> {
    await this.page.locator(this.loc.get('createOrderLink')).click();
    await this.page.waitForURL(/\/orders\/new\/?$/, {
      timeout: frameworkConfig.timeouts.navigationTimeoutMs,
    });
  }

  async openOrderHistory(): Promise<void> {
    await this.page.locator(this.loc.get('viewOrderHistoryLink')).click();
    await this.page.waitForURL(/\/orders\/?$/, {
      timeout: frameworkConfig.timeouts.navigationTimeoutMs,
    });
  }

  getLocator(key: string): Locator {
    return this.page.locator(this.loc.get(key));
  }
}
