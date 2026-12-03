# Project Flow Document

**Project Name:** PadhiOrugallu Task Manager (PTM)  
**Organization:** 10 Telangana Battalion (10T) NCC, Warangal  
**Platform:** Antigravity Environment  
**Reference Documents:** `PRD_PadhiOrugallu_Task_Manager.md`, `TRD_PadhiOrugallu_Task_Manager.md`, `UI_UX_Brief_PadhiOrugallu_Task_Manager.md`  
**Document Version:** 1.0  
**Date:** December 3, 2026  

---

## 1. End-to-End System Flow Overview

The **PadhiOrugallu Task Manager (PTM)** operates around a centralized institutional master list (`Inst Data.xlsx`) maintained by Battalion Admins and utilized across project Kanban boards by both Admins and Battalion Staff Users.

```
[ Start: Launch PTM App ]
          │
          ▼
[ Authentication & Role Detection ]
     ├──► Role: ADMIN ──────────► Full Access (Master Data Sync + Board Management + Task Execution)
     └──► Role: STANDARD USER ──► Operational Access (Board Creation + Bulk Populate + Task Execution)
          │
          ▼
[ Battalion Dashboard (Active Boards Directory) ]
     ├──► Action A: Sync Master Data (`Inst Data.xlsx`) [Admin Only]
     ├──► Action B: Create New Kanban Board (Schools / Colleges / All / Blank)
     └──► Action C: Open Existing Kanban Board
                    │
                    ▼
[ Active Kanban Workspace ]
     ├──► Bulk Append Units (+ Schools / + Colleges / + All Insts)
     ├──► Customize Columns (+ Add Column / Inline Rename / Delete)
     ├──► Manage Cards (Drag & Drop / Edit Notes / Add Custom Card)
     └──► Filter, Search & Export Status Report (CSV/Excel)
```

---

## 2. Admin Flow (Commanding Officer / Adm Officer / Head Clerk)

The **Admin** oversees master institutional data integrity, board lifecycle governance, and battalion-wide oversight in addition to standard task management.

### 2.1 Master Data Management Flow (`Inst Data.xlsx` Sync)
1. **Login & Dashboard Entry:** Admin logs in using Admin credentials/PIN. The top navigation bar displays the `Admin` badge and unlocks the **"Master Data (`Inst Data.xlsx`)"** utility button.
2. **Open Master Data Drawer:** Admin clicks **"Master Data"** to view the currently active list of 10T Battalion Schools, Colleges, and their assigned ANOs/CTs.
3. **Upload / Sync Spreadsheet:**
   * Admin selects an updated `Inst Data.xlsx` file.
   * System parses rows, validates headers (`Institution Name`, `Type`, `ANO/CT Name`), and normalizes `School` vs. `College` entries.
   * **Decision Gate — Validation Check:**
     * *If Invalid Format:* System displays an error banner highlighting missing columns and aborts sync.
     * *If Valid Format:* System previews the diff (e.g., *"3 New Institutions, 2 Updated ANOs"*).
4. **Confirm Sync:** Admin clicks **"Apply Update"**. The master database updates immediately, ensuring all future board creations and bulk-populate actions use the latest 10T Battalion roster.

### 2.2 Board Governance & Lifecycle Flow (Admin Exclusive Actions)
1. **Board Oversight:** From the Battalion Dashboard, Admin reviews progress bars across all active battalion projects (e.g., *CATC Camp Detailment*, *B-Cert Forms*, *Annual Firing*).
2. **Board Lifecycle Actions (`...` Menu on Board Card):**
   * **Rename Board:** Update project title.
   * **Archive Board:** Move completed projects to the *Archived Projects* tab to keep the main dashboard clutter-free.
   * **Delete Board (Admin Only):**
     * Admin clicks **"Delete Board"**.
     * System triggers a confirmation modal warning that all columns and institutional task records inside the board will be permanently removed.
     * Upon confirmation, the board is deleted from the database.

### 2.3 Admin Flow Diagram

```
[ Admin Login ]
       │
       ▼
[ Dashboard (Admin View) ]
       │
       ├──► [ Master Data Utility ] ──► Upload `Inst Data.xlsx` ──► Validate & Preview ──► Sync DB
       │
       ├──► [ Board Governance ] ────► Archive Completed Board / Permanently Delete Board
       │
       └──► [ Board & Task Execution ] (Follows Standard Board & Kanban Flows below)
```

---

## 3. User Flow (Battalion PI Staff / Clerks / Training Staff)

**Standard Users** focus on spinning up project boards quickly, tracking institutional compliance, updating task remarks, and moving cards across workflow stages.

### 3.1 Board Creation & Auto-Population Flow
1. **Initiate Creation:** From the Battalion Dashboard, User clicks **`+ Create New Kanban Board`**.
2. **Enter Project Details:** User inputs a descriptive board title (e.g., *"ATC-IV Nominal Roll Submission"*).
3. **Select Initialization Mode:** User selects one of four template cards:
   * **Option 1: Populate Schools Only** $\rightarrow$ Fetches all `SCHOOL` records from master data.
   * **Option 2: Populate Colleges Only** $\rightarrow$ Fetches all `COLLEGE` records from master data.
   * **Option 3: Populate All Institutions** $\rightarrow$ Fetches all `SCHOOL` and `COLLEGE` records.
   * **Option 4: Blank Kanban Board** $\rightarrow$ Initializes an empty board with zero prefilled cards.
4. **Board Generation:** User clicks **`Create Board`**.
   * System initializes the three default columns: **`To Be Done`**, **`In Progress`**, and **`Done`**.
   * If Options 1–3 were chosen, system auto-populates the `To Be Done` column with individual task cards displaying **Institution Name**, **Category Badge (`SCHOOL`/`COLLEGE`)**, and **ANO/CT Name**.
   * User is redirected directly into the newly created Kanban Board Workspace.

### 3.2 Kanban Board Customization & Bulk Append Flow
1. **Bulk-Populate on Existing Board:**
   * If the user started with a **Blank Board** (or started with Schools and now needs Colleges), they click **`+ Schools`**, **`+ Colleges`**, or **`+ All Insts`** in the board toolbar.
   * System checks for duplicates already on the board, appends only missing institutions into the **`To Be Done`** column, and displays a toast notification (e.g., *"28 Colleges added to 'To Be Done'"*).
2. **Column Customization:**
   * **Add Column:** User clicks **`+ Add Column`** on the right edge of the board, enters a custom stage name (e.g., *"Pending Signature"* or *"Sent to Group HQ"*), and presses `Enter`.
   * **Rename Column:** User clicks directly on any column heading (including `To Be Done`, `In Progress`, `Done`, or custom columns), edits the title inline, and saves.
   * **Delete Custom Column:** User opens the column menu (`...`) and selects **Delete Column** (available when empty or after confirming card removal).

### 3.3 Daily Task Tracking & Card Execution Flow
1. **Locate Institution:** User uses the top search bar (searching by School/College name or ANO/CT name) or toggles the category filter (`All` / `Schools Only` / `Colleges Only`).
2. **Update Progress (Drag & Drop):**
   * User drags an institution card from **`To Be Done`** to **`In Progress`** once follow-up with the ANO/CT begins, and later to **`Done`** when completed.
   * Column counters update automatically in real time.
3. **Log Remarks & Details:**
   * User clicks on an institution card to open the **Card Detail Drawer**.
   * User adds timestamped remarks (e.g., *"Spoke to ANO; soft copy received via email"*), updates status via dropdown if preferred, or adds a custom ad-hoc task card (`+ Add Custom Card`) for internal battalion duties.
4. **Export Status Report:** User clicks **`Export CSV/Excel`** in the board toolbar to download a snapshot of all institutions grouped by their current column status for official filing or briefing.

### 3.4 User Flow Diagram

```
[ Staff User Login ]
       │
       ▼
[ Battalion Dashboard ]
       │
       ├──► Click "+ Create New Kanban Board"
       │         │
       │         ▼
       │    [ Enter Board Title ] ──► [ Choose: Schools / Colleges / All / Blank ]
       │                                      │
       │                                      ▼
       │                      [ Auto-Create Columns: To Be Done | In Progress | Done ]
       │                                      │
       ▼                                      ▼
[ Open Existing Board ] ◄─────────────────────┘
       │
       ▼
[ Active Kanban Workspace ]
       ├──► Bulk Append Toolbar (+ Schools / + Colleges / + All Insts)
       ├──► Column Controls (+ Add Column / Inline Rename Heading)
       ├──► Filter & Search (Search Inst or ANO/CT | Toggle School/College)
       ├──► Drag & Drop Cards Across Stages ──► Auto-Save Position & Update Counts
       └──► Click Card ──► Open Detail Drawer ──► Add Remarks / Notes ──► Save
```

---

## 4. Permission & Action Matrix (Admin vs. User)

| Feature / Workflow Action | Admin | Standard User |
| :--- | :---: | :---: |
| View Battalion Dashboard & Active Boards | Yes | Yes |
| Create New Kanban Board (Schools / Colleges / All / Blank) | Yes | Yes |
| Bulk-Populate Units into Existing Board (`+ Schools`, `+ Colleges`, `+ All`) | Yes | Yes |
| Add New Columns & Rename Existing Column Headings | Yes | Yes |
| Drag & Drop Cards, Add Remarks, & Create Custom Cards | Yes | Yes |
| Filter, Search, & Export Board Status to CSV/Excel | Yes | Yes |
| Archive Completed Kanban Boards | Yes | No |
| Permanently Delete Kanban Boards | Yes | No |
| Upload & Sync Master Institution Data (`Inst Data.xlsx`) | Yes | No |