@{
    provider = 'GitHub'
    repository = 'ALM4Dataverse/ALM4Dataverse'
    ref = 'v1.57.1'
    branches = @{
        'main' = @{
            'developmentEnvironment' = 'Dev-main'
            'deploymentEnvironments' = @(
                'TEST-main'
            )
            'scheduledAnalysisEnvironments' = @()
            'buildValidation' = @{
                'environmentName' = ''
                'baselineRelease' = ''
            }
        }
    }
    solutions = @(
        @{ name = 'Solution1' }
    )
    GitHubUseEnvironments = $true
    GitHubDeploymentPromotionMode = 'manual-gate-tag'
    GitHubUseRepositoryVariablePrefix = $true
    GitHubUseImmutableWifSubject = $false
    runner = @{}
    organizationSettings = @{}
    orgDbOrgSettings = @{}
    powerPlatformSettings = @{}
    postDeployOrganizationSettings = @{}
    postDeployOrgDbOrgSettings = @{}
    postDeployPowerPlatformSettings = @{}

    solutionCheck = @{
        enabled = $false
    }
}
