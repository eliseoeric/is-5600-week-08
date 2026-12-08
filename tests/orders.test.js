
const { create, get, list, edit } = require('../orders');
const orderData = require('../data/order1.json');
const productTestHelper = require('../test-utils/productTestHelper');

describe('Orders Module', () => {

  let createdOrder;

  // Set up test data
  beforeAll(async () => {
    await productTestHelper.setupTestData();
  });

  // Clean up test data
  afterAll(async () => {
    await productTestHelper.cleanupTestData();
  });

  // Test 1: Create an order
  describe('create', () => {
    it('should create an order', async () => {
      const testOrder = {
        ...orderData,
        products: productTestHelper.testProductIds.slice(0, 2)
      };

      createdOrder = await create(testOrder);

      expect(createdOrder).toBeDefined();
      expect(createdOrder.buyerEmail).toBe(orderData.buyerEmail);
    });
  });

  // Test 2: Get an order
  describe('get', () => {
    it('should retrieve an order by id', async () => {
      const order = await get(createdOrder._id);

      expect(order).toBeDefined();
      expect(order._id).toBe(createdOrder._id);
    });
  });

  // Test 3: Edit an order
  describe('edit', () => {
    it('should edit an existing order', async () => {
      const change = {
        status: 'COMPLETED'
      };

      const editedOrder = await edit(
        createdOrder._id,
        change
      );

      expect(editedOrder).toBeDefined();
      expect(editedOrder.status).toBe('COMPLETED');
    });
  });

  // Test 4: List orders
  describe('list', () => {
    it('should list orders', async () => {
      const orders = await list();

      expect(orders.length).toBeGreaterThan(0);
    });
  });

});
