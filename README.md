# Expense & Budget Visualizer

A lightweight personal expense tracking and budget visualization web application built with vanilla HTML, CSS, and JavaScript — no frameworks, no build tools, no backend required.

---

## Features

- **Add and delete transactions** — record expenses with a name, amount, and category; remove them with a single click
- **Expense categories** — classify transactions as Food, Transport, or Fun
- **Automatic balance calculation** — total balance updates instantly after every add or delete
- **Transaction sorting** — sort the list by date added, amount (ascending or descending), or category (A–Z)
- **Pie chart visualization** — spending distribution by category rendered with Chart.js
- **Monthly summary** — total spending grouped by month, sorted most recent first
- **Local Storage persistence** — transaction data is saved in the browser and survives page refreshes
- **Light and dark theme** — toggle between themes; preference is remembered across sessions
- **Responsive layout** — single-column on mobile, two-column grid on screens 768 px and wider
- **Form validation** — prevents submission of empty names, missing categories, or non-positive amounts

---

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Page structure and semantic markup |
| CSS3 | Styling, CSS custom properties for theming, responsive grid layout |
| Vanilla JavaScript (ES6+) | Application logic, DOM manipulation, event handling |
| [Chart.js](https://www.chartjs.org/) (CDN) | Pie chart rendering |
| Browser Local Storage | Client-side data persistence |

---

## Project Structure

```
expense-budget-visualizer/
├── index.html        # Main HTML file — entry point
├── css/
│   └── style.css     # All styles, theme variables, and responsive layout
└── js/
    └── script.js     # Application logic wrapped in an IIFE
```

---

## How to Run

No build tools, package manager, or backend server are required.

1. **Download or clone** the repository:
   ```bash
   git clone https://github.com/your-username/expense-budget-visualizer.git
   ```
2. **Open `index.html`** in any modern web browser.

That's it. Chart.js is loaded from a CDN, so an internet connection is needed on first load for the chart to render.

---

## Usage

### Adding a transaction
1. Enter an item name in the **Item Name** field.
2. Enter a positive number in the **Amount** field.
3. Select a category: **Food**, **Transport**, or **Fun**.
4. Click **Add Transaction**.

The balance, transaction list, pie chart, and monthly summary all update immediately.

### Deleting a transaction
Click the **Delete** button on any transaction in the list. The transaction is removed and all totals update instantly.

### Sorting transactions
Use the **Sort by** dropdown above the transaction list to order entries by:
- **Date Added** — original insertion order (default)
- **Amount ↑** — lowest amount first
- **Amount ↓** — highest amount first
- **Category A–Z** — alphabetical by category

### Switching themes
Click the **🌙 Dark Mode** / **☀️ Light Mode** button in the header. The selected theme is saved to Local Storage and applied automatically on the next visit.

---

## Browser Compatibility

Tested and supported on modern browsers:

- Google Chrome (latest)
- Mozilla Firefox (latest)

The application uses standard Web APIs (`localStorage`, `crypto.randomUUID`, CSS custom properties, CSS Grid) available in all evergreen browsers.
