
jest.mock('../db', () => require('./db.mock').mockDb);

const { mockModel, mockProducts } = require('./db.mock');
const { list, get, destroy } = require('../products');

describe('Product Module', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: List products
  describe('list', () => {
    it('should list products', async () => {
      const products = await list();

      expect(products.length).toBe(2);
      expect(products[0].description).toBe('Product 1');
      expect(products[1].description).toBe('Product 2');
    });
  });

  // Test 2: Get a product
  describe('get', () => {
    it('should get a product by id', async () => {
      mockModel.findById = jest.fn().mockResolvedValue({
        description: 'Product 1'
      });

      const product = await get('product-1');

      expect(product).toBeDefined();
      expect(product.description).toBe('Product 1');
      expect(mockModel.findById).toHaveBeenCalledWith('product-1');
    });
  });

  // Test 3: Delete a product
  describe('destroy', () => {
    it('should delete a product', async () => {
      mockModel.deleteOne = jest.fn().mockResolvedValue({
        deletedCount: 1
      });

      const result = await destroy('product-1');

      expect(result.deletedCount).toBe(1);
      expect(mockModel.deleteOne).toHaveBeenCalledWith({
        _id: 'product-1'
      });
    });
  });

});
