# Board Categories — Implementation Handoff

## Goal

Let people manage categories independently on each board. Board owners, editors,
and users with edit-capable shares can add categories and delete unused ones.
Renaming and adding categories from item forms are out of scope.

## Requirements

- Seed the existing built-in categories on every existing and new board. During
  migration, also preserve category names found on active **and soft-deleted**
  items. Merge names that collide after trimming and case-insensitive
  comparison, remapping their items. Seed only once; later built-in-list changes
  must not overwrite board choices or restore deleted categories.
- New names are trimmed, nonblank, at most 50 characters, and unique
  case-insensitively within a board. Preserve the entered casing.
- Add a board-header **Settings** action that opens a category manager dialog.
  The manager lists categories alphabetically, supports adding and confirmed
  deletion, and gives clear validation feedback.
- A category can be deleted only if no **active** item uses it. Soft-deleted
  items do not block deletion or count toward the displayed usage total. If
  active items use it, block deletion and show their count. This applies to
  built-in categories, including `Other`.
- Item create/edit selectors and barcode scanning use the selected board's
  categories. Do not create categories implicitly. If a default or mapped
  category is unavailable, leave the item uncategorized unless the user picks
  an available category.
- Show every category alphabetically as a board section, including empty
  sections with quick-add. Read-only viewers cannot manage categories.

## Acceptance criteria

1. Categories are isolated by board; duplicate names are rejected on that
   board, but allowed on another.
2. Existing category data survives migration, including soft-deleted item
   associations; normalized legacy collisions merge without losing items.
3. Authorized users can add categories; invalid or duplicate names receive
   actionable feedback. Unauthorized users cannot manage categories through
   the API.
4. Deletion requires confirmation, succeeds for unused categories, and is
   blocked with the active-item count when in use. Concurrent assignment and
   deletion cannot leave an active item referencing a missing category.
5. Categories remain alphabetized and empty categories visible across the
   manager, board, and item selectors. Deleted defaults are not silently
   restored or substituted.
6. Tests cover migration/backfill, category authorization and validation,
   add/delete and in-use behavior, and affected board/form/barcode flows.

## Implementation gate

This document captures confirmed product requirements; it is not approval of a
technical design. Before coding, document and review the concrete schema and
migration, GraphQL contracts/error behavior, concurrency strategy, and UI/data
refresh approach. Then implement and run the relevant tests and project checks.
