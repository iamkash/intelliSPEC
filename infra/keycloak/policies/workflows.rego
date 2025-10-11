package intellispec.authorization.workflows

default allow = false

allow {
  input.role == "PlatformAdmin"
}

allow {
  input.role == "TenantAdmin"
  input.action == "workflows.temporal.trigger"
}

allow {
  input.role == "ReliabilityEngineer"
  input.action == "workflows.temporal.signal"
}

allow {
  input.role == "ReliabilityEngineer"
  input.action == "workflows.temporal.trigger"
  input.workflow == "metadata-ingestion"
}
