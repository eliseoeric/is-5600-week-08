const db = require('../db');
const { create, get, list, edit } = require('../orders');
const productTestHelper = require('./test-utils/productTestHelper');
const orderData = require('../data/order1.json');

describe('Orders Module', () => {
  let createdOrder;
  let testOrderData;
  const createdOrderIds = [];

  beforeAll(async () => {
    // Prevent these tests from using the regular application database.
    if (!process.env.MONGODB_URI) {
      throw new Error('Enable the Jest MongoDB preset before running.');
    }

    await db.connection.asPromise();
    await productTestHelper.setupTestData();

    testOrderData = {
      ...orderData,
      products: productTestHelper.testProductIds.slice(0, 2),
    };

    for (let i = 0; i < 5; i++) {
      const order = await create({
        ...testOrderData,
        buyerEmail: `order-test-${i}@example.com`,
      });

      createdOrderIds.push(order._id);
    }
  }, 30000);

  afterAll(async () => {
    try {
      if (createdOrderIds.length > 0) {
        await db.model('Order').deleteMany({
          _id: { $in: createdOrderIds },
        });
      }

      await productTestHelper.cleanupTestData();
    } finally {
      await db.disconnect();
    }
  }, 30000);

  test('should list the test orders', async () => {
    const orders = await list({ limit: 100 });
    const returnedIds = orders.map((order) => order._id);

    expect(returnedIds).toEqual(
      expect.arrayContaining(createdOrderIds)
    );
  });

  test('should create an order with associated products', async () => {
    createdOrder = await create(testOrderData);
    createdOrderIds.push(createdOrder._id);

    expect(createdOrder).toBeDefined();
    expect(createdOrder.buyerEmail).toBe(testOrderData.buyerEmail);
    expect(createdOrder.products.map((product) => product._id))
      .toEqual(testOrderData.products);
  });

  test('should get an order by ID', async () => {
    const order = await get(createdOrder._id);

    expect(order).toBeDefined();
    expect(order._id).toBe(createdOrder._id);
    expect(order.buyerEmail).toBe(testOrderData.buyerEmail);
  });

  test('should edit and save an order status', async () => {
    const editedOrder = await edit(createdOrder._id, {
      status: 'COMPLETED',
    });

    expect(editedOrder).toBeDefined();
    expect(editedOrder.status).toBe('COMPLETED');

    const savedOrder = await get(createdOrder._id);
    expect(savedOrder.status).toBe('COMPLETED');
  });
});