---
description: Full-Stack Board Manager App - Architecture & Development Guide
applyTo: '**/*'
---

# Development Workflow Rules

## Feature Development Process

**CRITICAL:** Before implementing any new feature or integration, you MUST:

1. **Create a Requirements File** - Never start implementation directly
   - Name: `[FEATURE_NAME]_REQUIREMENTS.md` (e.g., `GOOGLE_CALENDAR_REQUIREMENTS.md`)
   - Location: Project root
   - Content must include:
     - Overview and scope
     - Task breakdown with checkboxes
     - Data model changes needed
     - API/integration details
     - UI/UX requirements
     - Security considerations
     - Questions to answer before implementation
     - Edge cases and error handling

2. **Refine Tasks** - Work with user to clarify requirements
   - Answer all questions in the requirements file
   - Define MVP scope vs future phases
   - Get user approval on approach
   - Update requirements file with decisions

3. **Create Technical Design** - Only after refinement complete
   - Architecture diagram
   - API contracts
   - Database schema
   - Component hierarchy

4. **Implement** - Only after design is approved
   - Follow FSD architecture
   - Write tests
   - Update documentation

**Example:**

```bash
❌ User: "Add Google Calendar integration"
❌ AI: *starts writing code immediately*

✅ User: "Add Google Calendar integration"
✅ AI: *creates GOOGLE_CALENDAR_REQUIREMENTS.md with tasks to refine*
✅ User & AI: *refine requirements together*
✅ AI: *then implements after approval*
```

# Material UI Rules

This project uses Material UI with a shared turquoise theme. Follow these rules:

1. Import UI components from `@mui/material` and icons from `@mui/icons-material`.
2. Use `sx` and theme palette tokens for component-local styling.
3. Use MUI `Stack` with `direction="row"` for horizontal layouts and its default
   column direction for vertical layouts.
4. Prefer `TextField` (including its `select` variant) for accessible form fields.
5. Use MUI `Dialog` for modal interactions; preserve focus, Escape, and backdrop behavior.
6. Use semantic palette values (`primary`, `secondary`, `error`, `success`, `info`) rather
   than hard-coded colors.
7. Give every icon-only button an accessible name.
8. Use the shared `toaster.create()` API for transient notifications.

# Architecture Overview

## Tech Stack

- **Next.js 15.5.9** (App Router) + **React 19** + **TypeScript**
- **GraphQL API** (Apollo Server + Client) at `/api/graphql`
- **PostgreSQL** database with direct `pg` connections
- **Auth0** for authentication (session-based)
- **Material UI** for components + shared turquoise theme

## Feature-Sliced Design (FSD) Structure

Project follows FSD architecture in `src/`:

- `entities/` - Business entities (board, item, board-share)
- `features/` - User actions (create-item, edit-item, boards, board-sharing)
- `widgets/` - Complex page sections (board-viewer)
- `pages/` - Route pages (home, board)
- `shared/` - Reusable utilities (ui, lib, types, hooks)

**Import Pattern:** Always use FSD barrel exports via `index.ts` files.

## Database Architecture

### Key Tables

- `users` (id: SERIAL, auth0_id: TEXT) - Auth0 integration
- `boards` (id: SERIAL, board_type: TEXT, is_public: BOOLEAN, share_token: TEXT)
- `user_boards` (user_id: INTEGER → users.id, board_id: INTEGER, role: user_role ENUM)
- `board_shares` (board_id: INTEGER, shared_with_user_id: TEXT → auth0_id, permission_level: TEXT)
- `items` (id: SERIAL, board_id: INTEGER, name: TEXT, details: TEXT, category: TEXT, is_checked: BOOLEAN)

**Critical:** `user_boards.user_id` is INTEGER (references users.id), but `board_shares.shared_with_user_id` is TEXT (stores auth0_id directly).

### Running Migrations

```bash
tsx database/migrations/run-migration.ts
```

Requires `dotenv` loaded BEFORE `pool` import (see run-migration.ts).

## GraphQL Layer

### File Structure

- `graphql/schema/index.ts` - Type definitions
- `graphql/resolvers/*.resolver.ts` - Resolvers by domain
- `graphql/resolvers/index.ts` - Merged resolvers
- `graphql/context.ts` - Request context with Auth0 session

### Permission Checking Pattern

```typescript
// Always pass (boardId, userId) - NOT (userId, boardId)!
const hasPermission = await checkBoardEditPermission(boardId, userId);
```

### Test Mode (Development Only)

Set `ENABLE_TEST_MODE=true` in `.env`, then use header:

```
x-test-user-id: google-oauth2|YOUR_AUTH0_ID
```

## Material UI Component Rules

- Import components from `@mui/material` and icons from `@mui/icons-material`.
- Use `sx` and semantic theme tokens for local styling.
- Build horizontal/vertical layouts with MUI `Stack` and `direction`.
- Prefer `TextField` (including `select`) for labeled form controls.
- Use MUI `Dialog` and retain keyboard dismissal, focus management, and focus return.
- Use shared `toaster.create()` for transient feedback.
- Icon-only controls must have an accessible name.

## Development Workflows

### Essential Commands

```bash
npm run dev              # Start dev server (port 3000)
npm run build           # Production build with Turbopack
npm run seed            # Seed database
npm run codegen         # Generate GraphQL types
tsx <script>.ts         # Run TypeScript scripts directly
```

### GraphQL Development

- Playground: `http://localhost:3000/api/graphql`
- Test queries in `graphql/test-queries/*.graphql`
- Apollo Client uses `cache-only` for reactive updates after mutations

### Database Connection

Direct PostgreSQL via `pg` pool (not Prisma/ORM):

```typescript
import { pool } from '@/lib/db';
await pool.query('SELECT ...', [param1, param2]);
```

## Common Patterns

### Form Modals

Use MUI `Dialog` so focus, keyboard dismissal, and responsive sizing are handled
consistently:

```tsx
<Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
  <DialogTitle>Edit item</DialogTitle>
  <Box component="form" onSubmit={handleSubmit}>
    <DialogContent>
      <TextField label="Item name" value={name} onChange={handleNameChange} required fullWidth />
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Cancel</Button>
      <Button type="submit">Save</Button>
    </DialogActions>
  </Box>
</Dialog>
```

### Confirmation Dialogs

Use `ConfirmDialog` component instead of `window.confirm()`:

```tsx
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
<ConfirmDialog
  open={showConfirm}
  onClose={() => setShowConfirm(false)}
  onConfirm={handleAction}
  title="Confirm Action"
  message="Are you sure?"
  confirmColor="error"
/>;
```

### Apollo Client Hooks

```tsx
import { useQuery, useMutation } from '@apollo/client/react'; // Note /react path
const { data, loading } = useQuery<TypedData>(QUERY, { variables: { id } });
const [mutate] = useMutation(MUTATION, {
  refetchQueries: [{ query: RELATED_QUERY }], // For cache updates
});
```

## Security Notes

- **Next.js 15.5.9** includes CVE fixes for React2Shell vulnerabilities
- Auth0 session via `@auth0/nextjs-auth0` (no JWT handling needed)
- Test mode requires explicit `ENABLE_TEST_MODE=true` environment variable
- Database passwords must be strings: `String(process.env.PGPASSWORD)`

## Gotchas & Known Issues

1. **Parameter Order:** `checkBoardEditPermission(boardId, userId)` - boardId first!
2. **IconButton:** Use `Button` component instead (IconButton has type issues in v3)
3. **Escape Handlers:** Must check `if (!isOpen) return;` before adding listeners
4. **SQL UNION:** Avoid mixing enum types - use boolean checks instead
5. **Magic Numbers:** Extract to constants (e.g., `HIGHLIGHT_ANIMATION_DURATION`)

## Testing & Debugging

- **GraphQL errors:** Check parameter order and auth0_id vs user.id confusion
- **Build errors:** Run `npm run build` to catch TypeScript issues
- **DB issues:** Verify `dotenv.config()` is called before pool imports
- **Permission denied:** Check both `user_boards` and `board_shares` with correct field types
