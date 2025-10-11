locals {
  ingress_namespace = "${var.name_prefix}-ingress"
}

resource "kubernetes_namespace" "ingress" {
  metadata {
    name = local.ingress_namespace
    labels = {
      "intellispec.io/env"       = var.env
      "intellispec.io/component" = "ingress"
    }
  }
}

resource "helm_release" "cert_manager" {
  name       = "${var.name_prefix}-cert-manager"
  repository = "https://charts.jetstack.io"
  chart      = "cert-manager"
  namespace  = local.ingress_namespace
  version    = "1.14.4"

  values = [
    jsonencode({
      installCRDs = true
    })
  ]

  depends_on = [kubernetes_namespace.ingress]
}

resource "helm_release" "ingress" {
  name      = "${var.name_prefix}-${var.ingress_controller}"
  namespace = local.ingress_namespace

  repository = var.ingress_controller == "traefik" ? "https://traefik.github.io/charts" : "https://kubernetes.github.io/ingress-nginx"
  chart      = var.ingress_controller == "traefik" ? "traefik" : "ingress-nginx"
  version    = var.ingress_controller == "traefik" ? "23.1.0" : "4.10.0"

  values = [
    jsonencode({
      deployment = {
        podAnnotations = {
          "intellispec.io/env" = var.env
        }
      }
    })
  ]

  depends_on = [helm_release.cert_manager]
}

output "cluster_namespace" {
  description = "Namespace hosting ingress and cert-manager components."
  value       = local.ingress_namespace
}
