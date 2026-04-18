import { describe, it, expect } from 'vitest';
import { inventoryService } from '../inventoryService';

describe('InventoryService', () => {
  it('should fetch products with pagination', async () => {
    const response = await inventoryService.getProducts({ pageNumber: 1, pageSize: 50 });
    
    expect(response.data).toHaveLength(1);
    expect(response.data[0].product_name).toBe('Test Product 1');
    expect(response.total_records).toBe(1);
  });

  it('should add a new product', async () => {
    const newProduct = {
      product_name: 'New Item',
      sku: 'NEW-001',
      price: 1000
    };
    
    const response = await inventoryService.createProduct(newProduct);
    expect(response.product_name).toBe('New Item');
  });
});
