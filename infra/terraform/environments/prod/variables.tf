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

variable "metadata_registry_image_repository" {
  description = "Production image repository for metadata registry service."
  type        = string
  default     = "registry.intellispec.com/platform/metadata-registry-service"
}

variable "metadata_registry_image_tag" {
  description = "Immutable image tag (e.g., git SHA) for metadata registry service."
  type        = string
  default     = "1.0.0+sha0000000"
}

variable "metadata_worker_image_repository" {
  description = "Production image repository for metadata worker."
  type        = string
  default     = "registry.intellispec.com/platform/metadata-worker"
}

variable "metadata_worker_image_tag" {
  description = "Immutable image tag for metadata worker."
  type        = string
  default     = "1.0.0+sha0000000"
}

variable "image_pull_secret" {
  description = "Kubernetes secret providing registry credentials."
  type        = string
  default     = "registry-credentials"
}

variable "vault_token" {
  description = "Vault token for ExternalSecrets in prod"
  type        = string
  sensitive   = true
  default     = null
}
