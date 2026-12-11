# Implementation Plan: Expense & Budget Visualizer

## Overview

Build the Expense & Budget Visualizer as three static files (`index.html`, `css/style.css`, `js/script.js`). Tasks progress from scaffolding → HTML structure → CSS → JS core → JS render functions → event wiring → dark mode → QA. Each wave can begin only after the previous wave's leaf tasks are complete.

## Tasks

- [x] 1. Set up project file structure
  - [x] 1.1. Create `index.html` at workspace root with HTML5 boilerplate, Chart.js CDN `<script>` tag, and links to `css/style.css` and `js/script.js`
    _Requirements: 9.2_
  - [x] 1.2. Create `css/style.css` inside a `css/` folder
    _Requirements: 9.1_
  - [x] 1.3. Create `js/script.js` inside a `js/` folder
    _Requirements: 9.3_

- [x] 2. Build the HTML skeleton
  - [x] 2.1. Add `<header>` with app title `<h1>` and `<button id="theme-toggle">`
    _Requirements: 8.1, 9.2_
  - [x] 2.2. Add balance card `<section id="balance-section">` with `<h2 id="balance-display">$0.00</h2>`
    _Requirements: 3.1_
  - [x] 2.3. Add transaction form `<form id="transaction-form">` with labeled inputs (item name text, amount number, category dropdown with Food/Transport/Fun), error paragraph `<p id="form-error" role="alert">`, and submit button
    _Requirements: 1.1, 9.2_
  - [x] 2.4. Add sort controls `<select id="sort-select">` with options (Date Added, Amount ↑, Amount ↓, Category A–Z) and `<ul id="transaction-list">`
    _Requirements: 7.1_
  - [x] 2.5. Add chart section with `<canvas id="spending-chart">` and `<p id="chart-empty-msg">`
    _Requirements: 4.1, 4.3_
  - [x] 2.6. Add monthly summary section with `<ul id="monthly-summary-list">`
    _Requirements: 6.1_

- [x] 3. Implement CSS styling and responsive layout
  - [x] 3.1. Define CSS custom properties for light theme under `:root` and dark theme under `[data-theme="dark"]`
    _Requirements: 8.2, 8.3_
  - [x] 3.2. Style global reset, body background, typography, and card components with shadow and rounded corners
    _Requirements: 9.1_
  - [x] 3.3. Style the header bar with flex layout and theme-toggle button
    _Requirements: 8.1_
  - [x] 3.4. Style the balance card with large prominent font and accent color
    _Requirements: 3.1_
  - [x] 3.5. Style the transaction form with stacked labels, full-width inputs, and primary submit button
    _Requirements: 1.1, 9.2_
  - [x] 3.6. Style transaction list items with flex row (name | amount | category | delete) and hover effect
    _Requirements: 2.1, 2.2_
  - [x] 3.7. Style the monthly summary list in a compact card layout
    _Requirements: 6.1_
  - [x] 3.8. Apply responsive two-column grid at `min-width: 768px` (form/list left, chart right; balance and summary full-width)
    _Requirements: 9.1_
  - [x] 3.9. Style form validation error message in accent-red
    _Requirements: 1.2, 1.3_

- [x] 4. Implement core JavaScript state and persistence
  - [x] 4.1. Create IIFE wrapper; declare `let transactions = []`, `let currentSort = 'default'`, `let chartInstance = null`
    _Requirements: 9.3_
  - [x] 4.2. Implement `loadFromStorage()`: parse `localStorage.getItem('ebv_transactions')` with try/catch fallback to empty array; call `renderAll()`
    _Requirements: 5.1_
  - [x] 4.3. Implement `saveToStorage()`: serialize `transactions` with `JSON.stringify`; wrap `setItem` in try/catch for quota errors
    _Requirements: 5.2, 5.3_
  - [x] 4.4. Implement `addTransaction(name, amount, category)`: generate ID via `crypto.randomUUID()` with `Date.now()` fallback; push to `transactions`; call `saveToStorage()` then `renderAll()`
    _Requirements: 1.4, 5.2_
  - [x] 4.5. Implement `deleteTransaction(id)`: filter `transactions`; call `saveToStorage()` then `renderAll()`
    _Requirements: 2.3, 5.3_

- [x] 5. Implement render functions
  - [x] 5.1. Implement `renderBalance()`: sum amounts; format as currency string; set `#balance-display` text content
    _Requirements: 3.1, 3.2, 3.3_
  - [x] 5.2. Implement `sortTransactions(arr)`: return sorted copy based on `currentSort` (default, amount-asc, amount-desc, category-asc) without mutating input
    _Requirements: 7.1, 7.2, 7.3_
  - [x] 5.3. Implement `renderList()`: call `sortTransactions(transactions)`; build `<li>` elements with item name, amount, category badge, and delete button carrying `data-id`; show an empty-state message when `transactions` is empty; set `#transaction-list` innerHTML
    _Requirements: 2.1, 2.2, 2.4, 2.5_
  - [x] 5.4. Implement `renderChart()`: aggregate amounts by category; when no transactions exist hide the `<canvas>` element and show `#chart-empty-msg` explaining no data is available; otherwise hide the message, show the canvas, destroy existing `chartInstance`, and create a new `Chart` instance with pie type
    _Requirements: 4.1, 4.2, 4.3_
  - [x] 5.5. Implement `renderMonthlySummary()`: group transactions by `YYYY-MM`; sort months descending; build `<li>` items with month label and total; set `#monthly-summary-list` innerHTML
    _Requirements: 6.1, 6.2_
  - [x] 5.6. Implement `renderAll()`: call `renderBalance()`, `renderList()`, `renderChart()`, `renderMonthlySummary()` in sequence
    _Requirements: 1.4, 2.4, 3.2, 4.2, 6.2_

- [x] 6. Implement event listeners and form validation
  - [x] 6.1. Implement `validateForm(name, amount, category)`: return `{ valid: false, message }` for empty name, empty category, or non-positive amount; return `{ valid: true }` otherwise; this ensures no partial or empty transaction can be recorded
    _Requirements: 1.2, 1.3_
  - [x] 6.2. Attach `submit` listener to `#transaction-form`: call `validateForm()`; show error in `#form-error` on failure; on success call `addTransaction()` and reset form
    _Requirements: 1.2, 1.3, 1.4_
  - [x] 6.3. Attach delegated `click` listener on `#transaction-list`: detect delete button by `data-id`; call `deleteTransaction(id)`
    _Requirements: 2.3_
  - [x] 6.4. Attach `change` listener on `#sort-select`: update `currentSort`; call `renderList()`
    _Requirements: 7.2_
  - [x] 6.5. Wire `DOMContentLoaded` event to call `loadFromStorage()` and `initTheme()`
    _Requirements: 5.1, 8.4_

- [x] 7. Implement dark/light mode
  - [x] 7.1. Implement `initTheme()`: check `localStorage` for saved theme; fall back to `prefers-color-scheme` media query; set `data-theme` on `<html>` and update button label
    _Requirements: 8.4_
  - [x] 7.2. Implement `toggleTheme()`: always flip `data-theme` to the opposite value (dark→light, light→dark); persist to `localStorage`; update button label; call `renderChart()` to redraw with theme colors
    _Requirements: 8.1, 8.2, 8.3_
  - [x] 7.3. Attach `click` listener on `#theme-toggle` to call `toggleTheme()`
    _Requirements: 8.1_
  - [x] 7.4. Update `renderChart()` to read `data-theme` and pass appropriate colors to Chart.js plugin config
    _Requirements: 8.2, 8.3_

- [x] 8. Cross-browser testing and quality assurance
  - [x] 8.1. Verify MVP acceptance criteria in Chrome and Firefox: add transaction, delete transaction, balance update, chart update, localStorage persistence
    _Requirements: 1.1–1.4, 2.1–2.4, 3.1–3.3, 4.1–4.3, 5.1–5.3_
  - [x] 8.2. Verify sort, monthly summary, and dark/light toggle features
    _Requirements: 6.1–6.2, 7.1–7.3, 8.1–8.4_
  - [x] 8.3. Verify responsive layout at 320 px and 1024 px breakpoints via DevTools device emulation
    _Requirements: 9.1_
  - [x] 8.4. Confirm zero console errors during normal operation
    _Requirements: 9.3_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "3.9"] },
    { "id": 3, "tasks": ["4.1", "4.2", "4.3", "4.4", "4.5"] },
    { "id": 4, "tasks": ["5.1", "5.2", "5.3", "5.4", "5.5", "5.6"] },
    { "id": 5, "tasks": ["6.1", "6.2", "6.3", "6.4", "6.5"] },
    { "id": 6, "tasks": ["7.1", "7.2", "7.3", "7.4"] },
    { "id": 7, "tasks": ["8.1", "8.2", "8.3", "8.4"] }
  ]
}
```

## Notes

- All tasks target vanilla JavaScript only — no frameworks or build tools.
- Chart.js is loaded from CDN; a guard (`typeof Chart !== 'undefined'`) prevents console errors if the CDN is unavailable.
- The `renderAll()` function is the single re-render entry point; every mutation routes through it after updating state and persisting to localStorage.
- Dark mode chart colors should use the same CSS custom property values as the UI theme to stay visually consistent.
