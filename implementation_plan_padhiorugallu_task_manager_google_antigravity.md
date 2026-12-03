# Implementation Plan (Google Antigravity Execution Roadmap)

**Project Name:** PadhiOrugallu Task Manager (PTM)  
**Organization:** 10 Telangana Battalion (10T) NCC, Warangal  
**Target Build Environment:** Google Antigravity (Agentic IDE / Full-Stack Builder)  
**Reference Documents:**  
* `PRD_PadhiOrugallu_Task_Manager.md`  
* `TRD_PadhiOrugallu_Task_Manager.md`  
* `UI_UX_Brief_PadhiOrugallu_Task_Manager.md`  
* `Project_Flow_PadhiOrugallu_Task_Manager.md`  
* `Backend_Schema_PadhiOrugallu_Task_Manager.md`  

**Document Version:** 1.0  
**Date:** December 3, 2026  

---

## 1. Google Antigravity Workspace Setup Strategy

Google Antigravity excels when given structured, modular context files and clear phase-by-phase build instructions. Before initiating code generation in Antigravity, organize your project workspace folder as follows:

```text
padhiorugallu-task-manager/
├── docs/
│   ├── PRD_PadhiOrugallu_Task_Manager.md
│   ├── TRD_PadhiOrugallu_Task_Manager.md
│   ├── UI_UX_Brief_PadhiOrugallu_Task_Manager.md
│   ├── Project_Flow_PadhiOrugallu_Task_Manager.md
│   └── Backend_Schema_PadhiOrugallu_Task_Manager.md
├── seed-assets/
│   ├── Inst Data.xlsx
│   └── 10T Logo 3d.jpeg
└── (Generated App Source Code: frontend, backend, database, public/assets)
```

### Key Antigravity Execution Principles
1. **Context-Driven Prompts:** Reference the `/docs` files directly in Antigravity's Agent Manager so the AI agents strictly adhere to your exact schema, 10T branding colors, and business rules.
2. **Iterative Verification:** Build in **5 structured phases**, using Antigravity's integrated Terminal and Browser Preview after each phase to verify functionality before moving to the next.
3. **Asset Seeding First:** Ingest `Inst Data.xlsx` and optimize `10T Logo 3d.jpeg` early so real 10T Battalion data powers your UI from Day 1.

---

## 2. Phased Implementation Roadmap

### Phase 1: Project Scaffolding, Branding & Static Assets
**Objective:** Initialize the full-stack repository, configure Tailwind CSS with the 10T Battalion design tokens, and mount the official 10T 3D crest.

* **Tasks:**
  1. Initialize a React + TypeScript + Vite (or Next.js App Router) project with Tailwind CSS and Lucide icons.
  2. Copy `seed-assets/10T Logo 3d.jpeg` into `public/assets/10t-logo.jpeg`.
  3. Configure custom Tailwind theme tokens from `UI_UX_Brief_PadhiOrugallu_Task_Manager.md`:
     * `crest-navy`: `#13294B`
     * `ncc-red`: `#C8102E`
     * `ncc-sky`: `#0072CE`
     * `kakatiya-bronze`: `#B46A28`
  4. Build the persistent **Global Navigation Header** displaying the 10T crest inside a crisp framed badge, the title **PadhiOrugallu Task Manager (PTM)**, subtitle **10 Telangana Battalion NCC**, and a Role Switcher/Login toggle (`Admin` vs. `Staff User`).
* **Verification Gate:** Launch the Antigravity Browser Preview and confirm the header renders cleanly with the 10T emblem and zero broken image links.

---

### Phase 2: Database Setup & `Inst Data.xlsx` Ingestion Engine
**Objective:** Stand up the relational persistence layer (SQLite/PostgreSQL via Prisma) and parse the attached `Inst Data.xlsx` file to seed the master 10T Battalion roster.

* **Tasks:**
  1. Install `prisma`, `@prisma/client`, and `xlsx` (SheetJS).
  2. Apply the schema defined in `Backend_Schema_PadhiOrugallu_Task_Manager.md` (`User`, `Institution`, `Board`, `Column`, `Card`).
  3. Write a database seed script (`prisma/seed.ts`) that:
     * Creates default `Admin` and `Staff User` accounts.
     * Reads `seed-assets/Inst Data.xlsx`, normalizes `School` vs. `College` entries, trims strings, and upserts all rows into the `institutions` table.
  4. Build the **Master Data Sync API (`POST /api/institutions/sync`)** and **Admin Master Data Drawer** so Admins can re-upload updated Excel sheets anytime via the UI.
* **Verification Gate:** Run `npx prisma db seed` in Antigravity Terminal and verify that the exact count of Schools, Colleges, and ANO/CT names from `Inst Data.xlsx` appears in the Admin Master Data viewer.

---

### Phase 3: Board Directory Dashboard & Bulk-Populate Creation Flow
**Objective:** Build the main Battalion Dashboard and the 4-option New Kanban Board creation modal (`Schools Only`, `Colleges Only`, `All Institutions`, `Blank Board`).

* **Tasks:**
  1. Implement Backend Board APIs:
     * `GET /api/boards` (returns active boards with card counts per column).
     * `POST /api/boards` (transactional creation of board + default columns `To Be Done`, `In Progress`, `Done` + bulk card insertion based on `populateMode`).
     * `DELETE /api/boards/:id` and `PATCH /api/boards/:id` (Admin governance: archive/delete).
  2. Build the **Battalion Dashboard UI**:
     * Responsive grid of active project boards showing completion progress bars (e.g., *12/40 Done*).
     * Admin-only `...` menu for archiving or deleting boards.
  3. Build the **Create New Kanban Board Modal**:
     * Board Title input field.
     * 4 visual selection cards: **Populate Schools Only**, **Populate Colleges Only**, **Populate All Institutions**, and **Blank Kanban Board**.
* **Verification Gate:** Create 4 test boards (one of each mode) in the Browser Preview and verify that `To Be Done` is accurately pre-populated with matching institutions and ANO/CT names.

---

### Phase 4: Interactive Kanban Workspace, Column Controls & Drag-and-Drop
**Objective:** Implement the full Kanban board experience with dynamic column management, in-board bulk append buttons, and smooth drag-and-drop card movement.

* **Tasks:**
  1. Install `@dnd-kit/core` and `@dnd-kit/sortable`.
  2. Build **Column Management APIs & UI**:
     * Render default columns (`To Be Done`, `In Progress`, `Done`) with live card count badges.
     * Implement `+ Add Column` button on the far right to create custom workflow stages.
     * Implement inline click-to-edit column heading renaming (`PATCH /api/columns/:id`) and empty column deletion.
  3. Implement **In-Board Quick Bulk-Populate Toolbar**:
     * Add `+ Schools`, `+ Colleges`, and `+ All Insts` buttons (`POST /api/boards/:id/populate`) with duplicate prevention (`uq_board_institution`) and toast notifications (e.g., *"Added 28 Colleges to 'To Be Done'"*).
  4. Implement **Drag-and-Drop & Fractional Indexing**:
     * Enable dragging cards across columns and reordering vertically using midpoint fractional positioning (`PATCH /api/cards/:id`).
  5. Build **Institution Task Card & Detail Side-Drawer**:
     * Display Institution Name, `SCHOOL` / `COLLEGE` / `GENERAL` badge, and `ANO/CT` name.
     * Clicking a card opens a drawer to log timestamped remarks/notes, change column via dropdown, or delete the card.
     * Add `+ Add Custom Card` at the bottom of each column for general battalion tasks.
* **Verification Gate:** Drag cards across columns, rename a column heading inline, add a custom column, refresh the browser, and confirm all positions and edits persist in the database.

---

### Phase 5: Search, Filtering, CSV/Excel Export & Final QA
**Objective:** Add operational productivity tools for battalion clerks and perform end-to-end role-based verification.

* **Tasks:**
  1. **Instant Client-Side Filtering:**
     * Search input filtering cards in real time by Institution Name or ANO/CT Name.
     * Segmented toggle (`All` | `Schools Only` | `Colleges Only`).
  2. **Board Status Export (`Export CSV/Excel`):**
     * Generate a downloadable `.xlsx` or `.csv` report listing every institution on the board, its category, ANO/CT name, current Kanban column status, and remarks.
  3. **End-to-End QA & Polish:**
     * Verify `Admin` vs. `Standard User` permissions (confirm Standard Users cannot delete boards or overwrite master Excel data).
     * Test responsive layout across desktop and laptop viewports.
* **Verification Gate:** Execute the full QA checklist in Section 4 below.

---

## 3. Ready-to-Use Prompts for Google Antigravity Agent Manager

Copy and paste these sequential prompts into **Google Antigravity** to drive autonomous execution across each phase:

### Prompt 1 — Scaffolding & Branding (Phase 1)
> *"Read `/docs/UI_UX_Brief_PadhiOrugallu_Task_Manager.md` and `/docs/PRD_PadhiOrugallu_Task_Manager.md`. Initialize a full-stack React + TypeScript + Tailwind CSS application with an Express/Node backend (or Next.js Full-Stack). Configure our custom 10T Battalion color palette (`#13294B` Crest Navy, `#C8102E` NCC Red, `#0072CE` NCC Sky Blue, `#B46A28` Kakatiya Bronze). Copy `/seed-assets/10T Logo 3d.jpeg` into `public/assets/10t-logo.jpeg` and build the persistent Global Navigation Header featuring the 10T emblem, app title 'PadhiOrugallu Task Manager (PTM)', subtitle '10 Telangana Battalion NCC', and a role selector for 'Admin' and 'Staff User'."*

### Prompt 2 — Database & `Inst Data.xlsx` Seeding (Phase 2)
> *"Read `/docs/Backend_Schema_PadhiOrugallu_Task_Manager.md` and `/docs/TRD_PadhiOrugallu_Task_Manager.md`. Set up SQLite with Prisma ORM using the exact schema defined in the backend specification (`User`, `Institution`, `Board`, `Column`, `Card`). Write a seed script that parses `/seed-assets/Inst Data.xlsx` using the `xlsx` library, normalizes 'School' vs 'College' types, and populates the `institutions` table. Also build the Admin 'Master Data Sync' drawer in the UI so an Admin can upload an updated `Inst Data.xlsx` file at any time."*

### Prompt 3 — Dashboard & 4-Mode Board Creation (Phase 3)
> *"Implement the Battalion Dashboard and New Board Creation Modal following `/docs/Project_Flow_PadhiOrugallu_Task_Manager.md`. When creating a board, allow entering a title and choosing between: 1) Populate Schools Only, 2) Populate Colleges Only, 3) Populate All Institutions, or 4) Blank Kanban Board. Every board must initialize with 'To Be Done', 'In Progress', and 'Done' columns, auto-populating the chosen institutions (with Institution Name, School/College badge, and ANO/CT Name) into 'To Be Done'. Include Admin-only board archive and delete actions on the dashboard."*

### Prompt 4 — Interactive Kanban Workspace & Drag-and-Drop (Phase 4)
> *"Build the active Kanban Board Workspace using `@dnd-kit/core` and `@dnd-kit/sortable`. Support: 1) Smooth drag-and-drop across columns and vertical reordering using fractional indexing, 2) Inline click-to-edit column heading renaming, 3) '+ Add Column' button to add custom stages and delete empty custom columns, 4) Toolbar buttons ('+ Schools', '+ Colleges', '+ All Insts') to bulk-append missing institutions into 'To Be Done' without creating duplicates, 5) '+ Add Custom Card' in any column, and 6) A Card Detail Side-Drawer to add/save remarks."*

### Prompt 5 — Filtering, Export & Final Polish (Phase 5)
> *"Add real-time search (by Institution Name or ANO/CT Name) and category filter pills ('All', 'Schools Only', 'Colleges Only') to the Kanban workspace toolbar. Add an 'Export to Excel/CSV' button that downloads the current board's cards along with their column status, ANO/CT name, and remarks. Verify all role restrictions between Admin and Staff User and run the app in the browser preview."*

---

## 4. Final QA & Acceptance Checklist

Before marking the project complete in Google Antigravity, verify every item below:

- [ ] **10T Branding:** `10T Logo 3d.jpeg` displays crisply in the top bar alongside **PadhiOrugallu Task Manager (PTM)**.
- [ ] **Excel Accuracy:** All schools, colleges, and ANO/CT names from `Inst Data.xlsx` are accurately loaded and categorized.
- [ ] **Schools Only Button:** Creates/populates only `SCHOOL` cards into `To Be Done`.
- [ ] **Colleges Only Button:** Creates/populates only `COLLEGE` cards into `To Be Done`.
- [ ] **All Insts Button:** Creates/populates all `SCHOOL` and `COLLEGE` cards into `To Be Done` without duplicates.
- [ ] **Blank Board Option:** Creates an empty board with `To Be Done`, `In Progress`, and `Done` columns.
- [ ] **Column Flexibility:** Users can add new custom columns, rename any column heading inline, and delete custom columns.
- [ ] **Drag & Drop Persistence:** Moving cards between columns updates counters immediately and persists across page reloads.
- [ ] **Role Separation:** `Admin` can upload/sync `Inst Data.xlsx` and delete boards; `Standard User` can create boards, populate units, edit columns, and manage task cards.