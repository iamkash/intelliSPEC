resource "kubernetes_namespace" "externalsecrets" {
  metadata {
    name = var.namespace
    labels = {
      "intellispec.io/env"       = var.env
      "intellispec.io/component" = "secrets"
    }
  }
}

resource "helm_release" "external_secrets" {
  name       = "${var.name_prefix}-external-secrets"
  namespace  = kubernetes_namespace.externalsecrets.metadata[0].name
  repository = "https://charts.external-secrets.io"
  chart      = "external-secrets"
  version    = "0.9.15"

  values = [
    yamlencode({
      installCRDs = true
      serviceAccount = {
        create = true
        name   = "external-secrets"
      }
    })
  ]
}

# SecretStore depends on provider
resource "kubernetes_manifest" "secret_store" {
  manifest = var.provider == "vault" ? {
    apiVersion = "external-secrets.io/v1beta1"
    kind       = "ClusterSecretStore"
    metadata = {
      name = "${var.name_prefix}-vault-store"
    }
    spec = {
      provider = {
        vault = {
          server  = var.vault_server
          path    = "kv"
          version = "v2"
          auth = {
            tokenSecretRef = {
              name = "${var.name_prefix}-vault-token"
              key  = "token"
            }
          }
        }
      }
    }
    } : {
    apiVersion = "external-secrets.io/v1beta1"
    kind       = "ClusterSecretStore"
    metadata = {
      name = "${var.name_prefix}-aws-store"
    }
    spec = {
      provider = {
        aws = {
          service = "SecretsManager"
          region  = coalesce(var.aws_region, "us-west-2")
          auth = {
            secretRef = {
              accessKeyIDSecretRef = {
                namespace = var.namespace
                name      = "${var.name_prefix}-aws-creds"
                key       = "access-key"
              }
              secretAccessKeySecretRef = {
                namespace = var.namespace
                name      = "${var.name_prefix}-aws-creds"
                key       = "secret-key"
              }
            }
          }
        }
      }
    }
  }

  depends_on = [helm_release.external_secrets]
}

resource "kubernetes_secret" "vault_token" {
  count = var.provider == "vault" && var.vault_token != null ? 1 : 0
  metadata {
    name      = "${var.name_prefix}-vault-token"
    namespace = var.namespace
  }
  data = {
    token = base64encode(var.vault_token)
  }
}

resource "kubernetes_secret" "aws_creds" {
  count = var.provider == "aws-secretsmanager" ? 1 : 0
  metadata {
    name      = "${var.name_prefix}-aws-creds"
    namespace = var.namespace
  }
  data = {}
}

resource "kubernetes_manifest" "external_secret" {
  for_each = { for s in var.secret_definitions : s.name => s }

  manifest = {
    apiVersion = "external-secrets.io/v1beta1"
    kind       = "ExternalSecret"
    metadata = {
      name      = each.value.name
      namespace = var.namespace
      labels = {
        "intellispec.io/env" = var.env
      }
    }
    spec = {
      refreshInterval = each.value.refreshInterval
      secretStoreRef = {
        kind = "ClusterSecretStore"
        name = var.provider == "vault" ? "${var.name_prefix}-vault-store" : "${var.name_prefix}-aws-store"
      }
      target = {
        name           = each.value.targetSecretName
        creationPolicy = "Owner"
      }
      data = [
        {
          secretKey = "value"
          remoteRef = {
            key = each.value.remotePath
          }
        }
      ]
    }
  }

  depends_on = [kubernetes_manifest.secret_store]
}
