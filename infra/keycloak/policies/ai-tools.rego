package intellispec.authorization.ai

default allow = false

allow {
  input.role == "PlatformAdmin"
}

allow {
  input.role == "Inspector"
  input.action == "ai.tools.use"
}

allow {
  input.role == "ReliabilityEngineer"
  input.action == "ai.tools.configure"
}

allow {
  input.role == "ReliabilityEngineer"
  input.action == "ai.tools.use"
}
