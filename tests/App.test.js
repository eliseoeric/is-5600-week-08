const request = require('supertest');
const server = require('../app');

describe('The Express Server', () => {
  afterAll((done) => {
    server.close(done);
  });

  test('should respond at the root route', async () => {
    const response = await request(server).get('/');
    expect(response.statusCode).toBe(200);
  });

  test('should respond at /products', async () => {
    const response = await request(server).get('/products');
    expect(response.statusCode).toBe(200);
  });

  test('should respond at /orders', async () => {
    const response = await request(server).get('/orders');
    expect(response.statusCode).toBe(200);
  });
});