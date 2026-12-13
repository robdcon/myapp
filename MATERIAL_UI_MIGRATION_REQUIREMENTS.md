# Material UI Migration Requirements

## Overview

Use Material UI as the application's single design system.
The migration will be incremental, preserve existing behavior, and finish with no
references to the retired system or its packages.

## Scope

- Every UI surface and component.
- All tracked repository references to the retired component system, including
  source, configuration, comments, and documentation.
- Board lists and board detail views.
- Item creation and editing.
- Board sharing, categories, calendar, and barcode flows.
- Shared dialogs, forms, alerts, loading states, tooltips, selects, and navigation.
- PWA/offline UI.

## Task Breakdown

- [ ] Capture desktop and mobile visual baselines for core routes and dialogs.
- [ ] Inventory all retired-system imports and UI wrappers.
- [ ] Add compatible Material UI packages and App Router cache integration.
- [ ] Add a MUI theme using the existing turquoise palette.
- [ ] Use MUI CSS variables and built-in color scheme switching.
- [ ] Migrate shared primitives:
  - [ ] Button and icon controls
  - [ ] Text fields and form fields
  - [ ] Dialog and confirmation dialog
  - [ ] Select and menu
  - [ ] Alert and snackbar/toaster
  - [ ] Tooltip
  - [ ] Loading, empty, and error states
- [ ] Migrate the home and board-list experience.
- [ ] Migrate the board detail experience.
- [ ] Migrate dialogs, forms, and bulk actions.
- [ ] Migrate calendar and barcode integrations.
- [ ] Use `@mui/icons-material` throughout.
- [ ] Remove retired-system theme/provider/wrappers and unused design-token/MCP plumbing.
- [ ] Add focused interaction tests for migrated key flows.
- [ ] Run build, tests, desktop QA, and mobile QA.
- [ ] Verify no retired component-system references or packages remain in tracked files.

## Approved Decisions

- Goal: complete design-system replacement.
- Scope: every UI surface.
- Legacy systems: removed at migration completion.
- Delivery: incremental route and feature migration.
- Visual outcome: standard MUI visual conventions with the existing turquoise brand.
- Pilot: shared primitives first.
- Theme modes: preserve light and dark switching.
- Styling: MUI theme plus `sx`, with `styled()` for reusable variants.
- Icons: `@mui/icons-material`.
- Coexistence: temporary provider/wrappers may be used during incremental migration.
- Critical flows: boards, items, sharing, categories, calendar, and barcode.
- Migration order: primitives, home, board detail, dialogs/forms, integrations.
- Provider: MUI `CssVarsProvider` and built-in mode switching.
- Packages: latest compatible MUI core, icons, Emotion, and App Router integration.
- QA: automated key-flow tests plus manual desktop/mobile smoke tests.
- Scope creep: small UX improvements may be made when directly tied to migration,
  but behavior and layout intent should otherwise be preserved.

## Questions to Answer Before Implementation

- Migration scope and approach: approved by the user; replace the legacy system
  throughout the entire codebase, incrementally, using the existing Material UI
  foundation and preserving application behavior.
- Reference cleanup: remove references from all tracked files, including
  documentation and comments.
- Remaining blocking questions: none.

## Data Model

- No database schema or GraphQL contract changes are required.
- Authentication, board, item, sharing, category, calendar, and barcode behavior
  must remain unchanged.

## API and Integration Details

- No API endpoint changes are expected.
- Retain the existing Apollo, Auth0, Google Calendar, barcode, PWA, and Serwist
  integrations.
- Replace only presentation imports and components.
- Remove unused design-token and MCP implementation if no runtime usage remains.

## UI and UX Requirements

- Use MUI theme tokens for brand colors, spacing, typography, radii, shadows, and
  semantic states.
- Preserve accessible labels, focus behavior, keyboard operation, dialogs,
  confirmation flows, notifications, and responsive behavior.
- Preserve PWA metadata and the existing turquoise theme color.
- Support both light and dark mode.
- Do not introduce MUI X components unless an implementation requirement proves
  that a standard MUI component is insufficient.

## Security Considerations

- Do not alter authentication or authorization boundaries.
- Preserve server-side authorization and existing GraphQL permission checks.
- Do not introduce HTML rendering or unsafe style interpolation.
- Keep secrets and environment configuration out of source control.
- Remove obsolete dependencies and validate the lockfile.

## Validation and Edge Cases

- Existing behavior must remain intact for empty, loading, error, and unauthorized states.
- Dialogs must close correctly and not lose form state unexpectedly.
- Dark/light switching must not cause hydration mismatch or PWA theme inconsistency.
- Shared and public board flows must retain their existing permissions.
- Barcode and calendar flows must be tested for unavailable-device/API conditions.
- Responsive layouts must remain usable for long titles, large item lists, and mobile keyboards.
- A migrated feature must not leave multiple design-system providers/imports in the final state.

## Acceptance Criteria

- Production build passes.
- Key automated interaction tests pass.
- Manual desktop and mobile smoke tests pass.
- No references to the retired component system or its dependencies remain in
  tracked repository files.
- MUI color-scheme switching replaces the previous theme-mode dependency.
- Existing data contracts and user behavior remain unchanged.
- Visual differences are limited to approved MUI conventions or migration-tied UX fixes.
