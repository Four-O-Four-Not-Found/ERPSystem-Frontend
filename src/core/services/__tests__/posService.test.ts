import { describe, it, expect } from 'vitest';
import { posService } from '../posService';

describe('POSService', () => {
  it('should process a transaction', async () => {
    const transaction = {
      order_type: 'instore',
      date_time: new Date().toISOString(),
      cashier_id: 'STF-001',
      subtotal: 1339,
      tax_amount: 161,
      delivery_fee: 0,
      total_amount: 1500,
      is_void: false,
      order_items: [{ product_id: 1, quantity: 2, unit_price: 750 }]
    };
    
    const response = await posService.createTransaction(transaction as any);
    expect(response.order_id).toBe('TXN-123456');
    expect(response.total_amount).toBe(1500);
  });
});
