const test = require('node:test');
const assert = require('node:assert/strict');
const pricing = require('../lib/pricing');
const invoice = require('../lib/invoice');
const reports = require('../lib/reports');

// Checkout persists HSN on each item. It does not persist a gstRate override.
function calculate(items, coupon) {
  const checkout = pricing.computeTotals(items, coupon);
  const { subtotal, discount, tax, total } = checkout;
  const order = { items, coupon, subtotal, discount, tax, total };
  const printed = invoice.computeInvoiceFigures(order);
  const audit = reports.getGstReconciliation({ orders: [order] });
  return { checkout, printed, matched: audit.rows[0].matched };
}

function assertFigures(actual, expected) {
  const { discount, tax, cgst, sgst, total } = actual;
  assert.deepEqual({ discount, tax, cgst, sgst, total }, expected);
}

test('SAVE10 below the cap discounts the subtotal before GST', () => {
  const { checkout, printed, matched } = calculate([{ hsn: '1006', price: 510, qty: 2 }], 'SAVE10');
  assertFigures(checkout, { discount: 102, tax: 45.90, cgst: 22.95, sgst: 22.95, total: 963.90 });
  assertFigures(printed, { discount: 102, tax: 45.90, cgst: 22.95, sgst: 22.95, total: 963.90 });
  assert.equal(matched, true);
});

test('SAVE10 on 2240 caps the invoice discount at 150', () => {
  // An 18% item isolates coupon handling from the HSN rate mismatch.
  const { checkout, printed, matched } = calculate([{ hsn: '0902', price: 1120, qty: 2 }], 'SAVE10');
  assertFigures(checkout, { discount: 150, tax: 376.20, cgst: 188.10, sgst: 188.10, total: 2466.20 });
  assertFigures(printed, { discount: 150, tax: 376.20, cgst: 188.10, sgst: 188.10, total: 2466.20 });
  assert.equal(matched, true);
});

test('the invoice applies 5% and 12% HSN rates without a coupon', () => {
  const { checkout, printed, matched } = calculate([
    { hsn: '1006', price: 100, qty: 1 },
    { hsn: '0405', price: 100, qty: 2 }
  ], '');
  assert.deepEqual(checkout.lines.map(line => [line.gstPercent, line.tax]), [[5, 5], [12, 24]]);
  assert.deepEqual(printed.rows.map(row => [row.gstPercent, row.lineTax]), [[5, 5], [12, 24]]);
  assertFigures(checkout, { discount: 0, tax: 29, cgst: 14.50, sgst: 14.50, total: 329 });
  assertFigures(printed, { discount: 0, tax: 29, cgst: 14.50, sgst: 14.50, total: 329 });
  assert.equal(matched, true);
});

test('checkout and invoice agree on all-18% HSN items without a coupon', () => {
  const { checkout, printed, matched } = calculate([
    { hsn: '0902', price: 100, qty: 2 },
    { hsn: '0901', price: 50, qty: 1 }
  ], '');
  const expected = { discount: 0, tax: 45, cgst: 22.50, sgst: 22.50, total: 295 };
  assertFigures(checkout, expected);
  assertFigures(printed, expected);
  assert.equal(matched, true);
});
