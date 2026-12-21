@{
    provider = 'GitHub'
    repository = 'ALM4Dataverse/ALM4Dataverse'
    ref = 'current'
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
    postDeployPowerPlatformSettings = @{}}
