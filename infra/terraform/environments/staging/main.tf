terraform {
  required_version = ">= 1.5.0"
}

module "platform" {
  source = "../.."

  env    = "staging"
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
          optional = false
        }
      }
    ]
    }, {
    replicaCount = 3
    image = {
      repository = "ghcr.io/intellispec/metadata-registry-service"
      tag        = var.metadata_registry_image_tag
      pullPolicy = "IfNotPresent"
    }
    env = [
      { name = "NODE_ENV", value = "staging" }
    ]
    metrics = {
      enabled = true
      serviceMonitor = {
        enabled  = true
        interval = "15s"
        additionalLabels = {
          "intellispec.io/environment" = "staging"
        }
      }
    }
    rolloutStrategy = {
      type = "RollingUpdate"
      rollingUpdate = {
        maxUnavailable = 0
        maxSurge       = 1
      }
    }
  })

  metadata_worker_helm_values = merge({
    envFrom = [
      {
        secretRef = {
          name     = "temporal-credentials"
          optional = false
        }
      }
    ]
    }, {
    replicaCount = 2
    image = {
      repository = "ghcr.io/intellispec/metadata-worker"
      tag        = var.metadata_worker_image_tag
      pullPolicy = "IfNotPresent"
    }
    env = [
      { name = "NODE_ENV", value = "staging" },
      { name = "TEMPORAL_ADDRESS", value = "temporal.staging:7233" }
    ]
    metrics = {
      enabled = true
      podMonitor = {
        enabled  = true
        interval = "15s"
        additionalLabels = {
          "intellispec.io/environment" = "staging"
        }
      }
    }
  })
}
