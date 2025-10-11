variable "env" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "namespace" {
  type = string
}

variable "storage_size" {
  type    = string
  default = "20Gi"
}

variable "storage_class" {
  description = "Optional storage class for PostgreSQL persistent volumes."
  type        = string
  default     = null
}

variable "existing_secret_name" {
  description = "Existing secret containing postgres credentials. When null a secret is generated."
  type        = string
  default     = null
}

variable "admin_username" {
  description = "Administrator username for PostgreSQL."
  type        = string
  default     = "postgres"
}

variable "admin_password_length" {
  description = "Generated password length when creating credentials."
  type        = number
  default     = 32
}
