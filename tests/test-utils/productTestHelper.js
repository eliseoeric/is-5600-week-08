const path = require('path');
const fs = require('fs/promises');
const db = require('../../db');
const Products = require('../../products');
const Orders = require('../../orders');

const helper = {
  testProductIds: [],
  testOrderIds: [],
  async setupTestData() {
    await db.connection.asPromise();
    if (process.env.NODE_ENV !== 'test' || db.connection.name !== 'lab08-tests') {
      throw new Error('Fixtures may only be loaded into the isolated Jest database');
    }
    const fixtures = JSON.parse(await fs.readFile(path.join(__dirname, '../../data/full-products.json'), 'utf8'));
    for (const [index, fixture] of fixtures.entries()) {
      // Remove the source id so Mongoose's id virtual cannot replace our fixture _id.
      const { id, ...fields } = fixture;
      const product = await Products.create({ ...fields, _id: `lab08-product-${String(index).padStart(4, '0')}` });
      this.testProductIds.push(product._id);
    }
  },
  async createTestOrder(index = this.testOrderIds.length) {
    if (!this.testProductIds.length) throw new Error('Load test products first');
    const order = await Orders.create({
      buyerEmail: `buyer${index}@example.com`,
      products: [this.testProductIds[index % this.testProductIds.length]],
      status: 'PENDING',
    });
    this.testOrderIds.push(order._id);
    return order;
  },
  async createTestOrders(count = 5) {
    const orders = [];
    for (let index = 0; index < count; index++) orders.push(await this.createTestOrder());
    return orders;
  },
  async cleanupTestData() {
    // Delete from the correct collections, and only IDs created by this helper.
    await db.model('Order').deleteMany({ _id: { $in: this.testOrderIds } });
    for (const id of this.testProductIds) await Products.destroy(id);
    this.testOrderIds = [];
    this.testProductIds = [];
  },
};
module.exports = helper;
