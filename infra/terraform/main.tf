locals {
  name_prefix           = "intellispec-${var.env}"
  default_storage_class = var.storage_class_default
}

module "network" {
  source      = "./modules/network"
  env         = var.env
  name_prefix = local.name_prefix
}

module "kubernetes" {
  source                = "./modules/kubernetes"
  env                   = var.env
  name_prefix           = local.name_prefix
  control_plane_version = "1.29"
  enable_gpu_node_pool  = true
  ingress_controller    = var.ingress_controller
}

module "keycloak" {
  source            = "./modules/keycloak"
  env               = var.env
  name_prefix       = local.name_prefix
  namespace         = "identity"
  admin_email       = "iam@intellispec.local"
  admin_secret_name = var.keycloak_admin_secret_name
}

module "postgres" {
  source               = "./modules/postgres"
  env                  = var.env
  name_prefix          = local.name_prefix
  namespace            = "data"
  storage_class        = coalesce(var.postgres_storage_class, local.default_storage_class)
  existing_secret_name = var.postgres_secret_name
}

module "minio" {
  source               = "./modules/minio"
  env                  = var.env
  name_prefix          = local.name_prefix
  namespace            = "storage"
  bucket_names         = ["multimodal-assets", "compliance-artifacts"]
  storage_class        = coalesce(var.minio_storage_class, local.default_storage_class)
  existing_secret_name = var.minio_secret_name
}

module "kafka" {
  source          = "./modules/kafka"
  env             = var.env
  name_prefix     = local.name_prefix
  namespace       = "messaging"
  topic_prefix    = "intellispec"
  retention_hours = 168
  storage_class   = coalesce(var.kafka_storage_class, local.default_storage_class)
}

module "temporal" {
  source            = "./modules/temporal"
  env               = var.env
  name_prefix       = local.name_prefix
  namespace         = "temporal"
  postgres_endpoint = module.postgres.endpoint
  kafka_brokers     = module.kafka.bootstrap_servers
}

module "observability" {
  source                    = "./modules/observability"
  env                       = var.env
  name_prefix               = local.name_prefix
  contact_group             = "sre@intellispec.local"
  storage_class             = coalesce(var.observability_storage_class, local.default_storage_class)
  grafana_admin_secret_name = var.grafana_admin_secret_name
}

module "metadata_registry_app" {
  source      = "./modules/metadata_service"
  env         = var.env
  name_prefix = local.name_prefix
  namespace   = var.metadata_registry_namespace
  chart       = "${path.module}/../charts/metadata-registry"
  values      = var.metadata_registry_helm_values
  depends_on  = [module.observability]
}

module "metadata_worker_app" {
  source      = "./modules/metadata_worker"
  env         = var.env
  name_prefix = local.name_prefix
  namespace   = var.metadata_worker_namespace
  chart       = "${path.module}/../charts/metadata-worker"
  values      = var.metadata_worker_helm_values
  depends_on  = [module.observability]
}

output "cluster_name" {
  description = "Name of the Kubernetes cluster namespace grouping."
  value       = module.kubernetes.cluster_namespace
}

output "keycloak_admin" {
  description = "Keycloak admin bootstrap information."
  value       = module.keycloak.admin_output
  sensitive   = true
}

output "postgres_endpoint" {
  description = "PostgreSQL endpoint used by core services."
  value       = module.postgres.endpoint
}

output "metadata_registry_namespace" {
  value = module.metadata_registry_app.namespace
}

output "metadata_registry_release" {
  value = module.metadata_registry_app.release_name
}

output "metadata_worker_namespace" {
  value = module.metadata_worker_app.namespace
}

output "metadata_worker_release" {
  value = module.metadata_worker_app.release_name
}
