@{
    provider = 'GitHub'
    repository = 'ALM4Dataverse/ALM4Dataverse'
    ref = 'v1.57.1'
    branches = @{
        'main' = @{ deploymentEnvironments = @() }
    }
    solutions = @(
        @{ name = 'Solution1' }
    )
    importTimeoutSeconds = 7200
}
