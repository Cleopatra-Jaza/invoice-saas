import { describe, expect, it } from "vitest";
import { calcTotals, formatMoney, round2 } from "@/lib/money";
import { invoiceItemSchema, invoiceSchema } from "@/lib/validations/invoice";

describe("round2", () => {
  it("rounds to two decimal places", () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(2.344)).toBe(2.34);
    expect(round2(0.1 + 0.2)).toBe(0.3);
  });
});

describe("calcTotals", () => {
  it("computes subtotal, VAT and total with 20% tax", () => {
    const totals = calcTotals(
      [
        { quantity: 2, unitPrice: 100 },
        { quantity: 1, unitPrice: 50 },
      ],
      20
    );

    expect(totals.subtotal).toBe(250);
    expect(totals.tax).toBe(50);
    expect(totals.total).toBe(300);
    expect(totals.items).toEqual([
      { quantity: 2, unitPrice: 100, amount: 200 },
      { quantity: 1, unitPrice: 50, amount: 50 },
    ]);
  });

  it("applies 0% VAT without changing the total", () => {
    const totals = calcTotals([{ quantity: 1, unitPrice: 999.99 }], 0);

    expect(totals.subtotal).toBe(999.99);
    expect(totals.tax).toBe(0);
    expect(totals.total).toBe(999.99);
  });

  it("rounds line amounts before summing to avoid float drift", () => {
    const totals = calcTotals(
      [
        { quantity: 3, unitPrice: 0.1 },
        { quantity: 1, unitPrice: 0.2 },
      ],
      0
    );

    expect(totals.items[0].amount).toBe(0.3);
    expect(totals.subtotal).toBe(0.5);
    expect(totals.total).toBe(0.5);
  });

  it("supports decimal quantities", () => {
    const totals = calcTotals([{ quantity: 1.5, unitPrice: 10 }], 0);

    expect(totals.subtotal).toBe(15);
    expect(totals.total).toBe(15);
  });

  it("handles an empty item list as zero", () => {
    const totals = calcTotals([], 20);

    expect(totals.subtotal).toBe(0);
    expect(totals.tax).toBe(0);
    expect(totals.total).toBe(0);
  });
});

describe("formatMoney", () => {
  it("formats GBP with two decimals", () => {
    expect(formatMoney(24500, "GBP")).toBe("£24,500.00");
  });

  it("formats USD and EUR", () => {
    expect(formatMoney(1234.5, "USD")).toContain("1,234.50");
    expect(formatMoney(1234.5, "EUR")).toContain("1,234.50");
  });

  it("accepts numeric strings", () => {
    expect(formatMoney("99.5", "GBP")).toBe("£99.50");
  });

  it("falls back to zero for invalid input", () => {
    expect(formatMoney(Number.NaN, "GBP")).toBe("£0.00");
  });
});

describe("invoiceSchema", () => {
  const baseItem = { description: "Design work", quantity: 1, unitPrice: 100 };

  it("accepts a valid invoice and applies defaults", () => {
    const parsed = invoiceSchema.parse({
      clientId: "client_1",
      dueDate: "2026-12-31",
      items: [baseItem],
    });

    expect(parsed.currency).toBe("GBP");
    expect(parsed.taxRate).toBe(20);
  });

  it("allows 0% VAT", () => {
    const parsed = invoiceSchema.parse({
      clientId: "client_1",
      dueDate: "2026-12-31",
      taxRate: 0,
      items: [baseItem],
    });

    expect(parsed.taxRate).toBe(0);
  });

  it("rejects tax rates above 100", () => {
    const result = invoiceSchema.safeParse({
      clientId: "client_1",
      dueDate: "2026-12-31",
      taxRate: 101,
      items: [baseItem],
    });

    expect(result.success).toBe(false);
  });

  it("rejects an empty item list", () => {
    const result = invoiceSchema.safeParse({
      clientId: "client_1",
      dueDate: "2026-12-31",
      items: [],
    });

    expect(result.success).toBe(false);
  });

  it("rejects non-positive quantity", () => {
    const result = invoiceItemSchema.safeParse({
      description: "Design work",
      quantity: 0,
      unitPrice: 100,
    });

    expect(result.success).toBe(false);
  });
});