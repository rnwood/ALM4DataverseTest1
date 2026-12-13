import { test, expect } from '../alm/accounts';

test('each configured account can open the application', async ({ accounts }) => {
  expect(accounts.ids.length).toBeGreaterThan(0);
  for (const id of accounts.ids) {
    const page = await accounts.page(id);
    await page.goto('/');
    await expect(page).not.toHaveURL(/login\.microsoftonline\.com/);
  }
});