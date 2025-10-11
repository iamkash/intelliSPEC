module "externalsecrets" {
  source       = "../../modules/externalsecrets"
  env          = "prod"
  name_prefix  = "intellispec-prod"
  namespace    = "platform"
  provider     = "vault"
  vault_server = "https://vault.prod.intellispec.local"
  vault_token  = var.vault_token
  secret_definitions = [
    {
      name             = "metadata-database"
      remotePath       = "kv/data/prod/metadata-database"
      refreshInterval  = "15m"
      targetSecretName = "metadata-database"
    },
    {
      name             = "temporal-credentials"
      remotePath       = "kv/data/prod/temporal-worker"
      refreshInterval  = "15m"
      targetSecretName = "temporal-credentials"
    }
  ]
}
