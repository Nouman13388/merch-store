-- Sync live D1 catalog with pre-ads customer audit fixes:
-- 1. Draft all 6 Racing products (third-party logos/watermarks) so storefront launches Meta-Ads-safe with 5 Clean Leather jackets.
-- 2. Fix Classic (Black) and Grid (Pink) color/title/copy mismatches even while in Draft.
-- 3. Clarify Premium PU (faux) leather + quilted polyester lining specs on Clean Leather jackets.

UPDATE products
SET status = 'draft'
WHERE category = 'Racing';

UPDATE products
SET
  name = 'Black Piping Racing Bomber',
  color = 'Black',
  color_tags = '["Black","White"]',
  subtitle = 'Black racing bomber with contrast white chest piping',
  details = 'Black motorsport-inspired bomber with contrast white piping across the chest and back, stand collar, full front zipper, and quilted polyester lining.'
WHERE id = 'rl-classic';

UPDATE products
SET
  name = 'Pink & White Racing Jacket',
  color = 'Pink',
  color_tags = '["Pink","White"]',
  subtitle = 'Pastel pink racing bomber with white chest stripe',
  details = 'Pastel pink motorsport bomber with a bold white chest stripe, contrast black piping, stand collar, and quilted polyester lining.'
WHERE id = 'rl-grid';

UPDATE products
SET
  subtitle = 'Deep burgundy PU leather with quilted lining & metal zip',
  details = 'Deep burgundy premium PU (faux) leather jacket finished with a quilted polyester lining, structured shirt collar, contrast metal zip, straight hem and cuffs, and two slanted front pockets.',
  features = '["Premium PU (faux) leather outer with smooth matte finish","Quilted polyester inner lining for everyday warmth","Straight cut with structured shirt collar & full metal zip","Two slanted front welt pockets & stitched panel seams","Available in sizes S, M, L, and XL (see size chart below)"]'
WHERE id = 'rl-burgundy';

UPDATE products
SET
  subtitle = 'Jet black PU leather with quilted lining & snap-tab cuffs',
  details = 'Jet black premium PU (faux) leather jacket featuring a structured shirt collar, full-length metal zip, snap tabs at the cuffs, two slanted welt pockets, and a warm quilted polyester inner lining.',
  features = '["Premium PU (faux) leather outer with smooth matte finish","Quilted polyester inner lining for everyday warmth","Structured shirt collar with full-length metal zip","Snap tabs at the cuffs & two slanted front welt pockets","Available in sizes S, M, L, and XL (see size chart below)"]'
WHERE id = 'rl-black';

UPDATE products
SET
  subtitle = 'Dark green PU leather with quilted lining & tonal stitching',
  details = 'Clean dark green premium PU (faux) leather jacket with a quilted polyester lining, structured shirt collar, full-length metal zip, and tonal panel stitching.',
  features = '["Premium PU (faux) leather outer with smooth matte finish","Quilted polyester inner lining for everyday warmth","Straight cut with structured shirt collar & full metal zip","Two slanted front welt pockets & stitched panel seams","Available in sizes S, M, L, and XL (see size chart below)"]'
WHERE id = 'rl-forest';

UPDATE products
SET
  subtitle = 'Rich dark brown PU leather with quilted lining & metal zip',
  details = 'Clean dark brown espresso premium PU (faux) leather jacket with a quilted polyester lining, structured shirt collar, metal zip, and tonal stitching.',
  features = '["Premium PU (faux) leather outer with smooth matte finish","Quilted polyester inner lining for everyday warmth","Straight cut with structured shirt collar & full metal zip","Two slanted front welt pockets & stitched panel seams","Available in sizes S, M, L, and XL (see size chart below)"]'
WHERE id = 'rl-espresso';

UPDATE products
SET
  subtitle = 'Warm tan PU leather with quilted lining & slanted pockets',
  details = 'Clean tan brown cognac premium PU (faux) leather jacket with a quilted polyester lining, structured shirt collar, metal zip, and tonal stitching.',
  features = '["Premium PU (faux) leather outer with smooth matte finish","Quilted polyester inner lining for everyday warmth","Straight cut with structured shirt collar & full metal zip","Two slanted front welt pockets & stitched panel seams","Available in sizes S, M, L, and XL (see size chart below)"]'
WHERE id = 'rl-cognac';
