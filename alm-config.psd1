@{
    provider = 'GitHub'
    repository = 'rnwood/ALM4DataverseTest1Shared'
    ref = 'main'
    GitHubUseEnvironments = $true
    GitHubDeploymentPromotionMode = 'manual-gate-tag'
    GitHubUseRepositoryVariablePrefix = $true
    GitHubUseImmutableWifSubject = $true
    azDOUseAlm4DataverseExtension = $true
    cloud = 'public'
    branches = @{
        'main' = @{
            'developmentEnvironment' = 'Dev-main'
            'deploymentEnvironments' = @(
                'TEST'
            )
            'scheduledAnalysisEnvironments' = @()
            'buildValidation' = @{
                'environmentName' = ''
                'baselineRelease' = ''
            }
        }
    }
    solutions = @(
        @{
            name = 'Solution1'
        }
    )
    data = @()
    assets = @()
    hooks = @{}
    solutionCheck = @{ enabled = $false }
    runner = @{}
    organizationSettings = @{}
    orgDbOrgSettings = @{}
    powerPlatformSettings = @{}
    postDeployOrganizationSettings = @{}
    postDeployOrgDbOrgSettings = @{}
    postDeployPowerPlatformSettings = @{}
    warningSuppressions = @(
        @{
            'id' = 'ALM-040'
            'scope' = 'solutions/Solution1'
            'reason' = 'Live validation of rich setup warning suppression.'
        }
    )
    warningErrors = @()
}
