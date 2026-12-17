import assert from "node:assert/strict";
import test from "node:test";
import { PAYMENT_METHODS } from "../src/lib/order-meta";
import { canPayInInstallments, installmentContact, paymentQuote, validSnappPayLink } from "../src/lib/payment";
import { readGroup, settingSchemas } from "../src/lib/settings";

test("existing settings retain their values without enabling a charge", () => {
  const shop = readGroup("shop", { freeShippingThreshold: 500000, maxQtyPerItem: 4 });
  assert.equal(shop.maxQtyPerItem, 4);
  assert.equal(shop.freeShippingThreshold, 500000);
  assert.equal(shop.pricingPolicy, "standard");
  assert.equal(settingSchemas.shop.safeParse({ ...shop, cashDiscountPercent: 100 }).success, false);
});

test("policies are exclusive and shipping is never discounted or surcharged", () => {
  for (const pricingPolicy of ["standard", "cashDiscount", "installmentFee"] as const) {
    const policy = readGroup("shop", { pricingPolicy });
    for (const method of PAYMENT_METHODS) {
      const installment = method === "snapppay";
      const cashDiscount = !installment && pricingPolicy === "cashDiscount" ? 90_000 : 0;
      const installmentFee = installment && pricingPolicy === "installmentFee" ? 135_000 : 0;
      assert.deepEqual(paymentQuote(900_000, 30_000, method, policy), {
        cashDiscount, installmentFee, total: 930_000 - cashDiscount + installmentFee,
      });
    }
  }
  const custom = readGroup("shop", { pricingPolicy: "installmentFee", installmentFeePercent: 5 });
  assert.equal(paymentQuote(10_010, 0, "snapppay", custom).total, 10_511);
});

test("only a pending installment payment can expose a provider link", () => {
  const order = { status: "pending", paymentStatus: "unpaid", paymentMethod: "snapppay" };
  assert.ok(canPayInInstallments(order));
  for (const patch of [{ status: "cancelled" }, { paymentStatus: "paid" }, { paymentStatus: "refunded" }, { paymentMethod: "card" }]) {
    assert.equal(canPayInInstallments({ ...order, ...patch }), false);
  }
  assert.ok(validSnappPayLink("https://pay.snapppay.ir/test"));
  for (const link of ["http://snapppay.ir/pay", "https://snapppay.ir.example.org/pay", "https://snapppay.ir@example.org/pay", "javascript:alert(1)"]) {
    assert.equal(validSnappPayLink(link), false);
  }
});

test("WhatsApp is opt-in and the message references the right order", () => {
  assert.equal(installmentContact(""), "");
  assert.equal(readGroup("social", { whatsapp: "09110000000" }).whatsapp, "");
  const url = new URL(installmentContact("https://wa.me/000", "VH-1234567"));
  assert.match(url.searchParams.get("text") ?? "", /VH-1234567/);
});
