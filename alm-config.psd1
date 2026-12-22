@{
    provider = 'GitHub'
    repository = 'ALM4Dataverse/ALM4Dataverse'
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
    solutionCheck = @{ enabled = $false 
        geo = 'Europe'
        failThreshold = 'Critical'
        ruleSet = 'Solution Checker'
        excludedFiles = @()
        ruleLevelOverride = @()
        maxParallel = 4
    }
    runner = @{}
    organizationSettings = @{}
    orgDbOrgSettings = @{}
    powerPlatformSettings = @{}
    postDeployOrganizationSettings = @{}
    postDeployOrgDbOrgSettings = @{}
    postDeployPowerPlatformSettings = @{}
    sharepointpnp = @{
        'siteUrlEnvironmentVariable' = 'SHAREPOINT_SITE_URL'
        'sets' = @()
    }
}
