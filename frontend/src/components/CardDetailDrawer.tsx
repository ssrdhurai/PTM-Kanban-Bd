import { useEffect, useState } from 'react';
import { X, Trash2, School, GraduationCap, FileText, User, Clock, Calendar, Flag } from 'lucide-react';
import type { CardDTO, CardPriority, ColumnDTO } from '../types/ptm';

interface CardDetailDrawerProps {
  card: CardDTO | null;
  columns: ColumnDTO[];
  onClose: () => void;
  onSave: (
    cardId: string,
    payload: {
      title?: string;
      anoCtName?: string | null;
      notes?: string | null;
      columnId?: string;
      dueDate?: string | null;
      priority?: CardPriority | null;
    }
  ) => Promise<void>;
  onDelete: (cardId: string) => Promise<void>;
}

export function CardDetailDrawer({
  card,
  columns,
  onClose,
  onSave,
  onDelete,
}: CardDetailDrawerProps) {
  const [title, setTitle] = useState('');
  const [anoCtName, setAnoCtName] = useState('');
  const [notes, setNotes] = useState('');
  const [columnId, setColumnId] = useState('');
  const [priority, setPriority] = useState<CardPriority | ''>('');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setAnoCtName(card.anoCtName || '');
      setNotes(card.notes || '');
      setColumnId(card.columnId);
      setPriority(card.priority || '');
      setDueDate(card.dueDate ? card.dueDate.slice(0, 10) : '');
    }
  }, [card]);

  if (!card) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave(card.id, {
        title: title.trim(),
        anoCtName: anoCtName.trim() || null,
        notes: notes.trim() || null,
        columnId,
        priority: priority || null,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-[#D8E0EA]">
        {/* Header */}
        <div className="px-5 py-4 bg-[#13294B] text-white flex items-center justify-between border-b-2 border-[#B46A28]">
          <div className="flex items-center gap-2">
            {card.instType === 'SCHOOL' ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#E0F2FE] text-[#0369A1]">
                <School className="w-3 h-3" />
                SCHOOL
              </span>
            ) : card.instType === 'COLLEGE' ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF3C7] text-[#92400E]">
                <GraduationCap className="w-3 h-3" />
                COLLEGE
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-800">
                <FileText className="w-3 h-3" />
                GENERAL
              </span>
            )}
            <span className="text-xs text-slate-300 font-medium">Task Card Details</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-white/15 transition-colors"
            aria-label="Close card details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1">
              {card.instType === 'CUSTOM' ? 'Task Title' : 'Institution Name'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={card.instType !== 'CUSTOM'}
              className="w-full px-3 py-2 text-sm font-semibold border border-[#D8E0EA] rounded-lg bg-white disabled:bg-slate-50 disabled:text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0072CE]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1">
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                ANO / CT / Point of Contact
              </span>
            </label>
            <input
              type="text"
              value={anoCtName}
              onChange={(e) => setAnoCtName(e.target.value)}
              placeholder="Name of ANO or Care Taker..."
              className="w-full px-3 py-2 text-sm border border-[#D8E0EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0072CE]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1">
                <span className="inline-flex items-center gap-1">
                  <Flag className="w-3.5 h-3.5" />
                  Priority
                </span>
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as CardPriority | '')}
                className="w-full px-3 py-2 text-sm font-semibold border border-[#D8E0EA] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0072CE]"
              >
                <option value="">None (No Flag)</option>
                <option value="URGENT">Urgent</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Due Date
                </span>
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D8E0EA] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0072CE]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1">
              Workflow Stage (Column)
            </label>
            <select
              value={columnId}
              onChange={(e) => setColumnId(e.target.value)}
              className="w-full px-3 py-2 text-sm font-medium border border-[#D8E0EA] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0072CE]"
            >
              {columns.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1">
              Administrative Remarks / Follow-up Notes
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Nominal roll received via WhatsApp on 03 Dec; pending Principal signature..."
              className="w-full px-3 py-2 text-sm border border-[#D8E0EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0072CE] resize-y"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#475569] pt-1">
            <Clock className="w-3.5 h-3.5" />
            Last updated:{' '}
            {new Date(card.updatedAt).toLocaleString('en-IN', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>

          <div className="pt-4 border-t border-[#D8E0EA] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={async () => {
                await onDelete(card.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#C8102E] hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete Card
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#475569] hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#0072CE] hover:bg-[#005ca8] text-white shadow-sm disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
