import type {Page} from '@playwright/test';
import {BasePage} from '../../core/base-page';

type ProductLinkKey = 'createOrderLink' | 'newOrderLink';

export class ProductsPage extends BasePage {
  constructor(page: Page) {
    super(page, 'inventory/products-page.locators.json');
  }

  private element(key: string) {
    return this.page.locator(this.loc.get(key));
  }

  async waitForOrderLink(key: ProductLinkKey): Promise<void> {
    await this.element(key).waitFor({state: 'visible'});
  }

  async search(productId: string): Promise<void> {
    await this.element('productSearchInput').fill(productId);
    await this.element('searchButton').click();
    await this.element('productsGridRows').filter({hasText: productId}).waitFor({state: 'visible'});
  }

  async getProductRowCells(productId: string): Promise<string[]> {
    const row = this.element('productsGridRows').filter({hasText: productId});
    await row.waitFor({state: 'visible'});
    return row.locator('td').allTextContents();
  }

  async getProductRowCount(): Promise<number> {
    return this.element('productsGridRows').count();
  }

  async openCreateOrder(): Promise<void> {
    await this.element('createOrderLink').click();
    await this.page.waitForURL((url) => url.pathname === '/orders/new');
  }

  async openNewOrder(): Promise<void> {
    await this.element('newOrderLink').click();
    await this.page.waitForURL((url) => url.pathname === '/orders/new');
  }

  async signOut(): Promise<void> {
    await this.element('signOutLink').click();
    await this.page.waitForURL((url) => url.pathname === '/', {waitUntil: 'load'});
  }
}
