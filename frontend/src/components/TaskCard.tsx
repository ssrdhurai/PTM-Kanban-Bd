import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, User, FileText, Calendar, Flag } from 'lucide-react';
import type { CardDTO, CardPriority } from '../types/ptm';

interface TaskCardProps {
  card: CardDTO;
  onClick: (card: CardDTO) => void;
  isOverlay?: boolean;
}

const PRIORITY_FLAG_STYLES: Record<CardPriority, { label: string; colorClass: string }> = {
  URGENT: { label: 'Priority: Urgent', colorClass: 'text-red-600' },
  HIGH: { label: 'Priority: High', colorClass: 'text-amber-500' },
  MEDIUM: { label: 'Priority: Medium', colorClass: 'text-sky-600' },
  LOW: { label: 'Priority: Low', colorClass: 'text-emerald-600' },
};

function isOverdue(dueDateIso: string | null): boolean {
  if (!dueDateIso) return false;
  const due = new Date(dueDateIso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due.getTime() < today.getTime();
}

export function TaskCard({ card, onClick, isOverlay = false }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id, data: { type: 'CARD', card } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const prio = card.priority ? PRIORITY_FLAG_STYLES[card.priority] : null;
  const overdue = isOverdue(card.dueDate);

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => onClick(card)}
      className={`group bg-white rounded-lg border border-[#D8E0EA] p-3 shadow-xs hover:border-[#0072CE] hover:shadow-md transition-all cursor-pointer select-none ${
        isDragging ? 'opacity-35 ring-2 ring-[#0072CE]' : ''
      } ${isOverlay ? 'rotate-2 opacity-95 shadow-xl border-[#0072CE]' : ''}`}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        {prio ? (
          <span title={prio.label} aria-label={prio.label} className="inline-flex items-center">
            <Flag className={`w-3.5 h-3.5 fill-current ${prio.colorClass}`} />
          </span>
        ) : (
          <span />
        )}
        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="p-1.5 -mr-1 rounded text-slate-400 hover:text-[#13294B] hover:bg-slate-100 cursor-grab active:cursor-grabbing shrink-0 touch-none"
          aria-label="Drag card"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="text-[13.5px] font-semibold text-[#0F172A] leading-snug">
        {card.title}
      </div>

      {card.anoCtName && (
        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#475569]">
          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">ANO/CT: {card.anoCtName}</span>
        </div>
      )}

      {card.dueDate && (
        <div className="mt-2">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${
              overdue
                ? 'bg-red-50 text-[#C8102E] border-red-200'
                : 'bg-slate-50 text-[#475569] border-slate-200'
            }`}
          >
            <Calendar className="w-3 h-3" />
            {overdue ? 'Overdue: ' : 'Due: '}
            {new Date(card.dueDate).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>
      )}

      {card.notes && (
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-medium text-[#0072CE]">
          <FileText className="w-3 h-3 shrink-0" />
          <span className="truncate">{card.notes}</span>
        </div>
      )}
    </div>
  );
}
