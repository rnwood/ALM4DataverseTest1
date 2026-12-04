targetScope = 'resourceGroup'

@description('Storage account name. Omit to use the module default.')
param storageAccountName string = 'alm4e2e${uniqueString(resourceGroup().id)}'

@description('Storage SKU. Omit to use the module default.')
param storageSku string = 'Standard_LRS'

resource storageAccount 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: storageAccountName
  location: resourceGroup().location
  sku: {
    name: storageSku
  }
  kind: 'StorageV2'
}
