variable "env" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "namespace" {
  type = string
}

variable "postgres_endpoint" {
  type = string
}

variable "kafka_brokers" {
  type = list(string)
}
