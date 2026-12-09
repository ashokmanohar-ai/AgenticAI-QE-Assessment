import type {Page} from '@playwright/test';
import {BasePage} from '../../core/base-page';

export class OrderHistoryPage extends BasePage {
  constructor(page: Page) {
    super(page, 'inventory/order-history-page.locators.json');
  }

  private rows() {
    return this.page.locator(this.loc.get('orderHistoryRows'));
  }

  async waitForRows(): Promise<void> {
    await this.rows().first().waitFor({state: 'visible'});
  }

  async getRows(): Promise<string[]> {
    await this.waitForRows();
    return this.rows().allTextContents();
  }

  async getRowCells(index: number): Promise<string[]> {
    const row = this.rows().nth(index);
    await row.waitFor({state: 'visible'});
    return row.locator('td').allTextContents();
  }

  async getOrderIds(): Promise<string[]> {
    await this.waitForRows();
    const count = await this.rows().count();
    const orderIds: string[] = [];
    for (let index = 0; index < count; index += 1) {
      const firstCell = this.rows().nth(index).locator('td').first();
      orderIds.push((await firstCell.textContent())?.trim() ?? '');
    }
    return orderIds;
  }
}
