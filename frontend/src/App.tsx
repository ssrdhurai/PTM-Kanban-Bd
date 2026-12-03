import { useCallback, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from './api/client';
import type { BoardFullStateDTO, BoardSummaryDTO, PopulateMode, UserDTO } from './types/ptm';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { KanbanBoard } from './components/KanbanBoard';
import { CreateBoardModal } from './components/CreateBoardModal';
import { MasterDataDrawer } from './components/MasterDataDrawer';
import { LoginPage } from './components/LoginPage';
import { ToastContainer, type ToastItem } from './components/Toast';

export function App() {
  const [currentUser, setCurrentUser] = useState<UserDTO | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [boards, setBoards] = useState<BoardSummaryDTO[]>([]);
  const [loadingBoards, setLoadingBoards] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [activeBoard, setActiveBoard] = useState<BoardFullStateDTO | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [adminDrawerOpen, setAdminDrawerOpen] = useState(false);
  const [instCounts, setInstCounts] = useState({ schools: 46, colleges: 15, total: 61 });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((type: ToastItem['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const loadBoards = useCallback(
    async (archived = showArchived) => {
      if (!currentUser) return;
      setLoadingBoards(true);
      try {
        const data = await api.getBoards(archived);
        setBoards(data);
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Failed to load boards');
      } finally {
        setLoadingBoards(false);
      }
    },
    [currentUser, showArchived, notify]
  );

  const loadInstitutionCounts = useCallback(async () => {
    if (!currentUser) return;
    try {
      const list = await api.getInstitutions();
      const schools = list.filter((i) => i.instType === 'SCHOOL').length;
      const colleges = list.filter((i) => i.instType === 'COLLEGE').length;
      setInstCounts({ schools, colleges, total: list.length });
    } catch {
      // Keep fallback counts
    }
  }, [currentUser]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    api
      .getMe()
      .then((user) => {
        setCurrentUser(user);
      })
      .catch(() => {
        setStoredToken(null);
      })
      .finally(() => {
        setCheckingAuth(false);
      });
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadBoards(showArchived);
      loadInstitutionCounts();
    }
  }, [currentUser, showArchived, loadBoards, loadInstitutionCounts]);

  const handleLoginSuccess = (token: string, user: UserDTO) => {
    setStoredToken(token);
    setCurrentUser(user);
    setActiveBoard(null);
    setShowArchived(false);
    notify('success', `Welcome, ${user.fullName || user.displayName}!`);
  };

  const handleLogout = () => {
    setStoredToken(null);
    setCurrentUser(null);
    setActiveBoard(null);
    setBoards([]);
    setAdminDrawerOpen(false);
  };

  const handleOpenBoard = async (boardId: string) => {
    try {
      const full = await api.getBoard(boardId);
      setActiveBoard(full);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to open board');
    }
  };

  const handleCreateBoard = async (payload: {
    title: string;
    description?: string;
    populateMode: PopulateMode;
  }) => {
    const created = await api.createBoard(payload);
    await loadBoards(false);
    setShowArchived(false);
    const full = await api.getBoard(created.id);
    setActiveBoard(full);
    notify(
      'success',
      created.addedCount > 0
        ? `Created "${created.title}" with ${created.addedCount} institutions in 'To Be Done'.`
        : `Created blank board "${created.title}".`
    );
  };

  const handleRenameBoard = async (boardId: string, newTitle: string) => {
    try {
      await api.updateBoard(boardId, { title: newTitle });
      await loadBoards(showArchived);
      notify('success', `Board renamed to "${newTitle}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to rename board');
    }
  };

  const handleArchiveBoard = async (boardId: string, archive: boolean) => {
    try {
      await api.updateBoard(boardId, { isArchived: archive });
      await loadBoards(showArchived);
      notify('info', archive ? 'Board archived.' : 'Board restored to active.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update board');
    }
  };

  const handleDeleteBoard = async (boardId: string) => {
    try {
      await api.deleteBoard(boardId);
      await loadBoards(showArchived);
      notify('info', 'Board permanently deleted.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete board');
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#13294B] text-white flex items-center justify-center text-sm font-semibold">
        Verifying 10T Battalion session...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <LoginPage onLoginSuccess={handleLoginSuccess} />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        onGoHome={() => {
          setActiveBoard(null);
          loadBoards(showArchived);
        }}
        onOpenAdminPanel={() => setAdminDrawerOpen(true)}
        isOnBoard={activeBoard !== null}
      />

      {activeBoard ? (
        <KanbanBoard
          board={activeBoard}
          onBack={() => {
            setActiveBoard(null);
            loadBoards(showArchived);
          }}
          onRefreshBoard={async () => {
            const refreshed = await api.getBoard(activeBoard.id);
            setActiveBoard(refreshed);
          }}
          onBoardChange={(updated) => setActiveBoard(updated)}
          onNotify={notify}
        />
      ) : (
        <Dashboard
          boards={boards}
          loading={loadingBoards}
          showArchived={showArchived}
          onToggleArchived={setShowArchived}
          currentUser={currentUser}
          onOpenBoard={handleOpenBoard}
          onOpenCreateModal={() => {
            loadInstitutionCounts();
            setCreateModalOpen(true);
          }}
          onRenameBoard={handleRenameBoard}
          onArchiveBoard={handleArchiveBoard}
          onDeleteBoard={handleDeleteBoard}
        />
      )}

      <CreateBoardModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateBoard}
        institutionCounts={instCounts}
      />

      <MasterDataDrawer
        isOpen={adminDrawerOpen}
        currentUser={currentUser}
        onClose={() => {
          setAdminDrawerOpen(false);
          loadInstitutionCounts();
        }}
        onNotify={notify}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}

export default App;
