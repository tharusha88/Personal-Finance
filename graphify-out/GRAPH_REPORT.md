# Graph Report - Personal-Finance  (2026-12-29)

## Corpus Check
- 48 files · ~15,030 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .css 1)

## Summary
- 331 nodes · 990 edges · 14 communities (13 shown, 1 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a639fec3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- main.py
- App.jsx
- lkr
- orders.py
- frontend/package.json
- test_money.py
- FinancePage.jsx
- create_order
- React + Vite
- package.json
- record_customer_sale
- confirm_order
- field_validator
- OrderCreate

## God Nodes (most connected - your core abstractions)
1. `App()` - 29 edges
2. `Button()` - 29 edges
3. `lkr()` - 28 edges
4. `apiRequest()` - 21 edges
5. `CustomersPage()` - 20 edges
6. `react` - 19 edges
7. `IconButton()` - 17 edges
8. `Empty()` - 17 edges
9. `lucide-react` - 16 edges
10. `TransactionTable()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `AccountsPage()` --indirect_call--> `isTransfer()`  [INFERRED]
  frontend/src/pages/AccountsPage.jsx → frontend/src/lib/finance.js
- `update_transaction()` --calls--> `find_transfer_pair()`  [EXTRACTED]
  backend/main.py → backend/services.py
- `update_transaction()` --calls--> `transaction_to_dict()`  [EXTRACTED]
  backend/main.py → backend/services.py
- `get_transactions()` --calls--> `transaction_to_dict()`  [EXTRACTED]
  backend/main.py → backend/services.py
- `delete_transaction()` --calls--> `find_transfer_pair()`  [EXTRACTED]
  backend/main.py → backend/services.py

## Import Cycles
- None detected.

## Communities (14 total, 1 thin omitted)

### Community 0 - "main.py"
Cohesion: 0.14
Nodes (12): CustomerCreate, CustomerUpdate, delete_customer(), delete_transaction(), get_customers(), get_transactions(), OrderRecord, read_root() (+4 more)

### Community 1 - "App.jsx"
Cohesion: 0.11
Nodes (44): App(), isPositive(), settleMonth(), BottomNav(), Count(), ICONS, PAGES, Sidebar() (+36 more)

### Community 2 - "lkr"
Cohesion: 0.11
Nodes (52): BillForm(), CustomerPicker(), ItemRow(), PAYMENT_LABELS, BarList(), IncomeExpenseChart(), tick, GoalMeter() (+44 more)

### Community 3 - "orders.py"
Cohesion: 0.20
Nodes (3): get_db(), iso_utc(), to_money()

### Community 4 - "frontend/package.json"
Cohesion: 0.06
Nodes (45): dependencies, @fontsource-variable/geist@^6.0.1, lucide-react@^1.16.0, react@^19.2.6, react-dom@^19.2.6, recharts@^3.8.1, @tailwindcss/vite@^4.3.0, devDependencies (+37 more)

### Community 5 - "test_money.py"
Cohesion: 0.12
Nodes (16): client(), balance(), customers(), ledger(), make_order(), test_cancelled_order_is_kept_but_adds_no_money(), test_confirm_records_full_sale_and_separate_postage(), test_confirming_twice_records_one_sale() (+8 more)

### Community 6 - "FinancePage.jsx"
Cohesion: 0.15
Nodes (22): BalancePanel(), NOTES, Trend(), buildAlerts(), daysToBirthday(), cell(), downloadTransactions(), isInMonth() (+14 more)

### Community 7 - "create_order"
Cohesion: 0.18
Nodes (9): Order, OrderItem, cancel_order(), create_order(), get_pending_order(), items_total(), list_orders(), order_to_dict() (+1 more)

### Community 9 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 10 - "package.json"
Cohesion: 0.67
Nodes (3): dependencies, recharts@^3.8.1, recharts

### Community 11 - "record_customer_sale"
Cohesion: 0.27
Nodes (5): create_customer(), Customer, find_customer(), find_transfer_pair(), record_customer_sale()

### Community 12 - "confirm_order"
Cohesion: 0.43
Nodes (6): create_transaction(), create_transfer(), Transaction, confirm_order(), transaction_to_dict(), utc_now()

### Community 14 - "OrderCreate"
Cohesion: 0.25
Nodes (3): OrderCreate, OrderItemIn, TrackingUpdate

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `App.jsx` to `lkr`, `frontend/package.json`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `main.py` be split into smaller, more focused modules?**
  _Cohesion score 0.14130434782608695 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lkr` to `App.jsx`, `frontend/package.json`, `FinancePage.jsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11131276467029642 - nodes in this community are weakly interconnected._
- **Should `lkr` be split into smaller, more focused modules?**
  _Cohesion score 0.1112618724559023 - nodes in this community are weakly interconnected._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.061170212765957445 - nodes in this community are weakly interconnected._
- **Should `test_money.py` be split into smaller, more focused modules?**
  _Cohesion score 0.12433862433862433 - nodes in this community are weakly interconnected._