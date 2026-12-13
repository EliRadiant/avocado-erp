CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE SEQUENCE farmer_code_seq START 1;
CREATE SEQUENCE intake_code_seq START 1;

CREATE TABLE farmers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_code text NOT NULL UNIQUE
    DEFAULT ('FAR-' || lpad(nextval('farmer_code_seq')::text, 6, '0')),
  full_name text NOT NULL CHECK (length(trim(full_name)) > 0),
  phone text,
  village text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE inventory_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_code text NOT NULL UNIQUE,
  item_name text NOT NULL,
  quantity numeric(14, 3) NOT NULL CHECK (quantity >= 0),
  unit text NOT NULL,
  location text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE fruit_intakes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intake_code text NOT NULL UNIQUE
    DEFAULT ('INT-' || lpad(nextval('intake_code_seq')::text, 6, '0')),
  farmer_id uuid NOT NULL REFERENCES farmers(id),
  received_at timestamptz NOT NULL DEFAULT now(),
  variety text NOT NULL,
  gross_weight_kg numeric(14, 3) NOT NULL CHECK (gross_weight_kg > 0),
  tare_weight_kg numeric(14, 3) NOT NULL CHECK (tare_weight_kg >= 0),
  net_weight_kg numeric(14, 3)
    GENERATED ALWAYS AS (gross_weight_kg - tare_weight_kg) STORED,
  rejected_weight_kg numeric(14, 3) NOT NULL DEFAULT 0 CHECK (rejected_weight_kg >= 0),
  accepted_weight_kg numeric(14, 3)
    GENERATED ALWAYS AS (gross_weight_kg - tare_weight_kg - rejected_weight_kg) STORED,
  dry_matter_percent numeric(5, 2) CHECK (dry_matter_percent BETWEEN 0 AND 100),
  price_per_kg numeric(14, 2) NOT NULL DEFAULT 0 CHECK (price_per_kg >= 0),
  total_amount numeric(14, 2)
    GENERATED ALWAYS AS (round((gross_weight_kg - tare_weight_kg - rejected_weight_kg) * price_per_kg, 2)) STORED,
  batch_id uuid NOT NULL UNIQUE REFERENCES inventory_batches(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (gross_weight_kg >= tare_weight_kg),
  CHECK (rejected_weight_kg <= gross_weight_kg - tare_weight_kg)
);

CREATE TABLE production_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_code text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned', 'in_progress', 'completed', 'cancelled')),
  started_at timestamptz,
  completed_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (completed_at IS NULL OR started_at IS NULL OR completed_at >= started_at)
);

CREATE TABLE production_batch_inputs (
  production_batch_id uuid NOT NULL REFERENCES production_batches(id) ON DELETE CASCADE,
  inventory_batch_id uuid NOT NULL REFERENCES inventory_batches(id),
  quantity_used numeric(14, 3) NOT NULL CHECK (quantity_used > 0),
  unit text NOT NULL DEFAULT 'kg',
  PRIMARY KEY (production_batch_id, inventory_batch_id)
);

CREATE TABLE production_batch_outputs (
  production_batch_id uuid NOT NULL REFERENCES production_batches(id) ON DELETE CASCADE,
  inventory_batch_id uuid NOT NULL UNIQUE REFERENCES inventory_batches(id),
  quantity_produced numeric(14, 3) NOT NULL CHECK (quantity_produced >= 0),
  unit text NOT NULL,
  PRIMARY KEY (production_batch_id, inventory_batch_id)
);

CREATE TABLE quality_inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_batch_id uuid NOT NULL REFERENCES inventory_batches(id),
  inspected_at timestamptz NOT NULL DEFAULT now(),
  inspector_name text NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'passed', 'failed')),
  measurements jsonb NOT NULL DEFAULT '{}'::jsonb,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL CHECK (length(trim(customer_name)) > 0),
  phone text,
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sales_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text NOT NULL UNIQUE,
  customer_id uuid NOT NULL REFERENCES customers(id),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'confirmed', 'fulfilled', 'cancelled')),
  order_date date NOT NULL DEFAULT current_date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sales_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sales_order_id uuid NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
  inventory_batch_id uuid NOT NULL REFERENCES inventory_batches(id),
  quantity numeric(14, 3) NOT NULL CHECK (quantity > 0),
  unit_price numeric(14, 2) NOT NULL CHECK (unit_price >= 0)
);

CREATE TABLE farmer_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_code text NOT NULL UNIQUE,
  farmer_id uuid NOT NULL REFERENCES farmers(id),
  intake_id uuid NOT NULL UNIQUE REFERENCES fruit_intakes(id),
  amount numeric(14, 2) NOT NULL CHECK (amount >= 0),
  status text NOT NULL DEFAULT 'unpaid'
    CHECK (status IN ('unpaid', 'part_paid', 'paid', 'void')),
  due_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE farmer_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES farmer_invoices(id),
  amount numeric(14, 2) NOT NULL CHECK (amount > 0),
  paid_at timestamptz NOT NULL DEFAULT now(),
  method text NOT NULL CHECK (method IN ('cash', 'bank', 'mobile_money', 'other')),
  reference text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sales_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_code text NOT NULL UNIQUE,
  sales_order_id uuid NOT NULL UNIQUE REFERENCES sales_orders(id),
  amount numeric(14, 2) NOT NULL CHECK (amount >= 0),
  status text NOT NULL DEFAULT 'unpaid'
    CHECK (status IN ('unpaid', 'part_paid', 'paid', 'void')),
  due_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE customer_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES sales_invoices(id),
  amount numeric(14, 2) NOT NULL CHECK (amount > 0),
  paid_at timestamptz NOT NULL DEFAULT now(),
  method text NOT NULL CHECK (method IN ('cash', 'bank', 'mobile_money', 'other')),
  reference text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX fruit_intakes_farmer_received_idx ON fruit_intakes (farmer_id, received_at DESC);
CREATE INDEX inventory_batches_location_idx ON inventory_batches (location);
CREATE INDEX production_inputs_inventory_batch_idx ON production_batch_inputs (inventory_batch_id);
CREATE INDEX quality_inspections_batch_inspected_idx ON quality_inspections (inventory_batch_id, inspected_at DESC);
CREATE INDEX sales_orders_customer_date_idx ON sales_orders (customer_id, order_date DESC);
CREATE INDEX farmer_invoices_farmer_status_idx ON farmer_invoices (farmer_id, status);
