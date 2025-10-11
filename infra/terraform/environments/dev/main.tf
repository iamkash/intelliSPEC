terraform {
  required_version = ">= 1.5.0"
}

module "platform" {
  source = "../.."

  env    = "dev"
  region = "us-west-2"

  kube_host     = var.kube_host
  kube_token    = var.kube_token
  kube_ca_cert  = var.kube_ca_cert
  kube_insecure = var.kube_insecure

  storage_class_default = var.storage_class_default

  metadata_registry_namespace = "platform"
  metadata_worker_namespace   = "platform"

  metadata_registry_helm_values = merge({
    envFrom = [
      {
        secretRef = {
          name     = "metadata-database"
          optional = true
        }
      }
    ]
    }, {
    replicaCount = 1
    image = {
      repository = "ghcr.io/intellispec/metadata-registry-service"
      tag        = var.metadata_registry_image_tag
      pullPolicy = "IfNotPresent"
    }
    env = [
      { name = "NODE_ENV", value = "development" }
    ]
    metrics = {
      enabled = true
      serviceMonitor = {
        enabled  = true
        interval = "30s"
      }
    }
  })

  metadata_worker_helm_values = merge({
    envFrom = [
      {
        secretRef = {
          name     = "temporal-credentials"
          optional = true
        }
      }
    ]
    }, {
    replicaCount = 1
    image = {
      repository = "ghcr.io/intellispec/metadata-worker"
      tag        = var.metadata_worker_image_tag
      pullPolicy = "IfNotPresent"
    }
    env = [
      { name = "NODE_ENV", value = "development" },
      { name = "TEMPORAL_ADDRESS", value = "temporal.dev:7233" }
    ]
    metrics = {
      enabled = true
      podMonitor = {
        enabled  = true
        interval = "30s"
      }
    }
  })
}
