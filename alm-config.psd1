@{
    provider = 'GitHub'
    repository = 'ALM4Dataverse/ALM4Dataverse'
    ref = 'v99.0.0'
    branches = @{
        'main' = @{ deploymentEnvironments = @() }
    }
    solutions = @(
        @{ name = 'Solution1' }
    )
}
