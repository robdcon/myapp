# Board Categories — Technical Design

## Data model

- Add `board_categories` with an integer primary key, `board_id`, display
  `name`, and a generated, whitespace-trimmed lowercase `normalized_name`.
  Enforce unique `(board_id, normalized_name)` and `(board_id, id)` for the
  item composite foreign key.
- Replace `items.category` with nullable `items.category_id`. A deferred
  composite foreign key `(board_id, category_id)` ensures an item can only use
  a category from its own board while allowing board deletion to cascade both
  sets of child rows. Index `(board_id, category_id)` for the FK and
  `(board_id, category_id, created_at) WHERE deleted_at IS NULL` for active
  board reads.
- Keep `name` as `TEXT`: legacy category names are preserved even if longer
  than the 50-character limit for new names. Validate that limit in the
  category API.

## Migration and new boards

Migration `004` creates categories, seeds the current built-ins for existing
boards, then adds each distinct nonblank legacy category from every item,
including soft-deleted items. Built-ins take display-name precedence on a
normalized-name collision; remaining legacy collisions merge to one trimmed
display name selected deterministically. Backfill `category_id`, treat blank legacy values as
uncategorized, add the composite FK/indexes, and drop the old text column.
New boards receive the same built-ins in the existing board-creation
transaction.

Run once with `npx tsx database/migrations/run-004-migration.ts`.

## API and concurrency

- `Board.categories` returns alphabetized categories with active-item counts;
  require board view permission.
- `Board.canEdit` uses the existing board edit-permission helper to control
  settings visibility.
- Create-item/category seeding paths also cover boards created by scripts and
  `database/install.sql`, not only the interactive create-board mutation.
- `createCategory(boardId, name)` validates, trims, and returns a category.
  `deleteCategory(boardId, categoryId)` returns true on success.
- Category CRUD mutations require board edit permission. Invalid, duplicate,
  missing, and in-use cases return explicit GraphQL error codes; in-use errors
  include the active item count.
- Item reads join the category name for the existing GraphQL `Item.category`
  field. Item writes resolve the selected name within the item's board.
- Deletion is transactional: count active references, clear references on
  soft-deleted rows, then delete. The restrictive composite FK closes the
  assignment/deletion race; a concurrent active reference makes deletion fail
  and is reported as in-use after rollback.

## UI and data flow

The board query includes categories and `canEdit`. A board-header Settings
action opens the category manager dialog for editors. The manager adds
categories and confirms deletion; list refreshes through the board query.
Board navigation and sections combine the alphabetized category list with
active items, retaining an Uncategorized section only when uncategorized items
exist. Create/edit forms and barcode preview receive that board's category
names. Missing defaults/mapped categories resolve to no selection. Empty
categories remain visible and support quick-add.

## Test seams

Test category persistence and delete counts/concurrency behavior at repository
operations; name validation and authorization/error translation at GraphQL
resolvers; and category selection, empty sections, and missing defaults at the
UI/data boundary. Validate with the focused Vitest suite and production build.
