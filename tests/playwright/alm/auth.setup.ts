import { test as setup, expect, Browser, Page } from '@playwright/test';
import * as OTPAuth from 'otpauth';
import * as fs from 'fs';
import * as os from 'os';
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
const loginHost = 'login.microsoftonline.com';
const loginOrigin = `https://${loginHost}`;
// Certificate authentication redirects to certauth.login.microsoftonline.com.
// Chromium only presents a client certificate for matching origins.
const certificateOrigin = 'https://certauth.login.microsoftonline.com';

// Entra ID renders a hidden, off-screen password input on the username page.
// Excluding moveOffScreen keeps the helper on the real password step instead of
// filling that phantom field and timing out later.
const usernameSelectors = [
  'input[type=email]:visible',
  'input[name=loginfmt]:visible',
  'input[placeholder*="Email" i]:visible',
  'input[placeholder*="phone" i]:visible',
];
const passwordSelectors = [
  'input#i0118:not(.moveOffScreen):visible',
  'input[type=password]:not(.moveOffScreen):visible',
  'input[name=passwd]:not(.moveOffScreen):visible',
];
const certificateLinkSelectors = [
  '#idA_PWD_SwitchToCertificate:visible',
  'a:has-text("Use a certificate or smart card"):visible',
  'button:has-text("Use a certificate or smart card"):visible',
  'a:has-text("Sign in with a certificate"):visible',
  'button:has-text("Sign in with a certificate"):visible',
];
const otpSelectors = [
  'input#idTxtBx_SAOTCC_OTC:visible',
  'input[name=otc]:visible',
  'input[placeholder*="code" i]:visible',
];
const signInErrorSelectors = [
  '#usernameError',
  '#passwordError',
  '#errorText',
  '#loginMessage',
  '#idDiv_SAOTCAS_Description',
  'div[role=alert]',
];

function requireValue(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Required environment value ${name} is missing.`);
  }
  return value;
}

function isLoginPage(page: Page): boolean {
  return page.url().toLowerCase().includes(loginHost);
}

async function readSignInError(page: Page): Promise<string> {
  for (const selector of signInErrorSelectors) {
    const element = page.locator(selector).first();
    if (await element.isVisible().catch(() => false)) {
      const text = ((await element.innerText().catch(() => '')) || (await element.textContent().catch(() => '')) || '').trim();
      if (text) {
        return text.replace(/\s+/g, ' ');
      }
    }
  }
  return '';
}

async function failWithSignInError(page: Page, account: Account): Promise<never> {
  const detail = await readSignInError(page);
  const suffix = detail ? `: ${detail}` : `; the page stayed at ${page.url()}`;
  throw new Error(`Entra ID could not sign in account slot '${account.Id}'${suffix}`);
}

async function waitForVisible(page: Page, selectors: string[], timeout = 30000, account?: Account): Promise<{ locator: ReturnType<Page['locator']>; selector: string } | null> {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (!isLoginPage(page)) {
      return null;
    }
    const error = await readSignInError(page);
    if (error) {
      const slot = account ? ` for account slot '${account.Id}'` : '';
      throw new Error(`Entra ID rejected the sign-in${slot}: ${error}`);
    }
    for (const selector of selectors) {
      const locator = page.locator(selector).first();
      if (await locator.isVisible().catch(() => false)) {
        return { locator, selector };
      }
    }
    await page.waitForTimeout(250);
  }
  throw new Error(`None of the expected Entra ID fields appeared: ${selectors.join(', ')}`);
}

async function waitForOtpOrCompletion(page: Page, timeout = 30000, account?: Account): Promise<{ locator: ReturnType<Page['locator']>; selector: string } | null> {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (!isLoginPage(page)) {
      return null;
    }
    const error = await readSignInError(page);
    if (error) {
      const slot = account ? ` for account slot '${account.Id}'` : '';
      throw new Error(`Entra ID rejected the sign-in${slot}: ${error}`);
    }
    for (const selector of otpSelectors) {
      const locator = page.locator(selector).first();
      if (await locator.isVisible().catch(() => false)) {
        return { locator, selector };
      }
    }
    // A configured TOTP seed can be unused when a tenant does not require MFA.
    // Stop waiting for an OTP field once the authenticated KMSI prompt appears.
    if (await isStaySignedInVisible(page)) {
      return null;
    }
    await page.waitForTimeout(250);
  }
  throw new Error(`None of the expected Entra ID fields appeared: ${otpSelectors.join(', ')}`);
}

async function submitVisible(page: Page): Promise<void> {
  await page.locator('input[type=submit]:visible, button[type=submit]:visible').first().click();
}

async function isStaySignedInVisible(page: Page): Promise<boolean> {
  const staySignedIn = page.locator('#kmsiTitle:visible, div:has-text("Stay signed in?"):visible').first();
  return await staySignedIn.isVisible().catch(() => false);
}

async function waitForCertificateStep(page: Page, selectors: string[], timeout = 30000, account?: Account): Promise<{ locator: ReturnType<Page['locator']>; selector: string } | null> {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (!isLoginPage(page)) {
      return null;
    }
    const error = await readSignInError(page);
    if (error) {
      const slot = account ? ` for account slot '${account.Id}'` : '';
      throw new Error(`Entra ID rejected the sign-in${slot}: ${error}`);
    }
    for (const selector of selectors) {
      const locator = page.locator(selector).first();
      if (await locator.isVisible().catch(() => false)) {
        return { locator, selector };
      }
    }
    if (await isStaySignedInVisible(page)) {
      return null;
    }
    await page.waitForTimeout(250);
  }
  throw new Error(`None of the expected Entra ID fields appeared: ${selectors.join(', ')}`);
}

async function completeSignIn(page: Page, account: Account): Promise<void> {
  const deadline = Date.now() + 90000;
  while (Date.now() < deadline) {
    if (!isLoginPage(page)) {
      return;
    }
    const error = await readSignInError(page);
    if (error) {
      throw new Error(`Entra ID could not sign in account slot '${account.Id}': ${error}`);
    }

    const staySignedIn = page.locator('input[type=submit][value="Yes"]:visible, button:has-text("Yes"):visible').first();
    if (await staySignedIn.isVisible().catch(() => false)) {
      await staySignedIn.click().catch(() => undefined);
    }
    await page.waitForTimeout(250);
  }
  await failWithSignInError(page, account);
}

async function signInWithPassword(page: Page, account: Account): Promise<void> {
  if (!isLoginPage(page)) {
    return;
  }
  const password = requireValue(account.PasswordEnvironmentVariable ?? '');
  const totpSecret = account.TotpEnvironmentVariable
    ? requireValue(account.TotpEnvironmentVariable)
    : '';

  const usernameStep = await waitForVisible(page, usernameSelectors, 30000, account);
  if (usernameStep) {
    await usernameStep.locator.fill(account.Username);
    await submitVisible(page);
  }

  const passwordStep = await waitForVisible(page, passwordSelectors, 30000, account);
  if (!passwordStep) {
    return;
  }
  await passwordStep.locator.fill(password);
  await submitVisible(page);

  if (!totpSecret) {
    return;
  }

  // An Authenticator push prompt offers "Sign in another way"; switch to the
  // software TOTP option before entering the generated code.
  const otherWay = page.locator('#signInAnotherWay:visible, a:has-text("Sign in another way"):visible').first();
  if (await otherWay.isVisible({ timeout: 5000 }).catch(() => false)) {
    await otherWay.click().catch(() => undefined);
    const otpOption = page.locator('div[data-value="PhoneAppOTP"]:visible').first();
    if (await otpOption.isVisible({ timeout: 5000 }).catch(() => false)) {
      await otpOption.click().catch(() => undefined);
    }
  }

  const otpStep = await waitForOtpOrCompletion(page, 30000, account);
  if (!otpStep) {
    return;
  }
  const totp = new OTPAuth.TOTP({
    issuer: 'Microsoft',
    label: account.Username,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: totpSecret,
  });
  await otpStep.locator.fill(totp.generate());
  await submitVisible(page);
}

async function signInWithCertificate(page: Page, account: Account): Promise<void> {
  if (!isLoginPage(page)) {
    return;
  }

  const firstStep = await waitForCertificateStep(page, [...certificateLinkSelectors, ...usernameSelectors], 60000, account);
  if (!firstStep) {
    return;
  }

  if (certificateLinkSelectors.includes(firstStep.selector)) {
    await firstStep.locator.click();
    return;
  }

  await firstStep.locator.fill(account.Username);
  await submitVisible(page);

  // A certificate link can live on the password page after the username is
  // accepted. Some tenants skip the link and navigate straight to certificate
  // authentication, completing at the KMSI prompt or the application.
  const certificateStep = await waitForCertificateStep(page, certificateLinkSelectors, 30000, account);
  if (certificateStep) {
    await certificateStep.locator.click();
  }
}

async function createContext(browser: Browser, account: Account, temporaryDirectory: string) {
  if ((account.Authentication ?? 'Password') !== 'Certificate') {
    return browser.newContext();
  }

  const certificate = requireValue(account.CertificateEnvironmentVariable ?? '').replace(/\s+/g, '');
  const pfxPath = path.join(temporaryDirectory, `${account.Id}.pfx`);
  fs.writeFileSync(pfxPath, Buffer.from(certificate, 'base64'));
  const passphrase = account.CertificatePasswordEnvironmentVariable
    ? requireValue(account.CertificatePasswordEnvironmentVariable)
    : undefined;

  return browser.newContext({
    clientCertificates: [
      { origin: loginOrigin, pfxPath, passphrase },
      { origin: certificateOrigin, pfxPath, passphrase },
    ],
  });
}

async function signIn(browser: Browser, account: Account): Promise<void> {
  const baseUrl = process.env.ALM_TEST_BASE_URL ?? '';
  if (!baseUrl) {
    throw new Error('ALM_TEST_BASE_URL is missing.');
  }

  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'alm-playwright-auth-'));
  let context: Awaited<ReturnType<typeof createContext>> | undefined;
  try {
    context = await createContext(browser, account, temporaryDirectory);
    const page = await context.newPage();
    await page.goto(baseUrl);

    if ((account.Authentication ?? 'Password') === 'Certificate') {
      await signInWithCertificate(page, account);
    }
    else {
      await signInWithPassword(page, account);
    }

    await completeSignIn(page, account);

    const storagePath = path.resolve(__dirname, '..', account.StorageState);
    fs.mkdirSync(path.dirname(storagePath), { recursive: true });
    await context.storageState({ path: storagePath });
  }
  finally {
    await context?.close().catch(() => undefined);
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}

setup.describe.configure({ mode: 'serial' });
setup.setTimeout(180000);

for (const account of accounts) {
  setup(`sign in account slot ${account.Id}`, async ({ browser }) => {
    expect(account.Username).toBeTruthy();
    await signIn(browser, account);
  });
}