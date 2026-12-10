const db = require('../db');
const { create, get, list, edit } = require('../orders');
const orderData = require('../data/order1.json');
const helper = require('./test-utils/productTestHelper');

describe('Orders module (real temporary MongoDB)', () => {
  let seededOrders;
  let createdOrder;
  beforeAll(async () => {
    await helper.setupTestData();
    seededOrders = await helper.createTestOrders(5);
    createdOrder = seededOrders[0];
  });
  afterAll(async () => {
    try { await helper.cleanupTestData(); }
    finally { await db.disconnect(); }
  });

  test('list returns the five saved orders', async () => {
    const orders = await list();
    expect(orders).toHaveLength(5);
    expect(new Set(orders.map(order => order._id))).toEqual(new Set(seededOrders.map(order => order._id)));
  });
  test('list applies pagination and status filters', async () => {
    const allOrders = await list();
    const page = await list({ offset: 1, limit: 2, status: 'PENDING' });
    expect(page.map(order => order._id)).toEqual(allOrders.slice(1, 3).map(order => order._id));
    expect(await list({ status: 'COMPLETED' })).toHaveLength(0);
  });
  test('list filters by an associated product', async () => {
    const orders = await list({ productId: helper.testProductIds[0] });
    expect(orders).toHaveLength(1);
    expect(orders[0]._id).toBe(createdOrder._id);
  });
  test('create saves an order with existing, populated product references', async () => {
    // Replace the sample file's hard-coded IDs with actual fixture IDs.
    const input = { ...orderData, products: helper.testProductIds.slice(0, 2) };
    const order = await create(input);
    helper.testOrderIds.push(order._id);
    expect(order).toBeDefined();
    expect(order.buyerEmail).toBe(input.buyerEmail);
    expect(order.status).toBe(input.status);
    expect(order.products.map(product => product._id)).toEqual(input.products);
    expect(order.products[0].urls.regular).toBeDefined();
    expect((await get(order._id))._id).toBe(order._id);
  });
  test('get retrieves the created order by its ID', async () => {
    const order = await get(createdOrder._id);
    expect(order).toBeDefined();
    expect(order._id).toBe(createdOrder._id);
    expect(order.buyerEmail).toBe(createdOrder.buyerEmail);
    expect(order.products[0]._id).toBe(helper.testProductIds[0]);
    expect(order.products[0].description).toBeDefined();
  });
  test('get returns null for an unknown ID', async () => {
    expect(await get('missing-order')).toBeNull();
  });
  test('edit persists the changed status and buyer email', async () => {
    const change = { status: 'COMPLETED', buyerEmail: 'updated@example.com' };
    const editedOrder = await edit(createdOrder._id, change);
    expect(editedOrder).toBeDefined();
    expect(editedOrder._id).toBe(createdOrder._id);
    expect(editedOrder.status).toBe(change.status);
    expect(editedOrder.buyerEmail).toBe(change.buyerEmail);
    const reloaded = await get(createdOrder._id);
    expect(reloaded.status).toBe(change.status);
    expect(reloaded.buyerEmail).toBe(change.buyerEmail);
  });
  test('edit rejects a status outside the schema enum without saving it', async () => {
    const before = await get(createdOrder._id);
    await expect(edit(createdOrder._id, { status: 'INVALID' })).rejects.toThrow();
    expect((await get(createdOrder._id)).status).toBe(before.status);
  });
  test('create rejects an order missing the required buyer email', async () => {
    await expect(create({ products: [helper.testProductIds[0]] })).rejects.toThrow(/buyerEmail/);
  });
});
