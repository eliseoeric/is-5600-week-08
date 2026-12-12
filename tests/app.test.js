const request = require('supertest');
const app = require('../app');
const db = require('../db');
const Orders = require('../orders');
const helper = require('./test-utils/productTestHelper');

describe('Express routes (Supertest with temporary MongoDB)', () => {
  beforeAll(async () => {
    await helper.setupTestData();
    await helper.createTestOrders(1);
  });
  afterAll(async () => {
    try { await helper.cleanupTestData(); }
    finally { await db.disconnect(); }
  });
  test('GET / returns the application page', async () => {
    const response = await request(app).get('/');
    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toMatch(/html/);
  });
  test('GET /products returns JSON products', async () => {
    const response = await request(app).get('/products');
    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toMatch(/json/);
    expect(response.body).toHaveLength(25);
  });
  test('GET /orders returns saved orders', async () => {
    const response = await request(app).get('/orders');
    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].buyerEmail).toBe('buyer0@example.com');
  });
  test('GET /products/:id returns the matching product', async () => {
    const id = helper.testProductIds[0];
    const response = await request(app).get(`/products/${id}`);
    expect(response.statusCode).toBe(200);
    expect(response.body._id).toBe(id);
  });
  test('GET /products forwards pagination to the model', async () => {
    const response = await request(app).get('/products?offset=2&limit=3');
    expect(response.statusCode).toBe(200);
    expect(response.body.map(product => product._id)).toEqual(helper.testProductIds.slice(2, 5));
  });
  test('POST /orders saves the submitted order', async () => {
    const input = { buyerEmail: 'route@example.com', products: [helper.testProductIds[1]], status: 'PENDING' };
    const response = await request(app).post('/orders').send(input);
    expect(response.statusCode).toBe(200);
    helper.testOrderIds.push(response.body._id);
    expect(response.body.buyerEmail).toBe(input.buyerEmail);
    expect(response.body.products[0]._id).toBe(input.products[0]);
    expect((await Orders.get(response.body._id)).buyerEmail).toBe(input.buyerEmail);
  });
  test('unknown product IDs and routes return 404', async () => {
    expect((await request(app).get('/products/missing')).statusCode).toBe(404);
    const response = await request(app).get('/unknown-route');
    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({ error: 'Not Found' });
  });
});
