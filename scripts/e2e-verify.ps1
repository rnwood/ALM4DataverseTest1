param([hashtable]$Context)

# ALM4Dataverse end-to-end validation verification hook. It logs safe context only.
foreach ($name in @('Operation', 'TargetEnvironment', 'BuildIdentity', 'DeploymentId', 'ReceiptPath', 'ArtifactsPath')) {
    if (-not $Context.ContainsKey($name) -or $null -eq $Context[$name]) {
        throw "Verification hook context is missing '$name'."
    }
}
Write-Host "ALM4Dataverse E2E postDeployVerification hook ran. Operation=$($Context.Operation) Target=$($Context.TargetEnvironment.Name) BuildIdentity=$($Context.BuildIdentity.Branch)@@$($Context.BuildIdentity.SourceCommit) DeploymentId=$($Context.DeploymentId)"
