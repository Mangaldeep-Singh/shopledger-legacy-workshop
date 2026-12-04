# Repository Guidelines

## Tech Stack

ShopLedger runs on Node.js with CommonJS modules, Express 4, and body-parser. The browser UI uses HTML, CSS, and plain JavaScript. The server persists shop records in a JSON file.

## Module Map

- `server.js` serves `public/`, mounts the API routers, and handles printable invoices.
- `routes/` contains the products, orders, customers, and reports routers.
- In `lib/`, `inventory.js` and `orders.js` handle stock and order lifecycle. `pricing.js`, `coupons.js`, and `tax.js` calculate checkout totals.
- Also in `lib/`, `ledger.js` manages customer credit and settlements, `invoice.js` renders invoices, `reports.js` builds summaries, and `dates.js` supplies date helpers.
- `config.js` holds runtime settings and business rules. `lib/store.js` reads and writes `data/db.json`.

## Run and Test

- `npm start` runs `node server.js`. Open `http://localhost:3000` unless `PORT` is set.
- `npm test` currently prints “Error: no test specified” and exits with status 1.

## Strict Rules

1. Always write characterization tests that capture the current behavior before changing any behavior.
2. Only touch the modules relevant to the active ticket.
3. Tests must never read from or write to `data/db.json`. Use independent fixtures or an in-memory store.
4. Do not add any new dependencies.
5. Never push changes to GitHub or open pull requests directly. Always ask the user for permission and give them the exact `git` or `gh` commands to run themselves.
