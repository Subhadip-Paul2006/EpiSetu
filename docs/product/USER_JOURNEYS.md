# User journeys

Phase 1 implements a local synthetic-only Telegram onboarding journey with consent, language, role, age and time zone; cloud persistence is unverified. Clinical journaling and the journeys below remain proposed. The Python safety wrapper remains a separate reference; no remote inference exists.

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

**Onboarding:** welcome/limitations, consent, role and language, age/guardian requirement, time zone, interaction and reminder preferences, review and activation; withdrawal is supported in the target. **Active logging:** original description, language, time, observer, uncertainty; no diagnosis. **Medication:** controlled upload and source-grounded extraction remain drafts until clarification and explicit confirmation; deterministic reminders never imply a dose was taken. **Post-remission:** display clinician-confirmed instructions only; never create or modify them. **Neurologist:** review missing fields, contradictions, sources and timestamps before export. **Clinic IT/FDE:** discover Telegram, vault, remote provider and recovery boundaries before a synthetic demo. See [requirements](REQUIREMENTS.md), [onboarding/reminders](../architecture/ONBOARDING_AND_REMINDERS.md), and [workflow](../architecture/AGENT_WORKFLOW.md).
