@{
    provider = 'GitHub'
    repository = 'ALM4Dataverse/ALM4Dataverse'
    ref = 'feat/cmr-public-api'
    cloud = 'public'
    requiresDataverse = $false
    cmrApps = @(
        @{
            key = 'cmr-shared'
            sourceNamePattern = '^ALM4D CMR Shared Source App$'
            displayName = 'ALM4D CMR Shared Target'
            deploymentMode = 'source'
        }
    )
    GitHubUseEnvironments = $true
    GitHubDeploymentPromotionMode = 'manual-gate-tag'
    GitHubUseRepositoryVariablePrefix = $true
    GitHubUseImmutableWifSubject = $true
    azDOUseAlm4DataverseExtension = $true
    branches = @{
        'main' = @{
            'developmentEnvironment' = 'Dev-main'
            'deploymentEnvironments' = @('TEST')
            'scheduledAnalysisEnvironments' = @()
            'buildValidation' = @{
                'environmentName' = 'TEST'
                'baselineRelease' = ''
            }
        }
    }
    buildVersion = @{ default = '1.0'; branches = @{ main = '1.0' } }
    export = @{ parallel = $true; maxParallel = 2; maxConcurrentOperations = 4 }
    build = @{ parallel = $true; maxParallel = 2; versionCollisionGuard = $true }
    assets = @('scripts')
    hooks = @{ postDeploy = @('scripts/e2e-post-deploy.ps1') }
    buildValidation = @{ baselineRelease = '' }
    runner = @{}
}
