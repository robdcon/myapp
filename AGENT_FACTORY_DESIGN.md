# Agent Factory Technical Design

## Architecture

The agent follows a gated pipeline:

1. **Discover** the workflow, repository catalogues, existing agents/skills, and
   reference sources.
2. **Model** the workflow as bounded responsibilities, actors, inputs, outputs,
   decisions, side effects, and failure states.
3. **Interview** the user in adaptive rounds over the current decision frontier.
4. **Compare** the proposed responsibility against existing agents and skills.
5. **Design** the artifact type, instructions, tools, governance policy, and
   validation scenarios.
6. **Approve** the final design explicitly with the user.
7. **Generate** a reviewable artifact package.
8. **Validate** format, overlap, scenarios, governance, and adversarial cases.

## Artifact contract

The primary output is a GitHub Copilot custom agent with:

- YAML frontmatter containing a clear name, trigger description, model policy,
  and least-privilege tool list.
- A mission and bounded scope.
- Inputs and assumptions.
- Round-based interview behavior.
- Repository/reference discovery rules.
- Overlap handling.
- Governance and approval controls.
- Output package requirements.
- Validation scenarios and release criteria.

Supporting skill files are generated only when behavior is reusable independently
of the agent and can be loaded progressively.

## Approval gates

- **Discovery gate**: sources inspected and limitations reported.
- **Design gate**: the decision tree reaches a shared understanding.
- **Overlap gate**: reuse, extension, or new artifact is explicitly selected.
- **Governance gate**: tools, writes, side effects, and approvals are explicit.
- **Release gate**: all required validation categories pass or the result is
  clearly marked draft-only.
