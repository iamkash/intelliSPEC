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
  description = "Container tag used for the metadata registry service in staging."
  type        = string
  default     = "staging-latest"
}

variable "metadata_worker_image_tag" {
  description = "Container tag used for the metadata worker in staging."
  type        = string
  default     = "staging-latest"
}

variable "vault_token" {
  description = "Vault token for ExternalSecrets in staging"
  type        = string
  sensitive   = true
  default     = null
}
