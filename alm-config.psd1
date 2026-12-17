@{
    provider = 'GitHub'
    repository = 'ALM4Dataverse/ALM4Dataverse'
    ref = 'feat/268-cmr-per-env-config'
    cloud = 'public'
    requiresDataverse = $false
    cmrApps = @(
        @{
            key = 'cmr-268'
            sourceNamePattern = '^ALM4D CMR 268 Source App$'
            displayName = 'ALM4D CMR 268 Target'
            deploymentMode = 'source'
            connectionReferenceOverrides = @{
                'shared-ref' = @{
                    dataSets = @{
                        current = @{
                            dataSources = @{
                                contact = @{ tableName = '$(CMR_CONTACT_TABLE)' }
                            }
                        }
                    }
                }
            }
            appSettings = @{ showHeader = '$(CMR_SHOW_HEADER)' }
            configurationFiles = @('public/appsettings.json')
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
    buildValidation = @{ baselineRelease = '' }
    runner = @{}
}
