locals {
  merged_values = try(var.values, {})
  has_values    = length(try(keys(var.values), [])) > 0
}

resource "kubernetes_namespace" "metadata" {
  metadata {
    name = var.namespace
    labels = {
      "intellispec.io/env"       = var.env
      "intellispec.io/component" = "metadata-registry"
    }
  }
}

resource "helm_release" "metadata_registry" {
  name              = "${var.name_prefix}-metadata-registry"
  chart             = var.chart
  namespace         = kubernetes_namespace.metadata.metadata[0].name
  dependency_update = true
  atomic            = var.atomic
  timeout           = var.timeout_seconds
  cleanup_on_fail   = true
  wait              = true
  values            = local.has_values ? [yamlencode(local.merged_values)] : []

  depends_on = [kubernetes_namespace.metadata]
}

output "namespace" {
  value = kubernetes_namespace.metadata.metadata[0].name
}

output "release_name" {
  value = helm_release.metadata_registry.name
}
