import { useEffect, useState } from 'react';
import {
  Plus,
  MoreVertical,
  Archive,
  ArchiveRestore,
  Trash2,
  FolderKanban,
  Calendar,
  User as UserIcon,
  Pencil,
  LayoutGrid,
  List,
} from 'lucide-react';
import type { BoardSummaryDTO, UserDTO } from '../types/ptm';

interface DashboardProps {
  boards: BoardSummaryDTO[];
  loading: boolean;
  showArchived: boolean;
  onToggleArchived: (archived: boolean) => void;
  currentUser: UserDTO;
  onOpenBoard: (boardId: string) => void;
  onOpenCreateModal: () => void;
  onRenameBoard: (boardId: string, newTitle: string) => Promise<void>;
  onArchiveBoard: (boardId: string, archive: boolean) => Promise<void>;
  onDeleteBoard: (boardId: string) => Promise<void>;
}

const BOARD_CARD_PALETTE = [
  'bg-sky-50/85 border-sky-200/90',
  'bg-amber-50/85 border-amber-200/90',
  'bg-emerald-50/85 border-emerald-200/90',
  'bg-indigo-50/85 border-indigo-200/90',
  'bg-rose-50/80 border-rose-200/90',
  'bg-teal-50/85 border-teal-200/90',
];

export function Dashboard({
  boards,
  loading,
  showArchived,
  onToggleArchived,
  currentUser,
  onOpenBoard,
  onOpenCreateModal,
  onRenameBoard,
  onArchiveBoard,
  onDeleteBoard,
}: DashboardProps) {
  const isAdmin = currentUser.role === 'ADMIN';
  const [menuBoardId, setMenuBoardId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BoardSummaryDTO | null>(null);
  const [renameTarget, setRenameTarget] = useState<BoardSummaryDTO | null>(null);
  const [renameInput, setRenameInput] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [slowLoad, setSlowLoad] = useState(false);

  useEffect(() => {
    if (!loading) {
      setSlowLoad(false);
      return;
    }
    const timer = setTimeout(() => setSlowLoad(true), 2500);
    return () => clearTimeout(timer);
  }, [loading]);

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget || !renameInput.trim()) return;
    await onRenameBoard(renameTarget.id, renameInput.trim());
    setRenameTarget(null);
  };

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Hero / Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-[#D8E0EA]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
              10T Project Boards
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#13294B] text-white">
              {boards.length}
            </span>
          </div>
          <p className="text-sm text-[#475569] mt-1">
            Track Projects
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Card / List View Toggle */}
          <div className="inline-flex rounded-lg border border-[#D8E0EA] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('card')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'card'
                  ? 'bg-[#13294B] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
              title="Card View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#13294B] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>

          {isAdmin && (
            <div className="inline-flex rounded-lg border border-[#D8E0EA] bg-white p-0.5">
              <button
                onClick={() => onToggleArchived(false)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  !showArchived ? 'bg-[#13294B] text-white' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Active
              </button>
              <button
                onClick={() => onToggleArchived(true)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  showArchived ? 'bg-[#13294B] text-white' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Archived
              </button>
            </div>
          )}

          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0072CE] hover:bg-[#005ca8] text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create New Kanban Board
          </button>
        </div>
      </div>

      {/* Board Grid */}
      {loading ? (
        <div className="py-16 text-center space-y-2">
          <div className="text-sm font-medium text-[#475569]">
            Loading 10T Battalion boards...
          </div>
          {slowLoad && (
            <div className="text-xs text-[#B46A28] font-medium">
              Waking up the 10T server — first load after idle may take ~30 seconds.
            </div>
          )}
        </div>
      ) : boards.length === 0 ? (
        <div className="bg-white border border-dashed border-[#D8E0EA] rounded-xl p-12 text-center max-w-lg mx-auto my-8">
          <FolderKanban className="w-10 h-10 text-[#0072CE] mx-auto mb-3" />
          <h3 className="text-base font-bold text-[#0F172A]">
            {showArchived ? 'No Archived Boards' : 'No Active Project Boards Yet'}
          </h3>
          <p className="text-sm text-[#475569] mt-1 mb-5">
            {showArchived
              ? 'Completed boards archived by an Admin will appear here.'
              : 'Create your first Kanban board and auto-populate Schools, Colleges, or All Institutions with one click.'}
          </p>
          {!showArchived && (
            <button
              onClick={onOpenCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0072CE] hover:bg-[#005ca8] text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              Create New Kanban Board
            </button>
          )}
        </div>
      ) : viewMode === 'list' ? (
        <div className="bg-white rounded-xl border border-[#D8E0EA] shadow-xs overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D8E0EA] bg-[#F4F6F9] text-[11px] uppercase tracking-wider text-[#475569]">
                <th className="py-3 px-4 font-bold">Project Board</th>
                <th className="py-3 px-4 font-bold">Stages</th>
                <th className="py-3 px-4 font-bold w-48">Progress</th>
                <th className="py-3 px-4 font-bold">Created</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {boards.map((board, index) => {
                const donePct =
                  board.totalCards > 0
                    ? Math.round((board.doneCards / board.totalCards) * 100)
                    : 0;
                const inProgPct =
                  board.totalCards > 0
                    ? Math.round((board.inProgressCards / board.totalCards) * 100)
                    : 0;
                const dotColor = BOARD_CARD_PALETTE[index % BOARD_CARD_PALETTE.length].split(' ')[0];

                return (
                  <tr
                    key={board.id}
                    onClick={() => onOpenBoard(board.id)}
                    className="hover:bg-sky-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-3 h-3 rounded-full border border-slate-300 shrink-0 ${dotColor}`}
                        />
                        <div>
                          <div className="font-bold text-[#0F172A] hover:text-[#0072CE]">
                            {board.title}
                          </div>
                          {board.description && (
                            <div className="text-xs text-[#475569] line-clamp-1">
                              {board.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {board.columns.map((col) => (
                          <span
                            key={col.id}
                            className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F4F6F9] text-[#475569] border border-[#D8E0EA]"
                          >
                            {col.title}: <strong className="text-[#0F172A]">{col.cardCount}</strong>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                        <span className="text-[#475569]">
                          {board.doneCards}/{board.totalCards} Done
                        </span>
                        <span className="text-[#13294B] tabular-nums">{donePct}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#E9EEF5] rounded-full overflow-hidden flex">
                        <div
                          className="bg-emerald-600 h-full transition-all"
                          style={{ width: `${donePct}%` }}
                        />
                        <div
                          className="bg-[#0072CE] h-full transition-all"
                          style={{ width: `${inProgPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#475569] whitespace-nowrap">
                      <div>{board.createdBy.role === 'ADMIN' ? 'Admin' : 'Staff User'}</div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(board.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    </td>
                    <td
                      className="py-3.5 px-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => {
                            setRenameTarget(board);
                            setRenameInput(board.title);
                          }}
                          className="p-1.5 rounded text-slate-500 hover:text-[#0072CE] hover:bg-sky-50"
                          title="Rename Board"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => onArchiveBoard(board.id, !board.isArchived)}
                            className="p-1.5 rounded text-slate-500 hover:text-[#13294B] hover:bg-slate-100"
                            title={board.isArchived ? 'Restore Board' : 'Archive Board'}
                          >
                            {board.isArchived ? (
                              <ArchiveRestore className="w-3.5 h-3.5" />
                            ) : (
                              <Archive className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                        <button
                          onClick={() => setDeleteTarget(board)}
                          className="p-1.5 rounded text-slate-500 hover:text-[#C8102E] hover:bg-red-50"
                          title="Delete Board"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {boards.map((board, index) => {
            const donePct =
              board.totalCards > 0 ? Math.round((board.doneCards / board.totalCards) * 100) : 0;
            const inProgPct =
              board.totalCards > 0
                ? Math.round((board.inProgressCards / board.totalCards) * 100)
                : 0;
            const cardTone = BOARD_CARD_PALETTE[index % BOARD_CARD_PALETTE.length];

            return (
              <div
                key={board.id}
                onClick={() => onOpenBoard(board.id)}
                className={`group relative rounded-xl border hover:border-[#0072CE] hover:shadow-md transition-all p-5 cursor-pointer flex flex-col justify-between ${cardTone}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#0072CE] transition-colors line-clamp-2">
                      {board.title}
                    </h3>

                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() =>
                          setMenuBoardId(menuBoardId === board.id ? null : board.id)
                        }
                        className="p-1 rounded-md text-slate-400 hover:text-[#0F172A] hover:bg-slate-100"
                        aria-label="Board options"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {menuBoardId === board.id && (
                        <div className="absolute right-0 mt-1 w-44 bg-white rounded-lg shadow-xl border border-[#D8E0EA] py-1 z-20 text-xs font-medium">
                          <button
                            onClick={() => {
                              setMenuBoardId(null);
                              setRenameTarget(board);
                              setRenameInput(board.title);
                            }}
                            className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-slate-50 text-[#0F172A]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Rename Board
                          </button>

                          {isAdmin && (
                            <button
                              onClick={() => {
                                setMenuBoardId(null);
                                onArchiveBoard(board.id, !board.isArchived);
                              }}
                              className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-slate-50 text-[#0F172A]"
                            >
                              {board.isArchived ? (
                                <>
                                  <ArchiveRestore className="w-3.5 h-3.5" />
                                  Restore Board
                                </>
                              ) : (
                                <>
                                  <Archive className="w-3.5 h-3.5" />
                                  Archive Board
                                </>
                              )}
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setMenuBoardId(null);
                              setDeleteTarget(board);
                            }}
                            className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-red-50 text-[#C8102E]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Board
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {board.description && (
                    <p className="text-xs text-[#475569] mt-1.5 line-clamp-2">
                      {board.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 space-y-3">
                  {/* Column summary pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {board.columns.map((col) => (
                      <span
                        key={col.id}
                        className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/85 text-[#475569] border border-[#D8E0EA]"
                      >
                        {col.title}: <strong className="text-[#0F172A]">{col.cardCount}</strong>
                      </span>
                    ))}
                  </div>

                  {/* Progress bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold mb-1">
                      <span className="text-[#475569]">
                        {board.doneCards} of {board.totalCards} Done
                      </span>
                      <span className="text-[#13294B] tabular-nums">{donePct}%</span>
                    </div>
                    <div className="h-2 w-full bg-[#E9EEF5] rounded-full overflow-hidden flex">
                      <div
                        className="bg-emerald-600 h-full transition-all"
                        style={{ width: `${donePct}%` }}
                      />
                      <div
                        className="bg-[#0072CE] h-full transition-all"
                        style={{ width: `${inProgPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Footer metadata */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#475569]">
                    <span className="inline-flex items-center gap-1">
                      <UserIcon className="w-3 h-3" />
                      {board.createdBy.role === 'ADMIN' ? 'Admin' : 'Staff User'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(board.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rename Board Modal */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleRenameSubmit}
            className="bg-white rounded-xl shadow-xl w-full max-w-md p-5 border border-[#D8E0EA]"
          >
            <h3 className="text-base font-bold text-[#0F172A] mb-3">Rename Project Board</h3>
            <input
              type="text"
              value={renameInput}
              onChange={(e) => setRenameInput(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D8E0EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0072CE]"
              autoFocus
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="px-3.5 py-1.5 text-sm font-semibold text-[#475569] hover:bg-slate-100 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-sm font-semibold bg-[#13294B] text-white rounded-md hover:bg-[#1e3d6f]"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal (Admin Only) */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 border border-[#D8E0EA]">
            <h3 className="text-base font-bold text-[#C8102E]">Permanently Delete Board?</h3>
            <p className="text-sm text-[#475569] mt-2">
              Are you sure you want to delete <strong>{deleteTarget.title}</strong>? All columns and{' '}
              <strong>{deleteTarget.totalCards}</strong> task cards inside this board will be permanently removed.
            </p>
            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-1.5 text-sm font-semibold text-[#475569] hover:bg-slate-100 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await onDeleteBoard(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-1.5 text-sm font-semibold bg-[#C8102E] text-white rounded-md hover:bg-red-700"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
