@{
    provider = 'GitHub'
    repository = 'rnwood/ALM4DataverseTest1Shared'
    ref = 'main'

    solutions = @(
        @{
            name = 'Solution1'
        }
    )
    GitHubUseEnvironments = $true
    GitHubDeploymentPromotionMode = 'environment-approval'
    GitHubUseRepositoryVariablePrefix = $true
    GitHubUseImmutableWifSubject = $true
    runner = @{}
    organizationSettings = @{}
    orgDbOrgSettings = @{}
    powerPlatformSettings = @{}
    postDeployOrganizationSettings = @{}
    postDeployOrgDbOrgSettings = @{}
    postDeployPowerPlatformSettings = @{}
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

    solutionCheck = @{
        enabled = $false
    }
}
