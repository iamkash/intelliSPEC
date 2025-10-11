variable "env" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "namespace" {
  type = string
}

variable "bucket_names" {
  type = list(string)
}

variable "storage_class" {
  description = "Optional storage class for MinIO persistence."
  type        = string
  default     = null
}

variable "existing_secret_name" {
  description = "Existing secret containing MinIO root credentials. Generates one when null."
  type        = string
  default     = null
}

variable "root_user" {
  description = "Root user for MinIO when generating credentials."
  type        = string
  default     = "intellispec"
}

variable "root_password_length" {
  description = "Length for generated MinIO root password."
  type        = number
  default     = 32
}
