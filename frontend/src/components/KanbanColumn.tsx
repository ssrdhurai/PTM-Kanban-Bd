import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { MoreHorizontal, Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import type { CardDTO, CardPriority, ColumnDTO } from '../types/ptm';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  column: ColumnDTO;
  cards: CardDTO[];
  onRenameColumn: (columnId: string, newTitle: string) => Promise<void>;
  onDeleteColumn: (columnId: string, force?: boolean) => Promise<void>;
  onAddCustomCard: (
    columnId: string,
    payload: { title: string; anoCtName?: string; priority?: CardPriority | null; dueDate?: string | null }
  ) => Promise<void>;
  onSelectCard: (card: CardDTO) => void;
}

export function KanbanColumn({
  column,
  cards,
  onRenameColumn,
  onDeleteColumn,
  onAddCustomCard,
  onSelectCard,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `col-${column.id}`,
    data: { type: 'COLUMN', columnId: column.id },
  });

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(column.title);
  const [menuOpen, setMenuOpen] = useState(false);
  const [addingCard, setAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardAno, setNewCardAno] = useState('');
  const [newCardPriority, setNewCardPriority] = useState<CardPriority | ''>('');
  const [newCardDueDate, setNewCardDueDate] = useState('');

  const handleSaveTitle = async () => {
    setEditingTitle(false);
    const trimmed = titleInput.trim();
    if (!trimmed || trimmed === column.title) {
      setTitleInput(column.title);
      return;
    }
    await onRenameColumn(column.id, trimmed);
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardTitle.trim()) return;
    await onAddCustomCard(column.id, {
      title: newCardTitle.trim(),
      anoCtName: newCardAno.trim() || undefined,
      priority: newCardPriority || null,
      dueDate: newCardDueDate ? new Date(newCardDueDate).toISOString() : null,
    });
    setNewCardTitle('');
    setNewCardAno('');
    setNewCardPriority('');
    setNewCardDueDate('');
    setAddingCard(false);
  };

  return (
    <div
      className={`w-[310px] shrink-0 bg-[#E9EEF5] rounded-xl border flex flex-col max-h-[calc(100vh-230px)] transition-colors ${
        isOver ? 'border-[#0072CE] ring-2 ring-[#0072CE]/25' : 'border-[#D8E0EA]'
      }`}
    >
      {/* Column Header */}
      <div className="px-3.5 py-3 flex items-center justify-between gap-2 border-b border-[#D8E0EA]/70">
        {editingTitle ? (
          <div className="flex items-center gap-1 flex-1">
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleSaveTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveTitle();
                if (e.key === 'Escape') {
                  setTitleInput(column.title);
                  setEditingTitle(false);
                }
              }}
              className="w-full px-2 py-1 text-xs font-bold uppercase tracking-wide bg-white border border-[#0072CE] rounded focus:outline-none"
              autoFocus
            />
          </div>
        ) : (
          <button
            onClick={() => {
              setTitleInput(column.title);
              setEditingTitle(true);
            }}
            className="flex items-center gap-2 text-left group flex-1 min-w-0"
            title="Click to rename column"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-[#13294B] truncate group-hover:text-[#0072CE]">
              {column.title}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-white text-[#13294B] border border-[#D8E0EA] tabular-nums shrink-0">
              {cards.length}
            </span>
          </button>
        )}

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1 rounded hover:bg-white/70 text-[#475569]"
            aria-label="Column options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-[#D8E0EA] py-1 z-20 text-xs font-medium">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  setTitleInput(column.title);
                  setEditingTitle(true);
                }}
                className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-slate-50 text-[#0F172A]"
              >
                <Pencil className="w-3.5 h-3.5" />
                Rename Column
              </button>
              <button
                onClick={async () => {
                  setMenuOpen(false);
                  if (cards.length > 0) {
                    const ok = window.confirm(
                      `Column "${column.title}" contains ${cards.length} card(s). Delete this column and its cards?`
                    );
                    if (!ok) return;
                    await onDeleteColumn(column.id, true);
                  } else {
                    await onDeleteColumn(column.id, false);
                  }
                }}
                className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-red-50 text-[#C8102E]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Column
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cards Stack */}
      <div
        ref={setNodeRef}
        className="flex-1 overflow-y-auto p-2.5 space-y-2.5 kanban-scroll min-h-[120px]"
      >
        <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {cards.length === 0 ? (
            <div className="h-24 border border-dashed border-slate-300 rounded-lg flex items-center justify-center text-center px-4 text-xs text-slate-500">
              Drag cards here or click &lsquo;+ Add Custom Card&rsquo;
            </div>
          ) : (
            cards.map((card) => (
              <TaskCard key={card.id} card={card} onClick={onSelectCard} />
            ))
          )}
        </SortableContext>
      </div>

      {/* Column Footer: Add Custom Card */}
      <div className="p-2.5 border-t border-[#D8E0EA]/60">
        {addingCard ? (
          <form onSubmit={handleCreateCard} className="bg-white rounded-lg p-2.5 border border-[#0072CE] space-y-2">
            <input
              type="text"
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Task or institution title..."
              className="w-full px-2.5 py-1.5 text-xs border border-[#D8E0EA] rounded focus:outline-none focus:ring-1 focus:ring-[#0072CE]"
              autoFocus
            />
            <input
              type="text"
              value={newCardAno}
              onChange={(e) => setNewCardAno(e.target.value)}
              placeholder="Assignee / ANO / POC (optional)"
              className="w-full px-2.5 py-1.5 text-xs border border-[#D8E0EA] rounded focus:outline-none focus:ring-1 focus:ring-[#0072CE]"
            />
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={newCardPriority}
                onChange={(e) => setNewCardPriority(e.target.value as CardPriority | '')}
                className="px-2 py-1 text-xs border border-[#D8E0EA] rounded bg-white"
              >
                <option value="">No Priority</option>
                <option value="URGENT">Urgent</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
              <input
                type="date"
                value={newCardDueDate}
                onChange={(e) => setNewCardDueDate(e.target.value)}
                className="px-2 py-1 text-xs border border-[#D8E0EA] rounded bg-white"
              />
            </div>
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAddingCard(false);
                  setNewCardTitle('');
                  setNewCardAno('');
                }}
                className="p-1.5 rounded text-slate-500 hover:bg-slate-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0072CE] text-white text-xs font-semibold hover:bg-[#005ca8]"
              >
                <Check className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setAddingCard(true)}
            className="w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold text-[#475569] hover:text-[#13294B] hover:bg-white/70 flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Custom Card
          </button>
        )}
      </div>
    </div>
  );
}
