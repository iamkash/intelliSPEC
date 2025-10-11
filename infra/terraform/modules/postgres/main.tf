locals {
  secret_name    = coalesce(var.existing_secret_name, "${var.name_prefix}-postgres-admin")
  storage_values = var.storage_class == null ? {} : { storageClass = var.storage_class }
}

resource "kubernetes_namespace" "postgres" {
  metadata {
    name = "${var.name_prefix}-${var.namespace}"
    labels = {
      "intellispec.io/env"       = var.env
      "intellispec.io/component" = "postgres"
    }
  }
}

resource "random_password" "postgres_admin" {
  count   = var.existing_secret_name == null ? 1 : 0
  length  = var.admin_password_length
  special = true
}

resource "kubernetes_secret" "postgres_admin" {
  count = var.existing_secret_name == null ? 1 : 0

  metadata {
    name      = local.secret_name
    namespace = kubernetes_namespace.postgres.metadata[0].name
  }

  data = {
    "postgres-password" = base64encode(random_password.postgres_admin[count.index].result)
    "username"          = base64encode(var.admin_username)
  }

  depends_on = [kubernetes_namespace.postgres]
}

resource "helm_release" "postgresql" {
  name       = "${var.name_prefix}-postgresql"
  namespace  = kubernetes_namespace.postgres.metadata[0].name
  repository = "https://charts.bitnami.com/bitnami"
  chart      = "postgresql"
  version    = "15.5.29"

  values = [
    jsonencode({
      global = {
        postgresql = {
          auth = {
            existingSecret = local.secret_name,
            username       = var.admin_username
          }
        }
      },
      primary = {
        persistence = merge({
          size = var.storage_size
        }, local.storage_values)
      }
    })
  ]

  depends_on = [
    kubernetes_namespace.postgres,
    kubernetes_secret.postgres_admin
  ]
}

output "endpoint" {
  description = "Connection endpoint for the PostgreSQL service."
  value       = "${helm_release.postgresql.name}.${kubernetes_namespace.postgres.metadata[0].name}.svc.cluster.local:5432"
}

output "secret_name" {
  description = "Name of the secret containing PostgreSQL admin credentials."
  value       = local.secret_name
}
