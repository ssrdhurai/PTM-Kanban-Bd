import type {
  BoardFullStateDTO,
  BoardSummaryDTO,
  BulkPopulateResponse,
  CardDTO,
  CardPriority,
  ColumnDTO,
  InstitutionDTO,
  PopulateMode,
  SyncInstitutionsResponse,
  UserDTO,
  UserRole,
} from '../types/ptm';

const TOKEN_STORAGE_KEY = 'ptm_jwt_token';
const USER_STORAGE_KEY = 'ptm_cached_user';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function getStoredUser(): UserDTO | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserDTO) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: UserDTO | null) {
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
}

export function wakeBackend(): void {
  fetch('/api/health').catch(() => {});
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getStoredToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  login: (username: string, password: string) =>
    request<{ token: string; user: UserDTO }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  getMe: () => request<UserDTO>('/api/auth/me'),

  // Admin User Management
  getUsers: () => request<UserDTO[]>('/api/users'),
  createUser: (payload: {
    username: string;
    fullName: string;
    password: string;
    role: UserRole;
  }) =>
    request<UserDTO>('/api/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateUser: (
    id: string,
    payload: { fullName?: string; role?: UserRole; isActive?: boolean; password?: string }
  ) =>
    request<UserDTO>(`/api/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteUser: (id: string) =>
    request<{ deleted: boolean; deactivated?: boolean; id: string }>(`/api/users/${id}`, {
      method: 'DELETE',
    }),

  // Master Data Institutions
  getInstitutions: () => request<InstitutionDTO[]>('/api/institutions'),
  createInstitution: (payload: {
    instName: string;
    anoCtName: string;
    instType: 'SCHOOL' | 'COLLEGE';
  }) =>
    request<InstitutionDTO>('/api/institutions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateInstitution: (
    id: string,
    payload: { instName?: string; anoCtName?: string; instType?: 'SCHOOL' | 'COLLEGE' }
  ) =>
    request<InstitutionDTO>(`/api/institutions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteInstitution: (id: string) =>
    request<{ deleted: boolean; id: string; linkedCardsPreserved: number }>(
      `/api/institutions/${id}`,
      { method: 'DELETE' }
    ),
  syncInstitutions: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<SyncInstitutionsResponse>('/api/institutions/sync', {
      method: 'POST',
      body: formData,
    });
  },

  // Boards
  getBoards: (archived = false) =>
    request<BoardSummaryDTO[]>(`/api/boards?archived=${archived ? 'true' : 'false'}`),
  createBoard: (payload: { title: string; description?: string; populateMode: PopulateMode }) =>
    request<{ id: string; title: string; addedCount: number }>('/api/boards', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getBoard: (id: string) => request<BoardFullStateDTO>(`/api/boards/${id}`),
  updateBoard: (
    id: string,
    payload: { title?: string; description?: string | null; isArchived?: boolean }
  ) =>
    request<BoardSummaryDTO>(`/api/boards/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteBoard: (id: string) =>
    request<{ deleted: boolean; id: string }>(`/api/boards/${id}`, { method: 'DELETE' }),

  populateBoard: (
    boardId: string,
    populateMode: Exclude<PopulateMode, 'BLANK'>,
    targetColumnId?: string
  ) =>
    request<BulkPopulateResponse>(`/api/boards/${boardId}/populate`, {
      method: 'POST',
      body: JSON.stringify({ populateMode, targetColumnId }),
    }),

  addColumn: (boardId: string, title: string) =>
    request<ColumnDTO>(`/api/boards/${boardId}/columns`, {
      method: 'POST',
      body: JSON.stringify({ title }),
    }),
  updateColumn: (columnId: string, payload: { title?: string; position?: number }) =>
    request<ColumnDTO>(`/api/columns/${columnId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteColumn: (columnId: string, force = false) =>
    request<{ deleted: boolean; id: string }>(
      `/api/columns/${columnId}${force ? '?force=true' : ''}`,
      { method: 'DELETE' }
    ),

  addCard: (
    boardId: string,
    payload: {
      columnId?: string;
      title: string;
      anoCtName?: string;
      notes?: string;
      dueDate?: string | null;
      priority?: CardPriority | null;
    }
  ) =>
    request<CardDTO>(`/api/boards/${boardId}/cards`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateCard: (
    cardId: string,
    payload: {
      title?: string;
      anoCtName?: string | null;
      notes?: string | null;
      columnId?: string;
      position?: number;
      dueDate?: string | null;
      priority?: CardPriority | null;
    }
  ) =>
    request<CardDTO>(`/api/cards/${cardId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  moveCard: (cardId: string, targetColumnId: string, newPosition: number) =>
    request<CardDTO>(`/api/cards/${cardId}/move`, {
      method: 'PATCH',
      body: JSON.stringify({ targetColumnId, newPosition }),
    }),
  deleteCard: (cardId: string) =>
    request<{ deleted: boolean; id: string }>(`/api/cards/${cardId}`, { method: 'DELETE' }),
};
