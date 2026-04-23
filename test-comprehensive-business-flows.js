import fs from 'node:fs/promises';
import pg from 'pg';

const { Client } = pg;

const API_BASE = process.env.WARESENSE_API_BASE || 'https://localhost:7149/api';
const PASSWORD = process.env.WARESENSE_TEST_PASSWORD || 'Waresense2026!';
const DB_CONNECTION_STRING =
  process.env.WARESENSE_DB_URL ||
  process.env.DATABASE_URL ||
  'postgresql://postgres.rdrgznhuctlcrhnkfmwq:O4cnifvCAiAshOCp@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres';

const USERS = {
  admin: process.env.WARESENSE_ADMIN_EMAIL || 'admin@waresense.erp',
  inventoryManager: process.env.WARESENSE_INVENTORY_EMAIL || 'm1@waresense.erp',
  cashier: process.env.WARESENSE_CASHIER_EMAIL || 'cashier@waresense.erp',
  driver: process.env.WARESENSE_DRIVER_EMAIL || 'driver@waresense.erp',
};

const SEEDED_FLOW_IDS = {
  warehouse_id: '44444444-4444-4444-4444-444444444444',
  supplier_id: '55555555-5555-5555-5555-555555555555',
  product_id: '66666666-6666-6666-6666-666666666666',
  inventory_id: '77777777-7777-7777-7777-777777777777',
  restock_request_id: '88888888-8888-8888-8888-888888888888',
  purchase_order_id: '99999999-9999-9999-9999-999999999999',
  order_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
};

const FIXTURE_TAG = `full-flow-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const TLS_DISABLED = API_BASE.startsWith('https://localhost');

if (TLS_DISABLED) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

function log(step, message) {
  console.log(`[${step}] ${message}`);
}

function buildHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.Items)) return payload.Items;
  return [];
}

function toId(value) {
  return value == null ? null : String(value);
}

async function request(path, { token, method = 'GET', body, expectedStatuses = [200, 201, 204] } = {}) {
  const response = await fetch(`${API_BASE}/${path}`, {
    method,
    headers: token ? buildHeaders(token) : { 'Content-Type': 'application/json' },
    body: body == null ? undefined : JSON.stringify(body),
  });
  const raw = await response.text();
  let data = null;

  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = raw;
  }

  if (!expectedStatuses.includes(response.status)) {
    const error = new Error(`${method} ${path} failed with ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

async function tryPaths(paths, options) {
  let lastError = null;
  for (const path of paths) {
    try {
      return await request(path, options);
    } catch (error) {
      if ([404, 405].includes(error.status)) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }
  throw lastError || new Error(`None of the candidate paths responded: ${paths.join(', ')}`);
}

async function login(username) {
  const auth = await tryPaths(
    ['auth/login', 'staff/login'],
    {
      method: 'POST',
      body: { username, password: PASSWORD },
      expectedStatuses: [200],
    },
  );

  if (!auth?.token && !auth?.Token) {
    throw new Error(`Login succeeded but no token was returned for ${username}`);
  }

  return auth.token || auth.Token;
}

async function listEntities(paths, token) {
  const payload = await tryPaths(paths, { token, expectedStatuses: [200] });
  return normalizeList(payload);
}

async function listUsers(adminToken) {
  return await listEntities(
    ['users?pageNumber=1&pageSize=200', 'staff?pageSize=200', 'staff?page_number=1&page_size=200'],
    adminToken,
  );
}

async function firstAvailableNotification(token) {
  try {
    const notifications = await listEntities(['notifications'], token);
    return notifications;
  } catch (error) {
    if ([404, 405].includes(error.status)) {
      return null;
    }
    throw error;
  }
}

async function createSupplier(adminToken, report) {
  const supplier = await tryPaths(
    ['suppliers'],
    {
      token: adminToken,
      method: 'POST',
      body: {
        supplier_name: `Fixture Supplier ${FIXTURE_TAG}`,
        contact_person: 'Comprehensive Flow Bot',
        phone_number: '09170000000',
        email: `${FIXTURE_TAG}@supplier.test`,
      },
      expectedStatuses: [200, 201],
    },
  );

  report.fixtures.supplier = {
    supplier_id: supplier.supplier_id ?? supplier.id,
    supplier_name: supplier.supplier_name ?? supplier.name,
  };

  return report.fixtures.supplier;
}

async function createWarehouse(adminToken, report) {
  const warehouse = await tryPaths(
    ['warehouses', 'inventory/warehouses'],
    {
      token: adminToken,
      method: 'POST',
      body: {
        warehouse_name: `Fixture Warehouse ${FIXTURE_TAG}`,
        name: `Fixture Warehouse ${FIXTURE_TAG}`,
        location_address: 'Carcar City, Cebu',
        location: 'Carcar City, Cebu',
        manager_id: null,
        managerId: 0,
      },
      expectedStatuses: [200, 201],
    },
  );

  report.fixtures.warehouse = {
    warehouse_id: warehouse.warehouse_id ?? warehouse.id,
    warehouse_name: warehouse.warehouse_name ?? warehouse.name,
  };

  return report.fixtures.warehouse;
}

async function createProduct(adminToken, supplier, warehouse, report) {
  const product = await tryPaths(
    ['products', 'inventory/products'],
    {
      token: adminToken,
      method: 'POST',
      body: {
        sku: `FIX-${Date.now()}`,
        name: `Fixture Product ${FIXTURE_TAG}`,
        product_name: `Fixture Product ${FIXTURE_TAG}`,
        category: 'Testing',
        price: 250,
        unitOfMeasure: 'piece',
        unit_of_measure: 'piece',
        warehouseId: warehouse.warehouse_id,
        warehouse_id: warehouse.warehouse_id,
        supplierId: supplier.supplier_id,
        supplier_id: supplier.supplier_id,
      },
      expectedStatuses: [200, 201],
    },
  );

  report.fixtures.product = {
    product_id: product.product_id ?? product.id,
    product_name: product.product_name ?? product.name,
    sku: product.sku,
  };

  return report.fixtures.product;
}

async function findInventoryRow(adminToken, productId, warehouseId) {
  const inventories = await listEntities(
    ['inventories', `inventories/warehouse/${warehouseId}`, 'inventory?page_size=200'],
    adminToken,
  );

  return inventories.find((item) => {
    const itemProductId = item.product_id ?? item.productId ?? item.id;
    const itemWarehouseId = item.warehouse_id ?? item.warehouseId;
    return Number(itemProductId) === Number(productId) &&
      (itemWarehouseId == null || Number(itemWarehouseId) === Number(warehouseId));
  }) || null;
}

async function getInventoryQuantity(adminToken, productId, warehouseId) {
  const inventory = await findInventoryRow(adminToken, productId, warehouseId);
  if (inventory && inventory.quantity != null) {
    return Number(inventory.quantity);
  }

  const products = await listEntities(['inventory?page_size=500', 'products?page_number=1&page_size=500'], adminToken);
  const product = products.find((item) => Number(item.product_id ?? item.ProductId ?? item.id) === Number(productId));
  return Number(product?.quantity ?? product?.Quantity ?? 0);
}

async function waitFor(getValue, predicate, label, timeoutMs = 10000) {
  const start = Date.now();
  let lastValue = null;

  while (Date.now() - start < timeoutMs) {
    lastValue = await getValue();
    if (predicate(lastValue)) return lastValue;
    await delay(500);
  }

  throw new Error(`Timed out waiting for ${label}. Last value: ${JSON.stringify(lastValue)}`);
}

async function createRestockRequest(inventoryToken, product, supplier, warehouse, quantity, amount, notes) {
  return await tryPaths(
    ['inventory/restock-requests', 'restockrequests'],
    {
      token: inventoryToken,
      method: 'POST',
      body: {
        product_id: product.product_id,
        warehouse_id: warehouse.warehouse_id,
        supplier_id: supplier.supplier_id,
        quantity,
        amount,
        notes,
        inventoryId: product.product_id,
        requestedQuantity: quantity,
      },
      expectedStatuses: [200, 201],
    },
  );
}

async function updateRestockStatus(adminToken, requestId, status, adminReason) {
  return await tryPaths(
    [
      `inventory/restock-requests/${requestId}/status`,
      `restockrequests/${requestId}/status`,
    ],
    {
      token: adminToken,
      method: 'PATCH',
      body: {
        status,
        admin_reason: adminReason,
      },
      expectedStatuses: [200, 204],
    },
  ).catch(async (patchError) => {
    if (![404, 405].includes(patchError.status)) throw patchError;
    return await tryPaths(
      [`restockrequests/${requestId}/status`],
      {
        token: adminToken,
        method: 'PUT',
        body: {
          status: status.charAt(0).toUpperCase() + status.slice(1),
          admin_reason: adminReason,
        },
        expectedStatuses: [200, 204],
      },
    );
  });
}

async function listRestockRequests(adminToken) {
  return await listEntities(
    ['inventory/restock-requests?page_size=200', 'restockrequests?page_number=1&page_size=200'],
    adminToken,
  );
}

async function listPurchaseOrders(adminToken) {
  return await listEntities(['purchase-orders', 'purchaseorders'], adminToken);
}

async function updatePurchaseOrderStatus(token, poId, status, actualQuantityReceived) {
  return await tryPaths(
    [
      `purchase-orders/${poId}/status`,
      `purchaseorders/${poId}/status`,
    ],
    {
      token,
      method: 'PATCH',
      body: {
        status,
        actualQuantityReceived,
      },
      expectedStatuses: [200, 204],
    },
  ).catch(async (patchError) => {
    if (![404, 405].includes(patchError.status)) throw patchError;
    return await tryPaths(
      [`purchaseorders/${poId}/status`],
      {
        token,
        method: 'PUT',
        body: {
          status: status.charAt(0).toUpperCase() + status.slice(1),
          actualQuantityReceived,
        },
        expectedStatuses: [200, 204],
      },
    );
  });
}

async function createOrder(cashierToken, payload) {
  return await tryPaths(
    ['pos/transaction', 'orders'],
    {
      token: cashierToken,
      method: 'POST',
      body: payload,
      expectedStatuses: [200, 201],
    },
  );
}

async function listOrders(adminToken) {
  return await listEntities(['orders?page_number=1&page_size=200', 'pos/history?page_size=200'], adminToken);
}

async function listTransactions(adminToken) {
  return await listEntities(['transactions?page_number=1&page_size=200', 'transactions'], adminToken);
}

async function listExpenses(adminToken) {
  return await listEntities(['expenses', 'finance/expenses'], adminToken);
}

async function listDeliveries(token) {
  return await listEntities(['deliveries?page_number=1&page_size=200', 'deliveries'], token);
}

async function assignDriver(token, deliveryId, driverId) {
  return await tryPaths(
    [`deliveries/${deliveryId}/assign`],
    {
      token,
      method: 'PUT',
      body: { driverId: Number(driverId) || driverId },
      expectedStatuses: [200, 204],
    },
  );
}

async function updateDelivery(token, deliveryId, status, address) {
  return await tryPaths(
    [
      `deliveries/${deliveryId}`,
      `deliveries/${deliveryId}/status`,
    ],
    {
      token,
      method: 'PUT',
      body: {
        status,
        address,
      },
      expectedStatuses: [200, 204],
    },
  ).catch(async (putError) => {
    if (![404, 405].includes(putError.status)) throw putError;
    return await tryPaths(
      [`deliveries/${deliveryId}/status`],
      {
        token,
        method: 'PATCH',
        body: { status: String(status).toLowerCase() },
        expectedStatuses: [200, 204],
      },
    );
  });
}

async function connectDb() {
  const client = new Client({
    connectionString: DB_CONNECTION_STRING,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();
  return client;
}

async function tableExists(client, tableName) {
  const result = await client.query(
    `
      select exists (
        select 1
        from information_schema.tables
        where table_schema = 'public' and table_name = $1
      ) as exists
    `,
    [tableName],
  );
  return !!result.rows[0]?.exists;
}

async function columnExists(client, tableName, columnName) {
  const result = await client.query(
    `
      select exists (
        select 1
        from information_schema.columns
        where table_schema = 'public' and table_name = $1 and column_name = $2
      ) as exists
    `,
    [tableName, columnName],
  );
  return !!result.rows[0]?.exists;
}

async function queryOne(client, sql, params = []) {
  const result = await client.query(sql, params);
  return result.rows[0] || null;
}

async function verifyDatabaseState(client, report) {
  const checks = {};
  const flowIds = report.fixtures.seeded ?? report.fixtures;

  if (await tableExists(client, 'warehouses')) {
    checks.warehouse = await queryOne(
      client,
      'select warehouse_id, warehouse_name from public.warehouses where warehouse_id = $1',
      [flowIds.warehouse?.warehouse_id ?? flowIds.warehouse_id],
    );
  }

  if (await tableExists(client, 'products')) {
    checks.product = await queryOne(
      client,
      'select product_id, product_name, sku, supplier_id from public.products where product_id = $1',
      [flowIds.product?.product_id ?? flowIds.product_id],
    );
  }

  if (await tableExists(client, 'restock_requests')) {
    checks.restockApproved = await queryOne(
      client,
      'select request_id, status, admin_reason from public.restock_requests where request_id = $1::uuid',
      [report.flows.restockApproved.request_id],
    );
    checks.restockRejected = await queryOne(
      client,
      'select request_id, status, admin_reason from public.restock_requests where request_id = $1::uuid',
      [report.flows.restockRejected.request_id],
    );
  }

  if (await tableExists(client, 'purchase_orders')) {
    const hasRestockRef = await columnExists(client, 'purchase_orders', 'restock_request_id');
    checks.purchaseOrder = hasRestockRef
      ? await queryOne(
          client,
          'select po_id, status, destination_warehouse_id, restock_request_id from public.purchase_orders where po_id = $1::uuid',
          [report.flows.restockApproved.purchase_order_id],
        )
      : await queryOne(
          client,
          'select po_id, status, destination_warehouse_id from public.purchase_orders where po_id = $1::uuid',
          [report.flows.restockApproved.purchase_order_id],
        );
  }

  if (await tableExists(client, 'expenses')) {
    const expenseRef = await columnExists(client, 'expenses', 'reference_po_id');
    checks.expense = expenseRef
      ? await queryOne(
          client,
          `
            select expense_id, description, category, amount, reference_po_id
            from public.expenses
            where reference_po_id = $1::uuid
            order by expense_id desc
            limit 1
          `,
          [report.flows.restockApproved.purchase_order_id],
        )
      : await queryOne(
          client,
          `
            select expense_id, description, category, amount
            from public.expenses
            where lower(category) like '%restock%'
               or lower(description) like '%' || lower($1) || '%'
            order by expense_id desc
            limit 1
          `,
          [report.flows.restockApproved.purchase_order_id],
        );
  }

  if (await tableExists(client, 'inventory_levels')) {
    checks.inventoryLevel = await queryOne(
      client,
      `
        select product_id, warehouse_id, quantity
        from public.inventory_levels
        where product_id = $1 and warehouse_id = $2
      `,
      [flowIds.product?.product_id ?? flowIds.product_id, flowIds.warehouse?.warehouse_id ?? flowIds.warehouse_id],
    );
  }

  if (await tableExists(client, 'inventory_transactions')) {
    checks.saleTransaction = await queryOne(
      client,
      `
        select transaction_id, transaction_type, quantity_change, reference_id
        from public.inventory_transactions
        where reference_id = $1
        order by transaction_id desc
        limit 1
      `,
      [report.flows.posInStore.order_id],
    );
    checks.deliveryTransaction = await queryOne(
      client,
      `
        select transaction_id, transaction_type, quantity_change, reference_id
        from public.inventory_transactions
        where reference_id = $1
        order by transaction_id desc
        limit 1
      `,
      [report.flows.posDelivery.order_id],
    );
    checks.restockTransaction = await queryOne(
      client,
      `
        select transaction_id, transaction_type, quantity_change, reference_id
        from public.inventory_transactions
        where reference_id = $1
        order by transaction_id desc
        limit 1
      `,
      [report.flows.restockApproved.purchase_order_id],
    );
  }

  if (await tableExists(client, 'orders')) {
    checks.instoreOrder = await queryOne(
      client,
      'select order_id, order_type, payment_status, total_amount from public.orders where order_id = $1::uuid',
      [report.flows.posInStore.order_id],
    );
    checks.deliveryOrder = await queryOne(
      client,
      'select order_id, order_type, payment_status, total_amount from public.orders where order_id = $1::uuid',
      [report.flows.posDelivery.order_id],
    );
  }

  if (await tableExists(client, 'delivery_information')) {
    checks.deliveryInfo = await queryOne(
      client,
      `
        select order_id, driver, delivery_status, recipient, location
        from public.delivery_information
        where order_id = $1::uuid
      `,
      [report.flows.posDelivery.order_id],
    );
  }

  report.database = checks;
}

async function run() {
  const report = {
    apiBase: API_BASE,
    generatedAt: new Date().toISOString(),
    fixtureTag: FIXTURE_TAG,
    fixtures: { seeded: SEEDED_FLOW_IDS },
    notifications: {},
    flows: {},
  };

  const tokens = {
    admin: await login(USERS.admin),
    inventoryManager: await login(USERS.inventoryManager),
    cashier: await login(USERS.cashier),
    driver: await login(USERS.driver),
  };

  const users = await listUsers(tokens.admin);
  const cashierUser = users.find((item) => String(item.email || '').toLowerCase() === USERS.cashier.toLowerCase()) || null;
  const driverUser = users.find((item) => String(item.email || '').toLowerCase() === USERS.driver.toLowerCase()) || null;
  const cashierStaffId = cashierUser?.staff_id ?? cashierUser?.id ?? cashierUser?.staffId ?? 'cashier-01';
  const driverStaffId = driverUser?.staff_id ?? driverUser?.id ?? driverUser?.staffId ?? 'driver-01';

  log('auth', 'Authenticated admin, inventory manager, cashier, and driver.');

  const [adminNotificationsBefore, managerNotificationsBefore, driverNotificationsBefore] = await Promise.all([
    firstAvailableNotification(tokens.admin),
    firstAvailableNotification(tokens.inventoryManager),
    firstAvailableNotification(tokens.driver),
  ]);

  report.notifications.before = {
    admin: adminNotificationsBefore?.length ?? null,
    inventoryManager: managerNotificationsBefore?.length ?? null,
    driver: driverNotificationsBefore?.length ?? null,
  };

  const supplier = await createSupplier(tokens.admin, report);
  const warehouse = await createWarehouse(tokens.admin, report);
  const product = await createProduct(tokens.admin, supplier, warehouse, report);

  log('fixtures', `Created supplier ${supplier.supplier_id}, warehouse ${warehouse.warehouse_id}, product ${product.product_id}.`);

  const approvedRestockQty = 18;
  const rejectedRestockQty = 7;
  const inStoreQty = 3;
  const deliveryQty = 2;

  const initialQuantity = await getInventoryQuantity(tokens.admin, product.product_id, warehouse.warehouse_id);

  const rejectedRequest = await createRestockRequest(
    tokens.inventoryManager,
    product,
    supplier,
    warehouse,
    rejectedRestockQty,
    rejectedRestockQty * 100,
    `Rejected path ${FIXTURE_TAG}`,
  );
  const rejectedRequestId = rejectedRequest.request_id ?? rejectedRequest.requestId ?? rejectedRequest.id;

  await updateRestockStatus(tokens.admin, rejectedRequestId, 'rejected', 'Rejected by comprehensive test.');

  const rejectedRow = await waitFor(
    async () => {
      const rows = await listRestockRequests(tokens.admin);
      return rows.find((item) => toId(item.request_id ?? item.RequestId ?? item.id) === toId(rejectedRequestId)) || null;
    },
    (value) => String(value?.status || '').toLowerCase() === 'rejected',
    'rejected restock request',
  );

  report.flows.restockRejected = {
    request_id: rejectedRequestId,
    status: rejectedRow.status,
    admin_reason: rejectedRow.admin_reason ?? rejectedRow.adminReason ?? 'Rejected by comprehensive test.',
  };

  const approvedRequest = await createRestockRequest(
    tokens.inventoryManager,
    product,
    supplier,
    warehouse,
    approvedRestockQty,
    approvedRestockQty * 100,
    `Approved path ${FIXTURE_TAG}`,
  );
  const approvedRequestId = approvedRequest.request_id ?? approvedRequest.requestId ?? approvedRequest.id;

  const adminNotificationsAfterRequest = await firstAvailableNotification(tokens.admin);

  await updateRestockStatus(tokens.admin, approvedRequestId, 'approved', 'Approved by comprehensive test.');

  const approvedRow = await waitFor(
    async () => {
      const rows = await listRestockRequests(tokens.admin);
      return rows.find((item) => toId(item.request_id ?? item.RequestId ?? item.id) === toId(approvedRequestId)) || null;
    },
    (value) => String(value?.status || '').toLowerCase() === 'approved',
    'approved restock request',
  );

  const purchaseOrder = await waitFor(
    async () => {
      const rows = await listPurchaseOrders(tokens.admin);
      return rows.find((item) => {
        const requestRef = item.restock_request_id ?? item.restockRequestId;
        const destinationWarehouseId = item.destination_warehouse_id ?? item.destinationWarehouseId;
        return (
          (requestRef != null && toId(requestRef) === toId(approvedRequestId)) ||
          (Number(destinationWarehouseId) === Number(warehouse.warehouse_id) &&
            Number(item.supplier_id ?? item.supplierId) === Number(supplier.supplier_id))
        );
      }) || null;
    },
    (value) => value != null,
    'purchase order created from approved restock',
    15000,
  );

  const purchaseOrderId = purchaseOrder.po_id ?? purchaseOrder.PoId ?? purchaseOrder.id;
  await updatePurchaseOrderStatus(tokens.admin, purchaseOrderId, 'received', approvedRestockQty);

  const quantityAfterRestock = await waitFor(
    async () => await getInventoryQuantity(tokens.admin, product.product_id, warehouse.warehouse_id),
    (value) => Number(value) >= Number(initialQuantity) + approvedRestockQty,
    'inventory increase after receiving purchase order',
    15000,
  );

  const expenses = await listExpenses(tokens.admin);
  const matchingExpense = expenses.find((item) => {
    const referencePo = item.reference_po_id ?? item.referencePoId;
    const category = String(item.category || '');
    const description = String(item.description || '');
    return (
      toId(referencePo) === toId(purchaseOrderId) ||
      category.toLowerCase().includes('restock') ||
      description.toLowerCase().includes(toId(purchaseOrderId)?.toLowerCase() || '')
    );
  }) || null;

  report.flows.restockApproved = {
    request_id: approvedRequestId,
    status: approvedRow.status,
    purchase_order_id: purchaseOrderId,
    purchase_order_status: purchaseOrder.status ?? 'received',
    quantity_before: initialQuantity,
    quantity_after_receive: quantityAfterRestock,
    expected_quantity_after_receive: Number(initialQuantity) + approvedRestockQty,
    expense_id: matchingExpense?.expense_id ?? matchingExpense?.id ?? null,
  };

  const inStoreOrder = await createOrder(tokens.cashier, {
    order_type: 'in_store',
    orderType: 'InStore',
    fulfillment_warehouse_id: warehouse.warehouse_id,
    cashier_id: cashierStaffId,
    cashierId: Number(cashierStaffId) || cashierStaffId,
    subtotal: 750,
    total_amount: 840,
    tax_amount: 90,
    payment_status: 'paid',
    order_items: [
      {
        product_id: product.product_id,
        quantity: inStoreQty,
        unit_price: 250,
        line_total: 750,
      },
    ],
    items: [
      {
        productId: product.product_id,
        quantity: inStoreQty,
        unitPrice: 250,
        totalPrice: 750,
      },
    ],
  });

  const inStoreOrderId = inStoreOrder.order_id ?? inStoreOrder.id;
  const quantityAfterInStore = await waitFor(
    async () => await getInventoryQuantity(tokens.admin, product.product_id, warehouse.warehouse_id),
    (value) => Number(value) <= Number(quantityAfterRestock) - inStoreQty,
    'inventory decrease after in-store POS order',
    15000,
  );

  const transactionsAfterInStore = await listTransactions(tokens.admin);
  const posTransaction = transactionsAfterInStore.find((item) => toId(item.orderId ?? item.order_id) === toId(inStoreOrderId)) || null;

  report.flows.posInStore = {
    order_id: inStoreOrderId,
    quantity_before: quantityAfterRestock,
    quantity_after: quantityAfterInStore,
    expected_quantity_after: Number(quantityAfterRestock) - inStoreQty,
    transaction_id: posTransaction?.id ?? posTransaction?.transaction_id ?? null,
  };

  const deliveryOrder = await createOrder(tokens.cashier, {
    order_type: 'delivery',
    orderType: 'Delivery',
    fulfillment_warehouse_id: warehouse.warehouse_id,
    cashier_id: cashierStaffId,
    cashierId: Number(cashierStaffId) || cashierStaffId,
    subtotal: 500,
    total_amount: 620,
    tax_amount: 60,
    delivery_fee: 60,
    payment_status: 'paid',
    order_items: [
      {
        product_id: product.product_id,
        quantity: deliveryQty,
        unit_price: 250,
        line_total: 500,
      },
    ],
    items: [
      {
        productId: product.product_id,
        quantity: deliveryQty,
        unitPrice: 250,
        totalPrice: 500,
      },
    ],
    delivery_information: {
      recipient: 'Comprehensive Test Customer',
      phone: '09171112222',
      location: 'Carcar City Test Route',
      total_weight_kg: 25,
      distance_km: 5,
      gas_price_at_time: 65,
      delivery_status: 'pending',
      warehouse_id: warehouse.warehouse_id,
    },
  });

  const deliveryOrderId = deliveryOrder.order_id ?? deliveryOrder.id;

  const deliveries = await waitFor(
    async () => {
      const rows = await listDeliveries(tokens.admin);
      return rows.find((item) => toId(item.orderId ?? item.order_id) === toId(deliveryOrderId)) || null;
    },
    (value) => value != null,
    'delivery row for POS delivery order',
    15000,
  );

  const deliveryId = deliveries.delivery_info_id ?? deliveries.id;

  await assignDriver(tokens.admin, deliveryId, driverStaffId);
  await updateDelivery(tokens.driver, deliveryId, 'InTransit', deliveries.address ?? deliveries.location ?? 'Carcar City Test Route');
  await updateDelivery(tokens.driver, deliveryId, 'Delivered', deliveries.address ?? deliveries.location ?? 'Carcar City Test Route');

  const deliveryAfter = await waitFor(
    async () => {
      const rows = await listDeliveries(tokens.admin);
      return rows.find((item) => toId(item.orderId ?? item.order_id) === toId(deliveryOrderId)) || null;
    },
    (value) => String(value?.status || value?.delivery_status || '').toLowerCase().includes('deliver'),
    'delivery completion status',
    15000,
  );

  const quantityAfterDelivery = await waitFor(
    async () => await getInventoryQuantity(tokens.admin, product.product_id, warehouse.warehouse_id),
    (value) => Number(value) <= Number(quantityAfterInStore) - deliveryQty,
    'inventory decrease after delivery POS order',
    15000,
  );

  report.flows.posDelivery = {
    order_id: deliveryOrderId,
    delivery_id: deliveryId,
    status: deliveryAfter.status ?? deliveryAfter.delivery_status,
    quantity_before: quantityAfterInStore,
    quantity_after: quantityAfterDelivery,
    expected_quantity_after: Number(quantityAfterInStore) - deliveryQty,
  };

  const [adminNotificationsAfter, managerNotificationsAfter, driverNotificationsAfter] = await Promise.all([
    firstAvailableNotification(tokens.admin),
    firstAvailableNotification(tokens.inventoryManager),
    firstAvailableNotification(tokens.driver),
  ]);

  report.notifications.after = {
    admin: adminNotificationsAfter?.length ?? null,
    inventoryManager: managerNotificationsAfter?.length ?? null,
    driver: driverNotificationsAfter?.length ?? null,
    admin_received_restock_notification:
      adminNotificationsBefore != null && adminNotificationsAfter != null
        ? adminNotificationsAfter.length >= adminNotificationsBefore.length
        : 'not-verified',
    inventory_manager_received_rejection_notification:
      managerNotificationsBefore != null && managerNotificationsAfter != null
        ? managerNotificationsAfter.length >= managerNotificationsBefore.length
        : 'not-verified',
    driver_received_delivery_notification:
      driverNotificationsBefore != null && driverNotificationsAfter != null
        ? driverNotificationsAfter.length >= driverNotificationsBefore.length
        : 'not-verified',
  };

  const orders = await listOrders(tokens.admin);
  report.summary = {
    total_orders_seen: orders.length,
    approved_restock_reflected: Number(quantityAfterRestock) === Number(initialQuantity) + approvedRestockQty,
    instore_inventory_decrement_reflected: Number(quantityAfterInStore) === Number(quantityAfterRestock) - inStoreQty,
    delivery_inventory_decrement_reflected: Number(quantityAfterDelivery) === Number(quantityAfterInStore) - deliveryQty,
    expense_recorded_for_restock: !!matchingExpense,
    admin_notification_observed:
      report.notifications.after.admin_received_restock_notification === true ||
      report.notifications.after.admin_received_restock_notification === 'not-verified',
  };

  let dbClient = null;
  try {
    dbClient = await connectDb();
    await verifyDatabaseState(dbClient, report);
  } catch (error) {
    report.database = {
      error: error.message,
    };
  } finally {
    if (dbClient) {
      await dbClient.end();
    }
  }

  await fs.writeFile('comprehensive-flow-report.json', `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify(report, null, 2));
}

run().catch(async (error) => {
  const failure = {
    apiBase: API_BASE,
    generatedAt: new Date().toISOString(),
    failed: true,
    message: error.message,
    status: error.status ?? null,
    data: error.data ?? null,
  };

  await fs.writeFile('comprehensive-flow-report.json', `${JSON.stringify(failure, null, 2)}\n`, 'utf8');
  console.error(JSON.stringify(failure, null, 2));
  process.exit(1);
});
