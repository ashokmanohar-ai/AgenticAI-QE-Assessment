import type {Page} from '@playwright/test';
import {BasePage} from '../../core/base-page';

export class CreateOrderPage extends BasePage {
  constructor(page: Page) {
    super(page, 'inventory/create-order-page.locators.json');
  }

  private element(key: string) {
    return this.page.locator(this.loc.get(key));
  }

  async waitForForm(): Promise<void> {
    await this.element('productSelect').waitFor({state: 'visible'});
  }

  async selectProduct(productId: string): Promise<void> {
    await this.element('productSelect').selectOption(productId);
  }

  async fillQuantity(quantity: number): Promise<void> {
    await this.element('quantityInput').fill(String(quantity));
  }

  async placeOrder(): Promise<void> {
    await this.element('placeOrderButton').click();
  }

  async reopenOrderForm(): Promise<void> {
    // DISCOVERED: The observed /orders/new route is revisited between the two orders in TC-007.
    await this.page.goto('/orders/new');
    await this.waitForForm();
  }

  async getValidationAlertText(): Promise<string> {
    const alert = this.element('quantityValidationAlert');
    await alert.waitFor({state: 'visible'});
    return (await alert.textContent())?.trim() ?? '';
  }
}
