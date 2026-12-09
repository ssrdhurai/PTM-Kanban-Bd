import { useMemo, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import {
  ArrowLeft,
  Download,
  Plus,
  Search,
  School,
  GraduationCap,
  Building2,
  RotateCcw,
} from 'lucide-react';
import { api } from '../api/client';
import type { BoardFullStateDTO, CardDTO, CardPriority, PopulateMode } from '../types/ptm';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { CardDetailDrawer } from './CardDetailDrawer';

interface KanbanBoardProps {
  board: BoardFullStateDTO;
  onBack: () => void;
  onRefreshBoard: () => Promise<void>;
  onBoardChange: (updated: BoardFullStateDTO) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function KanbanBoard({
  board,
  onBack,
  onRefreshBoard,
  onBoardChange,
  onNotify,
}: KanbanBoardProps) {
  const [editingBoardTitle, setEditingBoardTitle] = useState(false);
  const [boardTitleInput, setBoardTitleInput] = useState(board.title);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'SCHOOL' | 'COLLEGE'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | CardPriority>('ALL');
  const [dueFilter, setDueFilter] = useState<'ALL' | 'OVERDUE' | 'DUE_SOON'>('ALL');
  const [populating, setPopulating] = useState<string | null>(null);
  const [addingColumn, setAddingColumn] = useState(false);
  const [newColTitle, setNewColTitle] = useState('');
  const [activeCard, setActiveCard] = useState<CardDTO | null>(null);
  const [selectedCard, setSelectedCard] = useState<CardDTO | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const soonLimit = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);

    return board.cards.filter((card) => {
      if (typeFilter !== 'ALL' && card.instType !== typeFilter) return false;
      if (priorityFilter !== 'ALL' && card.priority !== priorityFilter) return false;
      if (dueFilter !== 'ALL') {
        if (!card.dueDate) return false;
        const due = new Date(card.dueDate);
        if (dueFilter === 'OVERDUE' && due.getTime() >= today.getTime()) return false;
        if (
          dueFilter === 'DUE_SOON' &&
          (due.getTime() < today.getTime() || due.getTime() > soonLimit.getTime())
        ) {
          return false;
        }
      }
      if (!q) return true;
      return (
        card.title.toLowerCase().includes(q) ||
        (card.anoCtName && card.anoCtName.toLowerCase().includes(q))
      );
    });
  }, [board.cards, search, typeFilter, priorityFilter, dueFilter]);

  const isFiltered =
    search.trim() !== '' ||
    typeFilter !== 'ALL' ||
    priorityFilter !== 'ALL' ||
    dueFilter !== 'ALL';

  const handleSaveBoardTitle = async () => {
    setEditingBoardTitle(false);
    const trimmed = boardTitleInput.trim();
    if (!trimmed || trimmed === board.title) {
      setBoardTitleInput(board.title);
      return;
    }
    try {
      await api.updateBoard(board.id, { title: trimmed });
      onBoardChange({ ...board, title: trimmed });
      onNotify('success', `Board renamed to "${trimmed}".`);
    } catch (err) {
      setBoardTitleInput(board.title);
      onNotify('error', err instanceof Error ? err.message : 'Failed to rename board');
    }
  };

  const handleBulkPopulate = async (mode: Exclude<PopulateMode, 'BLANK'>) => {
    setPopulating(mode);
    try {
      const res = await api.populateBoard(board.id, mode);
      await onRefreshBoard();
      if (res.addedCount === 0) {
        onNotify(
          'info',
          `All ${res.skippedDuplicatesCount} matching institutions are already on this board (0 duplicates added).`
        );
      } else {
        const skippedNote =
          res.skippedDuplicatesCount > 0
            ? ` (${res.skippedDuplicatesCount} already present skipped)`
            : '';
        onNotify(
          'success',
          `Added ${res.addedCount} card(s) to '${res.targetColumnTitle}'${skippedNote}.`
        );
      }
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Bulk populate failed');
    } finally {
      setPopulating(null);
    }
  };

  const handleAddColumn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColTitle.trim()) return;
    try {
      const created = await api.addColumn(board.id, newColTitle.trim());
      onBoardChange({ ...board, columns: [...board.columns, created] });
      setNewColTitle('');
      setAddingColumn(false);
      onNotify('success', `Column "${created.title}" added.`);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to add column');
    }
  };

  const handleRenameColumn = async (columnId: string, newTitle: string) => {
    try {
      await api.updateColumn(columnId, { title: newTitle });
      onBoardChange({
        ...board,
        columns: board.columns.map((c) => (c.id === columnId ? { ...c, title: newTitle } : c)),
      });
      onNotify('success', `Column renamed to "${newTitle}".`);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to rename column');
    }
  };

  const handleDeleteColumn = async (columnId: string, force = false) => {
    try {
      await api.deleteColumn(columnId, force);
      onBoardChange({
        ...board,
        columns: board.columns.filter((c) => c.id !== columnId),
        cards: board.cards.filter((c) => c.columnId !== columnId),
      });
      onNotify('info', 'Column deleted.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to delete column');
    }
  };

  const handleAddCustomCard = async (
    columnId: string,
    payload: { title: string; anoCtName?: string; priority?: CardPriority | null; dueDate?: string | null }
  ) => {
    try {
      const created = await api.addCard(board.id, { columnId, ...payload });
      onBoardChange({ ...board, cards: [...board.cards, created] });
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to add card');
    }
  };

  const handleSaveCardDetails = async (
    cardId: string,
    payload: {
      title?: string;
      anoCtName?: string | null;
      notes?: string | null;
      columnId?: string;
      dueDate?: string | null;
      priority?: CardPriority | null;
    }
  ) => {
    try {
      const updated = await api.updateCard(cardId, payload);
      onBoardChange({
        ...board,
        cards: board.cards.map((c) => (c.id === cardId ? updated : c)),
      });
      onNotify('success', 'Card updated.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to update card');
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    try {
      await api.deleteCard(cardId);
      onBoardChange({
        ...board,
        cards: board.cards.filter((c) => c.id !== cardId),
      });
      onNotify('info', 'Card removed from board.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to delete card');
    }
  };

  const handleExportExcel = async () => {
    const XLSX = await import('xlsx');
    const colMap = new Map(board.columns.map((c) => [c.id, c.title]));
    const rows = board.cards
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((card, index) => ({
        'S.No': index + 1,
        'Institution / Task': card.title,
        Category: card.instType,
        Priority: card.priority || '',
        'Due Date': card.dueDate ? card.dueDate.slice(0, 10) : '',
        'ANO / CT Name': card.anoCtName || '',
        'Current Status': colMap.get(card.columnId) || '',
        'Remarks / Notes': card.notes || '',
      }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Board Status');
    const safeName = board.title.replace(/[^a-z0-9_-]/gi, '_');
    XLSX.writeFile(wb, `PTM_${safeName}.xlsx`);
    onNotify('success', `Exported ${rows.length} cards to PTM_${safeName}.xlsx`);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const card = board.cards.find((c) => c.id === event.active.id);
    if (card) setActiveCard(card);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveCard(null);
    const { active, over } = event;
    if (!over) return;

    const draggedCard = board.cards.find((c) => c.id === active.id);
    if (!draggedCard) return;

    const overId = String(over.id);
    let destColumnId = draggedCard.columnId;
    let overCardId: string | null = null;

    if (overId.startsWith('col-')) {
      destColumnId = overId.replace('col-', '');
    } else {
      const overCard = board.cards.find((c) => c.id === overId);
      if (!overCard) return;
      destColumnId = overCard.columnId;
      overCardId = overCard.id;
    }

    if (overId === draggedCard.id) return;

    const destCards = board.cards
      .filter((c) => c.columnId === destColumnId && c.id !== draggedCard.id)
      .sort((a, b) => a.position - b.position);

    let insertIndex = destCards.length;
    if (overCardId) {
      const idx = destCards.findIndex((c) => c.id === overCardId);
      if (idx !== -1) insertIndex = idx;
    }

    const prevCard = destCards[insertIndex - 1];
    const nextCard = destCards[insertIndex];

    let newPosition: number;
    if (!prevCard && !nextCard) {
      newPosition = 1000;
    } else if (!prevCard) {
      newPosition = nextCard.position / 2;
    } else if (!nextCard) {
      newPosition = prevCard.position + 1000;
    } else {
      newPosition = (prevCard.position + nextCard.position) / 2;
    }

    const previousCards = board.cards;
    const optimisticCards = board.cards.map((c) =>
      c.id === draggedCard.id ? { ...c, columnId: destColumnId, position: newPosition } : c
    );
    onBoardChange({ ...board, cards: optimisticCards });

    try {
      await api.moveCard(draggedCard.id, destColumnId, newPosition);
    } catch (err) {
      onBoardChange({ ...board, cards: previousCards });
      onNotify('error', err instanceof Error ? err.message : 'Failed to move card');
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)]">
      {/* Board Sub-Header & Control Toolbar */}
      <div className="bg-white border-b border-[#D8E0EA] px-4 sm:px-6 py-3.5 shadow-2xs">
        <div className="max-w-[1600px] mx-auto space-y-3">
          {/* Top Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={onBack}
                className="p-1.5 rounded-lg border border-[#D8E0EA] text-[#475569] hover:text-[#13294B] hover:bg-slate-50 transition-colors"
                title="Back to Dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              {editingBoardTitle ? (
                <input
                  type="text"
                  value={boardTitleInput}
                  onChange={(e) => setBoardTitleInput(e.target.value)}
                  onBlur={handleSaveBoardTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveBoardTitle();
                    if (e.key === 'Escape') {
                      setBoardTitleInput(board.title);
                      setEditingBoardTitle(false);
                    }
                  }}
                  className="text-xl font-bold text-[#0F172A] px-2 py-0.5 border border-[#0072CE] rounded focus:outline-none"
                  autoFocus
                />
              ) : (
                <h1
                  onClick={() => {
                    setBoardTitleInput(board.title);
                    setEditingBoardTitle(true);
                  }}
                  className="text-lg sm:text-xl font-bold text-[#0F172A] truncate cursor-pointer hover:text-[#0072CE]"
                  title="Click to rename board"
                >
                  {board.title}
                </h1>
              )}
            </div>

            {/* Quick Bulk-Populate & Export Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-[#D8E0EA] bg-[#F4F6F9] p-0.5 gap-0.5">
                <button
                  onClick={() => handleBulkPopulate('SCHOOLS')}
                  disabled={populating !== null}
                  title="Populate all Schools into 'To Be Done' (skips duplicates)"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold text-[#0369A1] hover:bg-white transition-colors disabled:opacity-50"
                >
                  <School className="w-3.5 h-3.5" />
                  + Schools
                </button>
                <button
                  onClick={() => handleBulkPopulate('COLLEGES')}
                  disabled={populating !== null}
                  title="Populate all Colleges into 'To Be Done' (skips duplicates)"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold text-[#92400E] hover:bg-white transition-colors disabled:opacity-50"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  + Colleges
                </button>
                <button
                  onClick={() => handleBulkPopulate('ALL')}
                  disabled={populating !== null}
                  title="Populate all Schools & Colleges into 'To Be Done' (skips duplicates)"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold text-[#13294B] hover:bg-white transition-colors disabled:opacity-50"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  + All Insts
                </button>
              </div>

              <button
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#13294B] hover:bg-[#1e3d6f] text-white text-xs font-semibold shadow-2xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export Excel
              </button>
            </div>
          </div>

          {/* Filter & Search Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Institution or ANO/CT Name..."
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-[#D8E0EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0072CE]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-[#D8E0EA] p-0.5 bg-[#F4F6F9]">
                {(['ALL', 'SCHOOL', 'COLLEGE'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setTypeFilter(tab)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                      typeFilter === tab
                        ? 'bg-[#13294B] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {tab === 'ALL' ? 'All' : tab === 'SCHOOL' ? 'Schools Only' : 'Colleges Only'}
                  </button>
                ))}
              </div>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as 'ALL' | CardPriority)}
                aria-label="Filter by Priority"
                className="px-2.5 py-1.5 text-xs font-semibold border border-[#D8E0EA] rounded-lg bg-white text-[#13294B]"
              >
                <option value="ALL">All Priorities</option>
                <option value="URGENT">Urgent</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>

              <select
                value={dueFilter}
                onChange={(e) => setDueFilter(e.target.value as 'ALL' | 'OVERDUE' | 'DUE_SOON')}
                aria-label="Filter by Due Date"
                className="px-2.5 py-1.5 text-xs font-semibold border border-[#D8E0EA] rounded-lg bg-white text-[#13294B]"
              >
                <option value="ALL">Any Due Date</option>
                <option value="OVERDUE">Overdue Only</option>
                <option value="DUE_SOON">Due Within 3 Days</option>
              </select>

              {isFiltered && (
                <button
                  onClick={() => {
                    setSearch('');
                    setTypeFilter('ALL');
                    setPriorityFilter('ALL');
                    setDueFilter('ALL');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#C8102E] hover:bg-red-50 rounded-md"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Empty Filter Banner */}
      {isFiltered && filteredCards.length === 0 && (
        <div className="mx-auto mt-4 px-4 py-2 bg-amber-50 border border-amber-200 rounded-lg text-xs font-medium text-amber-900 flex items-center gap-3">
          <span>No institutions match your current filter.</span>
          <button
            onClick={() => {
              setSearch('');
              setTypeFilter('ALL');
            }}
            className="underline font-bold text-[#13294B]"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Kanban Canvas */}
      <div className="flex-1 overflow-x-auto kanban-scroll px-4 sm:px-6 py-5">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex items-start gap-4 min-w-max">
            {board.columns
              .slice()
              .sort((a, b) => a.position - b.position)
              .map((col) => {
                const colCards = filteredCards
                  .filter((c) => c.columnId === col.id)
                  .sort((a, b) => a.position - b.position);

                return (
                  <KanbanColumn
                    key={col.id}
                    column={col}
                    cards={colCards}
                    onRenameColumn={handleRenameColumn}
                    onDeleteColumn={handleDeleteColumn}
                    onAddCustomCard={handleAddCustomCard}
                    onSelectCard={(card) => setSelectedCard(card)}
                  />
                );
              })}

            {/* Add New Column Trigger */}
            <div className="w-[280px] shrink-0">
              {addingColumn ? (
                <form
                  onSubmit={handleAddColumn}
                  className="bg-[#E9EEF5] border border-[#0072CE] rounded-xl p-3 space-y-2.5"
                >
                  <input
                    type="text"
                    value={newColTitle}
                    onChange={(e) => setNewColTitle(e.target.value)}
                    placeholder="e.g., Sent to Group HQ"
                    className="w-full px-3 py-2 text-xs font-semibold bg-white border border-[#D8E0EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0072CE]"
                    autoFocus
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAddingColumn(false);
                        setNewColTitle('');
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-white/60 rounded-md"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 text-xs font-semibold bg-[#13294B] text-white rounded-md hover:bg-[#1e3d6f]"
                    >
                      Add Column
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setAddingColumn(true)}
                  className="w-full h-12 rounded-xl border-2 border-dashed border-[#CBD5E1] hover:border-[#0072CE] hover:bg-white/60 text-xs font-bold text-[#475569] hover:text-[#13294B] flex items-center justify-center gap-1.5 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add Column
                </button>
              )}
            </div>
          </div>

          <DragOverlay>
            {activeCard ? (
              <div className="w-[290px]">
                <TaskCard card={activeCard} onClick={() => {}} isOverlay />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Card Detail Drawer */}
      <CardDetailDrawer
        card={selectedCard}
        columns={board.columns}
        onClose={() => setSelectedCard(null)}
        onSave={handleSaveCardDetails}
        onDelete={handleDeleteCard}
      />
    </div>
  );
}
