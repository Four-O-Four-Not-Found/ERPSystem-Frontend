import { http, HttpResponse } from 'msw';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5257/api';

export const handlers = [
  // Finance Handlers
  http.get(`${API_URL}/finance/transactions`, () => {
    return HttpResponse.json({
      data: [{
        expense_id: 1,
        description: 'Office Supplies',
        amount: 500,
        category: 'Supplies',
        date: new Date().toISOString(),
        status: 'approved'
      }],
      page_number: 1,
      page_size: 50,
      total_records: 1,
      total_pages: 1
    });
  }),

  // Match financeService.getExpenses path
  http.get(`${API_URL}/finance/expenses`, () => {
    return HttpResponse.json({
      data: [{
        expense_id: 1,
        description: 'Office Supplies',
        amount: 500,
        category: 'Supplies',
        expense_date: new Date().toISOString(),
        status: 'approved'
      }],
      page_number: 1,
      page_size: 50,
      total_records: 1,
      total_pages: 1
    });
  }),

  http.post(`${API_URL}/finance/expense`, async ({ request }) => {
    const body = await request.json() as any;
    return HttpResponse.json({
      ...body,
      expense_id: 2,
      status: 'pending'
    });
  }),

  // Inventory Handlers
  http.get(`${API_URL}/inventory`, () => {
    return HttpResponse.json({
      data: [{
        product_id: 1,
        product_name: 'Test Product 1',
        sku: 'HAM-001',
        category: 'Tools'
      }],
      page_number: 1,
      page_size: 10,
      total_records: 1,
      total_pages: 1
    });
  }),

  http.post(`${API_URL}/inventory`, async ({ request }) => {
    const body = await request.json() as any;
    return HttpResponse.json({ ...body, product_id: 100, product_name: body.product_name }, { status: 201 });
  }),

  // POS Handlers
  http.post(`${API_URL}/pos/transaction`, async ({ request }) => {
    const body = await request.json() as any;
    return HttpResponse.json({ ...body, order_id: 'TXN-123456', status: 'completed' });
  }),

  // Supplier Handlers
  http.get(`${API_URL}/suppliers`, () => {
    return HttpResponse.json({
      data: [{
        supplier_id: 1,
        supplier_name: 'Test Supplier',
        contact_person: 'John Doe'
      }],
      page_number: 1,
      page_size: 50,
      total_records: 1,
      total_pages: 1
    });
  }),
  
  http.post(`${API_URL}/suppliers/:id/restock`, () => {
    return HttpResponse.json({ poId: 'PO-123', smsStatus: 'Sent' });
  }),

  // API Smoke Test specific mock for /staff if needed (though it should bypass for live)
  http.get(`${API_URL}/staff`, () => {
    return HttpResponse.json({
        items: [],
        page_number: 1,
        page_size: 5,
        total_count: 0
    });
  })
];
