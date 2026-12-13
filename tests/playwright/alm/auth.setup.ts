import { test as setup, expect, Browser } from '@playwright/test';
import { login } from 'playwright-m365-helpers';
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

async function signIn(browser: Browser, account: Account) {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    const password = requireValue(account.PasswordEnvironmentVariable);
    const totpSecret = account.TotpEnvironmentVariable
      ? requireValue(account.TotpEnvironmentVariable)
      : undefined;

    // playwright-m365-helpers handles the Entra ID username, password, optional
    // TOTP and post-sign-in prompts. It navigates to the application URL itself.
    await login(
      page,
      process.env.ALM_TEST_BASE_URL ?? '',
      account.Username,
      password,
      totpSecret
    );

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

for (const account of accounts) {
  setup(`sign in account slot ${account.Id}`, async ({ browser }) => {
    expect(account.Username).toBeTruthy();
    await signIn(browser, account);
  });
}