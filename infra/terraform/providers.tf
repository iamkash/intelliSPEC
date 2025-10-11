terraform {
  required_version = ">= 1.5.0"
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = ">= 2.24.0"
    }
    helm = {
      source  = "hashicorp/helm"
      version = ">= 2.11.0, < 3.0.0"
    }
    random = {
      source  = "hashicorp/random"
      version = ">= 3.5.1"
    }
  }
}

locals {
  kube_ca_cert_decoded = var.kube_ca_cert == "" ? "" : base64decode(var.kube_ca_cert)
}

provider "kubernetes" {
  host                   = var.kube_host
  token                  = var.kube_token
  cluster_ca_certificate = local.kube_ca_cert_decoded == "" ? null : local.kube_ca_cert_decoded
  insecure               = var.kube_insecure
}

provider "helm" {
  kubernetes {
    host                   = var.kube_host
    token                  = var.kube_token
    cluster_ca_certificate = local.kube_ca_cert_decoded == "" ? null : local.kube_ca_cert_decoded
    insecure               = var.kube_insecure
  }
}

provider "random" {}
