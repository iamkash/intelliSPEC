variable "env" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "namespace" {
  type = string
}

variable "topic_prefix" {
  type = string
}

variable "retention_hours" {
  type    = number
  default = 168
}

variable "storage_class" {
  description = "Optional storage class for Redpanda persistent volumes."
  type        = string
  default     = null
}
