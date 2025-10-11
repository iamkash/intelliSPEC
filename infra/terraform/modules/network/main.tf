resource "kubernetes_namespace" "system" {
  metadata {
    name = "${var.name_prefix}-system"
    labels = {
      "intellispec.io/env"       = var.env
      "intellispec.io/component" = "system"
    }
  }
}

output "system_namespace" {
  description = "Namespace for shared system components."
  value       = kubernetes_namespace.system.metadata[0].name
}
