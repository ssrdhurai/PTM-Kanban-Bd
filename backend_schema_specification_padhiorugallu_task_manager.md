# Backend Schema & Database Specification

**Project Name:** PadhiOrugallu Task Manager (PTM)

**Organization:** 10 Telangana Battalion (10T) NCC, Warangal

**Platform:** Antigravity Environment

**Reference Documents:** `PRD_PadhiOrugallu_Task_Manager.md`, `TRD_PadhiOrugallu_Task_Manager.md`, `Project_Flow_PadhiOrugallu_Task_Manager.md`

**Document Version:** 1.0

**Date:** December 3, 2026

## 1. Entity-Relationship Overview

The backend database schema is structured around five core entities that manage role-based users, master 10T Battalion institutions (`Inst Data.xlsx`), project Kanban boards, dynamic workflow columns, and institutional/custom task cards.

```
+----------------+       +--------------------+
|     users      |       |    institutions    |
+----------------+       +--------------------+
| id (PK)        |       | id (PK)            |
| username       |       | inst_name (UNIQUE) |
| role           |       | inst_type          |
+-------+--------+       | ano_ct_name        |
        |                +---------+----------+
        | 1:N                      | 1:N (Optional Reference)
        ▼                          ▼
+----------------+       +--------------------+       +--------------------+
|     boards     | 1:N   |      columns       | 1:N   |       cards        |
+----------------+------►+--------------------+------►+--------------------+
| id (PK)        |       | id (PK)            |       | id (PK)            |
| title          |       | board_id (FK)      |       | board_id (FK)      |
| created_by(FK) |       | title              |       | column_id (FK)     |
| is_archived    |       | position           |       | institution_id(FK) |
+----------------+       | is_default_todo    |       | title              |
                         +--------------------+       | inst_type          |
                                                      | ano_ct_name        |
                                                      | notes              |
                                                      | position           |
                                                      +--------------------+

```

## 2. Relational Database Schema (PostgreSQL / SQLite DDL)

This SQL schema can be executed directly in the Antigravity relational persistence layer.

```sql
-- ============================================================================
-- 1. ENUM TYPES (For PostgreSQL; use CHECK constraints if running SQLite)
-- ============================================================================
CREATE TYPE user_role AS ENUM ('ADMIN', 'USER');
CREATE TYPE institution_category AS ENUM ('SCHOOL', 'COLLEGE');
CREATE TYPE card_category AS ENUM ('SCHOOL', 'COLLEGE', 'CUSTOM');

-- ============================================================================
-- 2. USERS TABLE (Role-Based Access Control for 10T Battalion Staff)
-- ============================================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(150) NOT NULL,
    role user_role NOT NULL DEFAULT 'USER',
    pin_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 3. INSTITUTIONS TABLE (Master Roster synced from Inst Data.xlsx)
-- ============================================================================
CREATE TABLE institutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inst_name VARCHAR(255) NOT NULL UNIQUE,
    inst_type institution_category NOT NULL,
    ano_ct_name VARCHAR(200) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_institutions_type ON institutions(inst_type) WHERE is_active = TRUE;

-- ============================================================================
-- 4. BOARDS TABLE (Kanban Projects for 10T Battalion)
-- ============================================================================
CREATE TABLE boards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_boards_active ON boards(is_archived, created_at DESC);

-- ============================================================================
-- 5. COLUMNS TABLE (Customizable Kanban Stages per Board)
-- ============================================================================
CREATE TABLE columns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    board_id UUID NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    position DOUBLE PRECISION NOT NULL,
    is_default_todo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_columns_board_position ON columns(board_id, position ASC);

-- ============================================================================
-- 6. CARDS TABLE (Institutional & Custom Task Cards)
-- ============================================================================
CREATE TABLE cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    board_id UUID NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    column_id UUID NOT NULL REFERENCES columns(id) ON DELETE CASCADE,
    institution_id UUID REFERENCES institutions(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    inst_type card_category NOT NULL DEFAULT 'CUSTOM',
    ano_ct_name VARCHAR(200),
    notes TEXT,
    position DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Prevent duplicate population of the same institution on the same board
    CONSTRAINT uq_board_institution UNIQUE (board_id, institution_id)
);

CREATE INDEX idx_cards_board_column_pos ON cards(board_id, column_id, position ASC);
CREATE INDEX idx_cards_inst_type ON cards(board_id, inst_type);

```

## 3. ORM Schema Definition (Prisma Format)

If the Antigravity project utilizes **Prisma ORM** with Node.js/TypeScript, use the following `schema.prisma` definition:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql" // Or "sqlite" for lightweight local deployment
  url      = env("DATABASE_URL")
}

enum UserRole {
  ADMIN
  USER
}

enum InstitutionCategory {
  SCHOOL
  COLLEGE
}

enum CardCategory {
  SCHOOL
  COLLEGE
  CUSTOM
}

model User {
  id          String   @id @default(uuid())
  username    String   @unique
  displayName String   @map("display_name")
  role        UserRole @default(USER)
  pinHash     String   @map("pin_hash")
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")
  boards      Board[]

  @@map("users")
}

model Institution {
  id        String              @id @default(uuid())
  instName  String              @unique @map("inst_name")
  instType  InstitutionCategory @map("inst_type")
  anoCtName String              @map("ano_ct_name")
  isActive  Boolean             @default(true) @map("is_active")
  createdAt DateTime            @default(now()) @map("created_at")
  updatedAt DateTime            @updatedAt @map("updated_at")
  cards     Card[]

  @@index([instType, isActive])
  @@map("institutions")
}

model Board {
  id          String   @id @default(uuid())
  title       String
  description String?
  createdById String   @map("created_by")
  createdBy   User     @relation(fields: [createdById], references: [id])
  isArchived  Boolean  @default(false) @map("is_archived")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  columns     Column[]
  cards       Card[]

  @@index([isArchived, createdAt(sort: Desc)])
  @@map("boards")
}

model Column {
  id            String   @id @default(uuid())
  boardId       String   @map("board_id")
  board         Board    @relation(fields: [boardId], references: [id], onDelete: Cascade)
  title         String
  position      Float
  isDefaultTodo Boolean  @default(false) @map("is_default_todo")
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")
  cards         Card[]

  @@index([boardId, position])
  @@map("columns")
}

model Card {
  id            String       @id @default(uuid())
  boardId       String       @map("board_id")
  board         Board        @relation(fields: [boardId], references: [id], onDelete: Cascade)
  columnId      String       @map("column_id")
  column        Column       @relation(fields: [columnId], references: [id], onDelete: Cascade)
  institutionId String?      @map("institution_id")
  institution   Institution? @relation(fields: [institutionId], references: [id], onDelete: SetNull)
  title         String
  instType      CardCategory @default(CUSTOM) @map("inst_type")
  anoCtName     String?      @map("ano_ct_name")
  notes         String?
  position      Float
  createdAt     DateTime     @default(now()) @map("created_at")
  updatedAt     DateTime     @updatedAt @map("updated_at")

  @@unique([boardId, institutionId])
  @@index([boardId, columnId, position])
  @@map("cards")
}

```

## 4. Shared TypeScript DTOs & API Payloads

To guarantee strict type safety between the Antigravity frontend and backend services, define the following shared interfaces:

```typescript
export type UserRole = 'ADMIN' | 'USER';
export type InstCategory = 'SCHOOL' | 'COLLEGE';
export type CardCategory = 'SCHOOL' | 'COLLEGE' | 'CUSTOM';
export type PopulateMode = 'BLANK' | 'SCHOOLS' | 'COLLEGES' | 'ALL';

export interface InstitutionDTO {
  id: string;
  instName: string;
  instType: InstCategory;
  anoCtName: string;
  isActive: boolean;
}

export interface CreateBoardRequest {
  title: string;
  description?: string;
  populateMode: PopulateMode;
}

export interface BulkPopulateRequest {
  populateMode: Exclude<PopulateMode, 'BLANK'>; // 'SCHOOLS' | 'COLLEGES' | 'ALL'
  targetColumnId?: string; // Defaults to the board's `is_default_todo` column
}

export interface BulkPopulateResponse {
  addedCount: number;
  skippedDuplicatesCount: number;
  targetColumnTitle: string;
}

export interface MoveCardRequest {
  targetColumnId: string;
  newPosition: number;
}

export interface BoardFullStateDTO {
  id: string;
  title: string;
  description: string | null;
  isArchived: boolean;
  columns: Array<{
    id: string;
    title: string;
    position: number;
    isDefaultTodo: boolean;
  }>;
  cards: Array<{
    id: string;
    columnId: string;
    institutionId: string | null;
    title: string;
    instType: CardCategory;
    anoCtName: string | null;
    notes: string | null;
    position: number;
    updatedAt: string;
  }>;
}

```

## 5. Key Schema Design Decisions

1. **Snapshot + Reference Pattern on `cards`:**

   * Each card stores a foreign key (`institution_id`) **and** snapshots `title`, `inst_type`, and `ano_ct_name`.

   * *Why:* Historical boards (e.g., last year's camp nominal rolls) retain accurate records of who the ANO/CT was at that time, even if a teacher transfers later and `Inst Data.xlsx` is updated.

2. **Unique Constraint `(board_id, institution_id)`:**

   * Enforces at the database level that clicking `+ Schools`, `+ Colleges`, or `+ All Insts` multiple times on the same board will safely skip already-added institutions (`ON CONFLICT DO NOTHING`) rather than creating duplicate cards.

3. **Double-Precision Floating Point `position`:**

   * Used on both `columns` and `cards` to support $O(1)$ fractional reordering during drag-and-drop operations without locking or re-indexing sibling rows.