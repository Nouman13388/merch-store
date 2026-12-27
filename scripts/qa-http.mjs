import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";

const base = process.argv[2] || "http://127.0.0.1:4173";
assert.match(base, /^http:\/\/(127\.0\.0\.1|localhost):\d+$/, "Use a local preview URL");

const { activeSeedProducts } = await import("../src/data/products.ts");
const cases = [
  ...["/", "/shop", "/cart", "/checkout", "/order-confirmation", "/about", "/contact", "/admin/login"].map(
    (path) => ({ path, status: 200 }),
  ),
  ...activeSeedProducts.map((p) => ({ path: `/shop/${p.slug}`, status: 200, isPdp: true })),
  { path: "/does-not-exist", status: 404 },
  { path: "/shop/missing-jacket", status: 404 },
  { path: "/shop?category=Clean%20Leather&size=M&color=Black&maxPrice=7000", status: 200, count: 1 },
  { path: "/shop?category=Racing&color=Green", status: 200, count: 0 },
  { path: "/shop?category=Nope&sort=broken&maxPrice=garbage", status: 200, count: activeSeedProducts.length },
];

const result = [];
const assets = new Set();
await mkdir(".qa", { recursive: true });

for (const item of cases) {
  for (let round = 1; round <= 2; round++) {
    const r = await fetch(base + item.path);
    const html = await r.text();
    assert.equal(r.status, item.status, item.path);
    assert.equal(r.headers.get("x-frame-options"), "DENY", `${item.path}: X-Frame-Options`);
    assert.equal(r.headers.get("x-content-type-options"), "nosniff", `${item.path}: nosniff`);
    assert.ok(r.headers.get("content-security-policy"), `${item.path}: CSP`);
    assert.ok(html.includes("Red.Line Clothing"), item.path);
    const title = html.match(/<title>([^<]+)/)?.[1];
    assert.ok(title?.includes("Red.Line Clothing"), item.path);
    if (item.status === 404) {
      assert.ok(title.includes("Page not found"), `${item.path}: descriptive 404 title`);
    }
    if (item.isPdp) {
      assert.ok(html.includes('"@type":"Product"'), `${item.path}: Product JSON-LD`);
      assert.ok(html.includes('rel="canonical"'), `${item.path}: canonical link`);
    }
    if (item.count !== undefined) {
      assert.equal(
        [...html.matchAll(/<article class="product-card">/g)].length,
        item.count,
        item.path,
      );
    }
    for (const match of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(match[0], /alt="[^"]+"/);
      assert.match(match[0], /width="\d+"/);
      assert.match(match[0], /height="\d+"/);
      assert.match(match[0], /loading="(?:eager|lazy)"/);
    }
    for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
      if (/\.(js|css|jpg|webp|png|ttf)(\?|$)/.test(match[1])) {
        assert.ok(match[1].startsWith("/"), match[1]);
        assets.add(match[1]);
      }
    }
    result.push({ path: item.path, request: round, status: r.status, title });
    if (round === 1) await writeFile(`.qa/${encodeURIComponent(item.path)}.html`, html);
  }
}

// Verify SEO endpoints
const sitemap = await fetch(base + "/sitemap.xml");
assert.equal(sitemap.status, 200);
const sitemapText = await sitemap.text();
assert.ok(
  sitemapText.includes("<urlset") &&
    sitemapText.includes("https://redlineclothing.store/shop/burgundy-leather-jacket"),
);

const robots = await fetch(base + "/robots.txt");
assert.equal(robots.status, 200);
const robotsText = await robots.text();
assert.ok(
  robotsText.includes("Disallow: /admin") &&
    robotsText.includes("Sitemap: https://redlineclothing.store/sitemap.xml"),
);

// Verify Meta Product Catalog XML feed
const feed = await fetch(base + "/feed/meta.xml");
assert.equal(feed.status, 200);
const feedText = await feed.text();
assert.ok(
  feedText.includes('xmlns:g="http://base.google.com/ns/1.0"') &&
    feedText.includes("<g:id>rl-burgundy</g:id>"),
);

// Verify server-side admin protection redirects unauthenticated users
const adminRes = await fetch(base + "/admin", { redirect: "manual" });
assert.ok([302, 307].includes(adminRes.status), `Expected redirect on /admin, got ${adminRes.status}`);
assert.ok(adminRes.headers.get("location")?.includes("/admin/login"));
assert.ok(adminRes.headers.get("cache-control")?.includes("no-store"));

for (const asset of [...assets, "/fonts/manrope.ttf", "/fonts/playfair.ttf"]) {
  const r = await fetch(base + asset);
  assert.equal(r.status, 200, asset);
  assert.ok((await r.arrayBuffer()).byteLength > 0, asset);
}

const pkg = JSON.parse(await readFile("package.json", "utf8"));
for (const deps of [pkg.dependencies, pkg.devDependencies]) {
  for (const [name, version] of Object.entries(deps)) {
    assert.match(version, /^\d+\.\d+\.\d+$/i, `${name} must be pinned`);
  }
}

await writeFile(".qa/http-results.json", JSON.stringify(result, null, 2));
console.log(
  `PASS: ${cases.length} route/URL cases requested twice (${result.length} responses); sitemap.xml, robots.txt, /admin auth guard, security headers, JSON-LD, ${assets.size + 2} local assets, and exact dependency pins.`,
);
