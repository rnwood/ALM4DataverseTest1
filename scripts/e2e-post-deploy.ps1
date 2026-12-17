param([hashtable]$Context)

# ALM4Dataverse end-to-end validation hook. It logs only and must stay safe to retry.
Write-Host "ALM4Dataverse E2E postDeploy hook ran. HookType=$($Context.HookType) UseUnmanagedSolutions=$($Context.UseUnmanagedSolutions)"

function Assert-E2EEnvironmentValue {
    param([string]$Name, [string]$Expected)
    $actual = [Environment]::GetEnvironmentVariable($Name)
    if ($actual -cne $Expected) {
        throw "E2E environment value assertion failed for '$Name'."
    }
}

if ([string]::IsNullOrWhiteSpace($env:ALM_ENVIRONMENT_NAME) -or $env:ALM_ENVIRONMENT_NAME -eq 'TEST') {
    Assert-E2EEnvironmentValue -Name 'ALM4_E2E_MAX_UPLOAD' -Expected '10485761'
    Assert-E2EEnvironmentValue -Name 'E2E_FILE_SHARED' -Expected 'file-ok'
    Assert-E2EEnvironmentValue -Name 'E2E_FILE_PREFIXED' -Expected 'prefixed-ok'
    Assert-E2EEnvironmentValue -Name 'E2E_CONVENTION_SECRET' -Expected 'prefixed-ok'
    Assert-E2EEnvironmentValue -Name 'E2E_UNPREFIXED_SECRET' -Expected 'unprefixed-ok'
    Assert-E2EEnvironmentValue -Name 'E2E_PRECEDENCE_SECRET' -Expected 'prefixed-wins'
    Assert-E2EEnvironmentValue -Name 'E2E_MAPPED_SECRET' -Expected 'mapped-ok'
    Assert-E2EEnvironmentValue -Name 'E2E_OVERRIDE_SECRET' -Expected 'override-ok'
    if (-not [string]::IsNullOrEmpty([Environment]::GetEnvironmentVariable('E2E_DISABLED_SECRET'))) {
        throw "E2E disabled Key Vault secret was unexpectedly loaded."
    }
    Write-Host 'ALM4Dataverse E2E environment value source assertions passed.'
}
