import { test as base, expect, BrowserContext, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

type Account = {
  Id: string;
  Username: string;
  Authentication?: 'Password' | 'Certificate';
  PasswordEnvironmentVariable?: string;
  TotpEnvironmentVariable?: string;
  CertificateEnvironmentVariable?: string;
  CertificatePasswordEnvironmentVariable?: string;
  StorageState: string;
};

const accounts: Account[] = JSON.parse(process.env.ALM_TEST_ACCOUNTS ?? '[]');

type AccountFixtures = {
  accounts: {
    ids: string[];
    defaultAccountId: string;
    context: (id: string) => Promise<BrowserContext>;
    page: (id: string) => Promise<Page>;
  };
};

export const test = base.extend<AccountFixtures>({
  accounts: async ({ browser }, use) => {
    const contexts: BrowserContext[] = [];
    const find = (id: string) => {
      const account = accounts.find((candidate) => candidate.Id.toLowerCase() === id.toLowerCase());
      if (!account) {
        throw new Error(`Unknown UI test account slot '${id}'. Known slots: ${accounts.map((candidate) => candidate.Id).join(', ')}`);
      }
      return account;
    };
    const openContext = async (id: string) => {
      const account = find(id);
      const storagePath = path.resolve(__dirname, '..', account.StorageState);
      const storageState = fs.existsSync(storagePath) ? storagePath : undefined;
      const context = await browser.newContext({ storageState });
      contexts.push(context);
      return context;
    };

    await use({
      ids: accounts.map((account) => account.Id),
      defaultAccountId: accounts[0]?.Id ?? '',
      context: openContext,
      page: async (id: string) => {
        const context = await openContext(id);
        return context.pages()[0] ?? context.newPage();
      },
    });

    for (const context of contexts) {
      await context.close().catch(() => undefined);
    }
  },
});

export { expect };