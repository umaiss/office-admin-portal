# OfficeOS — Full Admin Panel

React + Vite + Tailwind app covering all screens from your Stitch export,
with real navigation AND working interactions — every button, filter,
export, and menu does something real.

## 1. Setup (do this every time you get a fresh copy of the folder)
```
cd officeos-full
npm install
```

## 2. Run it
```
npm run dev
```
Open the printed link (usually `http://localhost:5173`) in your browser.
You'll land on a **Login screen** first — any email + a password of 4+
characters works (there's no backend yet, see note below).

## 3. Build for deployment (optional, later)
```
npm run build
```

---

## Everything is now functional

There's no backend/database behind this yet (that would need a separate
server), so nothing persists after a page refresh — but every interactive
element does a real, working action against the data in front of you:

- **Login / Logout** — a real login screen gates the whole app; the
  avatar menu and sidebar both have a working Logout that clears the
  session and sends you back to Login.
- **Every "Export" button** — actually downloads a real CSV file built
  from whatever's on screen (respecting your current search/filter).
- **Every search box and filter dropdown** — actually filters the table
  or list live, right there in the UI.
- **Every "New Entry" / "New Task" / "Add Expense" / "Assign Task"**
  button — opens a real form (modal or slide-over drawer), validates
  what you type, and adds it to the on-screen list when saved.
- **"Settle Payment" / "Process Payments" / "Delete" row menus** —
  update the row's state right away and confirm with a toast message.
- **Pagination (Prev/Next/page numbers)** — actually pages through the
  data instead of being decorative.
- **Notification bell / Help icon / Avatar menu** in the top bar — real
  dropdowns with real content, not dead icons.
- **"View All" / "View Full Team" / "Generate Report"** links — navigate
  you to the actual relevant page.

Anywhere an action doesn't have a dedicated screen in your Stitch design
(e.g. "Settle Payment"), it gives you a toast confirmation and updates
the on-screen state — the same pattern real products use for optimistic
UI before a backend exists.

## One important decision I made

Your Stitch export had **three different sidebar brandings** across screens
("OfficeOS", "LedgerPro", "Admin Ledger") — Stitch generates each screen a
bit independently, so this wasn't intentional. Since this is one real app,
I standardized everything on the **"OfficeOS"** sidebar (the version used
on most of your screens) instead of showing three different logos on
different pages. Every page's actual content (cards, tables, charts, forms)
is still built to match its Stitch design exactly.

I also fixed the same "header items overlapping" bug we ran into on the
Dashboard earlier — a couple of the new screens had the same root cause
(conflicting `fixed`/`sticky` classes and absolutely-positioned nav), so I
rebuilt those headers using the same solid pattern from the start.

---

## Folder structure — what's where

```
officeos-full/
├── index.html
├── tailwind.config.js        # all design tokens (colors/fonts/spacing) — don't touch
├── src/
│   ├── main.jsx
│   ├── App.jsx                # <-- all routes/navigation defined here
│   ├── index.css
│   │
│   ├── context/
│   │   ├── AuthContext.jsx        # login/logout state (persisted to localStorage)
│   │   └── ToastContext.jsx       # global "action confirmed" notifications
│   │
│   ├── utils/
│   │   └── exportCsv.js           # powers every Export button
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx        # left nav, used on every page
│   │   │   ├── TopBar.jsx         # reusable header (breadcrumb + tabs + actions + menus)
│   │   │   ├── AppLayout.jsx      # wraps every route with the Sidebar
│   │   │   └── ProtectedRoute.jsx # redirects to /login when logged out
│   │   ├── common/
│   │   │   ├── Dropdown.jsx       # click-outside-to-close dropdown (used everywhere)
│   │   │   └── Modal.jsx          # reusable confirm/form dialog
│   │   ├── ui/
│   │   │   ├── StatusBadge.jsx    # every colored status pill in the app
│   │   │   └── Avatar.jsx         # photo or initials circle
│   │   ├── dashboard/             # Dashboard-only pieces
│   │   ├── office-boys/
│   │   │   └── StaffDrawer.jsx    # slide-in panel from staff cards
│   │   └── petty-cash/
│   │       └── NewLedgerEntryDrawer.jsx
│   │
│   └── pages/
│       ├── Login.jsx
│       ├── Dashboard.jsx
│       ├── PettyCash.jsx
│       ├── Settings.jsx
│       ├── office-boys/
│       │   ├── OfficeBoysLayout.jsx   # tab bar (Management/Travel/Task Activity)
│       │   ├── Management.jsx
│       │   ├── TravelAnalytics.jsx
│       │   ├── TaskActivity.jsx
│       │   └── StaffDetail.jsx
│       └── reports/
│           ├── ReportsLayout.jsx      # tab bar (Monthly/Yearly)
│           ├── MonthlyExpense.jsx
│           └── YearlyExpense.jsx
```

## Adding a new screen later

1. Create the page file under `src/pages/` (or a subfolder if it belongs to
   a section like Office Boys / Reports).
2. Add a `<Route>` for it in `src/App.jsx`.
3. If it needs its own reusable pieces, add them under `src/components/`.

## Editing content/data

Every page keeps its data in a small array or object near the top of the
file (e.g. `kpiData`, `staffCards`, `ledgerRows`, `tasks`). Change values
there — the UI updates automatically, no need to touch the JSX below it.

## Connecting a real backend later

Right now all data lives in React state (`useState`) inside each page, and
login is a stub that accepts anything. When you have a real API:
1. Replace the `login()` function in `AuthContext.jsx` with a real API call.
2. Replace each page's initial `useState(mockData)` with a `useEffect` that
   fetches from your API.
3. Replace the `onSave`/`onClick` handlers that currently just update local
   state with real API calls (they're already isolated in one place per
   page, so this is a find-and-replace job, not a rewrite).

