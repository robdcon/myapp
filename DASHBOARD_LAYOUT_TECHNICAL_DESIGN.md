# Dashboard Layout Technical Design

## Architecture

```text
Next.js App Router
  /                     -> Home (server, reads Auth0 session)
                           -> public landing page, or
                           -> DashboardShell (client)
                              -> dashboard page and board-list sections
  /boards/[id]          -> BoardPage (server, requires session)
                           -> DashboardShell (client)
                              -> BoardViewer
```

The shell uses MUI AppBar, Toolbar, Drawer, List, Container, and theme tokens.
Desktop navigation is persistent and collapsible; mobile navigation uses a
temporary drawer. Sidebar links point to `/#my-boards` and `/#shared-boards`;
the mobile drawer closes after navigation. The existing public landing page
does not render account navigation.

The current board route redirects unauthenticated visitors to login. This
design preserves that behavior; it does not introduce public board access.

## Component hierarchy

- `widgets/dashboard-shell`: reusable client-side shell, header, navigation,
  account controls, and a semantic main region.
- `shared/ui`: reusable native-MUI page header with breadcrumbs and actions.
- `pages/home`: server-side session boundary and dashboard composition.
- `features/boards`: existing owned/shared queries, responsive cards, and
  board creation flow; accept shared search and type filters.
- `widgets/board-viewer`: native-MUI page header and responsive layout, retaining
  existing category, item, integration, and permission behavior.

Expose reusable components through FSD barrel exports. Preserve the existing
Apollo provider and MUI theme provider; use `next/link` for navigation.

## Data flow and API contracts

- Existing GraphQL operations and response types remain unchanged.
- Dashboard search text and board-type selection live in the dashboard's client
  composition and are passed to both board-list components.
- Each list filters its own returned records locally by board name and type.
- Queries retain separate loading and error states. An empty dataset and no matches
  have different messages.
- Existing creation, item, sharing, and integration mutations remain unchanged.

## Database schema

No schema, migrations, or database changes.

## Layout and interaction details

- Keep MUI's normal visual conventions and existing turquoise brand tokens.
- Use a contained responsive content region, clear page headings, and card grids
  whose columns fit narrow viewports.
- Show board type, ownership/shared status, and shared permissions as text,
  not color alone.
- Keep category navigation and item actions accessible without a horizontal
  page overflow. The sticky footer must not cover the last item.
- Ensure breadcrumbs, drawer controls, filters, and icon buttons have accessible
  labels and visible keyboard focus.
- Preserve `canEdit` and other existing permission-dependent controls; do not
  expand access as part of the layout work.
- Respect reduced-motion preferences and retain light/dark theme behavior.

## Validation

- Focused component tests: filtering owned and shared boards, empty versus
  no-results states, and mobile drawer navigation.
- Test existing board and item flows without altering persisted user data.
- Run TypeScript, relevant tests, formatter/linter if available, and production
  build without overlapping the dev server's `.next` directory.
- Inspect desktop and mobile layouts, browser console, and failed requests;
  document any authentication or environment limitations.
