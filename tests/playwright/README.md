# UI tests

These Playwright tests run against a deployed Dataverse application. ALM4Dataverse
starts them from the configured `playwright` settings, or run them locally:

```powershell
npm ci
npx playwright install chromium
$env:ALM_TEST_BASE_URL = 'https://contoso-dev.crm.dynamics.com'
$env:ALM_TEST_ACCOUNTS = '[{"Id":"maker","Username":"maker@contoso.com","Authentication":"Password","PasswordEnvironmentVariable":"ALM_TEST_MAKER_PASSWORD","TotpEnvironmentVariable":"ALM_TEST_MAKER_TOTP_SECRET","StorageState":".auth/maker.json"}]'
$env:ALM_TEST_MAKER_PASSWORD = '<password>'
$env:ALM_TEST_MAKER_TOTP_SECRET = '<base32 seed>'
npm run test:ui
```

For certificate authentication, set `Authentication` to `Certificate` and provide the
Base64 PFX instead of a password:

```powershell
$env:ALM_TEST_ACCOUNTS = '[{"Id":"maker","Username":"maker@contoso.com","Authentication":"Certificate","CertificateEnvironmentVariable":"ALM_TEST_MAKER_CERTIFICATE","CertificatePasswordEnvironmentVariable":"ALM_TEST_MAKER_CERTIFICATE_PASSWORD","StorageState":".auth/maker.json"}]'
$env:ALM_TEST_MAKER_CERTIFICATE = '<base64 PFX>'
$env:ALM_TEST_MAKER_CERTIFICATE_PASSWORD = '<PFX password>'
```

See `docs/usage/adding-ui-tests.md` in the ALM4Dataverse repository for account setup,
Microsoft Entra ID certificate-based authentication and troubleshooting.

Do not commit `.auth`, `node_modules`, reports or secrets.