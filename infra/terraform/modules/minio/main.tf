locals {
  secret_name     = coalesce(var.existing_secret_name, "${var.name_prefix}-minio-root")
  storage_options = var.storage_class == null ? {} : { storageClass = var.storage_class }
}

resource "kubernetes_namespace" "minio" {
  metadata {
    name = "${var.name_prefix}-${var.namespace}"
    labels = {
      "intellispec.io/env"       = var.env
      "intellispec.io/component" = "object-store"
    }
  }
}

resource "random_password" "minio_root" {
  count   = var.existing_secret_name == null ? 1 : 0
  length  = var.root_password_length
  special = true
}

resource "kubernetes_secret" "minio_root" {
  count = var.existing_secret_name == null ? 1 : 0

  metadata {
    name      = local.secret_name
    namespace = kubernetes_namespace.minio.metadata[0].name
  }

  data = {
    "root-user"     = base64encode(var.root_user)
    "root-password" = base64encode(random_password.minio_root[count.index].result)
  }

  depends_on = [kubernetes_namespace.minio]
}

resource "helm_release" "minio" {
  name       = "${var.name_prefix}-minio"
  namespace  = kubernetes_namespace.minio.metadata[0].name
  repository = "https://charts.bitnami.com/bitnami"
  chart      = "minio"
  version    = "14.6.16"

  values = [
    jsonencode({
      mode = "distributed",
      auth = {
        existingSecret = local.secret_name
      },
      persistence = merge({
        size = "50Gi"
      }, local.storage_options),
      buckets = [for bucket in var.bucket_names : { name = bucket }]
    })
  ]

  depends_on = [
    kubernetes_namespace.minio,
    kubernetes_secret.minio_root
  ]
}

output "buckets" {
  description = "Buckets provisioned for MinIO."
  value       = var.bucket_names
}

output "secret_name" {
  description = "Secret containing MinIO root credentials."
  value       = local.secret_name
}
