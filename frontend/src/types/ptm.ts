export type UserRole = 'ADMIN' | 'USER';
export type InstCategory = 'SCHOOL' | 'COLLEGE';
export type CardCategory = 'SCHOOL' | 'COLLEGE' | 'CUSTOM';
export type CardPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type PopulateMode = 'BLANK' | 'SCHOOLS' | 'COLLEGES' | 'ALL';

export interface UserDTO {
  id: string;
  username: string;
  displayName: string;
  fullName: string;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
}

export interface InstitutionDTO {
  id: string;
  instName: string;
  instType: InstCategory;
  anoCtName: string;
  isActive: boolean;
}

export interface BoardSummaryDTO {
  id: string;
  title: string;
  description: string | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: UserDTO;
  totalCards: number;
  doneCards: number;
  inProgressCards: number;
  columns: Array<{
    id: string;
    title: string;
    position: number;
    isDefaultTodo: boolean;
    cardCount: number;
  }>;
}

export interface ColumnDTO {
  id: string;
  title: string;
  position: number;
  isDefaultTodo: boolean;
}

export interface CardDTO {
  id: string;
  columnId: string;
  institutionId: string | null;
  title: string;
  instType: CardCategory;
  anoCtName: string | null;
  notes: string | null;
  dueDate: string | null;
  priority: CardPriority | null;
  position: number;
  updatedAt: string;
}

export interface BoardFullStateDTO {
  id: string;
  title: string;
  description: string | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: UserDTO;
  columns: ColumnDTO[];
  cards: CardDTO[];
}

export interface BulkPopulateResponse {
  addedCount: number;
  skippedDuplicatesCount: number;
  targetColumnTitle: string;
}

export interface SyncInstitutionsResponse {
  total: number;
  schoolsCount: number;
  collegesCount: number;
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
}
