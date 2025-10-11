variable "env" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "namespace" {
  type    = string
  default = "platform"
}

variable "provider" {
  description = "Secret provider (vault or aws-secretsmanager)."
  type        = string
  default     = "vault"
}

variable "vault_server" {
  type    = string
  default = null
}

variable "vault_token" {
  type    = string
  default = null
}

variable "aws_region" {
  type    = string
  default = null
}

variable "secret_definitions" {
  description = "List of secrets to sync via ExternalSecret."
  type = list(object({
    name             = string
    remotePath       = string
    refreshInterval  = string
    targetSecretName = string
  }))
  default = []
}
