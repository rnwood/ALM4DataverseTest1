@{
    provider = 'GitHub'
    repository = 'ALM4Dataverse/ALM4Dataverse'
    ref = 'v1.58.0'
    branches = @{
        'main' = @{
            developmentEnvironment = 'Dev-main'
            deploymentEnvironments = @('TEST-main')
        }
    }
    solutions = @(
        @{ name = 'Solution1' }
    )
}
