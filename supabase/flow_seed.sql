BEGIN;

INSERT INTO public."Users" ("Id","Username","Email","PasswordHash","Role","CreatedAt","UpdatedAt","IsArchived")
VALUES
  ('{{ADMIN_1}}','admin.flow.v2.1','admin.flow.v2.1@waresense.test','{{PASSWORD123_SHA256}}',0,now(),now(),false),
  ('{{ADMIN_2}}','admin.flow.v2.2','admin.flow.v2.2@waresense.test','{{PASSWORD123_SHA256}}',0,now(),now(),false),
  ('{{CASHIER_1}}','cashier.flow.v2.1','cashier.flow.v2.1@waresense.test','{{PASSWORD123_SHA256}}',1,now(),now(),false),
  ('{{CASHIER_2}}','cashier.flow.v2.2','cashier.flow.v2.2@waresense.test','{{PASSWORD123_SHA256}}',1,now(),now(),false),
  ('{{INV_1}}','inventory.flow.v2.1','inventory.flow.v2.1@waresense.test','{{PASSWORD123_SHA256}}',2,now(),now(),false),
  ('{{INV_2}}','inventory.flow.v2.2','inventory.flow.v2.2@waresense.test','{{PASSWORD123_SHA256}}',2,now(),now(),false),
  ('{{DRIVER_1}}','driver.flow.v2.1','driver.flow.v2.1@waresense.test','{{PASSWORD123_SHA256}}',3,now(),now(),false),
  ('{{DRIVER_2}}','driver.flow.v2.2','driver.flow.v2.2@waresense.test','{{PASSWORD123_SHA256}}',3,now(),now(),false)
ON CONFLICT ("Id") DO NOTHING;

INSERT INTO public."Warehouses" ("Id","Name","Location","ManagerId","CreatedAt","UpdatedAt","IsArchived")
VALUES ('{{WAREHOUSE}}','Flow Test Warehouse','Carcar City, Cebu','{{ADMIN_1}}',now(),now(),false)
ON CONFLICT ("Id") DO NOTHING;

INSERT INTO public."Suppliers" ("Id","Name","Email","ContactNumber","CreatedAt","UpdatedAt","IsArchived")
VALUES ('{{SUPPLIER}}','Flow Test Supplier','flow-supplier@waresense.test','09170009001',now(),now(),false)
ON CONFLICT ("Id") DO NOTHING;

INSERT INTO public."Products" ("Id","Name","Category","Description","Price","CostPrice","UnitOfMeasure","CreatedAt","UpdatedAt","IsArchived")
VALUES ('{{PRODUCT}}','Flow Gear Assembly','Testing','Seeded product for end-to-end flow checks',250.00,175.00,'piece',now(),now(),false)
ON CONFLICT ("Id") DO NOTHING;

INSERT INTO public."Inventories" ("Id","WarehouseId","ProductId","Quantity","Capacity","CreatedAt","UpdatedAt","IsArchived")
VALUES ('{{INVENTORY}}','{{WAREHOUSE}}','{{PRODUCT}}',20,100,now(),now(),false)
ON CONFLICT ("Id") DO NOTHING;

INSERT INTO public."RestockRequests" ("Id","InventoryId","WarehouseId","SupplierId","Notes","RequestedQuantity","Status","RequestedById","ProcessedById","CreatedAt","UpdatedAt","IsArchived")
VALUES ('{{RESTOCK}}','{{INVENTORY}}','{{WAREHOUSE}}','{{SUPPLIER}}','Flow seed restock request',15,1,'{{ADMIN_1}}','{{ADMIN_1}}',now() - interval '1 day',now(),false)
ON CONFLICT ("Id") DO NOTHING;

INSERT INTO public."PurchaseOrders" ("Id","RestockRequestId","Status","ActualQuantityReceived","CreatedAt","UpdatedAt","IsArchived")
VALUES ('{{PURCHASE_ORDER}}','{{RESTOCK}}',0,15,now(),now(),false)
ON CONFLICT ("Id") DO NOTHING;

INSERT INTO public."Orders" ("Id","OrderType","CashierId","Subtotal","Tax","TotalAmount","ItemIds","CreatedAt","UpdatedAt","IsArchived")
VALUES ('{{ORDER}}',0,'{{CASHIER_1}}',500,60,560,'["{{ORDER_ITEM}}"]',now(),now(),false)
ON CONFLICT ("Id") DO NOTHING;

INSERT INTO public."OrderItems" ("Id","OrderId","ProductId","WarehouseId","InventoryId","Quantity","UnitPrice","TotalPrice","CreatedAt","UpdatedAt","IsArchived")
VALUES ('{{ORDER_ITEM}}','{{ORDER}}','{{PRODUCT}}','{{WAREHOUSE}}','{{INVENTORY}}',2,250,500,now(),now(),false)
ON CONFLICT ("Id") DO NOTHING;

INSERT INTO public."Transactions" ("Id","OrderId","PurchaseOrderId","Amount","Type","Status","HandledById","CreatedAt","UpdatedAt","IsArchived")
VALUES
  ('{{TXN_SALE}}','{{ORDER}}',NULL,560,0,0,'{{CASHIER_1}}',now(),now(),false),
  ('{{TXN_PO}}',NULL,'{{PURCHASE_ORDER}}',3750,1,0,'{{ADMIN_1}}',now(),now(),false)
ON CONFLICT ("Id") DO NOTHING;

UPDATE public."Inventories"
SET "Quantity" = 33, "UpdatedAt" = now()
WHERE "Id" = '{{INVENTORY}}';

COMMIT;
