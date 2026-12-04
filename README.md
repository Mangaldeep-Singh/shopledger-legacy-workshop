# ShopLedger

ShopLedger is a point-of-sale and bookkeeping app for a wholesale and retail shop. Staff can bill a cart, print a GST invoice, track stock, and record payments against a customer's *khata* (credit account).

## Run locally

From the repository root, use Node.js and npm to install the existing dependencies and start Express:

```sh
npm install
npm start
```

Open [localhost:3000](http://localhost:3000). The server also serves the browser UI, so there is no separate frontend build. Set the `PORT` environment variable to use another port.

**For a walkthrough, use a disposable copy of the repository.** Placing or cancelling an order and recording a settlement write to that copy's `data/db.json`.

## Find your way around

| Tab | What you can do |
| --- | --- |
| New Order (POS) | Select products, preview a coupon, choose a payment mode, and place an order. |
| Order History | Find an order, open its printable invoice, or cancel it. |
| Customer Khata (Credit) | Review balances and record repayments. |
| Inventory & GST Audit | Inspect stock and compare invoice figures with the amounts recorded at checkout. |

## Follow an order through the code

The cart in `public/js/app.js` sends `POST /api/orders` to `routes/orders.js`. The handler checks stock, calculates discounts and GST, and checks the credit limit for khata orders. It deducts stock, records the order and audit entry, and saves through `lib/store.js`.

Opening the invoice makes a separate request to `GET /orders/:id/invoice` in `server.js`. The handler loads the saved order and passes it to `lib/invoice.js`, which uses the checkout calculation in `lib/pricing.js`. Coupon rules and HSN tax slabs live in `config.js`. See the [architecture diagram](docs/architecture.svg) for the full module map.

## Run the tests

```sh
node --test
```

The invoice tests use in-memory orders to check coupon caps, GST rates, and audit agreement. The `npm test` script is a placeholder and exits with an error. Read the [contributor guidelines](AGENTS.md) before changing behavior.
