@{
    provider = 'GitHub'
    repository = 'ALM4Dataverse/ALM4Dataverse'
    ref = 'v1.57.1'
    branches = @{
        'main' = @{
            'deploymentEnvironments' = @(
                'TEST-main'
            )
            'developmentEnvironment' = 'Dev-main'
        }
    }
    solutions = @(
        @{ name = 'Solution1' }
    )
}
