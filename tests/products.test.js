// Require the mock inside the factory to avoid Jest hoisting/initialization issues.
jest.mock('../db', () => require('./db.mock').mockDb);
const { mockProducts, mockModel, mockQuery } = require('./db.mock');
const { list, get, destroy } = require('../products');

describe('Products module (mocked database)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockModel.findById.mockReset();
    mockModel.deleteOne.mockReset();
  });
  test('list returns the two mock products with default pagination', async () => {
    const products = await list();
    expect(products).toEqual(mockProducts);
    expect(products.map(product => product.description)).toEqual(['Product 1', 'Product 2']);
    expect(mockModel.find).toHaveBeenCalledWith({});
    expect(mockQuery.sort).toHaveBeenCalledWith({ _id: 1 });
    expect(mockQuery.skip).toHaveBeenCalledWith(0);
    expect(mockQuery.limit).toHaveBeenCalledWith(25);
  });
  test('list forwards tag filtering and pagination to the query', async () => {
    await list({ tag: 'texture', offset: 5, limit: 10 });
    expect(mockModel.find).toHaveBeenCalledWith({ tags: { $elemMatch: { title: 'texture' } } });
    expect(mockQuery.skip).toHaveBeenCalledWith(5);
    expect(mockQuery.limit).toHaveBeenCalledWith(10);
  });
  test('get looks up the requested ID and returns the product', async () => {
    mockModel.findById.mockResolvedValueOnce(mockProducts[0]);
    const product = await get('product-1');
    expect(product).toBeDefined();
    expect(product.description).toBe('Product 1');
    expect(mockModel.findById).toHaveBeenCalledWith('product-1');
  });
  test('get returns null for a missing product', async () => {
    mockModel.findById.mockResolvedValueOnce(null);
    expect(await get('missing')).toBeNull();
  });
  test('destroy deletes the requested ID and returns deletedCount', async () => {
    mockModel.deleteOne.mockResolvedValueOnce({ deletedCount: 1 });
    const result = await destroy('product-1');
    expect(mockModel.deleteOne).toHaveBeenCalledWith({ _id: 'product-1' });
    expect(result.deletedCount).toBe(1);
  });
  test('destroy reports zero when no product matches', async () => {
    mockModel.deleteOne.mockResolvedValueOnce({ deletedCount: 0 });
    expect((await destroy('missing')).deletedCount).toBe(0);
  });
  test('database failures are propagated to callers', async () => {
    mockModel.findById.mockRejectedValueOnce(new Error('Database unavailable'));
    await expect(get('product-1')).rejects.toThrow('Database unavailable');
  });
});
