import { http, HttpResponse } from 'msw';

const API_URL = 'http://localhost:5257'; // Matches your current .env

export const handlers = [
  // Inventory Handlers
  http.get(`${API_URL}/api/inventory`, () => {
    return HttpResponse.json({
      data: [
        {
          product_id: 1,
          sku: 'TEST-SKU-001',
          product_name: 'Test Product 1',
          category: 'Category 1',
          stocks: 50,
          stock_maximum: 100,
          status: 'in_stock',
          price: 1500,
          added_by: 'STF-001',
          supplier_id: 1,
        },
      ],
      totalRecords: 1,
      totalPages: 1,
      pageNumber: 1,
      pageSize: 50,
    });
  }),

  // POS Handlers
  http.post(`${API_URL}/api/pos/transaction`, () => {
    return HttpResponse.json({
      order_id: 'TXN-123456',
      order_type: 'instore',
      date_time: '2026-04-17T00:00:00Z',
      cashier_id: 'STF-001',
      subtotal: 1339,
      tax_amount: 161,
      delivery_fee: 0,
      total_amount: 1500,
      is_void: false,
      order_items: [],
    });
  }),

  // Supplier Handlers
  http.get(`${API_URL}/api/suppliers`, () => {
    return HttpResponse.json({
      data: [
        {
          supplier_id: 1,
          supplier_name: 'Test Supplier',
          contact_person: 'John Doe',
          categories: 'Category 1',
          phone_number: '1234567890',
          email: 'test@supplier.com',
          status: 'active',
        },
      ],
      totalRecords: 1,
      totalPages: 1,
      pageNumber: 1,
      pageSize: 50,
    });
  }),

  http.post(`${API_URL}/api/suppliers/:id/restock`, () => {
    return HttpResponse.json({
      success: true,
      smsStatus: 'Sent',
      purchaseOrderId: 'PO-001',
    });
  }),

  // Finance Handlers
  http.get(`${API_URL}/api/finance/expenses`, () => {
    return HttpResponse.json({
      data: [
        {
          expense_id: 1,
          description: 'Office Supplies',
          amount: 5000,
          expense_date: '2026-04-17T00:00:00Z',
          category: 'Operations',
        },
      ],
      totalRecords: 1,
      totalPages: 1,
      pageNumber: 1,
      pageSize: 50,
    });
  }),

  http.post(`${API_URL}/api/finance/expenses`, async ({ request }) => {
    const data = await request.json();
    return HttpResponse.json(data);
  }),
];
