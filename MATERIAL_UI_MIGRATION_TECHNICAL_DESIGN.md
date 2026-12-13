# Material UI Migration Technical Design

## Architecture

The migration keeps the existing Next.js App Router, FSD feature structure, GraphQL
API, Auth0 session handling, database access, and PWA behavior unchanged.

Only presentation dependencies and components cross the migration boundary:

```text
app/layout.tsx
  -> MUI Theme/CssVars provider
  -> Apollo provider
  -> Error boundary

src/shared/ui
  -> shared MUI-based primitives and states

src/features/*
  -> feature components using shared UI exports

src/pages/home/*
  -> home route composition

src/widgets/board-viewer/*
  -> board route composition
```

## Dependencies

The MUI packages, Emotion, and App Router integration are already installed. Do not
duplicate them or add MUI X packages unless a concrete requirement proves a standard
component insufficient.

## Provider and Theme

Use the existing root provider and theme composition:

- MUI `AppRouterCacheProvider` for Emotion SSR in the App Router.
- MUI `CssVarsProvider` or `ThemeProvider` with CSS variables for light/dark mode.
- A single custom theme using the current turquoise palette.
- Existing PWA `themeColor` values preserved.

The final provider should be a client component at the root layout boundary.
Server-only layout and data code should remain in Server Components.

Theme baseline:

- Primary: `#219591`
- Secondary: `#27b2b5`
- Success: existing emerald palette
- Info: existing blue-spruce palette
- Standard MUI typography, spacing, radii, and elevation
- Light and dark palettes via MUI CSS variables

The application theme lives in `src/shared/ui/theme.ts` and uses MUI CSS variables.

## Shared UI Component Strategy

Create MUI-backed shared components through existing FSD barrel exports.
Replace all compatibility wrappers with native MUI and focused shared components:

| UI concern         | MUI target                                             |
| ------------------ | ------------------------------------------------------ |
| Layout and spacing | MUI `Box`, `Stack`, and `Container` with `sx`          |
| Text hierarchy     | MUI `Typography`                                       |
| Actions            | MUI `Button` and `IconButton`                          |
| Form fields        | MUI `TextField` and `TextField select`                 |
| Modal interactions | MUI `Dialog`                                           |
| Feedback           | MUI `Alert`, shared `Snackbar`, and `CircularProgress` |
| Help text          | MUI `Tooltip`                                          |

Prefer MUI `sx` props for local layout. Use `styled()` only for repeated variants
or components that need a clear reusable API.

## Migration Sequence

1. Add MUI and the root theme/provider; leave behavior intact.
2. Replace shared primitives and wrappers.
3. Migrate the home and board-list surfaces.
4. Migrate the board-detail viewer.
5. Migrate dialogs, forms, selects, confirmations, and alerts.
6. Migrate calendar and barcode surfaces.
7. Remove retired-system providers, wrappers, and obsolete MCP/theme tooling,
   and dependencies.
8. Run build and test verification.

Temporary dual-provider compatibility may exist only on migration branches.
The merge result must contain no retired-system imports.

## Accessibility

- Preserve semantic labels and accessible names.
- Use native MUI focus and keyboard behavior.
- Preserve dialog focus return behavior.
- Ensure MUI `IconButton` controls have `aria-label`.
- Preserve form field labels, helper text, and validation errors.
- Keep toaster/snackbar announcements accessible.

## State and Data

No GraphQL schema, resolver, permission, database, or entity changes are planned.
Apollo cache behavior and mutation/refetch patterns remain unchanged.

Component-local state and controlled form values remain in the components that
own them. Theme state moves to MUI CSS variables and MUI mode switching.

## Testing

Use the existing Vitest setup for migrated shared UI and focused behavior tests.
Add browser interaction coverage only for critical flows that can be automated
reliably. Manual QA covers desktop and mobile.

Critical regression checks:

- Create, edit, delete, and share boards.
- Create, edit, check, and delete items.
- Bulk item actions.
- Category management.
- Calendar connect/select/sync flows.
- Barcode scan preview and add flows.
- Light/dark switching.
- Loading, empty, error, and unauthorized states.

## Verification

The implementation is complete when:

- `npm run build` passes.
- `npm run test:run` passes.
- Manual desktop and mobile smoke tests pass.
- Core behavior is unchanged outside migration-tied UX fixes.
- No retired-system names or packages remain in tracked repository files.
- Obsolete design-token/MCP files are removed.
