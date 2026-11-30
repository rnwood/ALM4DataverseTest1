param([hashtable]$Context)

# ALM4Dataverse end-to-end validation hook. It logs only and must stay safe to retry.
Write-Host "ALM4Dataverse E2E postDeploy hook ran. HookType=$($Context.HookType) UseUnmanagedSolutions=$($Context.UseUnmanagedSolutions)"
