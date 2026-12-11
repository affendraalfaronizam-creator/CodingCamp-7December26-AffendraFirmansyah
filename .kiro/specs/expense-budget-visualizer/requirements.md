# Requirements Document

## Introduction

The Expense & Budget Visualizer is a mobile-first web application that allows users to record daily financial transactions, monitor their total balance, and visualize spending by category. The application runs entirely in the browser with no backend, storing all data in the browser's Local Storage. It is built with HTML5, CSS3, and vanilla JavaScript, using Chart.js for pie chart visualization.

## Glossary

- **Transaction**: A single recorded expense entry consisting of an item name, a positive monetary amount, and a category.
- **Category**: A classification for a transaction; one of Food, Transport, or Fun.
- **Balance**: The sum of all transaction amounts currently stored in the application.
- **Chart**: A pie chart rendered by Chart.js showing the proportion of spending per category.
- **Local Storage**: The browser's Web Storage API used to persist transaction data across page refreshes.
- **Monthly Summary**: A grouped view showing the total transaction amounts per calendar month.
- **Dark Mode / Light Mode**: Two visual themes the user can toggle between.
- **System**: The Expense & Budget Visualizer web application.

---

## Requirements

### Requirement 1: Transaction Input Form

**User Story:** As a user, I want to enter a transaction with a name, amount, and category so that I can record my daily expenses.

#### Acceptance Criteria

1.1 THE System SHALL provide a form containing a text input for item name, a number input for amount, a dropdown selector with options Food, Transport, and Fun, and an "Add Transaction" button.

1.2 WHEN the user submits the form with any field empty, THE System SHALL block the submission, display a validation error message indicating which fields are required, and SHALL NOT add the transaction until all fields contain valid values.

1.3 WHEN the user submits the form with an amount that is not a positive number, THE System SHALL display a validation error message and SHALL NOT add the transaction.

1.4 WHEN the user submits a valid form, THE System SHALL add the transaction to the transaction list, update the balance, update the chart, persist the data to Local Storage, and reset the form fields to their default empty/placeholder state.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see all my recorded transactions so that I can review my spending history.

#### Acceptance Criteria

2.1 THE System SHALL display all stored transactions in a list, each showing the item name, amount, and category.

2.5 WHEN no transactions exist, THE System SHALL display an empty-state message within the transaction list area indicating that no transactions have been recorded yet.

2.2 THE System SHALL provide a delete button on each transaction list item.

2.3 WHEN the user clicks the delete button on a transaction, THE System SHALL remove that transaction from the list, update the balance, update the chart, and remove it from Local Storage.

2.4 WHEN a transaction is added or deleted, THE System SHALL update the transaction list immediately without requiring a page reload.

---

### Requirement 3: Total Balance Display

**User Story:** As a user, I want to see my total balance prominently so that I can know how much I have spent at a glance.

#### Acceptance Criteria

3.1 THE System SHALL display the total balance as the sum of all recorded transaction amounts prominently at the top of the page.

3.2 WHEN a transaction is added or deleted, THE System SHALL recalculate and update the displayed total balance immediately.

3.3 WHEN there are no transactions, THE System SHALL display a balance of 0.00.

---

### Requirement 4: Pie Chart Visualization

**User Story:** As a user, I want to see a pie chart of my spending by category so that I can quickly understand where my money goes.

#### Acceptance Criteria

4.1 THE System SHALL render a pie chart using Chart.js that shows the total spending amount per category.

4.2 WHEN a transaction is added or deleted, THE System SHALL update the pie chart data immediately to reflect the current category totals.

4.3 WHEN no transactions exist, THE System SHALL hide the pie chart and display an empty-state message in the chart area explaining that no spending data is available.

---

### Requirement 5: Data Persistence

**User Story:** As a user, I want my transactions to be saved so that my data is not lost when I close or refresh the page.

#### Acceptance Criteria

5.1 WHEN the application loads, THE System SHALL read all transactions from Local Storage and populate the transaction list, balance, and chart with that data.

5.2 WHEN a transaction is added, THE System SHALL write the updated transaction list to Local Storage before updating the UI.

5.3 WHEN a transaction is deleted, THE System SHALL write the updated transaction list to Local Storage before updating the UI.

---

### Requirement 6: Monthly Summary

**User Story:** As a user, I want to see a summary of my transactions grouped by month so that I can track my spending trends over time.

#### Acceptance Criteria

6.1 THE System SHALL display a monthly summary section that groups transactions by calendar month and year and shows the total amount spent per month.

6.2 WHEN a transaction is added or deleted, THE System SHALL update the monthly summary immediately.

---

### Requirement 7: Sorting

**User Story:** As a user, I want to sort my transaction list so that I can find or compare transactions more easily.

#### Acceptance Criteria

7.1 THE System SHALL provide sorting controls that allow the user to sort the transaction list by amount (ascending and descending) or by category (alphabetical).

7.2 WHEN the user selects a sort option, THE System SHALL re-render the transaction list in the chosen order immediately.

7.3 WHEN a new transaction is added, THE System SHALL apply the currently active sort order to the updated list.

---

### Requirement 8: Dark/Light Mode Toggle

**User Story:** As a user, I want to switch between dark and light themes so that I can use the application comfortably in different lighting conditions.

#### Acceptance Criteria

8.1 THE System SHALL provide a toggle control that switches the application between a light theme and a dark theme, always switching to the opposite of the current theme (dark → light, light → dark).

8.2 WHEN the user activates the dark mode toggle, THE System SHALL apply dark-themed colors to all UI components including the chart.

8.3 WHEN the user activates the light mode toggle, THE System SHALL restore the light-themed colors to all UI components.

8.4 WHERE the browser or OS reports a preferred color scheme, THE System SHALL apply that preference as the initial theme on first load.

---

### Requirement 9: Responsive Design

**User Story:** As a user, I want the application to work well on both mobile and desktop devices so that I can use it anywhere.

#### Acceptance Criteria

9.1 THE System SHALL use a mobile-first responsive layout that renders correctly on screen widths from 320 px upward.

9.2 THE System SHALL use semantic HTML elements and accessible labels on all form controls.

9.3 THE System SHALL produce no JavaScript errors in the browser console during normal operation on modern Chrome, Firefox, Edge, and Safari.
