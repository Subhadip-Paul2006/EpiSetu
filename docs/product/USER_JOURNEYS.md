# User journeys

These are target journeys. The only implemented workflow is a Python wrapper around one injected intake callable; no UI or persistence exists.

```mermaid
sequenceDiagram
 participant P as Patient or caregiver
 participant S as Deterministic safety check
 participant I as Intake function
 participant H as Human reviewer
 P->>S: Patient-reported event
 alt Current narrow rule matches
  S-->>P: Fixed English message
 else No current rule matches
  S->>I: Continue
  I-->>P: Draft response
 end
 Note over H: Persistence/export approval is planned
```

**Active logging:** original description, language, time, observer, uncertainty; no diagnosis. **Post-remission:** display clinician-confirmed schedule only; never create or modify it. **Neurologist:** review missing fields, contradictions, sources, timestamps before export. **Clinic IT/FDE:** discover offline constraints, device/data boundary, approved content, and recovery needs before synthetic demo. See [requirements](REQUIREMENTS.md), [clinic playbook](../operations/CLINIC_DEPLOYMENT_PLAYBOOK.md), and [workflow](../architecture/AGENT_WORKFLOW.md).
