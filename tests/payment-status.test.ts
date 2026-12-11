import assert from "node:assert/strict";
import test from "node:test";
import { CheckoutController } from "../src/checkout/CheckoutController.ts";
import { database, resetDatabase } from "../src/database.ts";
import { normalizePaymentStatus } from "../src/payments/internal/normalizePaymentStatus.ts";

test("normalizes a successful payment", () => {
  assert.equal(normalizePaymentStatus("succeeded"), "paid");
});

test("normalizes a payment requiring action", () => {
  assert.equal(normalizePaymentStatus("requires_action"), "processing");
});

test("normalizes a declined payment", () => {
  assert.equal(normalizePaymentStatus("declined"), "failed");
});

test("keeps an unfamiliar response unresolved", () => {
  assert.equal(normalizePaymentStatus("unrecognized"), "processing");
});

test("checkout exposes an unresolved payment without confirming the order", async () => {
  resetDatabase();
  database.stock.set("book", { productId: "book", available: 2 });

  const response = await new CheckoutController().checkout({
    orderId: "processing-order",
    paymentToken: "processing_demo",
    currency: "UAH",
    lines: [{ productId: "book", unitPrice: 100, quantity: 1 }],
  });

  assert.deepEqual(response, {
    orderId: "processing-order",
    status: "payment_pending",
    total: 120,
    paymentStatus: "processing",
  });
  assert.equal(database.orders.get("processing-order")?.paymentStatus, "processing");
});
