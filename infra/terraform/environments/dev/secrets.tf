module "externalsecrets" {
  source       = "../../modules/externalsecrets"
  env          = "dev"
  name_prefix  = "intellispec-dev"
  namespace    = "platform"
  provider     = "vault"
  vault_server = "https://vault.dev.intellispec.local"
  vault_token  = var.vault_token
  secret_definitions = [
    {
      name             = "metadata-database"
      remotePath       = "kv/data/dev/metadata-database"
      refreshInterval  = "1h"
      targetSecretName = "metadata-database"
    },
    {
      name             = "temporal-credentials"
      remotePath       = "kv/data/dev/temporal-worker"
      refreshInterval  = "1h"
      targetSecretName = "temporal-credentials"
    }
  ]
}
