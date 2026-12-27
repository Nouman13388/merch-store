import test from "node:test";
import assert from "node:assert/strict";
import { activeSeedProducts } from "../src/data/products.ts";
import {
  parseAttributionFromUrl,
  synthesizeFbc,
} from "../src/lib/attribution.ts";
import { buildMetaCatalogXml } from "../src/lib/metaFeed.ts";
import {
  buildMetaEventPayload,
  normalizePhoneForMeta,
  sha256Hex,
} from "../src/server/metaCapi.ts";

test("parseAttributionFromUrl extracts UTMs, fbclid, and landing page", () => {
  const attr = parseAttributionFromUrl(
    "?utm_source=ig&utm_medium=paid_social&utm_campaign=winter_jackets&utm_content=burgundy_reel&fbclid=IwAR123abc",
    "/shop/burgundy-leather-jacket",
    1700000000000,
  );
  assert.ok(attr);
  assert.equal(attr.utmSource, "ig");
  assert.equal(attr.utmMedium, "paid_social");
  assert.equal(attr.utmCampaign, "winter_jackets");
  assert.equal(attr.utmContent, "burgundy_reel");
  assert.equal(attr.fbclid, "IwAR123abc");
  assert.equal(attr.landingPage, "/shop/burgundy-leather-jacket");

  // fbclid-only visit infers meta/paid source
  const fbOnly = parseAttributionFromUrl("?fbclid=IwAR999", "/", 1700000000000);
  assert.ok(fbOnly);
  assert.equal(fbOnly.utmSource, "meta");
  assert.equal(fbOnly.utmMedium, "paid");

  // Organic visit with no params returns null
  assert.equal(parseAttributionFromUrl("", "/shop"), null);
});

test("synthesizeFbc builds valid Meta click ID fallback", () => {
  assert.equal(
    synthesizeFbc("IwAR123", 1700000000123),
    "fb.1.1700000000123.IwAR123",
  );
  assert.equal(synthesizeFbc("   "), "");
});

test("Meta CAPI payload normalizes Pakistani phone, hashes PII, synthesizes fbc, and deduplicates event_id", async () => {
  assert.equal(normalizePhoneForMeta("0300 123-4567"), "923001234567");
  assert.equal(normalizePhoneForMeta("+92 300 1234567"), "923001234567");

  const payload = await buildMetaEventPayload(
    "Purchase",
    {
      id: "RL-ABC123",
      eventId: "purchase-RL-ABC123",
      fbclid: "IwARtest",
      phone: "0300 1234567",
      email: "Ali@Example.com",
      city: "Lahore",
      value: 6750,
      items: [
        {
          productId: "rl-burgundy",
          productName: "Burgundy Leather Jacket",
          size: "L",
          color: "Burgundy",
          qty: 1,
          unitPrice: 6500,
          lineTotal: 6500,
        },
      ],
      eventTimeSec: 1700000000,
    },
    "TEST12345",
  );

  assert.equal(payload.test_event_code, "TEST12345");
  const ev = payload.data[0];
  assert.equal(ev.event_name, "Purchase");
  assert.equal(ev.event_id, "purchase-RL-ABC123");
  assert.equal(ev.custom_data.value, 6750);
  assert.equal(ev.custom_data.currency, "PKR");
  assert.deepEqual(ev.custom_data.content_ids, ["rl-burgundy"]);
  assert.deepEqual(ev.user_data.ph, [await sha256Hex("923001234567")]);
  assert.deepEqual(ev.user_data.em, [await sha256Hex("ali@example.com")]);
  assert.match(String(ev.user_data.fbc), /^fb\.1\.\d+\.IwARtest$/);
});

test("buildMetaCatalogXml outputs valid Meta RSS feed matching product IDs and pricing", () => {
  const xml = buildMetaCatalogXml(activeSeedProducts);
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('xmlns:g="http://base.google.com/ns/1.0"'));
  assert.ok(xml.includes("<g:id>rl-burgundy</g:id>"));
  assert.ok(xml.includes("<g:price>10000 PKR</g:price>"));
  assert.ok(xml.includes("<g:sale_price>6500 PKR</g:sale_price>"));
  assert.ok(xml.includes("<g:availability>in stock</g:availability>"));
  // Drafted Racing products must not appear in active catalog feed
  assert.equal(xml.includes("rl-classic"), false);
  assert.equal(xml.includes("rl-grid"), false);
});
