jest.mock('../db', () => require('./db.mock').mockDb);

const {
  mockProducts,
  mockModel,
  mockQuery,
} = require('./db.mock');

const { list, get, destroy } = require('../products');

describe('Product Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('list', () => {
    test('should list products with default pagination', async () => {
      const products = await list();

      expect(products).toEqual(mockProducts);
      expect(products).toHaveLength(2);
      expect(products[0].description).toBe('Product 1');
      expect(products[1].description).toBe('Product 2');

      expect(mockModel.find).toHaveBeenCalledWith({});
      expect(mockQuery.sort).toHaveBeenCalledWith({ _id: 1 });
      expect(mockQuery.skip).toHaveBeenCalledWith(0);
      expect(mockQuery.limit).toHaveBeenCalledWith(25);
    });
  });

  describe('get', () => {
    test('should get a product by ID', async () => {
      mockModel.findById.mockResolvedValueOnce(mockProducts[0]);

      const product = await get('product-1');

      expect(product).toBeDefined();
      expect(product._id).toBe('product-1');
      expect(product.description).toBe('Product 1');
      expect(mockModel.findById).toHaveBeenCalledWith('product-1');
    });
  });

  describe('destroy', () => {
    test('should delete a product by ID', async () => {
      mockModel.deleteOne.mockResolvedValueOnce({
        deletedCount: 1,
      });

      const result = await destroy('product-1');

      expect(result.deletedCount).toBe(1);
      expect(mockModel.deleteOne).toHaveBeenCalledWith({
        _id: 'product-1',
      });
    });
  });
});