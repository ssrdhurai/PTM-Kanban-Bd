import { useState } from 'react';
import { X, School, GraduationCap, Building2, LayoutGrid, ArrowRight } from 'lucide-react';
import type { PopulateMode } from '../types/ptm';

interface CreateBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: { title: string; description?: string; populateMode: PopulateMode }) => Promise<void>;
  institutionCounts: { schools: number; colleges: number; total: number };
}

export function CreateBoardModal({
  isOpen,
  onClose,
  onCreate,
  institutionCounts,
}: CreateBoardModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [populateMode, setPopulateMode] = useState<PopulateMode>('ALL');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const options: Array<{
    mode: PopulateMode;
    label: string;
    desc: string;
    countLabel: string;
    icon: typeof School;
    accent: string;
  }> = [
    {
      mode: 'SCHOOLS',
      label: 'Populate Schools Only',
      desc: "Auto-fills 'To Be Done' with all 10T Schools & ANOs/CTs.",
      countLabel: `${institutionCounts.schools || 46} Schools`,
      icon: School,
      accent: 'border-[#0369A1] bg-[#E0F2FE]/50',
    },
    {
      mode: 'COLLEGES',
      label: 'Populate Colleges Only',
      desc: "Auto-fills 'To Be Done' with all 10T Colleges & ANOs/CTs.",
      countLabel: `${institutionCounts.colleges || 15} Colleges`,
      icon: GraduationCap,
      accent: 'border-[#B46A28] bg-[#FEF3C7]/50',
    },
    {
      mode: 'ALL',
      label: 'Populate All Institutions',
      desc: "Auto-fills 'To Be Done' with all Schools & Colleges.",
      countLabel: `${institutionCounts.total || 61} Institutions`,
      icon: Building2,
      accent: 'border-[#0072CE] bg-sky-50/70',
    },
    {
      mode: 'BLANK',
      label: 'Blank Kanban Board',
      desc: 'Starts empty with standard columns for custom battalion tasks.',
      countLabel: '0 Pre-filled Cards',
      icon: LayoutGrid,
      accent: 'border-slate-500 bg-slate-50',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a project or board title.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onCreate({
        title: title.trim(),
        description: description.trim() || undefined,
        populateMode,
      });
      setTitle('');
      setDescription('');
      setPopulateMode('ALL');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create board.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden border border-[#D8E0EA]">
        {/* Header */}
        <div className="shrink-0 px-5 sm:px-6 py-3.5 sm:py-4 bg-[#13294B] text-white flex items-center justify-between border-b-2 border-[#B46A28]">
          <div>
            <h2 className="text-base sm:text-lg font-bold">Create New Kanban Board</h2>
            <p className="text-xs text-slate-300">
              Initialize a 10T Battalion workflow board in seconds
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-white/15 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5">
            {/* Step 1: Title */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                1. Project / Board Title <span className="text-[#C8102E]">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder='e.g., "ATC-IV Camp Documentation", "B-Cert Nominal Roll"'
                className="w-full px-3.5 py-2.5 text-sm border border-[#D8E0EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0072CE]"
                autoFocus
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional administrative brief or deadline note..."
                className="w-full mt-2 px-3.5 py-2 text-xs border border-[#D8E0EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0072CE] text-[#475569]"
              />
            </div>

            {/* Step 2: Populate Mode */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-2">
                2. Choose Initialization Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {options.map((opt) => {
                  const Icon = opt.icon;
                  const selected = populateMode === opt.mode;
                  return (
                    <button
                      key={opt.mode}
                      type="button"
                      onClick={() => setPopulateMode(opt.mode)}
                      className={`text-left p-3.5 rounded-lg border-2 transition-all ${
                        selected
                          ? `${opt.accent} shadow-sm`
                          : 'border-[#D8E0EA] hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
                          <Icon className="w-4 h-4 text-[#13294B]" />
                          {opt.label}
                        </span>
                      </div>
                      <p className="text-xs text-[#475569] leading-relaxed">{opt.desc}</p>
                      <div className="mt-2 inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-[#D8E0EA] text-[#13294B]">
                        {opt.countLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Column Preview */}
            <div className="bg-[#F4F6F9] rounded-lg p-3 border border-[#D8E0EA]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-2">
                3. Default Columns (Customizable after creation)
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#13294B]">
                <span className="px-2.5 py-1 rounded bg-white border border-[#D8E0EA]">To Be Done</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="px-2.5 py-1 rounded bg-white border border-[#D8E0EA]">In Progress</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="px-2.5 py-1 rounded bg-white border border-[#D8E0EA]">Done</span>
              </div>
            </div>

            {error && (
              <div className="text-xs font-semibold text-[#C8102E] bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {error}
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="shrink-0 px-4 sm:px-6 py-3.5 bg-slate-50 flex items-center justify-end gap-3 border-t border-[#D8E0EA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-[#475569] hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#0072CE] hover:bg-[#005ca8] text-white shadow-sm transition-colors disabled:opacity-50"
            >
              {submitting ? 'Creating Board...' : 'Create Board'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
