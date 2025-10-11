variable "env" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "namespace" {
  type = string
}

variable "chart" {
  description = "Filesystem path to the metadata registry Helm chart."
  type        = string
}

variable "values" {
  description = "Override values merged into the chart."
  type        = any
  default     = {}
}

variable "atomic" {
  description = "Whether to use atomic Helm upgrades."
  type        = bool
  default     = true
}

variable "timeout_seconds" {
  description = "Timeout for Helm operations."
  type        = number
  default     = 600
}
