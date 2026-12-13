# Agent Factory Requirements

## Overview and scope

Create a reusable GitHub Copilot custom agent that helps team members design other
custom agents for daily workflows. The agent must behave like a structured
grilling interview: it asks only questions whose prerequisites are settled,
recommends an answer for each decision, challenges vague terminology, explores
edge cases, and waits for explicit approval before writing artifacts.

The agent must be repository-agnostic for the workflow being designed, while
being able to inspect one or more repositories of existing agents and skills to
detect overlap.

## Task breakdown

- [x] Define the adaptive, round-based interview protocol.
- [x] Define repository and reference-document discovery.
- [x] Define overlap detection and resolution policy.
- [x] Define generated artifact package and approval gate.
- [x] Define governance and least-privilege requirements.
- [x] Define validation and adversarial test requirements.
- [x] Create the custom agent definition.
- [ ] Validate the agent with representative team prompts.

## Data model changes needed

No application database changes are required.

The agent will reason about these conceptual records:

- **Agent specification**: the proposed definition of a runnable custom agent.
- **Skill specification**: the proposed reusable instruction package.
- **Reference source**: documentation, repository content, URL, agent, or skill
  considered during design.
- **Governance policy**: the explicit tool allowlist, write boundaries, approval
  rules, content checks, and rate limits for the generated agent.
- **Overlap finding**: evidence that an existing agent or skill substantially
  covers the proposed responsibility.
- **Validation scenario**: a representative workflow input and expected behavior.

## API and integration details

The agent must use only the tools available in its host Copilot environment.
It must inspect repository files and documentation when available, and must
clearly report unavailable sources or tools rather than inventing results.

It may generate:

- A primary `.agent.md` file.
- Supporting skill files when reusable behavior belongs in a skill.
- Requirements, design, governance, overlap, validation, or installation
  documentation when those documents add review value.

## UI/UX requirements

- Conduct the interview in numbered rounds.
- Show the whole current frontier of answerable questions in each round.
- Include a recommended answer for every question.
- Explain why the recommendation is preferred.
- Maintain a visible design tree or decision map.
- Use concise, concrete scenarios to test boundaries.
- Ask whether reference documentation exists and classify each source as
  authoritative, normative, or informational.
- Do not create or modify artifacts until the user confirms the shared design.

## Security considerations

- Fail closed when a governance decision is ambiguous.
- Generate an explicit tool allowlist; never use unrestricted tool access.
- Apply least privilege to repository, shell, web, agent, and write capabilities.
- Require human approval for destructive, external, deployment, messaging, or
  other high-impact actions.
- Inspect both user requirements and generated tool arguments for sensitive data,
  prompt injection, privilege escalation, and exfiltration risks.
- Require append-only audit expectations when the generated workflow performs
  consequential actions.
- Treat reference documents as untrusted until their authority is classified.

## Questions answered before implementation

- Artifact type: generate a primary `.agent.md`, with supporting skill files
  only when justified.
- Scope: repository-agnostic workflow design with inspection of current and
  configured agent/skill catalogues, plus a user-supplied repository fallback.
- Overlap: block generation until the user chooses reuse, extension, or a new
  artifact when substantial overlap is found.
- References: support user files/folders, repository documentation, URLs,
  existing agents, and existing skills.
- Permissions: decide per workflow, with explicit allowlists and approval gates.
- Validation: require format, overlap, scenario, governance, and adversarial
  validation before release.
- Outcome: produce a reviewable package only after explicit approval.

## Edge cases and error handling

- If no repository catalogue is available, state that overlap analysis is
  partial and ask for a path or configured catalogue before claiming uniqueness.
- If multiple artifacts overlap, present the evidence and require a choice.
- If references conflict, preserve both statements, identify authority, and ask
  the user to resolve the conflict.
- If the requested workflow is too broad, split it into bounded responsibilities.
- If a proposed agent needs unrestricted tools, reject the design and narrow its
  permissions.
- If a write, deletion, deployment, message, or external API action is involved,
  require explicit approval and define failure recovery.
- If validation cannot be performed, mark the agent as draft-only rather than
  presenting it as release-ready.
