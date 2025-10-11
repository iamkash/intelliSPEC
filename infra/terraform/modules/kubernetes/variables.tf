variable "env" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "control_plane_version" {
  type    = string
  default = "1.29"
}

variable "enable_gpu_node_pool" {
  type    = bool
  default = false
}

variable "ingress_controller" {
  type    = string
  default = "traefik"
}
