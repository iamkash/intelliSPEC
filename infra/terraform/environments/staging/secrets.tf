module "externalsecrets" {
  source       = "../../modules/externalsecrets"
  env          = "staging"
  name_prefix  = "intellispec-staging"
  namespace    = "platform"
  provider     = "vault"
  vault_server = "https://vault.staging.intellispec.local"
  vault_token  = var.vault_token
  secret_definitions = [
    {
      name             = "metadata-database"
      remotePath       = "kv/data/staging/metadata-database"
      refreshInterval  = "30m"
      targetSecretName = "metadata-database"
    },
    {
      name             = "temporal-credentials"
      remotePath       = "kv/data/staging/temporal-worker"
      refreshInterval  = "30m"
      targetSecretName = "temporal-credentials"
    }
  ]
}
