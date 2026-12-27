-- Store Meta Ads attribution signals server-side for high Event Match Quality
-- when admin marks a COD order `confirmed` and triggers CAPI Purchase.
ALTER TABLE orders ADD COLUMN meta_fbp TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN meta_fbc TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN meta_source_url TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN client_ip TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN client_ua TEXT NOT NULL DEFAULT '';
