# Dashboard Layout Requirements

## Overview and scope

Adapt the layout patterns from the MUI CRUD dashboard template to Board Manager.
Use native MUI components on the redesigned surfaces and keep the existing Next.js
App Router, board features, and turquoise brand.

The proposed MVP covers the authenticated home page, board lists, and board-detail
layout. The public landing page remains separate. It does not include MUI X, a
new router, or a redesign of calendar, barcode, and item workflows.

## Task breakdown

- [x] Agree navigation and board-filter behavior.
- [x] Approve the requirements and technical design.
- [x] Create a responsive dashboard shell with header and navigation.
- [x] Provide consistent page headings, breadcrumbs, and actions.
- [x] Redesign owned and shared board lists using responsive cards.
- [x] Add board search and type filtering as agreed.
- [x] Adapt the board-detail layout while preserving category sections, progress,
      permissions, and quick actions.
- [x] Replace compatibility-wrapper use on redesigned surfaces with native MUI.
- [ ] Verify keyboard use, responsive layouts, and light and dark themes.
- [x] Add focused tests and update relevant documentation.

## Data model changes

None expected. Existing board and item models and permission fields remain intact.

## API and integrations

Existing Apollo GraphQL queries and mutations remain the source of board data.
Auth0, sharing, calendar, barcode scanning, and PWA behavior remain unchanged.
No new API, React Router, or MUI X dependency is planned.

## UI and UX requirements

- Use the template's header, responsive navigation drawer, and page-container
  patterns, adapted to Next.js routing rather than copied wholesale.
- Keep the public landing page separate from the authenticated dashboard.
- Show owned and shared boards as cards, including their type and shared permissions.
- Provide clear navigation back from a board and keep create, share, and settings
  actions discoverable.
- Preserve category navigation, item actions, checklist progress, and mobile
  usability on board detail pages.
- Use semantic theme colors and support light and dark modes.
- Ensure navigation and dialogs remain usable by keyboard and assistive technology.

## Security considerations

- Do not change server-side authentication or authorization.
- Preserve the existing permission checks for shared and public boards.
- Do not expose additional board data through client-side filtering or navigation.
- Treat user-supplied board names and descriptions as text.

## Approved decisions

- Sidebar links jump to owned and shared sections on the same dashboard.
- Search and board-type filters apply to both lists using already-loaded data.
- An unauthenticated public-board experience should be simplified rather than
  show account navigation. The current board page redirects unauthenticated
  visitors to login; this project must not change that authorization behavior.
- The user approved these requirements before technical design.

## Future phase

- Public board access, if introduced separately, should use the simplified board
  experience rather than exposing account-specific navigation.

## Edge cases and error handling

- Distinguish an empty board list from a filter with no matching results.
- Keep independent loading and error states for owned and shared board queries.
- Handle long board names, small screens, and an empty category list.
- Keep read-only shared and public boards usable without exposing edit controls.
- Preserve an accessible focus order, drawer dismissal, and reduced-motion behavior.
- Ensure sticky navigation and actions do not obscure content or mobile keyboards.
- Do not treat API or permission failures as successful empty results.
