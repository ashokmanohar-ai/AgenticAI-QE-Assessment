import { type Locator, type Page } from '@playwright/test';
import { BasePage } from '../../core/base-page';

export class OrderHistoryPage extends BasePage {
  constructor(page: Page) {
    super(page, 'inventory/order-history-page.locators.json');
  }

  getLocator(key: string): Locator {
    return this.page.locator(this.loc.get(key));
  }
}
