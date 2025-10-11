variable "env" {
  description = "Deployment environment (e.g., dev, staging, prod)."
  type        = string
}

variable "region" {
  description = "Cloud region or datacenter location."
  type        = string
  default     = "us-west-2"
}

variable "kube_host" {
  description = "Kubernetes API server host."
  type        = string
}

variable "kube_token" {
  description = "Service account token for Kubernetes API access."
  type        = string
}

variable "kube_ca_cert" {
  description = "Base64 encoded Kubernetes CA certificate."
  type        = string
  default     = ""
}

variable "kube_insecure" {
  description = "Allow insecure TLS connection to Kubernetes API."
  type        = bool
  default     = false
}

variable "ingress_controller" {
  description = "Ingress controller to deploy (traefik or ingress-nginx)."
  type        = string
  default     = "traefik"
}

variable "storage_class_default" {
  description = "Default storage class applied when component-specific value is not provided."
  type        = string
  default     = null
}

variable "postgres_storage_class" {
  type    = string
  default = null
}

variable "minio_storage_class" {
  type    = string
  default = null
}

variable "kafka_storage_class" {
  type    = string
  default = null
}

variable "observability_storage_class" {
  type    = string
  default = null
}

variable "keycloak_admin_secret_name" {
  description = "Existing secret for Keycloak admin credentials."
  type        = string
  default     = null
}

variable "postgres_secret_name" {
  description = "Existing secret for PostgreSQL credentials."
  type        = string
  default     = null
}

variable "minio_secret_name" {
  description = "Existing secret for MinIO credentials."
  type        = string
  default     = null
}

variable "grafana_admin_secret_name" {
  description = "Existing secret for Grafana admin credentials."
  type        = string
  default     = null
}

variable "metadata_registry_namespace" {
  description = "Namespace where the metadata registry service will be installed."
  type        = string
  default     = "platform"
}

variable "metadata_worker_namespace" {
  description = "Namespace where the metadata worker will be installed."
  type        = string
  default     = "platform"
}

variable "metadata_registry_helm_values" {
  description = "Overrides merged into the metadata registry Helm chart."
  type        = any
  default     = {}
}

variable "metadata_worker_helm_values" {
  description = "Overrides merged into the metadata worker Helm chart."
  type        = any
  default     = {}
}
