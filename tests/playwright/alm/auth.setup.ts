import { test as setup, expect, Browser, Page } from '@playwright/test';
import * as OTPAuth from 'otpauth';
import * as fs from 'fs';
import * as path from 'path';

type Account = {
  Id: string;
  Username: string;
  PasswordEnvironmentVariable: string;
  TotpEnvironmentVariable: string;
  StorageState: string;
};

const accounts: Account[] = JSON.parse(process.env.ALM_TEST_ACCOUNTS ?? '[]');

function requireValue(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Required environment value ${name} is missing.`);
  }
  return value;
}

async function waitForVisible(page: Page, selectors: string[], timeout = 20000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    for (const selector of selectors) {
      const field = page.locator(selector).first();
      if (await field.isVisible().catch(() => false)) {
        return field;
      }
    }
    await page.waitForTimeout(250);
  }
  throw new Error(`None of the expected Entra ID fields appeared: ${selectors.join(', ')}`);
}

async function submitVisible(page: Page) {
  await page.locator('input[type=submit]:visible, button[type=submit]:visible').first().click();
}

async function signIn(browser: Browser, account: Account) {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    const baseUrl = process.env.ALM_TEST_BASE_URL ?? '';
    if (!baseUrl) {
      throw new Error('ALM_TEST_BASE_URL is missing.');
    }
    const password = requireValue(account.PasswordEnvironmentVariable);
    const totpSecret = account.TotpEnvironmentVariable
      ? requireValue(account.TotpEnvironmentVariable)
      : '';

    await page.goto(baseUrl);

    const usernameField = await waitForVisible(page, [
      'input[type=email]:visible',
      'input[name=loginfmt]:visible',
      'input[placeholder*="Email" i]:visible',
      'input[placeholder*="phone" i]:visible',
    ]);
    await usernameField.fill(account.Username);
    await submitVisible(page);

    const passwordField = await waitForVisible(page, [
      'input[type=password]:visible',
      'input[name=passwd]:visible',
    ]);
    await passwordField.fill(password);
    await submitVisible(page);

    if (totpSecret) {
      // An Authenticator push prompt offers "Sign in another way"; switch to the
      // software TOTP option before entering the generated code.
      const otherWay = page.locator('a#signInAnotherWay:visible').first();
      if (await otherWay.isVisible({ timeout: 3000 }).catch(() => false)) {
        await otherWay.click();
        const otpOption = page.locator('div[data-value="PhoneAppOTP"]:visible').first();
        if (await otpOption.isVisible({ timeout: 5000 }).catch(() => false)) {
          await otpOption.click();
        }
      }

      const otpField = await waitForVisible(page, [
        'input#idTxtBx_SAOTCC_OTC:visible',
        'input[name=otc]:visible',
        'input[placeholder*="code" i]:visible',
      ]);
      const totp = new OTPAuth.TOTP({
        issuer: 'Microsoft',
        label: account.Username,
        algorithm: 'SHA1',
        digits: 6,
        period: 30,
        secret: totpSecret,
      });
      await otpField.fill(totp.generate());
      await submitVisible(page);
    }

    const staySignedIn = page.locator('input[type=submit][value="Yes"]:visible, button:has-text("Yes"):visible').first();
    if (await staySignedIn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await staySignedIn.click();
    }

    await page.waitForURL(
      (url) => !url.hostname.includes('login.microsoftonline.com'),
      { timeout: 60000 }
    );

    const storagePath = path.resolve(__dirname, '..', account.StorageState);
    fs.mkdirSync(path.dirname(storagePath), { recursive: true });
    await context.storageState({ path: storagePath });
  }
  finally {
    await context.close();
  }
}

setup.describe.configure({ mode: 'serial' });
setup.setTimeout(120000);

for (const account of accounts) {
  setup(`sign in account slot ${account.Id}`, async ({ browser }) => {
    expect(account.Username).toBeTruthy();
    await signIn(browser, account);
  });
}