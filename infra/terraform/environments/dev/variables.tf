variable "kube_host" {
  type = string
}

variable "kube_token" {
  type = string
}

variable "kube_ca_cert" {
  type    = string
  default = ""
}

variable "kube_insecure" {
  type    = bool
  default = false
}

variable "storage_class_default" {
  type    = string
  default = null
}

variable "metadata_registry_image_tag" {
  description = "Container tag used for the metadata registry service in dev."
  type        = string
  default     = "dev-latest"
}

variable "metadata_worker_image_tag" {
  description = "Container tag used for the metadata worker in dev."
  type        = string
  default     = "dev-latest"
}

variable "vault_token" {
  description = "Vault token for dev ExternalSecrets"
  type        = string
  sensitive   = true
  default     = null
}
