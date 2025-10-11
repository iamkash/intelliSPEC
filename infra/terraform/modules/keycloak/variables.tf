variable "env" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "namespace" {
  type = string
}

variable "admin_email" {
  type = string
}

variable "admin_secret_name" {
  description = "Existing Kubernetes secret containing Keycloak admin credentials. When null a secret is generated."
  type        = string
  default     = null
}

variable "admin_password_length" {
  description = "Length of generated admin password when creating a secret."
  type        = number
  default     = 24
}
