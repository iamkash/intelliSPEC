resource "kubernetes_namespace" "kafka" {
  metadata {
    name = "${var.name_prefix}-${var.namespace}"
    labels = {
      "intellispec.io/env"       = var.env
      "intellispec.io/component" = "messaging"
    }
  }
}

locals {
  redpanda_storage = var.storage_class == null ? {} : { storageClass = var.storage_class }
}

resource "helm_release" "redpanda" {
  name       = "${var.name_prefix}-redpanda"
  namespace  = kubernetes_namespace.kafka.metadata[0].name
  repository = "https://charts.redpanda.com"
  chart      = "redpanda"
  version    = "5.8.8"

  values = [
    jsonencode({
      statefulset = merge({
        replicas = 3
      }, local.redpanda_storage),
      console = {
        enabled = true
      },
      tuning = {
        storage = {
          retention_time = "${var.retention_hours}h"
        }
      }
    })
  ]

  depends_on = [kubernetes_namespace.kafka]
}

output "bootstrap_servers" {
  description = "Kafka/Redpanda bootstrap servers."
  value       = ["${helm_release.redpanda.name}.${kubernetes_namespace.kafka.metadata[0].name}.svc.cluster.local:9092"]
}

output "topics" {
  description = "Canonical topics established for the platform."
  value = [
    "${var.topic_prefix}.metadata.ingest",
    "${var.topic_prefix}.metadata.command",
    "${var.topic_prefix}.ai.events",
    "${var.topic_prefix}.identity.audit",
    "${var.topic_prefix}.workflow.dlq"
  ]
}
