# Observability runbook

No tracing or production logging is implemented. Future events may include random trace ID, node, duration, outcome, model/tool version, evidence IDs, approval state, and redacted error category. Avoid narrative text/raw audio; never log PHI, secrets, or identifiers.

For an incident: stop affected workflow/export; preserve only approved redacted diagnostics; record software/config/model/corpus versions and time; determine whether safety ordering, evidence, or approval failed; notify designated clinical/security owner via approved channel; document scope/correction; verify with synthetic regression cases before resuming. Owners/channels are not configured. Do not collect user data ad hoc. See [privacy](../security/PRIVACY_AND_THREAT_MODEL.md) and [workflow](../architecture/AGENT_WORKFLOW.md).
