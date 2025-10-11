terraform {
  required_version = ">= 1.5.0"
}

module "platform" {
  source = "../.."

  env    = "prod"
  region = "us-west-2"

  kube_host     = var.kube_host
  kube_token    = var.kube_token
  kube_ca_cert  = var.kube_ca_cert
  kube_insecure = var.kube_insecure

  storage_class_default       = var.storage_class_default
  metadata_registry_namespace = "platform"
  metadata_worker_namespace   = "platform"

  metadata_registry_helm_values = merge({
    image = {
      repository = var.metadata_registry_image_repository
      tag        = var.metadata_registry_image_tag
      pullPolicy = "IfNotPresent"
    }
    envFrom = [
      {
        secretRef = {
          name     = "metadata-database"
          optional = false
        }
      }
    ]
    env = [
      { name = "NODE_ENV", value = "production" },
      { name = "LOG_LEVEL", value = "info" }
    ]
    imagePullSecrets = [
      { name = var.image_pull_secret }
    ]
    metrics = {
      enabled = true
      serviceMonitor = {
        enabled  = true
        interval = "10s"
        additionalLabels = {
          "intellispec.io/environment" = "prod"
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
  }, var.metadata_registry_helm_values)

  metadata_worker_helm_values = merge({
    image = {
      repository = var.metadata_worker_image_repository
      tag        = var.metadata_worker_image_tag
      pullPolicy = "IfNotPresent"
    }
    envFrom = [
      {
        secretRef = {
          name     = "temporal-credentials"
          optional = false
        }
      }
    ]
    env = [
      { name = "NODE_ENV", value = "production" },
      { name = "TEMPORAL_ADDRESS", value = "temporal.prod:7233" }
    ]
    imagePullSecrets = [
      { name = var.image_pull_secret }
    ]
    metrics = {
      enabled = true
      podMonitor = {
        enabled  = true
        interval = "10s"
        additionalLabels = {
          "intellispec.io/environment" = "prod"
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
    replicaCount = 4
  }, var.metadata_worker_helm_values)
}
