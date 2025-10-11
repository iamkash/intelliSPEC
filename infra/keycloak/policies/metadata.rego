package intellispec.authorization.metadata

default allow = false

allow {
  input.role == "PlatformAdmin"
}

allow {
  input.role == "TenantAdmin"
  startswith(input.action, "metadata.")
}

allow {
  input.role == "ReliabilityEngineer"
  input.action == "metadata.recommendations.manage"
}

allow {
  input.action == "metadata.assets.read"
  allowed := {"Inspector", "ReliabilityEngineer", "Viewer"}
  allowed[input.role]
}

allow {
  input.action == "metadata.schemas.read"
  input.role == "Viewer"
}
