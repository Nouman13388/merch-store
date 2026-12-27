import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "../src/server/password.ts";
import { buildSecurityHeaders, safeCsvCell } from "../src/server/security.ts";
import { getMedia, mediaConfig, mediaUrl } from "../src/data/media.ts";

test("PBKDF2 password hashing verifies correct passwords and rejects wrong ones", async () => {
  const hash = await hashPassword("RedLine-Admin-2026!");
  assert.match(hash, /^pbkdf2_sha256\$100000\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
  assert.equal(
    await verifyPassword({ hash, password: "RedLine-Admin-2026!" }),
    true,
  );
  assert.equal(
    await verifyPassword({ hash, password: "wrong-password" }),
    false,
  );
  assert.equal(
    await verifyPassword({ hash: "invalid-format", password: "test" }),
    false,
  );
});

test("security headers enforce CSP, clickjacking protection, and admin no-store", () => {
  const publicHeaders = buildSecurityHeaders("/shop");
  assert.equal(publicHeaders["X-Frame-Options"], "DENY");
  assert.equal(publicHeaders["X-Content-Type-Options"], "nosniff");
  assert.ok(publicHeaders["Content-Security-Policy"].includes("frame-ancestors 'none'"));
  assert.ok(publicHeaders["Content-Security-Policy"].includes("https://static.cloudflareinsights.com"));
  assert.ok(publicHeaders["Content-Security-Policy"].includes("https://cloudflareinsights.com"));
  assert.ok(publicHeaders["Content-Security-Policy"].includes("https://connect.facebook.net"));
  assert.equal(publicHeaders["Cache-Control"], undefined);

  const adminHeaders = buildSecurityHeaders("/admin");
  assert.ok(adminHeaders["Cache-Control"].includes("no-store"));
  assert.equal(adminHeaders["X-Robots-Tag"], "noindex, nofollow");
});

test("CSV export neutralizes spreadsheet formula injection", () => {
  assert.equal(safeCsvCell("=cmd|' /C calc'!A0"), "'=cmd|' /C calc'!A0");
  assert.equal(safeCsvCell("+SUM(A1:A2)"), "'+SUM(A1:A2)");
  assert.equal(safeCsvCell("Lahore, PK"), '"Lahore, PK"');
});

test("centralized media config resolves logical keys cleanly", () => {
  const asset = getMedia("heroEditorial");
  assert.ok(asset.src.startsWith("/images/"));
  assert.ok(asset.width > 0 && asset.height > 0);
  assert.equal(mediaUrl("https://cdn.example.com/a.webp"), "https://cdn.example.com/a.webp");
  assert.ok(Object.keys(mediaConfig).length >= 10);
});
