# Agent Design Context

This context defines the language used when designing and governing reusable
Copilot agents for team workflows.

## Agent design

**Agent specification**:
A reviewable definition of a runnable custom agent, including its purpose,
boundaries, tools, governance, and validation expectations.
_Avoid_: Agent prompt, bot description

**Workflow**:
A bounded area of recurring work with identifiable actors, inputs, decisions,
outputs, and side effects.
_Avoid_: Task list, use case (when referring to the whole operating area)

**Reference source**:
A document, repository, URL, existing agent, or skill consulted during design.
Each source is classified as authoritative, normative, or informational.
_Avoid_: Context (when referring to external evidence)

**Overlap finding**:
Evidence that an existing agent or skill substantially covers the proposed
workflow responsibility.
_Avoid_: Duplicate (unless duplication has been confirmed)

## Governance

**Governance policy**:
The rules that decide which tools and actions an agent may use, including
allowlists, write boundaries, approvals, content checks, and rate limits.
_Avoid_: Safety notes, permissions list

**High-impact action**:
An external, destructive, deployment, messaging, financial, access-control, or
other action whose consequences require explicit human approval.
_Avoid_: Dangerous action (too vague)

**Validation scenario**:
A representative workflow input paired with expected agent behavior, including
failure and adversarial cases where relevant.
_Avoid_: Test prompt (when the scenario includes policy expectations)
