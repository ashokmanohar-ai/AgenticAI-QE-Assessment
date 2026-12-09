import type {Page} from '@playwright/test';
import {BasePage} from '../../core/base-page';

type ConfirmationTextKey = 'orderIdValue' | 'orderConfirmationHeading' | 'confirmedQuantity' | 'confirmedTotal' | 'remainingStock';

export class OrderConfirmationPage extends BasePage {
  constructor(page: Page) {
    super(page, 'inventory/order-confirmation-page.locators.json');
  }

  private element(key: string) {
    return this.page.locator(this.loc.get(key));
  }

  async waitForConfirmation(): Promise<void> {
    await this.element('orderConfirmationHeading').waitFor({state: 'visible'});
  }

  async getText(key: ConfirmationTextKey): Promise<string> {
    const element = this.element(key);
    await element.waitFor({state: 'visible'});
    return (await element.textContent())?.trim() ?? '';
  }

  async openOrderHistory(): Promise<void> {
    await this.element('viewOrderHistoryLink').click();
    await this.page.waitForURL((url) => url.pathname === '/orders');
  }
}
