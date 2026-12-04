terraform {
  required_version = ">= 1.3.0"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.alm_subscription_id
}

variable "alm_subscription_id" {
  type = string
}

variable "alm_resource_group" {
  type = string
}

variable "storage_account_name" {
  type    = string
  default = null
}

data "azurerm_resource_group" "target" {
  name = var.alm_resource_group
}

locals {
  storage_account_name = coalesce(var.storage_account_name, "alm4tf${substr(md5(var.alm_resource_group), 0, 8)}")
}

resource "azurerm_storage_account" "module_default" {
  name                     = local.storage_account_name
  resource_group_name      = data.azurerm_resource_group.target.name
  location                 = data.azurerm_resource_group.target.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
}
