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
    data = @(
        @{
            'name' = 'contoso_setting'
            'tableName' = 'contoso_setting'
            'path' = 'data/setting'
            'dependsOn' = @(
                'phase:postImport'
            )
        }
    )
    assets = @(
        'scripts'
    )
    hooks = @{
        'postDeploy' = @(
            @{
                'name' = 'e2e-step'
                'script' = 'scripts/e2e-post-deploy.ps1'
                'dependsOn' = @(
                    'phase:preDeploy'
                )
            }
        )
    }
    solutionCheck = @{ enabled = $false }
    runner = @{}
    organizationSettings = @{}
    orgDbOrgSettings = @{}
    powerPlatformSettings = @{}
    postDeployOrganizationSettings = @{}
    postDeployOrgDbOrgSettings = @{}
    postDeployPowerPlatformSettings = @{}}
