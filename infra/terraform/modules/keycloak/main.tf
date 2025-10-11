locals {
  admin_secret_name = coalesce(var.admin_secret_name, "${var.name_prefix}-keycloak-admin")
}

resource "kubernetes_namespace" "keycloak" {
  metadata {
    name = "${var.name_prefix}-${var.namespace}"
    labels = {
      "intellispec.io/env"       = var.env
      "intellispec.io/component" = "identity"
    }
  }
}

resource "random_password" "keycloak_admin" {
  count   = var.admin_secret_name == null ? 1 : 0
  length  = var.admin_password_length
  special = true
}

resource "kubernetes_secret" "keycloak_admin" {
  count = var.admin_secret_name == null ? 1 : 0

  metadata {
    name      = local.admin_secret_name
    namespace = kubernetes_namespace.keycloak.metadata[0].name
  }

  data = {
    username = base64encode("admin")
    password = base64encode(random_password.keycloak_admin[count.index].result)
  }

  depends_on = [kubernetes_namespace.keycloak]
}

resource "helm_release" "keycloak" {
  name       = "${var.name_prefix}-keycloak"
  repository = "https://charts.bitnami.com/bitnami"
  chart      = "keycloak"
  namespace  = kubernetes_namespace.keycloak.metadata[0].name
  version    = "18.1.1"

  values = [
    jsonencode({
      production = true,
      auth = {
        adminUser      = "admin",
        existingSecret = local.admin_secret_name
      },
      proxy = "edge",
      service = {
        type = "ClusterIP"
      }
    })
  ]

  depends_on = [
    kubernetes_namespace.keycloak,
    kubernetes_secret.keycloak_admin
  ]
}

output "admin_output" {
  description = "Bootstrap admin credentials reference."
  value = {
    username   = "admin"
    email      = var.admin_email
    secretName = local.admin_secret_name
    namespace  = kubernetes_namespace.keycloak.metadata[0].name
  }
}
