const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

for (const product of [
  { id: 1, sku: 'DRY-001', name: 'A2 Gir Cow Ghee 500ml', stock: 1, reserved: 0 },
  { id: 2, sku: 'SPC-001', name: 'Byadgi Chilli Powder', stock: 4, reserved: 3 }
]) {
  test('selling the last sellable unit of ' + product.sku + ' succeeds', () => {
    assert.equal(inventory.getSellableStock(product), 1);
    const items = [{ id: product.id, qty: 1 }];
    const reserved = product.reserved;
    assert.deepEqual(inventory.check([product], items), { ok: true });
    inventory.reserve([product], items);
    assert.equal(product.stock, reserved);
    assert.equal(product.reserved, reserved);
  });
}

test('selling one of two sellable units succeeds and leaves reservations intact', () => {
  const product = { id: 2, stock: 5, reserved: 3 };
  const items = [{ id: 2, qty: 1 }];
  assert.equal(inventory.getSellableStock(product), 2);
  assert.deepEqual(inventory.check([product], items), { ok: true });
  inventory.reserve([product], items);
  assert.deepEqual(product, { id: 2, stock: 4, reserved: 3 });
});

test('requesting one more than sellable stock fails', () => {
  const product = { id: 2, name: 'Chilli', stock: 4, reserved: 3 };
  assert.deepEqual(inventory.check([product], [{ id: 2, qty: 2 }]), {
    ok: false, msg: 'Chilli is out of stock (1 sellable available)'
  });
});

test('repeated lines cannot collectively exceed sellable stock', () => {
  const product = { id: 1, stock: 3, reserved: 0 };
  const items = [{ id: 1, qty: 2 }, { id: 1, qty: 2 }];
  assert.equal(inventory.check([product], items).ok, false);
});

test('cancelling a pending order restores physical stock exactly once', () => {
  const db = { products: [{ id: 2, stock: 7, reserved: 3 }], orders: [], nextOrderId: 1007 };
  const items = [{ id: 2, qty: 2 }];
  inventory.reserve(db.products, items);
  const order = orders.add(db, { items, status: 'pending' });
  assert.equal(order.status, 'pending');
  assert.equal(db.products[0].stock, 5);

  const result = orders.cancel(db, order.id, 'Customer request');
  assert.equal(result.ok, true);
  assert.equal(db.orders[0].status, 'cancelled');
  assert.deepEqual(db.products[0], { id: 2, stock: 7, reserved: 3 });
  assert.equal(orders.cancel(db, order.id, 'Retry').ok, false);
  assert.deepEqual(db.products[0], { id: 2, stock: 7, reserved: 3 });
});

test('an already cancelled order rejects a second cancellation without changing state', () => {
  const db = {
    products: [{ id: 2, stock: 5, reserved: 3 }],
    orders: [{ id: 1007, items: [{ id: 2, qty: 2 }], status: 'cancelled', cancelReason: 'Original' }]
  };
  const before = structuredClone(db);
  assert.deepEqual(orders.cancel(db, 1007, 'Second request'), {
    ok: false, error: 'Order #1007 is already cancelled'
  });
  assert.deepEqual(db, before);
});
