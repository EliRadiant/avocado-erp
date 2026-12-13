CREATE SEQUENCE production_code_seq START 1;
CREATE SEQUENCE order_code_seq START 1;

ALTER TABLE production_batches
  ALTER COLUMN batch_code SET DEFAULT
    ('PROD-' || lpad(nextval('production_code_seq')::text, 6, '0'));

ALTER TABLE inventory_batches
  ADD COLUMN stock_status text NOT NULL DEFAULT 'available'
    CHECK (stock_status IN ('available', 'quarantined'));

ALTER TABLE sales_orders
  ALTER COLUMN order_code SET DEFAULT
    ('ORD-' || lpad(nextval('order_code_seq')::text, 6, '0'));

ALTER TABLE sales_order_items
  ADD COLUMN item_name text;

UPDATE sales_order_items soi
SET item_name = ib.item_name
FROM inventory_batches ib
WHERE soi.inventory_batch_id = ib.id
  AND soi.item_name IS NULL;

ALTER TABLE sales_order_items
  ALTER COLUMN inventory_batch_id DROP NOT NULL,
  ALTER COLUMN item_name SET NOT NULL;
