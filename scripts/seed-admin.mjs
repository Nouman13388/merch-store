import { execFileSync } from "node:child_process";
import { hashPassword } from "../src/server/password.ts";

/**
 * Provision an initial admin account in D1 (local or remote) without exposing
 * a public signup route.
 *
 * Usage:
 *   ADMIN_EMAIL="admin@redlineclothing.pk" ADMIN_PASSWORD="strong-password" ADMIN_NAME="Red.Line Admin" \
 *     npm run db:seed:admin -- --local
 *   (pass --remote to seed the production Cloudflare D1 database)
 */
const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";
const name = (process.env.ADMIN_NAME || "Red.Line Admin").trim();
const target = process.argv.includes("--remote") ? "--remote" : "--local";

if (!email || !email.includes("@")) {
  console.error("Set ADMIN_EMAIL to a valid email address.");
  process.exit(1);
}
if (password.length < 10) {
  console.error("Set ADMIN_PASSWORD with at least 10 characters.");
  process.exit(1);
}

const escSql = (val) => `'${String(val).replaceAll("'", "''")}'`;
const userId = crypto.randomUUID();
const accountId = crypto.randomUUID();
const now = new Date().toISOString();
const hashed = await hashPassword(password);

const sql = [
  `INSERT INTO user (id, name, email, emailVerified, role, createdAt, updatedAt)`,
  `VALUES (${escSql(userId)}, ${escSql(name)}, ${escSql(email)}, 1, 'admin', ${escSql(now)}, ${escSql(now)})`,
  `ON CONFLICT(email) DO UPDATE SET role='admin', name=${escSql(name)}, updatedAt=${escSql(now)};`,
  `DELETE FROM account WHERE providerId='credential' AND userId=(SELECT id FROM user WHERE email=${escSql(email)});`,
  `INSERT INTO account (id, accountId, providerId, userId, password, createdAt, updatedAt)`,
  `VALUES (${escSql(accountId)}, (SELECT id FROM user WHERE email=${escSql(email)}), 'credential', (SELECT id FROM user WHERE email=${escSql(email)}), ${escSql(hashed)}, ${escSql(now)}, ${escSql(now)});`,
].join(" ");

execFileSync(
  "npx",
  ["wrangler", "d1", "execute", "redline-orders", target, "--command", sql],
  { stdio: "inherit" },
);

console.log(`Admin account ready for ${email} (${target}).`);
