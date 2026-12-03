# Product Requirements Document (PRD)
**Project Name:** PadhiOrugallu Task Manager (PTM)  
**Target Organization:** 10 Telangana Battalion (10T) NCC, Warangal  
**Platform / Environment:** Antigravity  
**Document Version:** 1.0  
**Date:** December 3, 2026  

---

## 1. Project Overview
The **PadhiOrugallu Task Manager (PTM)** is a specialized, lightweight Kanban-based task and workflow management application built specifically for the administrative and operational needs of the **10 Telangana Battalion (10T) NCC**. 

Battalion staff (Admins and Users) frequently coordinate tasks, camps, parades, documentation, and compliance activities across affiliated educational institutions (Schools and Colleges). PTM streamlines this process by allowing staff to quickly spin up project boards and auto-populate task cards directly from the battalion's master database of institutions and their respective Associate NCC Officers (ANOs) / Care Taker Officers (CTOs).

---

## 2. Goals and Objectives
* **Centralized Task Tracking:** Provide a clear, visual Kanban interface to track battalion tasks from initiation to completion across affiliated institutions.
* **Rapid Board Setup:** Eliminate repetitive manual data entry by enabling one-click population of **Schools Only**, **Colleges Only**, or **All Institutions** into new or existing project boards.
* **Workflow Flexibility:** Support both battalion-wide institutional tracking and general administrative workflows through customizable columns and blank board templates.
* **Institutional Accountability:** Clearly associate each task card with the specific institution name, institution type (School/College), and the responsible ANO/CT.
* **Brand Identity:** Reflect the heritage and pride of the 10 Telangana Battalion by integrating the official 10T Kakatiya Thoranam / NCC emblem into the application UI.

---

## 3. Target Audience & User Roles
* **Admin (Commanding Officer / Adm Officer / Head Clerk):** Full access to create, edit, and delete boards, manage master institution data (upload/update `Inst Data.xlsx`), customize columns, and assign/move tasks.
* **Standard User (Battalion PI Staff / Clerks / Training Staff):** Can create boards, populate institutional cards, add/edit task details, and move cards across columns to update task status.

---

## 4. Functional Requirements

### 4.1 Branding & Header
* **Logo Integration:** Display the official **10T Battalion 3D Emblem** (`10T Logo 3d.jpeg` featuring the Kakatiya Kala Thoranam and NCC Crest) prominently in the top navigation bar and login/dashboard headers.
* **App Title:** Display **PadhiOrugallu Task Manager (PTM)** alongside the unit identifier (*10 Telangana Battalion NCC*).

### 4.2 Board Creation & Templates
When creating a new Kanban board, the user/admin must be presented with a board creation modal allowing them to enter a **Project/Board Title** (e.g., *"ATC-IV Documentation"*, *"B-Certificate Nominal Roll"*) and choose one of four initialization options:
1. **Populate Schools Only:** Creates the board and automatically generates individual task cards in the first column (`To Be Done`) for every institution marked as `School` in the master dataset.
2. **Populate Colleges Only:** Creates the board and automatically generates individual task cards in the first column (`To Be Done`) for every institution marked as `College` in the master dataset.
3. **Populate All Institutions:** Creates the board and automatically generates individual task cards in the first column (`To Be Done`) for all institutions (both Schools and Colleges) in the master dataset.
4. **Blank Kanban Board:** Creates a clean board with default columns and zero prefilled cards for general battalion tasks.

*Note: Users should also have access to quick-action buttons inside an existing board to bulk-populate "Schools Only", "Colleges Only", or "All Insts" into the `To Be Done` column if they started from a blank board or need to append data.*

### 4.3 Kanban Board Structure & Column Management
* **Default Columns:** Every newly created board initializes with three standard headings:
  1. `To Be Done`
  2. `In Progress`
  3. `Done`
* **Add Columns:** An `+ Add Column` button on the right side of the board allowing users to add custom stages (e.g., *"Pending Verification"*, *"Sent to Group HQ"*, *"On Hold"*).
* **Edit Column Names:** Clicking on any column heading allows inline text editing to rename the column.
* **Delete/Reorder Columns:** Ability to delete empty custom columns and reorder columns as needed.

### 4.4 Data Integration (`Inst Data.xlsx`) & Task Cards
* **Master Data Ingestion:** The system must parse and store the structure of `Inst Data.xlsx`, mapping:
  * **Institution Name**
  * **Institution Type** (`School` vs. `College`)
  * **ANO / CT Name** (Associate NCC Officer / Care Taker)
* **Card Display:** Each auto-populated card must clearly display:
  * **Title:** Name of the School or College.
  * **Badge/Tag:** Visual pill/badge distinguishing `School` (e.g., Blue/Teal badge) from `College` (e.g., Amber/Maroon badge).
  * **Assignee / POC:** `ANO/CT: [Name of ANO/CT]`.
* **Card Interactions:**
  * Drag-and-drop movement between columns and vertical reordering within columns.
  * Ability to click a card to open a detail drawer/modal to add notes, due dates, checklists, or contact remarks.
  * Ability to manually add individual custom cards to any column (`+ Add Card`).

### 4.5 Filtering & Search
* **Quick Search:** Filter cards on the active board by Institution Name or ANO/CT Name.
* **Type Filter:** Toggle view on the board to show `All`, `Schools Only`, or `Colleges Only`.

---

## 5. User Experience (UX) & UI Guidelines
* **Visual Theme:** Clean, authoritative, and high-contrast interface inspired by NCC colors (Red, Dark Blue, Light Blue) paired with warm earthy tones matching the Kakatiya Thoranam in the 10T logo.
* **Dashboard View:** A clean grid displaying all active and archived 10T Battalion boards with quick progress bars (e.g., *14/35 Done*) and a prominent `+ Create New Board` button.
* **Board View:** 
  * Top toolbar featuring Board Title, Search/Filter bar, and quick-populate action buttons (`+ Schools`, `+ Colleges`, `+ All Insts`).
  * Smooth, responsive horizontal scrolling for boards with multiple custom columns.
  * Visual card counters at the top of each column (e.g., `To Be Done (24)`).
* **Feedback & Confirmations:** Toast notifications confirming bulk actions (e.g., *"28 Schools added to 'To Be Done'"*) and confirmation prompts before deleting boards or columns.

---

## 6. Technical & Antigravity Implementation Notes
* **State & Persistence:** Ensure all boards, custom columns, card positions, and notes persist reliably in the Antigravity environment's database/storage layer so multiple staff sessions reflect real-time or saved updates.
* **Excel Data Handling:** Seed the initial database with the exact records from `Inst Data.xlsx`, and provide an Admin utility in the settings menu to re-upload/sync `Inst Data.xlsx` whenever ANOs/CTs change or new institutions are affiliated with 10T Battalion.