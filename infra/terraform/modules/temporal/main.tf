resource "kubernetes_namespace" "temporal" {
  metadata {
    name = "${var.name_prefix}-${var.namespace}"
    labels = {
      "intellispec.io/env"       = var.env
      "intellispec.io/component" = "temporal"
    }
  }
}

resource "helm_release" "temporal" {
  name       = "${var.name_prefix}-temporal"
  namespace  = kubernetes_namespace.temporal.metadata[0].name
  repository = "https://temporalio.github.io/helm-charts"
  chart      = "temporal"
  version    = "0.31.0"

  values = [
    jsonencode({
      server = {
        config = {
          persistence = {
            defaultStore    = "sql",
            visibilityStore = "sql",
            sql = {
              pluginName      = "postgres",
              connectAddr     = var.postgres_endpoint,
              connectProtocol = "tcp"
            }
          },
          clusterMetadata = {
            enableGlobalNamespace = false,
            masterClusterName     = "${var.name_prefix}-cluster"
          }
        }
      },
      kafka = {
        enabled = true,
        brokers = var.kafka_brokers
      }
    })
  ]

  depends_on = [kubernetes_namespace.temporal]
}

output "namespace" {
  description = "Temporal namespace provisioned for platform workflows."
  value       = "${var.name_prefix}-core"
}
