variable "env" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "contact_group" {
  type = string
}

variable "storage_class" {
  description = "Optional storage class for observability stateful components (Tempo/Loki)."
  type        = string
  default     = null
}

variable "grafana_admin_secret_name" {
  description = "Existing secret containing Grafana admin credentials. Generates one when null."
  type        = string
  default     = null
}

variable "grafana_admin_user" {
  description = "Grafana admin username when generating credentials."
  type        = string
  default     = "admin"
}

variable "grafana_admin_password_length" {
  description = "Length of generated Grafana admin password."
  type        = number
  default     = 24
}
