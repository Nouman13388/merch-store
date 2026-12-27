import test from "node:test";
import assert from "node:assert/strict";
import {
  checkoutSchema,
  emptyCheckout,
} from "../src/features/checkout/schema.ts";
import {
  buildOrderItems,
  generateOrderReference,
  orderStatusSchema,
} from "../src/features/checkout/orderModel.ts";
import {
  calculateDeliveryFee,
  DELIVERY_FEE_PKR,
  FREE_DELIVERY_THRESHOLD_PKR,
} from "../src/data/site.ts";
import { contactSchema } from "../src/features/contact/schema.ts";

const values = {
  fullName: "Ali Khan",
  phone: "0300 1234567",
  email: "ali@example.com",
  city: "Lahore",
  address: "House 12, Street 4, DHA Phase 5",
  website: "",
};

test("COD checkout validates Pakistani phone, rejects letters, optional email, honeypot, and rejects card fields", () => {
  assert.equal(checkoutSchema.safeParse(emptyCheckout).success, false);
  assert.equal(checkoutSchema.safeParse(values).success, true);
  assert.equal(checkoutSchema.safeParse({ ...values, email: "" }).success, true);
  for (const value of [
    { ...values, phone: "12345" },
    { ...values, phone: "abc03001234567" },
    { ...values, phone: "call me now" },
    { ...values, email: "not-an-email" },
    { ...values, city: " " },
    { ...values, address: "short" },
    { ...values, website: "https://spam.bot" },
    { ...values, cardNumber: "4242" },
    { ...values, cvv: "123" },
  ])
    assert.equal(checkoutSchema.safeParse(value).success, false);
});

test("contact validates trimmed text, optional email, subject and message boundaries", () => {
  const contact = {
    name: "Ali",
    email: "ali@example.com",
    subject: "Sizing & measurements",
    message: "Please share chest size for L in Burgundy jacket.",
  };
  assert.equal(contactSchema.safeParse(contact).success, true);
  assert.equal(contactSchema.safeParse({ ...contact, email: "" }).success, true);
  for (const value of [
    { ...contact, name: " " },
    { ...contact, email: "invalid" },
    { ...contact, subject: "" },
    { ...contact, message: "short" },
    { ...contact, message: "a".repeat(2001) },
    { ...contact, extra: "reject" },
  ])
    assert.equal(contactSchema.safeParse(value).success, false);
});

test("delivery fee is Rs. 250 nationwide and free at Rs. 10,000+", () => {
  assert.equal(calculateDeliveryFee(0), 0);
  assert.equal(calculateDeliveryFee(6500), DELIVERY_FEE_PKR);
  assert.equal(calculateDeliveryFee(9999), DELIVERY_FEE_PKR);
  assert.equal(calculateDeliveryFee(FREE_DELIVERY_THRESHOLD_PKR), 0);
  assert.equal(calculateDeliveryFee(13000), 0);
});

test("server order builder computes authoritative PKR totals and order statuses", () => {
  const line = {
    productId: "rl-burgundy",
    color: "Burgundy",
    size: "L",
    qty: 2,
  };
  const built = buildOrderItems([line]);
  assert.equal(built.subtotal, 13000);
  assert.equal(built.items[0].unitPrice, 6500);
  assert.equal(built.items[0].productName, "Burgundy Leather Jacket");
  assert.match(generateOrderReference(), /^RL-[A-Z0-9]{6}$/);

  assert.throws(() => buildOrderItems([]));
  assert.throws(() => buildOrderItems([{ ...line, qty: 100 }]));
  assert.throws(() =>
    buildOrderItems([{ ...line, productId: "non-existent" }]),
  );

  assert.equal(orderStatusSchema.safeParse("pending").success, true);
  assert.equal(orderStatusSchema.safeParse("confirmed").success, true);
  assert.equal(orderStatusSchema.safeParse("hacked").success, false);
});
