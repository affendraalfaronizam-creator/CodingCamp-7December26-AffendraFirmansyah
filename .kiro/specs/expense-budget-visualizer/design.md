# Design Document

## Overview

The Expense & Budget Visualizer is a single-page application (SPA) delivered as three static files: `index.html`, `css/style.css`, and `js/script.js`. There is no build step and no server. The entire application state lives in a plain JavaScript array that is serialized to `localStorage` on every mutation. Chart.js (loaded from CDN) renders the pie chart into a `<canvas>` element.

### Key Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Persistence | `localStorage` only | No backend required; survives refresh; simple API |
| Chart library | Chart.js 4 (CDN) | Minimal setup; well-documented; responsive canvas |
| State model | Single in-memory array + save-on-write | Simplest correct approach for vanilla JS |
| Theme | CSS custom properties + `data-theme` on `<html>` | Easy dark/light swap; no JS style manipulation |
| IDs | `crypto.randomUUID()` or timestamp fallback | Collision-free delete without indices |
| Sorting | In-memory sort of display copy | Does not mutate saved order; re-applied on each render |

---

## Architecture

```mermaid
flowchart TD
    A[index.html] --> B[css/style.css]
    A --> C[js/script.js]
    A --> D[Chart.js CDN]

    C --> E[State: transactions array]
    E --> F[localStorage]
    E --> G[renderAll]
    G --> G1[renderBalance]
    G --> G2[renderList]
    G --> G3[renderChart]
    G --> G4[renderMonthlySummary]
```

`renderAll()` is the single re-render entry point. Every mutation (add, delete, theme toggle, sort change) calls `renderAll()` after updating state and persisting to `localStorage`.

---

## Components and Interfaces

### HTML Structure (`index.html`)

```
<html data-theme="light">
  <head> … Chart.js CDN … </head>
  <body>
    <header>
      <h1>Expense & Budget Visualizer</h1>
      <button id="theme-toggle">🌙 Dark Mode</button>
    </header>

    <main>
      <!-- Balance card -->
      <section id="balance-section">
        <p class="balance-label">Total Balance</p>
        <h2 id="balance-display">$0.00</h2>
      </section>

      <!-- Input form -->
      <section id="form-section">
        <form id="transaction-form">
          <label for="item-name">Item Name</label>
          <input id="item-name" type="text" placeholder="e.g. Coffee" />

          <label for="amount">Amount</label>
          <input id="amount" type="number" min="0.01" step="0.01" placeholder="0.00" />

          <label for="category">Category</label>
          <select id="category">
            <option value="">-- Select category --</option>
            <option value="Food">Food</option>
            <option value="Transport">Transport</option>
            <option value="Fun">Fun</option>
          </select>

          <p id="form-error" role="alert" aria-live="polite"></p>
          <button type="submit">Add Transaction</button>
        </form>
      </section>

      <!-- Sort controls -->
      <section id="list-section">
        <div id="sort-controls">
          <label for="sort-select">Sort by:</label>
          <select id="sort-select">
            <option value="default">Date Added</option>
            <option value="amount-asc">Amount ↑</option>
            <option value="amount-desc">Amount ↓</option>
            <option value="category-asc">Category A–Z</option>
          </select>
        </div>
        <ul id="transaction-list"></ul>
      </section>

      <!-- Chart -->
      <section id="chart-section">
        <h3>Spending by Category</h3>
        <canvas id="spending-chart"></canvas>
        <p id="chart-empty-msg">No transactions yet.</p>
      </section>

      <!-- Monthly summary -->
      <section id="summary-section">
        <h3>Monthly Summary</h3>
        <ul id="monthly-summary-list"></ul>
      </section>
    </main>
  </body>
</html>
```

### JavaScript Module (`js/script.js`)

All code lives in an IIFE to avoid global pollution.

#### Data Model

```js
// Transaction object shape
{
  id: string,          // crypto.randomUUID() or Date.now().toString()
  name: string,        // item name, trimmed
  amount: number,      // positive float, stored as number
  category: string,    // "Food" | "Transport" | "Fun"
  date: string         // ISO 8601 date string, e.g. "2026-12-11"
}
```

#### State

```js
let transactions = [];      // in-memory source of truth
let currentSort = 'default'; // active sort key
let chartInstance = null;    // Chart.js instance reference
```

#### Core Functions

| Function | Responsibility |
|---|---|
| `loadFromStorage()` | Parse `localStorage` key; populate `transactions`; call `renderAll()` |
| `saveToStorage()` | Serialize `transactions` to `localStorage` |
| `addTransaction(name, amount, category)` | Create transaction object; push to `transactions`; `saveToStorage()`; `renderAll()` |
| `deleteTransaction(id)` | Filter `transactions`; `saveToStorage()`; `renderAll()` |
| `renderAll()` | Calls all four render sub-functions |
| `renderBalance()` | Sum `transactions.map(t => t.amount)`; update `#balance-display` |
| `renderList()` | Apply sort; build `<li>` items with delete buttons; replace `#transaction-list` innerHTML; show empty-state message when no transactions exist |
| `renderChart()` | Aggregate amounts by category; hide canvas and show empty-state message when no transactions; destroy + recreate Chart.js instance otherwise |
| `renderMonthlySummary()` | Group by `YYYY-MM`; sort descending; build `<li>` items |
| `sortTransactions(arr)` | Returns a sorted copy based on `currentSort`; never mutates source |
| `validateForm(name, amount, category)` | Returns `{ valid: boolean, message: string }` |
| `initTheme()` | Read OS preference via `prefers-color-scheme`; apply `data-theme` to `<html>` |
| `toggleTheme()` | Flip `data-theme` to the opposite value (dark→light, light→dark); persist preference to `localStorage`; update button label; call `renderChart()` to redraw with theme colors |

#### Event Listeners

```
DOMContentLoaded        → loadFromStorage(); initTheme()
#transaction-form submit → validateForm() → addTransaction() (blocks on any empty/invalid field)
#transaction-list click (delete button) → deleteTransaction(id)
#sort-select change      → update currentSort; renderList()
#theme-toggle click      → toggleTheme() (always flips to opposite theme)
```

---

## Data Models

### localStorage Schema

Key: `"ebv_transactions"`
Value: JSON array of Transaction objects (see above shape).

```js
// Example stored value
[
  { "id": "abc123", "name": "Coffee", "amount": 4.5, "category": "Food", "date": "2026-12-11" },
  { "id": "def456", "name": "Bus pass", "amount": 20, "category": "Transport", "date": "2026-12-10" }
]
```

---

## CSS Architecture (`css/style.css`)

### CSS Custom Properties (Tokens)

```css
:root {
  --bg-primary: #f4f6fb;
  --bg-card: #ffffff;
  --text-primary: #1a1d2e;
  --text-secondary: #6b7280;
  --accent-blue: #3b82f6;
  --accent-green: #10b981;
  --accent-red: #ef4444;
  --shadow: 0 2px 8px rgba(0,0,0,0.08);
  --radius: 12px;
}

[data-theme="dark"] {
  --bg-primary: #0f1117;
  --bg-card: #1e2130;
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --shadow: 0 2px 8px rgba(0,0,0,0.4);
}
```

### Layout Strategy

- Mobile-first; single column by default.
- At `min-width: 768px`, main grid switches to two columns: form/list on the left, chart on the right.
- Balance section spans full width.
- Monthly summary below the two-column section.

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage` parse error | Catch JSON.parse exception; fall back to empty array; log warning |
| `localStorage` quota exceeded | Catch `setItem` exception; show user-facing error message |
| `crypto.randomUUID` unavailable | Fall back to `Date.now().toString() + Math.random()` |
| Chart.js not loaded (CDN fail) | Guard `typeof Chart !== 'undefined'`; skip chart render; show fallback text |
| Invalid form submission | Show inline error in `#form-error`; do not add transaction |

---

## Testing Strategy

This project is a UI-only, side-effect-centric application with no isolated pure-logic modules suited to property-based testing. The recommended strategy is:

- **Manual smoke tests** in Chrome, Firefox, Edge, and Safari covering each acceptance criterion.
- **Example-based tests** (optionally with a lightweight runner like QUnit or plain `console.assert`) for `validateForm`, `sortTransactions`, `renderBalance`, and `renderMonthlySummary` using fixed fixtures.
- **Visual regression** via browser DevTools device emulation for 320 px and 1024 px breakpoints.
- **Accessibility check** via browser built-in tools or axe DevTools for form labels and ARIA attributes.

Property-based testing is not applicable here: the application's behavior is dominated by DOM side effects and Chart.js rendering rather than pure functions with complex input spaces.

## Correctness Properties

### Property 1: Balance equals sum of all transaction amounts

For any array of transactions, the displayed balance SHALL equal the arithmetic sum of all `amount` fields. This invariant is verified by example-based tests using fixed fixtures.

**Validates: Requirements 3.1, 3.2, 3.3**

### Property 2: Category totals are non-negative and sum to the total balance

For any array of transactions, the sum of per-category totals SHALL equal the total balance, and each category total SHALL be ≥ 0. This invariant governs the chart data fed to Chart.js.

**Validates: Requirements 4.1, 4.2**

### Property 3: Sorted list is a permutation of the original list

For any sort key, `sortTransactions(arr)` SHALL return an array containing exactly the same elements as `arr` with no additions or omissions, only in a different order.

**Validates: Requirements 7.1, 7.2, 7.3**

### Property 4: Monthly summary totals equal the total balance

The sum of all monthly summary totals SHALL equal the total balance for any set of transactions.

**Validates: Requirements 6.1, 6.2**

