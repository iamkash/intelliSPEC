locals {
  storage_opts        = var.storage_class == null ? {} : { storageClass = var.storage_class }
  grafana_secret_name = coalesce(var.grafana_admin_secret_name, "${var.name_prefix}-grafana-admin")
}

resource "kubernetes_namespace" "observability" {
  metadata {
    name = "${var.name_prefix}-observability"
    labels = {
      "intellispec.io/env"       = var.env
      "intellispec.io/component" = "observability"
    }
  }
}

resource "random_password" "grafana_admin" {
  count   = var.grafana_admin_secret_name == null ? 1 : 0
  length  = var.grafana_admin_password_length
  special = true
}

resource "kubernetes_secret" "grafana_admin" {
  count = var.grafana_admin_secret_name == null ? 1 : 0

  metadata {
    name      = local.grafana_secret_name
    namespace = kubernetes_namespace.observability.metadata[0].name
  }

  data = {
    username = base64encode(var.grafana_admin_user)
    password = base64encode(random_password.grafana_admin[count.index].result)
  }

  depends_on = [kubernetes_namespace.observability]
}

resource "helm_release" "tempo" {
  name       = "${var.name_prefix}-tempo"
  namespace  = kubernetes_namespace.observability.metadata[0].name
  repository = "https://grafana.github.io/helm-charts"
  chart      = "tempo"
  version    = "1.9.1"

  values = [
    jsonencode({
      persistence = merge({
        enabled = true,
        size    = "20Gi"
      }, var.storage_class == null ? {} : { storageClass = var.storage_class })
    })
  ]

  depends_on = [kubernetes_namespace.observability]
}

resource "helm_release" "loki" {
  name       = "${var.name_prefix}-loki"
  namespace  = kubernetes_namespace.observability.metadata[0].name
  repository = "https://grafana.github.io/helm-charts"
  chart      = "loki"
  version    = "5.42.0"

  values = [
    jsonencode({
      persistence = merge({
        enabled = true,
        size    = "20Gi"
      }, var.storage_class == null ? {} : { storageClass = var.storage_class })
    })
  ]

  depends_on = [kubernetes_namespace.observability]
}

resource "helm_release" "kube_prometheus" {
  name       = "${var.name_prefix}-monitoring"
  namespace  = kubernetes_namespace.observability.metadata[0].name
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "kube-prometheus-stack"
  version    = "57.2.0"

  values = [
    jsonencode({
      grafana = {
        admin = {
          existingSecret            = local.grafana_secret_name,
          existingSecretUser        = "username",
          existingSecretPasswordKey = "password"
        },
        additionalDataSources = [
          {
            name     = "Tempo",
            type     = "tempo",
            url      = "http://${var.name_prefix}-tempo.${kubernetes_namespace.observability.metadata[0].name}.svc.cluster.local:3100",
            jsonData = { httpMethod = "GET" }
          }
        ]
      },
      alertmanager = {
        config = {
          global = {
            resolve_timeout = "5m"
          },
          route = {
            receiver = "default"
          },
          receivers = [
            {
              name = "default",
              webhook_configs = [
                {
                  url = "https://ops.intellispec.local/alerts"
                }
              ]
            }
          ]
        }
      }
    })
  ]

  depends_on = [
    kubernetes_namespace.observability,
    helm_release.tempo,
    helm_release.loki,
    kubernetes_secret.grafana_admin
  ]
}

output "dashboards" {
  description = "Default observability dashboards."
  value = [
    "${var.name_prefix}-latency",
    "${var.name_prefix}-ai-metrics",
    "${var.name_prefix}-workflow-health"
  ]
}
