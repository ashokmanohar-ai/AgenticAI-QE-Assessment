import { type Locator, type Page } from '@playwright/test';
import frameworkConfig from '../../../framework-config.json';
import { BasePage } from '../../core/base-page';

export class ProductsPage extends BasePage {
  constructor(page: Page) {
    super(page, 'inventory/products-page.locators.json');
  }

  async searchForProduct(productId: string): Promise<void> {
    await this.page.locator(this.loc.get('productSearchInput')).fill(productId);
    await this.page.locator(this.loc.get('productSearchButton')).click();
  }

  async openNewOrder(): Promise<void> {
    await this.page.locator(this.loc.get('newOrderLink')).click();
    await this.page.waitForURL(/\/orders\/new\/?$/, {
      timeout: frameworkConfig.timeouts.navigationTimeoutMs,
    });
  }

  async signOut(): Promise<void> {
    await this.page.locator(this.loc.get('signOutLink')).click();
    // DISCOVERED: sign out replaces the document; wait for its load before the sign-in landmark.
    await this.page.waitForLoadState('load', {
      timeout: frameworkConfig.timeouts.navigationTimeoutMs,
    });
  }

  getProductRow(productId: string): Locator {
    return this.page.locator(this.loc.get('productResultsRows')).filter({ hasText: productId });
  }

  async getProductRowCells(productId: string): Promise<{ price: string; stock: string }> {
    const cells = await this.getProductRow(productId).locator('td').allTextContents();
    if (cells.length < 4) {
      throw new Error(`Product row for ${productId} did not expose price and stock cells`);
    }
    return { price: cells[2].trim(), stock: cells[3].trim() };
  }

  getLocator(key: string): Locator {
    return this.page.locator(this.loc.get(key));
  }
}
