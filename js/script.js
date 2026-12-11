// js/script.js — Expense & Budget Visualizer application logic

(function () {
  'use strict';

  // ── State ──────────────────────────────────────────────────────────────────
  let transactions = [];       // in-memory source of truth
  let currentSort  = 'default'; // active sort key
  let chartInstance = null;    // Chart.js instance reference

  // ── Persistence ────────────────────────────────────────────────────────────

  /**
   * loadFromStorage()
   * Reads the stored transaction list from localStorage, parses it, and
   * assigns it to the in-memory `transactions` array. Falls back to an empty
   * array if the key is absent, the value is not valid JSON, or the parsed
   * result is not an array. Calls renderAll() after populating state.
   *
   * Requirements: 5.1
   */
  function loadFromStorage() {
    try {
      const raw = localStorage.getItem('ebv_transactions');
      if (raw === null) {
        // Key does not exist yet — first visit
        transactions = [];
      } else {
        const parsed = JSON.parse(raw);
        transactions = Array.isArray(parsed) ? parsed : [];
        if (!Array.isArray(parsed)) {
          console.warn('loadFromStorage: stored value was not an array; resetting to [].');
        }
      }
    } catch (err) {
      console.warn('loadFromStorage: could not parse localStorage data; resetting to [].', err);
      transactions = [];
    }
    renderAll();
  }

  /**
   * deleteTransaction(id)
   * Removes the transaction with the given id from the in-memory array,
   * persists the updated list to localStorage, and re-renders the UI.
   *
   * Requirements: 2.3, 5.3
   */
  function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveToStorage();
    renderAll();
  }

  /**
   * saveToStorage()
   * Serializes the current `transactions` array to localStorage.
   * Wraps localStorage.setItem in a try/catch so that a QuotaExceededError
   * (or any other storage error) surfaces as a visible user-facing message
   * rather than a silent failure or uncaught exception.
   *
   * Requirements: 5.2, 5.3
   */
  function saveToStorage() {
    try {
      localStorage.setItem('ebv_transactions', JSON.stringify(transactions));
    } catch (err) {
      // QuotaExceededError or SecurityError — inform the user
      console.warn('saveToStorage: could not write to localStorage.', err);
      const errorEl = document.getElementById('form-error');
      if (errorEl) {
        errorEl.textContent =
          'Storage limit reached. Your latest change could not be saved. ' +
          'Please delete some transactions to free up space.';
      }
    }
  }


  /**
   * addTransaction(name, amount, category)
   * Creates a new transaction object, appends it to `transactions`, persists
   * state, and re-renders the UI.
   *
   * ID generation: prefers crypto.randomUUID() (available in all modern
   * browsers and Node ≥ 14.17). Falls back to a concatenation of Date.now()
   * and Math.random() for environments where the Web Crypto API is unavailable.
   *
   * @param {string} name      - Human-readable description of the transaction.
   * @param {number} amount    - Monetary value (positive = income, negative = expense).
   * @param {string} category - Category label (e.g. "food", "salary").
   *
   * Requirements: 1.4, 5.2
   */
  function addTransaction(name, amount, category) {
    const id =
      (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
        ? crypto.randomUUID()
        : Date.now().toString() + Math.random().toString().slice(2);

    const transaction = {
      id,
      name,
      amount,
      category,
      date: new Date().toISOString().slice(0, 10),
    };

    transactions.push(transaction);
    saveToStorage();
    renderAll();
  }


  /**
   * sortTransactions(arr)
   * Returns a sorted copy of `arr` based on the `currentSort` state variable.
   * Never mutates the input array.
   *
   * Sort modes:
   *   'default'      – preserve insertion order (copy returned as-is)
   *   'amount-asc'   – ascending by amount
   *   'amount-desc'  – descending by amount
   *   'category-asc' – alphabetical by category (A–Z)
   *
   * @param {Array} arr - Array of transaction objects to sort.
   * @returns {Array}   - Sorted copy; original array is unchanged.
   *
   * Requirements: 7.1, 7.2, 7.3
   */
  function sortTransactions(arr) {
    const copy = [...arr];

    switch (currentSort) {
      case 'amount-asc':
        copy.sort((a, b) => a.amount - b.amount);
        break;
      case 'amount-desc':
        copy.sort((a, b) => b.amount - a.amount);
        break;
      case 'category-asc':
        copy.sort((a, b) => a.category.localeCompare(b.category));
        break;
      case 'default':
      default:
        // Preserve insertion order — copy is already in the right order.
        break;
    }

    return copy;
  }

  // ── Render Functions ───────────────────────────────────────────────────────

  /**
   * renderBalance()
   * Sums the `amount` field of every transaction in the `transactions` array
   * and writes the result as a USD currency string to `#balance-display`.
   *
   * - Empty array → "$0.00"
   * - Positive balance → e.g. "$4.50"
   * - Negative balance → e.g. "$-12.75"
   *
   * Requirements: 3.1, 3.2, 3.3
   */
  function renderBalance() {
    const total = transactions.reduce((sum, t) => sum + t.amount, 0);
    const balanceEl = document.getElementById('balance-display');
    if (balanceEl) {
      balanceEl.textContent = '$' + total.toFixed(2);
    }
  }

  /**
   * escapeHtml(str)
   * Escapes the five characters that have special meaning in HTML so that
   * user-supplied strings (names, IDs) can be safely inserted via innerHTML.
   *
   * @param {string} str
   * @returns {string}
   */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * renderList()
   * Renders the transaction list into `#transaction-list`.
   *
   * Retrieves a sorted display copy via `sortTransactions(transactions)` so
   * the saved insertion order in `transactions` is never mutated. For each
   * transaction it builds an `<li>` containing:
   *   - `.tx-name`     – item name
   *   - `.tx-amount`   – amount formatted as $X.XX
   *   - `.tx-category` – category badge
   *   - `.tx-delete`   – delete button with `data-id` attribute
   *
   * When `transactions` is empty, a single empty-state `<li>` is rendered
   * instead (requirement 2.5).
   *
   * Requirements: 2.1, 2.2, 2.4, 2.5
   */
  function renderList() {
    const listEl = document.getElementById('transaction-list');
    if (!listEl) return;

    if (transactions.length === 0) {
      listEl.innerHTML =
        '<li class="tx-empty">No transactions recorded yet.</li>';
      return;
    }

    const sorted = sortTransactions(transactions);

    listEl.innerHTML = sorted.map(function (t) {
      return (
        '<li>' +
          '<span class="tx-name">'     + escapeHtml(t.name)     + '</span>' +
          '<span class="tx-amount">$'  + t.amount.toFixed(2)    + '</span>' +
          '<span class="tx-category">' + escapeHtml(t.category) + '</span>' +
          '<button class="tx-delete" data-id="' + escapeHtml(t.id) + '" ' +
            'aria-label="Delete ' + escapeHtml(t.name) + '">Delete</button>' +
        '</li>'
      );
    }).join('');
  }

  /**
   * renderChart()
   * Aggregates transaction amounts by category (Food, Transport, Fun) and
   * renders a Chart.js pie chart on the `#spending-chart` canvas.
   *
   * - No transactions → hides the canvas and shows `#chart-empty-msg`.
   * - Transactions present → hides the message, shows the canvas, destroys
   *   any existing Chart instance, and creates a new pie chart.
   *
   * Requirements: 4.1, 4.2, 4.3
   */
  function renderChart() {
    const canvas   = document.getElementById('spending-chart');
    const emptyMsg = document.getElementById('chart-empty-msg');

    // Guard against missing DOM elements
    if (!canvas || !emptyMsg) return;

    if (transactions.length === 0) {
      canvas.style.display   = 'none';
      emptyMsg.style.display = 'block';
      return;
    }

    emptyMsg.style.display = 'none';
    canvas.style.display   = 'block';

    // Aggregate amounts by category
    let foodTotal      = 0;
    let transportTotal = 0;
    let funTotal       = 0;

    transactions.forEach(function (t) {
      const cat = (t.category || '').toLowerCase();
      if (cat === 'food')      { foodTotal      += t.amount; }
      else if (cat === 'transport') { transportTotal += t.amount; }
      else if (cat === 'fun')  { funTotal       += t.amount; }
    });

    // Destroy previous chart instance before creating a new one
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }

    // Guard against Chart.js not being loaded
    if (typeof Chart === 'undefined') return;

    const isDark      = document.documentElement.getAttribute('data-theme') === 'dark';
    const legendColor = isDark ? '#f1f5f9' : '#1a1d2e';

    chartInstance = new Chart(canvas.getContext('2d'), {
      type: 'pie',
      data: {
        labels: ['Food', 'Transport', 'Fun'],
        datasets: [{
          data: [foodTotal, transportTotal, funTotal],
          backgroundColor: ['#10b981', '#3b82f6', '#f59e0b'],
        }],
      },
      options: {
        plugins: {
          legend: {
            labels: {
              color: legendColor,
            },
          },
        },
      },
    });
  }

  /**
   * renderMonthlySummary()
   * Groups transactions by the YYYY-MM portion of their `date` field, sorts
   * month keys in descending order (most recent first), and renders a list of
   * month-total pairs into `#monthly-summary-list`.
   *
   * Each list item has the form:
   *   <li>
   *     <span class="summary-month">2024-11</span>
   *     <span class="summary-total">$45.00</span>
   *   </li>
   *
   * When there are no transactions the list shows a single empty-state item.
   *
   * Requirements: 6.1, 6.2
   */
  function renderMonthlySummary() {
    const listEl = document.getElementById('monthly-summary-list');
    if (!listEl) return;

    if (transactions.length === 0) {
      listEl.innerHTML = '<li class="empty-state">No data yet.</li>';
      return;
    }

    // Group totals by YYYY-MM
    const totals = {};
    transactions.forEach(function (t) {
      const month = t.date.slice(0, 7); // "YYYY-MM"
      totals[month] = (totals[month] || 0) + t.amount;
    });

    // Sort month keys descending (most recent first)
    const sortedMonths = Object.keys(totals).sort(function (a, b) {
      return b.localeCompare(a);
    });

    listEl.innerHTML = sortedMonths.map(function (month) {
      return (
        '<li>' +
          '<span class="summary-month">' + month + '</span>' +
          '<span class="summary-total">$' + totals[month].toFixed(2) + '</span>' +
        '</li>'
      );
    }).join('');
  }

  /**
   * renderAll()
   * Single re-render entry point. Calls all four render sub-functions in
   * sequence so every part of the UI reflects the current `transactions` state.
   *
   * Requirements: 1.4, 2.4, 3.2, 4.2, 6.2
   */
  function renderAll() {
    renderBalance();
    renderList();
    renderChart();
    renderMonthlySummary();
  }

  // ── Event Listeners / Validation ──────────────────────────────────────────

  /**
   * Delegated click listener on #transaction-list.
   * Detects delete buttons via data-id and calls deleteTransaction(id).
   *
   * Requirements: 2.3
   */
  var transactionListEl = document.getElementById('transaction-list');
  if (transactionListEl) {
    transactionListEl.addEventListener('click', function (event) {
      if (event.target.dataset.id !== undefined) {
        const id = event.target.dataset.id;
        deleteTransaction(id);
      }
    });
  }

  /**
   * validateForm(name, amount, category)
   * Validates the add-transaction form inputs before a transaction is recorded.
   *
   * Rules (checked in order):
   *   1. `name` must not be blank after trimming whitespace.
   *   2. `category` must be a truthy (non-empty) string.
   *   3. `amount` must be a finite positive number (NaN, 0, and negatives fail).
   *
   * @param {string} name     - Item description from the form field.
   * @param {number} amount   - Parsed numeric amount from the form field.
   * @param {string} category - Selected category value from the form field.
   * @returns {{ valid: boolean, message?: string }}
   *
   * Requirements: 1.2, 1.3
   */
  function validateForm(name, amount, category) {
    if (!name || name.trim() === '') {
      return { valid: false, message: 'Item name is required.' };
    }
    if (!category) {
      return { valid: false, message: 'Please select a category.' };
    }
    if (typeof amount !== 'number' || isNaN(amount) || amount <= 0) {
      return { valid: false, message: 'Amount must be a positive number.' };
    }
    return { valid: true };
  }

  /**
   * Submit handler for #transaction-form.
   * Validates inputs and, on success, adds the transaction and resets the form.
   *
   * Requirements: 1.2, 1.3, 1.4
   */
  var transactionFormEl = document.getElementById('transaction-form');
  if (transactionFormEl) {
    transactionFormEl.addEventListener('submit', function (event) {
      event.preventDefault();

      const name     = document.getElementById('item-name').value;
      const amount   = parseFloat(document.getElementById('amount').value);
      const category = document.getElementById('category').value;

      const result = validateForm(name, amount, category);

      if (!result.valid) {
        document.getElementById('form-error').textContent = result.message;
        return;
      }

      document.getElementById('form-error').textContent = '';
      addTransaction(name.trim(), parseFloat(amount), category);
      event.target.reset();
    });
  }

  var sortSelectEl = document.getElementById('sort-select');
  if (sortSelectEl) {
    sortSelectEl.addEventListener('change', function (event) {
      currentSort = event.target.value;
      renderList();
    });
  }

  /**
   * Click listener on #theme-toggle.
   * Calls toggleTheme() when the button is activated.
   *
   * Requirements: 8.1
   */
  var themeToggleBtn = document.getElementById('theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', toggleTheme);
  }


  // ── Theme ──────────────────────────────────────────────────────────────────

  /**
   * initTheme()
   * Determines the initial colour scheme and applies it on page load.
   *
   * Priority order:
   *   1. Saved value in localStorage ('ebv_theme' key) → 'dark' | 'light'
   *   2. OS/browser preference via prefers-color-scheme media query
   *   3. Implicit default: 'light'
   *
   * Sets `data-theme` on <html> and updates the #theme-toggle button label
   * to reflect the *opposite* action the button will perform next:
   *   dark theme active  → '☀️ Light Mode'
   *   light theme active → '🌙 Dark Mode'
   *
   * Requirements: 8.4
   */
  function initTheme() {
    const saved = localStorage.getItem('ebv_theme');
    let theme;

    if (saved === 'dark' || saved === 'light') {
      theme = saved;
    } else {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    }

    document.documentElement.setAttribute('data-theme', theme);

    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
    }
  }

  /**
   * toggleTheme()
   * Flips the active colour scheme to the opposite value:
   *   dark → light, light → dark.
   * Persists the new value to `localStorage`, updates the toggle button
   * label, and calls `renderChart()` so the chart redraws with the
   * theme-appropriate colours.
   *
   * Requirements: 8.1, 8.2, 8.3
   */
  function toggleTheme() {
    const current  = document.documentElement.getAttribute('data-theme');
    const newTheme = current === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('ebv_theme', newTheme);

    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = newTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
    }

    renderChart();
  }

  // ── Initialisation ─────────────────────────────────────────────────────────

  /**
   * DOMContentLoaded handler
   * Bootstraps the application once the DOM is fully parsed.
   * Loads persisted transactions from localStorage and applies the saved
   * (or OS-default) colour-scheme preference.
   *
   * Requirements: 5.1, 8.4
   */
  document.addEventListener('DOMContentLoaded', function () {
    loadFromStorage();
    initTheme();
  });

})();
