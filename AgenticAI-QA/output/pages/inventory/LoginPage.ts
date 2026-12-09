import type {Page} from '@playwright/test';
import {BasePage} from '../../core/base-page';

export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page, 'inventory/login-page.locators.json');
  }

  private element(key: string) {
    return this.page.locator(this.loc.get(key));
  }

  async fillUsername(username: string): Promise<void> {
    await this.element('usernameInput').fill(username);
  }

  async fillPassword(password: string): Promise<void> {
    await this.element('passwordInput').fill(password);
  }

  async submitSignIn(): Promise<void> {
    await this.element('signInButton').click();
    await this.page.waitForURL((url) => url.pathname === '/products', {waitUntil: 'load'});
  }

  async openProducts(path: string): Promise<void> {
    await this.page.goto(path);
    await this.waitForSignInForm();
  }

  async waitForSignInForm(): Promise<void> {
    await this.element('signInHeading').waitFor({state: 'visible'});
  }

  async isSignInFormVisible(): Promise<boolean> {
    try {
      await this.element('signInHeading').waitFor({state: 'visible'});
      await this.element('usernameInput').waitFor({state: 'visible'});
      await this.element('passwordInput').waitFor({state: 'visible'});
      await this.element('signInButton').waitFor({state: 'visible'});
      return true;
    } catch {
      return false;
    }
  }
}
