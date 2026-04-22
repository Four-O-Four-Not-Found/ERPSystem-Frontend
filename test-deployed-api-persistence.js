import fs from 'node:fs/promises';

const API_BASE =
  process.env.WARESENSE_API_BASE ||
  'https://waresense-fcfvgzhgfxf3evd3.eastasia-01.azurewebsites.net/api';
const PASSWORD = process.env.WARESENSE_TEST_PASSWORD || 'Password123!';

const USERS = {
  admin: process.env.WARESENSE_ADMIN_EMAIL || 'admin@example.com',
  cashier: process.env.WARESENSE_CASHIER_EMAIL || 'cashier@example.com',
  inventory: process.env.WARESENSE_INVENTORY_EMAIL || 'inventory@example.com',
  driver: process.env.WARESENSE_DRIVER_EMAIL || 'driver@example.com',
};

const FIXTURE_TAG = `carcar-live-${new Date().toISOString().slice(0, 10)}`;

const fixtures = {
  supplierNames: [
    `Carcar Industrial Fasteners ${FIXTURE_TAG}`,
    `South Cebu Electrical Supply ${FIXTURE_TAG}`,
  ],
  warehouseDefinitions: [
    {
      name: `Carcar North Industrial Hub ${FIXTURE_TAG}`,
      location: 'Purok 4, Barangay Poblacion II, Carcar City, Cebu, Philippines',
    },
    {
      name: `Carcar South Logistics Depot ${FIXTURE_TAG}`,
      location: 'Barangay Valladolid, Carcar City, Cebu, Philippines',
    },
    {
      name: `Can-asujan Bulk Storage Yard ${FIXTURE_TAG}`,
      location: 'Barangay Can-asujan, Carcar City, Cebu, Philippines',
    },
  ],
  productDefinitions: [
    {
      sku: `CC-ANGLE-GRINDER-${Date.now()}`,
      name: `Industrial Angle Grinder ${FIXTURE_TAG}`,
      category: 'Power Tools',
      price: 4250,
      unitOfMeasure: 'unit',
    },
    {
      sku: `CC-WELD-ROD-${Date.now() + 1}`,
      name: `Welding Rod Bundle ${FIXTURE_TAG}`,
      category: 'Fabrication',
      price: 980,
      unitOfMeasure: 'bundle',
    },
    {
      sku: `CC-SAFETY-HELMET-${Date.now() + 2}`,
      name: `Safety Helmet ${FIXTURE_TAG}`,
      category: 'Safety Gear',
      price: 650,
      unitOfMeasure: 'piece',
    },
  ],
  settingsUpdate: {
    key: 'low_stock_threshold',
    value: 12,
  },
};

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}/${path}`, options);
  const raw = await response.text();
  let data = null;

  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = raw;
  }

  if (!response.ok) {
    const error = new Error(`${options.method || 'GET'} ${path} failed with ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

async function tryLoginRoute(route, username) {
  try {
    return await request(route, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password: PASSWORD }),
    });
  } catch (error) {
    if (error.status === 404 || error.status === 401 || error.status === 400) {
      return null;
    }
    throw error;
  }
}

async function login(username) {
  const authResponse =
    (await tryLoginRoute('auth/login', username)) ||
    (await tryLoginRoute('staff/login', username));

  if (!authResponse?.token) {
    throw new Error(`Unable to authenticate ${username} against ${API_BASE}`);
  }

  return authResponse.token;
}

function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

function normalizePaged(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.items)) return response.items;
  return [];
}

async function list(path, token, params = '') {
  const query = params ? `?${params}` : '';
  return normalizePaged(await request(`${path}${query}`, { headers: authHeaders(token) }));
}

async function ensureSupplier(adminToken, report) {
  const suppliers = await list('suppliers', adminToken, 'pageNumber=1&pageSize=100');

  for (const name of fixtures.supplierNames) {
    const existing = suppliers.find((item) => item.name === name);
    if (existing) {
      report.suppliers.push({ mode: 'existing', id: existing.id, name: existing.name });
      continue;
    }

    const created = await request('suppliers', {
      method: 'POST',
      headers: authHeaders(adminToken),
      body: JSON.stringify({
        name,
        email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}@example.com`,
        contactNumber: '09171234567',
      }),
    });

    report.suppliers.push({ mode: 'created', id: created.id, name: created.name });
  }
}

async function ensureWarehouses(adminToken, report) {
  const warehouses = await list('warehouses', adminToken);

  for (const definition of fixtures.warehouseDefinitions) {
    const existing = warehouses.find((item) => item.name === definition.name);
    if (existing) {
      report.warehouses.push({ mode: 'existing', id: existing.id, ...definition });
      continue;
    }

    const created = await request('warehouses', {
      method: 'POST',
      headers: authHeaders(adminToken),
      body: JSON.stringify({
        name: definition.name,
        location: definition.location,
        managerId: 0,
      }),
    });

    report.warehouses.push({ mode: 'created', id: created.id, ...definition });
  }
}

async function ensureProducts(adminToken, report) {
  const products = await list(
    'products',
    adminToken,
    'page_number=1&page_size=100&include_archived=true',
  );
  const warehouseId = report.warehouses[0]?.id || 1;
  const supplierId = report.suppliers[0]?.id || 1;

  for (const definition of fixtures.productDefinitions) {
    const existing = products.find((item) => item.sku === definition.sku);
    if (existing) {
      report.products.push({ mode: 'existing', id: existing.id, sku: existing.sku, name: existing.name });
      continue;
    }

    const created = await request('products', {
      method: 'POST',
      headers: authHeaders(adminToken),
      body: JSON.stringify({
        sku: definition.sku,
        name: definition.name,
        category: definition.category,
        price: definition.price,
        unitOfMeasure: definition.unitOfMeasure,
        warehouseId,
        supplierId,
      }),
    });

    report.products.push({
      mode: 'created',
      id: created.id,
      sku: created.sku ?? definition.sku,
      name: created.name ?? definition.name,
      warehouseId,
      supplierId,
    });
  }
}

async function testSettings(adminToken, report) {
  const before = await request('settings', { headers: authHeaders(adminToken) });
  await request(`settings/${fixtures.settingsUpdate.key}`, {
    method: 'PUT',
    headers: authHeaders(adminToken),
    body: JSON.stringify({ value: fixtures.settingsUpdate.value }),
  });
  const after = await request('settings', { headers: authHeaders(adminToken) });

  report.flows.settings = {
    status: 'passed',
    beforeCount: Array.isArray(before) ? before.length : normalizePaged(before).length,
    updatedKey: fixtures.settingsUpdate.key,
    updatedValue: fixtures.settingsUpdate.value,
    afterCount: Array.isArray(after) ? after.length : normalizePaged(after).length,
  };
}

async function testUserListing(adminToken, report) {
  const users = await request('users?pageNumber=1&pageSize=100', {
    headers: authHeaders(adminToken),
  });
  const items = normalizePaged(users);
  report.userDirectory = {
    admin:
      items.find((item) => String(item.email).toLowerCase() === USERS.admin.toLowerCase()) || null,
    cashier:
      items.find((item) => String(item.email).toLowerCase() === USERS.cashier.toLowerCase()) || null,
    inventory:
      items.find((item) => String(item.email).toLowerCase() === USERS.inventory.toLowerCase()) || null,
    driver:
      items.find((item) => String(item.email).toLowerCase() === USERS.driver.toLowerCase()) || null,
  };
  report.flows.users = {
    status: items.length > 0 ? 'passed' : 'failed',
    totalSeen: items.length,
    sampleEmails: items.slice(0, 4).map((item) => item.email),
  };
}

async function testRestockFlow(adminToken, inventoryToken, report) {
  const inventories = await list('inventories', adminToken);
  const matchingInventory =
    inventories.find((item) => report.products.some((product) => product.name === item.productName)) ||
    inventories[0];

  if (!matchingInventory) {
    report.flows.restock = { status: 'skipped', reason: 'No inventory rows available.' };
    return;
  }

  const restock = await request('restockrequests', {
    method: 'POST',
    headers: authHeaders(inventoryToken),
    body: JSON.stringify({
      inventoryId: matchingInventory.id,
      requestedQuantity: 24,
    }),
  });

  await request(`restockrequests/${restock.id}/status`, {
    method: 'PUT',
    headers: authHeaders(adminToken),
    body: JSON.stringify({ status: 'Approved' }),
  });

  const purchaseOrders = await list('purchaseorders', adminToken);
  const purchaseOrder =
    purchaseOrders.find((item) => Number(item.restockRequestId) === Number(restock.id)) ||
    purchaseOrders.find((item) => Number(item.productId) === Number(matchingInventory.productId));

  if (purchaseOrder?.id) {
    await request(`purchaseorders/${purchaseOrder.id}/status`, {
      method: 'PUT',
      headers: authHeaders(inventoryToken),
      body: JSON.stringify({
        status: 'Received',
        actualQuantityReceived: 24,
      }),
    });
  }

  report.flows.restock = {
    status: 'passed',
    inventoryId: matchingInventory.id,
    restockRequestId: restock.id,
    purchaseOrderId: purchaseOrder?.id ?? null,
  };
}

async function testOrderAndDeliveryFlows(adminToken, cashierToken, driverToken, report) {
  const product = report.products[0];
  if (!product?.id) {
    report.flows.orders = { status: 'skipped', reason: 'No product fixture available.' };
    report.flows.deliveries = { status: 'skipped', reason: 'No product fixture available.' };
    return;
  }

  const warehouseId = report.warehouses[0]?.id || 1;
  const cashierId =
    report.userDirectory?.cashier?.id ??
    report.userDirectory?.cashier?.staff_id ??
    0;
  const driverId =
    report.userDirectory?.driver?.id ??
    report.userDirectory?.driver?.staff_id ??
    0;

  const order = await request('orders', {
    method: 'POST',
    headers: authHeaders(cashierToken),
    body: JSON.stringify({
      orderType: 'Delivery',
      cashierId: Number(cashierId || 0),
      subtotal: 4900,
      tax: 588,
      totalAmount: 5488,
      paymentStatus: 'Pending',
      items: [
        {
          productId: product.id,
          quantity: 2,
          unitPrice: 2450,
          totalPrice: 4900,
        },
      ],
    }),
  });

  report.flows.orders = {
    status: 'passed',
    orderId: order.id,
    orderType: order.orderType,
  };

  const deliveries = await list('deliveries', adminToken, 'page_number=1&page_size=100');
  const delivery = deliveries.find((item) => String(item.orderId) === String(order.id));

  if (!delivery?.id) {
    report.flows.deliveries = {
      status: 'skipped',
      reason: 'Order created but no delivery row was generated by the deployed backend.',
      orderId: order.id,
    };
    return;
  }

  await request(`deliveries/${delivery.id}/assign`, {
    method: 'PUT',
    headers: authHeaders(adminToken),
    body: JSON.stringify({ driverId: Number(driverId || 0) }),
  });

  await request(`deliveries/${delivery.id}`, {
    method: 'PUT',
    headers: authHeaders(driverToken),
    body: JSON.stringify({
      status: 'InTransit',
      address: delivery.address,
    }),
  });

  await request(`deliveries/${delivery.id}`, {
    method: 'PUT',
    headers: authHeaders(driverToken),
    body: JSON.stringify({
      status: 'Delivered',
      address: delivery.address,
    }),
  });

  report.flows.deliveries = {
    status: 'passed',
    deliveryId: delivery.id,
    orderId: order.id,
  };
}

async function testAudit(adminToken, report) {
  const auditLogs = await request('auditlogs?page_number=1&page_size=20', {
    headers: authHeaders(adminToken),
  });
  const items = normalizePaged(auditLogs);
  report.flows.audit = {
    status: items.length > 0 ? 'passed' : 'failed',
    totalSeen: items.length,
    firstRecordId: items[0]?.id ?? null,
  };
}

async function run() {
  const report = {
    apiBase: API_BASE,
    generatedAt: new Date().toISOString(),
    fixtureTag: FIXTURE_TAG,
    suppliers: [],
    warehouses: [],
    products: [],
    flows: {},
  };

  console.log(`Using deployed API: ${API_BASE}`);

  const tokens = {
    admin: await login(USERS.admin),
    cashier: await login(USERS.cashier),
    inventory: await login(USERS.inventory),
    driver: await login(USERS.driver),
  };

  console.log('Authenticated admin, cashier, inventory, and driver accounts.');

  await ensureSupplier(tokens.admin, report);
  await ensureWarehouses(tokens.admin, report);
  await ensureProducts(tokens.admin, report);
  await testSettings(tokens.admin, report);
  await testUserListing(tokens.admin, report);
  await testRestockFlow(tokens.admin, tokens.inventory, report);
  await testOrderAndDeliveryFlows(tokens.admin, tokens.cashier, tokens.driver, report);
  await testAudit(tokens.admin, report);

  await fs.writeFile(
    'live-test-report.json',
    `${JSON.stringify(report, null, 2)}\n`,
    'utf8',
  );

  console.log(JSON.stringify(report, null, 2));
  console.log('\nLive data written. Inspect live-test-report.json and the deployed database-backed UI.');
}

run().catch(async (error) => {
  const report = {
    apiBase: API_BASE,
    generatedAt: new Date().toISOString(),
    failed: true,
    message: error.message,
    status: error.status ?? null,
    data: error.data ?? null,
  };

  await fs.writeFile(
    'live-test-report.json',
    `${JSON.stringify(report, null, 2)}\n`,
    'utf8',
  );

  console.error(JSON.stringify(report, null, 2));
  process.exit(1);
});
