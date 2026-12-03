# Technical Requirements Document (TRD)

**Project Name:** PadhiOrugallu Task Manager (PTM)

**Target Organization:** 10 Telangana Battalion (10T) NCC, Warangal

**Platform / Environment:** Antigravity

**Reference Document:** `PRD_PadhiOrugallu_Task_Manager.md` (v1.0)

**Document Version:** 1.0

**Date:** December 3, 2026

## 1. System Architecture Overview

The **PadhiOrugallu Task Manager (PTM)** is designed as a modular, state-driven web application running within the **Antigravity** environment. It follows a client-server architecture with persistent relational/document storage, optimistic UI updates for drag-and-drop Kanban interactions, and a built-in client/server spreadsheet parser for `Inst Data.xlsx`.

### 1.1 High-Level Components

1. **Frontend Client (UI Layer):** Responsive Single-Page Application (SPA) handling board rendering, drag-and-drop state, inline editing, search/filtering, and modal workflows.

2. **Application Service / API Layer:** Handles authentication/role checks (`Admin` vs. `Standard User`), board initialization logic, bulk card generation, and Excel ingestion validation.

3. **Persistence Layer (Database):** Stores master institutional records, board configurations, column definitions (with sort order), and task cards.

4. **Static Asset Storage:** Hosts the official 10T emblem (`10T Logo 3d.jpeg`) and uploaded Excel snapshots.

## 2. Technology Stack Recommendations (Antigravity Environment)

* **Frontend Framework:** React (TypeScript) with Tailwind CSS for rapid, responsive UI styling.

* **Drag-and-Drop Engine:** `@dnd-kit/core` and `@dnd-kit/sortable` (lightweight, accessible, supports multi-column Kanban sorting and fractional indexing).

* **Spreadsheet Parsing:** `SheetJS (xlsx)` library to parse `Inst Data.xlsx` directly in the browser or server runtime without external dependencies.

* **Icons & UI Primitives:** `lucide-react` for clean administrative iconography.

* **Backend & Database:** Antigravity native persistence layer (PostgreSQL / SQLite / Document Store via Antigravity SDK/API).

## 3. Database Schema & Data Models

To support dynamic columns, custom ordering, and bulk institutional population without data duplication issues, the database will use four core entities:

### 3.1 `institutions` (Master Data Table)

Seeded from `Inst Data.xlsx`. Serves as the single source of truth for 10T Battalion units.

| Field Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID / String | Primary Key | Unique identifier for the institution. |
| `inst_name` | String | Not Null, Unique | Name of the School or College. |
| `inst_type` | Enum | `'SCHOOL' \| 'COLLEGE'` | Normalized category parsed from Excel. |
| `ano_ct_name` | String | Not Null | Name and rank/designation of the ANO or CT. |
| `is_active` | Boolean | Default: `true` | Soft-delete flag if an institution leaves 10T Bn. |
| `updated_at` | Timestamp | Auto-update | Last sync timestamp from Excel upload. |

### 3.2 `boards`

Represents an individual project or task tracker for 10T Battalion.

| Field Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID / String | Primary Key | Unique board identifier. |
| `title` | String | Not Null | Project title (e.g., *"ATC-IV Documentation"*). |
| `description` | Text | Nullable | Optional administrative brief or deadline note. |
| `created_by` | String | Not Null | User ID/Role of creator. |
| `is_archived` | Boolean | Default: `false` | Separates active boards from completed ones. |
| `created_at` | Timestamp | Default: `now()` | Board creation timestamp. |

### 3.3 `columns`

Represents vertical stages within a specific Kanban board.

| Field Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID / String | Primary Key | Unique column identifier. |
| `board_id` | UUID / String | Foreign Key (`boards.id`) | Cascade delete when board is deleted. |
| `title` | String | Not Null | Column heading (`To Be Done`, `In Progress`, `Done`, etc.). |
| `position` | Float / Integer | Not Null | Determines left-to-right column order. |
| `is_default_todo` | Boolean | Default: `false` | Marks the target column for bulk-populate actions. |

### 3.4 `cards`

Represents individual task items inside a column.

| Field Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID / String | Primary Key | Unique card identifier. |
| `board_id` | UUID / String | Foreign Key (`boards.id`) | Indexed for fast board-level queries. |
| `column_id` | UUID / String | Foreign Key (`columns.id`) | Current status column of the task. |
| `institution_id` | UUID / String | Foreign Key (`institutions.id`), Nullable | Null if it is a manually created custom card. |
| `title` | String | Not Null | Institution Name (or custom task title). |
| `inst_type` | Enum | `'SCHOOL' \| 'COLLEGE' \| 'CUSTOM'` | Stored for fast filtering and badge rendering. |
| `ano_ct_name` | String | Nullable | Snapshot of the ANO/CT name at time of creation. |
| `notes` | Text | Nullable | Remarks, submission dates, or follow-up logs. |
| `position` | Float | Not Null | Fractional index for vertical drag-and-drop ordering. |
| `created_at` | Timestamp | Default: `now()` | Card creation timestamp. |

## 4. Core Functional Workflows & Logic

### 4.1 Excel Ingestion & Normalization Pipeline (`Inst Data.xlsx`)

1. **File Parsing:** When an Admin uploads `Inst Data.xlsx` (or during initial DB seeding), the parser reads the first active worksheet.

2. **Header Mapping:** Automatically maps columns case-insensitively (e.g., matching `"Institution"`, `"Name of Institution"` $\rightarrow$ `inst_name`; `"Type"`, `"Category"` $\rightarrow$ `inst_type`; `"ANO/CT"`, `"Name of ANO/CT"` $\rightarrow$ `ano_ct_name`).

3. **Data Sanitization:**

   * Trim leading/trailing whitespace from all strings.

   * Normalize `inst_type` values (`"School"`, `"SCHOOL"`, `"High School"` $\rightarrow$ `'SCHOOL'`; `"College"`, `"Junior College"`, `"Degree College"` $\rightarrow$ `'COLLEGE'`).

   * Skip empty rows and validate that `inst_name` is present.

4. **Upsert Strategy:** Match existing records by `inst_name`. Update `ano_ct_name` and `inst_type` if changed, insert new institutions, and return a summary count (e.g., *"Synced: 42 Schools, 28 Colleges"*).

### 4.2 Board Creation & Bulk Population Engine

When `POST /api/boards` is triggered with `{ title, populateMode }` where `populateMode` $\in$ `['BLANK', 'SCHOOLS', 'COLLEGES', 'ALL']`:

1. **Transaction Start:** Execute inside a single database transaction to ensure atomicity.

2. **Create Board:** Insert record into `boards`.

3. **Initialize Default Columns:** Insert three records into `columns`:

   * `{ title: "To Be Done", position: 1000, is_default_todo: true }`

   * `{ title: "In Progress", position: 2000, is_default_todo: false }`

   * `{ title: "Done", position: 3000, is_default_todo: false }`

4. **Bulk Card Generation (if `populateMode !== 'BLANK'`):**

   * Query `institutions` where `is_active = true` and filter by `inst_type` if `'SCHOOLS'` or `'COLLEGES'`.

   * Map each matching institution to a `cards` payload linked to the `To Be Done` column ID, assigning sequential `position` values (`1000, 2000, 3000...`).

   * Perform a single bulk `INSERT` into `cards`.

5. **Duplicate Prevention (In-Board Bulk Append):**

   * If a user clicks `+ Schools`, `+ Colleges`, or `+ All Insts` inside an *existing* board, the backend checks existing `institution_id` values on that `board_id` and only inserts missing institutions into the leftmost/target column, notifying the user how many new cards were added vs. skipped.

### 4.3 Drag-and-Drop & Position Indexing

* **Fractional Indexing:** To avoid rewriting the `position` of every card in a column upon a single drag-and-drop action, calculate the new card position as the midpoint between its new neighbors:
  $$\text{position}_{\text{new}} = \frac{\text{position}_{\text{prev}} + \text{position}_{\text{next}}}{2}$$

* If moved to the top of a column: $\text{position}_{\text{new}} = \frac{\text{position}_{\text{first}}}{2}$.

* If moved to the bottom of a column: $\text{position}_{\text{new}} = \text{position}_{\text{last}} + 1000$.

* **Optimistic UI:** Update the React state immediately on `onDragEnd`, then dispatch an asynchronous `PATCH /api/cards/:id/move` request. Roll back and show an error toast only if the API call fails.

## 5. API Specification

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/boards` | All | List all active boards with card count summaries per column. |
| `POST` | `/api/boards` | All | Create a new board and optionally bulk-populate cards. |
| `GET` | `/api/boards/:id` | All | Fetch full board details, ordered columns, and all cards. |
| `PATCH` | `/api/boards/:id` | Admin/Creator | Rename board or toggle archive status. |
| `DELETE` | `/api/boards/:id` | Admin | Permanently delete a board and its columns/cards. |
| `POST` | `/api/boards/:id/populate` | All | Bulk-append `SCHOOLS`, `COLLEGES`, or `ALL` to existing board. |
| `POST` | `/api/boards/:id/columns` | All | Add a new custom column to a board. |
| `PATCH` | `/api/columns/:id` | All | Rename column heading or update horizontal `position`. |
| `DELETE` | `/api/columns/:id` | All | Delete a column (requires column to be empty or confirms card deletion). |
| `POST` | `/api/boards/:id/cards` | All | Manually create a custom card in a specified column. |
| `PATCH` | `/api/cards/:id` | All | Update card notes, title, ANO/CT info, column, or vertical `position`. |
| `DELETE` | `/api/cards/:id` | All | Delete a single card from a board. |
| `GET` | `/api/institutions` | All | Fetch master list of 10T Battalion institutions. |
| `POST` | `/api/institutions/sync` | Admin | Upload and parse updated `Inst Data.xlsx` file. |

## 6. Security, Access Control & Assets

### 6.1 Role-Based Access Control (RBAC)

* **Admin Role:** Authenticated via Admin PIN/Credentials. Unlocks the **"Manage Master Data (Upload Excel)"** drawer and **Delete Board** actions.

* **Standard User Role:** Authenticated via Battalion Staff login/session. Permitted to create boards, populate institutional lists, edit columns, and move/update task cards.

### 6.2 Asset Optimization

* Store `10T Logo 3d.jpeg` in the application's public assets directory (`/assets/10t-logo.jpeg`), pre-optimized to `120x160px` (2x Retina) for the top navigation bar so it loads instantaneously with zero layout shift.

## 7. Performance & Error Handling

* **Client-Side Filtering:** Since a single 10T Battalion board will typically hold between 20 and 150 institutional cards, all search queries (by Institution Name or ANO/CT Name) and type toggles (`All` / `Schools` / `Colleges`) must run instantaneously in memory (`< 10ms`) without round-trip API calls.

* **Validation & Guardrails:**

  * Prevent empty board titles or empty column names on inline edit.

  * Display clear error modals if an uploaded `.xlsx` file lacks required columns (`Institution Name`, `Type`, `ANO/CT`).

  * Provide an **Export Board to Excel/CSV** utility so battalion clerks can export current column statuses (e.g., list of pending schools) for physical filing or WhatsApp sharing with ANOs.