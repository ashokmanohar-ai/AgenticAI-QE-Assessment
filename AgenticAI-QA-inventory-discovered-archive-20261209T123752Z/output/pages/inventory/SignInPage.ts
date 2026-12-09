import { type Locator, type Page } from '@playwright/test';
import frameworkConfig from '../../../framework-config.json';
import { BasePage } from '../../core/base-page';

export class SignInPage extends BasePage {
  constructor(page: Page) {
    super(page, 'inventory/sign-in-page.locators.json');
  }

  async gotoSignIn(): Promise<void> {
    await this.page.goto('/');
    await this.waitForSignIn();
  }

  async gotoProducts(): Promise<void> {
    await this.page.goto('/products');
    await this.page.waitForURL(/\/products\/?$/, {
      timeout: frameworkConfig.timeouts.navigationTimeoutMs,
    });
  }

  async waitForSignIn(): Promise<void> {
    await this.page.locator(this.loc.get('signInHeading')).waitFor({
      state: 'visible',
      timeout: frameworkConfig.timeouts.navigationTimeoutMs,
    });
  }

  async signIn(username: string, password: string): Promise<void> {
    await this.page.goto('/');
    await this.page.locator(this.loc.get('usernameInput')).waitFor({
      state: 'visible',
      timeout: frameworkConfig.timeouts.navigationTimeoutMs,
    });
    await this.page.locator(this.loc.get('usernameInput')).fill(username);
    await this.page.locator(this.loc.get('passwordInput')).fill(password);
    await this.page.locator(this.loc.get('signInButton')).click();
    await this.page.waitForURL(/\/products\/?$/, {
      timeout: frameworkConfig.timeouts.navigationTimeoutMs,
    });
  }

  getLocator(key: string): Locator {
    return this.page.locator(this.loc.get(key));
  }
}
