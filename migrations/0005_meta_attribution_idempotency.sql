-- Marketing attribution, checkout idempotency, and CAPI tracking status on orders
ALTER TABLE orders ADD COLUMN idempotency_key TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN utm_source TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN utm_medium TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN utm_campaign TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN utm_content TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN utm_term TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN fbclid TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN landing_page TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN meta_lead_sent INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN meta_confirmed_sent INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN meta_capi_error TEXT NOT NULL DEFAULT '';

CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_idempotency
  ON orders(idempotency_key)
  WHERE idempotency_key != '';

CREATE INDEX IF NOT EXISTS idx_orders_utm_campaign
  ON orders(utm_campaign, status);
