'use client';

import { useQuery, useMutation } from '@apollo/client/react';
import { useState, useRef, useCallback, useMemo } from 'react';
import AddIcon from '@mui/icons-material/Add';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  GET_BOARD_QUERY,
  BoardType,
  CALENDAR_STATUS_QUERY,
  SYNC_CALENDAR_MUTATION,
  DISCONNECT_CALENDAR_MUTATION,
  type GetBoardData,
  type CalendarStatusData,
  type SyncCalendarData,
} from '@/src/entities/board';
import { ItemEntity } from '@/src/entities/item';
import { CreateItemForm } from '@/src/features/create-item';
import { EditItemForm } from '@/src/features/edit-item';
import { BulkItemActions, useBulkItemActions } from '@/src/features/bulk-item-actions';
import { useToggleItemCheck } from '@/src/features/toggle-item-check';
import { useDeleteItem } from '@/src/features/delete-item';
import { BarcodeScannerModal, ScanButton } from '@/src/features/barcode-scanner';
import { useCreateItem } from '@/src/features/create-item';
import { BoardItemRow, ErrorBoundary } from '@/src/shared';
import { PageHeader } from '@/src/shared/ui';
import type { Item } from '@/src/entities/item';
import type { BoardViewerWidgetProps } from '../model/types';
import { UncheckedItemsList } from '@/src/features/display-list-summary';
import { ShareBoardDialog } from '@/src/features/boards/ui/ShareBoardDialog';
import { CategoryManagerDialog } from '@/src/features/board-categories/ui/CategoryManagerDialog';
import {
  CalendarConnectionStatus,
  ConnectCalendarButton,
  CalendarSelectorModal,
  CalendarEventItem,
} from '@/src/features/calendar-integration';
import { toaster } from '@/components/ui/toaster';

// UI Constants
const HIGHLIGHT_ANIMATION_DURATION = 2000; // milliseconds
const SCROLL_DELAY = 300; // milliseconds

export function BoardViewer({ boardId }: Readonly<BoardViewerWidgetProps>) {
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [highlightedCategory, setHighlightedCategory] = useState<string | undefined>(
    undefined
  );
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);
  const [isCalendarSelectorOpen, setIsCalendarSelectorOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  // Refs to store category section elements
  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const { loading, error, data } = useQuery<GetBoardData>(GET_BOARD_QUERY, {
    variables: { id: boardId },
  });

  // Query calendar status for EVENTS boards
  const {
    data: calendarData,
    loading: calendarLoading,
    refetch: refetchCalendarStatus,
  } = useQuery<CalendarStatusData>(CALENDAR_STATUS_QUERY, {
    variables: { boardId },
    skip: data?.board?.board_type !== BoardType.EVENTS,
  });

  // Sync calendar mutation
  const [syncCalendar] = useMutation<SyncCalendarData>(SYNC_CALENDAR_MUTATION, {
    onCompleted: (result) => {
      setIsSyncing(false);
      const { itemsCreated, itemsUpdated, itemsDeleted } = result.syncBoardCalendar;
      toaster.create({
        title: 'Calendar Synced',
        description: `Created: ${itemsCreated}, Updated: ${itemsUpdated}, Deleted: ${itemsDeleted}`,
        type: 'success',
        duration: 5000,
      });
      refetchCalendarStatus();
    },
    onError: (err) => {
      setIsSyncing(false);
      toaster.create({
        title: 'Sync Failed',
        description: err.message || 'Failed to sync calendar',
        type: 'error',
        duration: 7000,
      });
    },
    refetchQueries: [{ query: GET_BOARD_QUERY, variables: { id: boardId } }],
  });

  // Disconnect calendar mutation
  const [disconnectCalendar] = useMutation(DISCONNECT_CALENDAR_MUTATION, {
    onCompleted: () => {
      toaster.create({
        title: 'Calendar Disconnected',
        description: 'Google Calendar has been disconnected from this board',
        type: 'info',
        duration: 5000,
      });
      refetchCalendarStatus();
    },
    onError: (err) => {
      toaster.create({
        title: 'Disconnect Failed',
        description: err.message || 'Failed to disconnect calendar',
        type: 'error',
        duration: 7000,
      });
    },
  });

  const { toggleItemCheck, isItemToggling } = useToggleItemCheck(boardId);
  const { deleteItem } = useDeleteItem({ boardId });

  // Create item hook for barcode scanner
  const { createItem: createScannedItem } = useCreateItem(boardId);

  const board = data?.board;
  const items = board?.items || [];
  const categoryOptions = useMemo(
    () => board?.categories?.map((category) => category.name) ?? [],
    [board?.categories]
  );

  const { checkAllItems, uncheckAllItems, hasCheckedItems, hasUncheckedItems } =
    useBulkItemActions(boardId, items);

  // Scroll to category section
  const scrollToCategory = useCallback((category: string) => {
    const element = categoryRefs.current[category];
    if (element) {
      // Add highlight effect
      setHighlightedCategory(category);

      element.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });

      // Remove highlight after animation
      setTimeout(() => setHighlightedCategory(undefined), HIGHLIGHT_ANIMATION_DURATION);
    }
  }, []);

  const editingItem = editingItemId ? items.find((i) => i.id === editingItemId) : null;

  const handleQuickAdd = (category?: string) => {
    setSelectedCategory(
      category === ItemEntity.UNCATEGORIZED_CATEGORY_KEY ? undefined : category
    );
    setIsAddingItem(true);
  };

  const handleCloseAddForm = () => {
    setIsAddingItem(false);
    setSelectedCategory(undefined);
  };

  const handleItemCreated = (category?: string) => {
    setIsAddingItem(false);
    setSelectedCategory(undefined);

    // Scroll to the category where item was added
    if (category) {
      setTimeout(() => scrollToCategory(category), SCROLL_DELAY);
    } else {
      // If no category, scroll to top to see all items
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handler for adding item from barcode scanner
  const handleAddScannedItem = async (
    name: string,
    details: string,
    category: string
  ) => {
    createScannedItem({
      name,
      details: details || undefined,
      category: category || undefined,
    });
    // Scroll to the category after a delay
    if (category) {
      setTimeout(() => scrollToCategory(category), SCROLL_DELAY);
    }
  };

  // Group items by category
  const itemsByCategory = ItemEntity.groupByCategory(items);
  const categoryNames = [
    ...new Set([
      ...(board?.categories?.map((category) => category.name) ?? []),
      ...Object.keys(itemsByCategory),
    ]),
  ].sort((left, right) => {
    if (left === ItemEntity.UNCATEGORIZED_CATEGORY_KEY) return 1;
    if (right === ItemEntity.UNCATEGORIZED_CATEGORY_KEY) return -1;
    return left.localeCompare(right);
  });
  const categoryEntries = categoryNames.map(
    (category) => [category, itemsByCategory[category] ?? []] as const
  );
  const checkedCount = ItemEntity.getCheckedCount(items);
  const totalCount = items.length;

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
        <CircularProgress aria-label="Loading board" />
      </Box>
    );
  }

  if (error || !board) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">
          Error loading board: {error?.message ?? 'Board data is unavailable.'}
        </Alert>
      </Container>
    );
  }

  return (
    <ErrorBoundary>
      <Box className="board-viewer">
        <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
          <PageHeader
            title={board.name}
            description={board.description}
            breadcrumbs={[{ label: 'My boards', href: '/' }, { label: board.name }]}
            actions={
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                {board.canEdit && (
                  <Button
                    variant="outlined"
                    onClick={() => setIsCategoryManagerOpen(true)}
                  >
                    Settings
                  </Button>
                )}
                <Button
                  variant="contained"
                  startIcon={<ShareOutlinedIcon />}
                  onClick={() => setIsShareDialogOpen(true)}
                >
                  Share
                </Button>
              </Stack>
            }
          />
          <Stack
            direction="row"
            spacing={2}
            useFlexGap
            sx={{ alignItems: 'center', flexWrap: 'wrap', mb: 3 }}
          >
            <Chip
              color="primary"
              variant="outlined"
              label={
                board.board_type === BoardType.CHECKLIST
                  ? 'Checklist'
                  : board.board_type === BoardType.NOTICE_BOARD
                    ? 'Notice board'
                    : 'Events'
              }
            />
            {board.board_type === BoardType.CHECKLIST && totalCount > 0 && (
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  {checkedCount} / {totalCount} completed
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={(checkedCount / totalCount) * 100}
                  aria-label="Checklist progress"
                  sx={{ width: 120, height: 6, borderRadius: 3 }}
                />
              </Stack>
            )}
          </Stack>

          {/* Calendar Integration for EVENTS boards */}
          {board?.board_type === BoardType.EVENTS && (
            <Box sx={{ mb: 3 }}>
              {!calendarLoading && !calendarData?.calendarSyncStatus?.isConnected ? (
                <Card variant="outlined" sx={{ p: 3 }}>
                  <Stack spacing={2}>
                    <ConnectCalendarButton
                      boardId={boardId}
                      onConnectionSuccess={() => {
                        setIsCalendarSelectorOpen(true);
                        refetchCalendarStatus();
                      }}
                    />
                  </Stack>
                </Card>
              ) : (
                calendarData?.calendarSyncStatus?.isConnected && (
                  <CalendarConnectionStatus
                    boardId={boardId}
                    isConnected={true}
                    calendarName={calendarData.calendarSyncStatus.calendarName}
                    lastSyncAt={calendarData.calendarSyncStatus.lastSyncAt}
                    syncRangeDays={calendarData.calendarSyncStatus.syncRangeDays}
                    onConnect={() => {}}
                    onDisconnect={() => {
                      disconnectCalendar({ variables: { boardId } });
                    }}
                    onSync={() => {
                      setIsSyncing(true);
                      syncCalendar({ variables: { boardId } });
                    }}
                    isSyncing={isSyncing}
                  />
                )
              )}
            </Box>
          )}

          {/* Calendar Selector Modal */}
          <CalendarSelectorModal
            boardId={boardId}
            open={isCalendarSelectorOpen}
            onClose={() => setIsCalendarSelectorOpen(false)}
            onCalendarSelected={() => {
              refetchCalendarStatus();
              // Auto-sync calendar events after selecting a calendar
              setIsSyncing(true);
              syncCalendar({ variables: { boardId } });
            }}
          />

          {/* Sticky Category Navigation */}
          {categoryEntries.length > 0 && (
            <Box
              component="nav"
              aria-label="Board categories"
              sx={{
                position: 'sticky',
                top: { xs: 56, sm: 64 },
                zIndex: (theme) => theme.zIndex.appBar - 1,
                bgcolor: 'background.default',
                borderBottom: 1,
                borderColor: 'divider',
                py: 1.5,
                mb: 3,
              }}
            >
              <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 0.5 }}>
                {categoryEntries.map(([category, categoryItems]) => (
                  <Button
                    key={category}
                    onClick={() => scrollToCategory(category)}
                    size="small"
                    variant={highlightedCategory === category ? 'contained' : 'outlined'}
                    sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
                  >
                    {category === ItemEntity.UNCATEGORIZED_CATEGORY_KEY
                      ? ItemEntity.UNCATEGORIZED_CATEGORY_LABEL
                      : category}{' '}
                    ({categoryItems.length})
                  </Button>
                ))}
              </Stack>
            </Box>
          )}

          {/* Add Item Form */}
          <CreateItemForm
            boardId={boardId}
            categories={categoryOptions}
            onSuccess={(category) => handleItemCreated(category)}
            isOpen={isAddingItem}
            onClose={handleCloseAddForm}
            defaultCategory={selectedCategory}
          />

          {/* Edit Item Form */}
          <EditItemForm
            itemId={editingItemId}
            boardId={boardId}
            categories={categoryOptions}
            onSuccess={() => setEditingItemId(null)}
            isOpen={!!editingItemId && !!editingItem}
            onClose={() => setEditingItemId(null)}
            initialValues={
              editingItem
                ? {
                    name: editingItem.name,
                    details: editingItem.details || '',
                    category: editingItem.category || '',
                  }
                : undefined
            }
          />

          {/* Items by Category */}
          {categoryEntries.length === 0 ? (
            <Card variant="outlined" sx={{ p: 6, textAlign: 'center' }}>
              <Typography color="text.secondary">
                No items yet. Start adding items to your board!
              </Typography>
            </Card>
          ) : (
            <Stack spacing={3}>
              <UncheckedItemsList boardId={boardId} categories={categoryOptions} />
              {categoryEntries.map(([category, categoryItems]) => (
                <Card
                  key={category}
                  ref={(el) => {
                    categoryRefs.current[category] = el;
                  }}
                  variant="outlined"
                  sx={{
                    borderColor:
                      highlightedCategory === category ? 'primary.main' : 'divider',
                  }}
                >
                  <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      <Typography
                        component="h2"
                        variant="h6"
                        sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}
                      >
                        {category === ItemEntity.UNCATEGORIZED_CATEGORY_KEY
                          ? ItemEntity.UNCATEGORIZED_CATEGORY_LABEL
                          : category}
                      </Typography>
                      <IconButton
                        onClick={() => handleQuickAdd(category)}
                        aria-label={`Add item to ${category}`}
                        size="small"
                        color="primary"
                      >
                        <AddIcon />
                      </IconButton>
                    </Stack>
                  </Box>

                  <Box className="BoardItems">
                    <Stack
                      divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}
                      className="BoardItemsStack"
                    >
                      {categoryItems.map((item: Item) => {
                        // Render CalendarEventItem for items with google_event_id
                        if (item.google_event_id) {
                          return (
                            <CalendarEventItem
                              key={item.id}
                              item={item}
                              onEdit={setEditingItemId}
                              onDelete={deleteItem}
                            />
                          );
                        }

                        // Render normal BoardItemRow for regular items
                        return (
                          <BoardItemRow
                            key={item.id}
                            item={item}
                            boardType={board?.board_type ?? BoardType.CHECKLIST}
                            onToggleCheck={toggleItemCheck}
                            onEdit={setEditingItemId}
                            onDelete={deleteItem}
                            isToggling={isItemToggling(item.id)}
                          />
                        );
                      })}
                    </Stack>
                    {categoryItems.length === 0 && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ textAlign: 'center', py: 3 }}
                      >
                        No items in this category yet.
                      </Typography>
                    )}
                  </Box>
                </Card>
              ))}
            </Stack>
          )}
        </Container>

        <Paper
          component="footer"
          square
          elevation={3}
          sx={{
            position: 'sticky',
            bottom: 0,
            zIndex: (theme) => theme.zIndex.appBar - 2,
            py: 1.5,
            borderTop: 1,
            borderColor: 'divider',
          }}
        >
          <Container maxWidth="lg">
            <Stack
              direction="row"
              useFlexGap
              sx={{
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1,
              }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Button
                  onClick={() => (isAddingItem ? handleCloseAddForm() : handleQuickAdd())}
                  variant="contained"
                  startIcon={<AddIcon />}
                >
                  {isAddingItem ? 'Cancel' : 'Add Item'}
                </Button>

                {/* Barcode Scanner - only for CHECKLIST boards */}
                {board?.board_type === BoardType.CHECKLIST && (
                  <ScanButton
                    onClick={() => setIsScannerOpen(true)}
                    disabled={isAddingItem}
                  />
                )}

                {board && (
                  <CategoryManagerDialog
                    boardId={boardId}
                    categories={board.categories ?? []}
                    open={isCategoryManagerOpen}
                    onClose={() => setIsCategoryManagerOpen(false)}
                  />
                )}
              </Stack>

              {board?.board_type === BoardType.CHECKLIST && (
                <BulkItemActions
                  hasCheckedItems={hasCheckedItems}
                  hasUncheckedItems={hasUncheckedItems}
                  onCheckAll={checkAllItems}
                  onUncheckAll={uncheckAllItems}
                />
              )}
            </Stack>
          </Container>
        </Paper>

        {/* Barcode Scanner Modal */}
        {board?.board_type === BoardType.CHECKLIST && (
          <BarcodeScannerModal
            open={isScannerOpen}
            onClose={() => setIsScannerOpen(false)}
            categories={categoryOptions}
            onAddItem={handleAddScannedItem}
          />
        )}

        {/* Share Board Dialog */}
        {board && (
          <ShareBoardDialog
            open={isShareDialogOpen}
            onClose={() => setIsShareDialogOpen(false)}
            boardId={boardId}
            boardName={board.name}
          />
        )}
      </Box>
    </ErrorBoundary>
  );
}
