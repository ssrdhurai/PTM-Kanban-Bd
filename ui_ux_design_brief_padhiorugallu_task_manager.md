# UI/UX Design Brief

**Project Name:** PadhiOrugallu Task Manager (PTM)

**Organization:** 10 Telangana Battalion (10T) NCC, Warangal

**Platform:** Web / Antigravity Environment

**Reference Documents:** `PRD_PadhiOrugallu_Task_Manager.md`, `TRD_PadhiOrugallu_Task_Manager.md`

**Document Version:** 1.0

**Date:** December 3, 2026

## 1. Design Vision & Aesthetic Direction

The **PadhiOrugallu Task Manager (PTM)** bridges **military-grade clarity and discipline** with **modern, effortless Kanban productivity**. The visual language draws directly from the **10T Battalion 3D Emblem** (`10T Logo 3d.jpeg`), honoring Warangal's iconic **Kakatiya Kala Thoranam** heritage alongside the official **NCC tri-color shield** (Red, Dark Navy Blue, and Light Sky Blue).

### Core UX Principles

1. **Zero-Friction Bulk Setup:** Battalion clerks and officers shouldn't spend time typing 50+ school/college names. Populating a board must take one click.

2. **At-a-Glance Institutional Clarity:** Every card must immediately communicate *Who* (Institution Name), *What Category* (School vs. College), and *Point of Contact* (ANO/CT Name) without needing to open the card.

3. **High-Contrast Scannability:** Crisp surfaces, clear visual hierarchy, and unmistakable status columns ensure readability in bright office environments.

4. **Tactile & Predictable Interactions:** Smooth drag-and-drop card movement, inline column renaming, and instant filtering with clear visual confirmation.

## 2. Color System & Brand Palette

Derived directly from the 10T Battalion crest and Kakatiya stone arch:

### 2.1 Primary & Brand Colors

* **10T Crest Navy (Primary Header & Key Actions):** `#13294B` (Deep authoritative NCC dark blue)

* **NCC Regiment Red (High-Priority / Alerts / Accent):** `#C8102E` (NCC tri-color red)

* **NCC Sky Blue (Secondary Highlights / Active States):** `#0072CE` (NCC tri-color light blue)

* **Kakatiya Terracotta / Bronze (Logo Frame & Heritage Accents):** `#B46A28` (Warm bronze/ochre matching the 10T crest border)

### 2.2 Neutral & Surface Colors

* **App Canvas Background:** `#F4F6F9` (Cool light slate-gray to make white task cards pop)

* **Column Track Surface:** `#E9EEF5` (Soft muted blue-gray container for Kanban columns)

* **Card Surface:** `#FFFFFF` (Pure white with subtle border `#D8E0EA` and soft elevation shadow)

* **Primary Text:** `#0F172A` (High-contrast charcoal-navy)

* **Secondary / Metadata Text:** `#475569` (Muted slate for ANO/CT names and counts)

### 2.3 Institutional Category Badges (Semantic Pills)

* **School Badge:**

  * Background: `#E0F2FE` (Soft Sky Tint)

  * Text & Border: `#0369A1` (Deep Blue)

  * Label: `SCHOOL`

* **College Badge:**

  * Background: `#FEF3C7` (Warm Amber/Kakatiya Gold Tint)

  * Text & Border: `#92400E` (Rich Bronze-Brown)

  * Label: `COLLEGE`

* **Custom Task Badge:**

  * Background: `#F1F5F9`

  * Text & Border: `#334155`

  * Label: `GENERAL`

## 3. Typography

* **Primary Font Family:** `Inter` or `Plus Jakarta Sans` (Clean geometric sans-serif with crisp tabular numerals for counts and dates).

* **Type Hierarchy:**

  * **App Title (Navbar):** `18px` / `700 Bold` — *PadhiOrugallu Task Manager (PTM)*

  * **Subtitle (Navbar):** `12px` / `500 Medium` — *10 Telangana Battalion NCC*

  * **Board Heading:** `22px` / `700 Bold`

  * **Column Header:** `14px` / `700 Bold` (Uppercase tracking `0.03em`) + Pill Counter (`12px` / `600 SemiBold`)

  * **Card Institution Title:** `14px` / `600 SemiBold` (Line-height `1.35`)

  * **Card ANO/CT Metadata:** `12px` / `500 Medium`

## 4. Key Screen Layouts & Wireframe Architecture

### 4.1 Global Navigation Header (Persistent Across Views)

* **Height:** `64px` | **Background:** `#13294B` (10T Crest Navy) with a subtle `3px` bottom accent border in `#B46A28` (Kakatiya Bronze).

* **Left Zone:**

  * **10T Emblem (`10T Logo 3d.jpeg`):** Displayed cleanly inside a crisp white/cream pill or circular badge (`44px` height) so the oval 3D crest stands out clearly against the dark navy header.

  * **Brand Title:** **PadhiOrugallu Task Manager (PTM)** with sub-label *10 Telangana Battalion NCC*.

* **Right Zone:**

  * Role Indicator Pill (`Admin` / `Staff User`).

  * **Master Data Sync Button (Admin Only):** Opens the `Inst Data.xlsx` management drawer.

  * **Home / All Boards** navigation link.

### 4.2 View 1: Battalion Dashboard (Board Directory)

* **Hero / Action Bar:**

  * Greeting & Unit Status summary (e.g., *"Active Projects — 10T Bn"*).

  * Prominent Primary CTA Button: `+ Create New Kanban Board` (`#0072CE` / `#C8102E`).

* **Board Grid (3-Column Responsive Grid):**

  * Each Board Card displays:

    * **Board Title** (e.g., *ATC-IV Camp Nominal Roll*).

    * **Created Date & Creator Role**.

    * **Visual Progress Bar:** Segmented bar showing proportion of cards in `Done` vs. `In Progress` vs. `To Be Done` (e.g., *18 of 45 Completed*).

    * **Quick Menu (`...`):** Rename Board, Archive, or Delete (Admin).

### 4.3 View 2: New Board Creation Modal (Core Onboarding Flow)

Designed to make setup effortless in under 10 seconds:

1. **Step 1 — Project Title Input:**

   * Text field with placeholder: *e.g., "B-Certificate Exam Forms", "CATC Camp Detailment"*.

2. **Step 2 — Choose Board Template / Auto-Populate Mode (4 Visual Radio Cards):**

   * **Card A: Schools Only** — *"Auto-fills 'To Be Done' with all 10T Schools & ANOs/CTs."*

   * **Card B: Colleges Only** — *"Auto-fills 'To Be Done' with all 10T Colleges & ANOs/CTs."*

   * **Card C: All Institutions** — *"Auto-fills 'To Be Done' with all Schools & Colleges."*

   * **Card D: Blank Kanban Board** — *"Starts empty with standard columns for custom tasks."*

3. **Step 3 — Column Preview Strip:**

   * Shows preview pills: `[ To Be Done ]` $\rightarrow$ `[ In Progress ]` $\rightarrow$ `[ Done ]` *(Customizable after creation)*.

4. **Footer CTA:** `Create Board` button.

### 4.4 View 3: Active Kanban Board Workspace (Primary Screen)

#### A. Board Sub-Header & Control Toolbar

* **Top Row:**

  * Back arrow + **Editable Board Title** (click to rename).

  * **Quick Bulk-Populate Action Group** (Allows populating or appending units at any time):

    * `+ Schools` | `+ Colleges` | `+ All Insts` (Compact outlined buttons with clear tooltips).

  * **Export Button:** `Export CSV/Excel` for battalion paperwork.

* **Filter & Search Row:**

  * **Instant Search Input:** *"Search Institution or ANO/CT Name..."*

  * **Category Segmented Toggle:** `[ All ]` | `[ Schools Only ]` | `[ Colleges Only ]`

#### B. Kanban Canvas (Horizontal Scroll Area)

* **Column Structure (`width: 310px`, fixed width, vertical scroll inside column):**

  * **Column Header:**

    * **Inline-Editable Title** (Clicking text turns it into an input field; `Enter` or blur saves).

    * **Live Card Counter Badge:** e.g., `24` (updates dynamically when filtered or moved).

    * **Column Options (`...`):** Rename Column, Clear Cards, Delete Column.

  * **Card Stack:** Vertical list of institution/task cards with `10px` gap.

  * **Column Footer:** `+ Add Custom Card` button at the bottom of every column.

* **Add New Column Trigger (Far Right of Board):**

  * Dashed container button (`width: 280px`): `+ Add Column` $\rightarrow$ Clicking reveals inline title input (`Enter` creates column immediately).

### 4.5 Component Detail: Institution Task Card

Each card is designed for maximum scannability and effortless dragging:

```text
+-------------------------------------------------------+
| [ SCHOOL ]                                   [ ≡ ]    |  <-- Category Pill + Drag Handle
|                                                       |
| ZPHS Hanamkonda                                       |  <-- Institution Name (Bold, 14px)
|                                                       |
| 👤 ANO/CT: Sri K. Ramesh Kumar                        |  <-- ANO/CT Name (Muted Slate, 12px)
|                                                       |
| 📝 Remarks added • Updated 2h ago                     |  <-- Optional indicator if notes exist
+-------------------------------------------------------+
```

* **Hover State:** Subtle border highlight (`#0072CE`) and elevated shadow (`0 4px 12px rgba(19, 41, 75, 0.08)`).

* **Dragging State:** `3deg` slight tilt, `0.9` opacity, and a dashed blue drop-placeholder in the target column.

* **Click Action:** Opens the **Card Detail Side-Drawer** where staff can:

  * View full Institution & ANO/CT details.

  * Add/edit administrative remarks or follow-up notes (e.g., *"Nominal roll submitted on 02 Dec"*).

  * Move status via a quick dropdown (accessibility alternative to drag-and-drop).

  * Delete card from the current board.

## 5. Micro-Interactions & User Feedback

* **Toast Notifications (Bottom-Right):**

  * Bulk population feedback: *"Added 32 Schools to 'To Be Done'."*

  * Duplicate protection feedback: *"All 32 Schools are already on this board (0 duplicates added)."*

  * Column rename feedback: *"Column renamed to 'Sent to Group HQ'."*

* **Empty States:**

  * When a column has zero cards, display a subtle dashed drop-zone: *"Drag cards here or click '+ Add Custom Card'"*.

  * When search/filter yields zero matches: *"No institutions match your current filter"* with a one-click `Reset Filters` link.

## 6. Accessibility & Responsiveness

* **Keyboard & Touch Support:** Full drag-and-drop support for mouse, trackpad, and keyboard navigation (`Space` to lift card, `Arrow Keys` to move between columns, `Space` to drop).

* **Responsive Breakpoints:**

  * **Desktop (`1280px+`):** Displays 3–4 full columns side-by-side without horizontal scrolling.

  * **Laptop / Tablet (`768px–1279px`):** Smooth horizontal scroll with sticky column headers.