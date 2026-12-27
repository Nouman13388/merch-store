-- Dynamic products catalog managed via /admin/products
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Clean Leather',
  price INTEGER NOT NULL CHECK (price >= 0),
  compare_at_price INTEGER CHECK (compare_at_price IS NULL OR compare_at_price >= 0),
  stock_count INTEGER NOT NULL DEFAULT 50 CHECK (stock_count >= 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
  color TEXT NOT NULL DEFAULT 'Black',
  color_tags TEXT NOT NULL DEFAULT '[]',
  sizes TEXT NOT NULL DEFAULT '["S","M","L","XL"]',
  images TEXT NOT NULL DEFAULT '[]',
  subtitle TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '',
  features TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Promo / coupon discount codes managed via /admin/discounts
CREATE TABLE IF NOT EXISTS discounts (
  id TEXT PRIMARY KEY NOT NULL,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('percent', 'fixed')),
  value INTEGER NOT NULL CHECK (value > 0),
  min_order INTEGER NOT NULL DEFAULT 0 CHECK (min_order >= 0),
  max_uses INTEGER CHECK (max_uses IS NULL OR max_uses >= 1),
  uses_count INTEGER NOT NULL DEFAULT 0 CHECK (uses_count >= 0),
  active INTEGER NOT NULL DEFAULT 1,
  expires_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Extend orders with discount tracking & idempotent stock deduction flag
ALTER TABLE orders ADD COLUMN discount_code TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN discount_amount INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN total INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN stock_deducted INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_products_status_sort ON products(status, sort_order ASC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_discounts_code ON discounts(code);
