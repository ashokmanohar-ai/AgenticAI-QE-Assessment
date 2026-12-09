import { type Locator, type Page } from '@playwright/test';
import frameworkConfig from '../../../framework-config.json';
import { BasePage } from '../../core/base-page';

export class OrderFormPage extends BasePage {
  constructor(page: Page) {
    super(page, 'inventory/order-form-page.locators.json');
  }

  async selectProduct(productId: string): Promise<void> {
    const productSelect = this.page.locator(this.loc.get('orderProductSelect'));
    await productSelect.waitFor({
      state: 'visible',
      timeout: frameworkConfig.timeouts.navigationTimeoutMs,
    });
    await productSelect.selectOption(productId);
  }

  async fillQuantity(quantity: string | number): Promise<void> {
    await this.page.locator(this.loc.get('orderQuantityInput')).fill(String(quantity));
  }

  async clickPlaceOrder(): Promise<void> {
    await this.page.locator(this.loc.get('placeOrderButton')).click();
  }

  getLocator(key: string): Locator {
    return this.page.locator(this.loc.get(key));
  }
}
