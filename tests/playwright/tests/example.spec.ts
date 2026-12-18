import { test, expect } from '../alm/accounts';

test('each configured account can open the model-driven app', async ({ accounts }) => {
  const appId = process.env.ALM_E2E_MDA_APP_ID;
  expect(appId, 'ALM_E2E_MDA_APP_ID must identify the target model-driven app').toBeTruthy();
  expect(accounts.ids.length).toBeGreaterThan(0);
  for (const id of accounts.ids) {
    const page = await accounts.page(id);
    await page.goto(`/main.aspx?appid=${encodeURIComponent(appId!)}`, { waitUntil: 'domcontentloaded' });
    await expect(page).not.toHaveURL(/login\.microsoftonline\.com/);
    await expect(page.locator('#crmAppRoot, #mainContent, [data-id="main-content"]').first()).toBeVisible({ timeout: 60000 });
    await expect(page).toHaveURL(/\/main\.aspx\?appid=/);
    await expect(page).toHaveTitle(/Power Apps|Dynamics 365/i, { timeout: 60000 });
    await expect(page.locator('body')).toContainText('Analysis Jobs', { timeout: 60000 });
  }
});
