import { describe, expect, it } from "vitest";
import { devices, initialCondition } from "./devices";
import { requestedQuote } from "./quote-visibility";

const phone = devices.find((device) => device.id === "iphone14pro");
if (!phone) throw new Error("Missing iPhone 14 Pro fixture");

describe("Price reveal after Get My Price", () => {
  it.each([0, 1, 2])("hides prices at discovery/selection/condition stage %i", (step) => {
    expect(requestedQuote(step, phone, "128 GB", initialCondition)).toBeUndefined();
  });
  it("reveals the unchanged estimate at the quote stage", () => {
    expect(requestedQuote(3, phone, "128 GB", initialCondition)?.total).toBe(42500);
  });
  it("keeps the requested price available while arranging pickup", () => {
    expect(requestedQuote(4, phone, "128 GB", initialCondition)?.total).toBe(42500);
  });
  it("hides the quote again when returning to condition questions", () => {
    expect(requestedQuote(3, phone, "128 GB", initialCondition)?.total).toBe(42500);
    expect(requestedQuote(2, phone, "128 GB", initialCondition)).toBeUndefined();
  });
  it("applies the same reveal rule to non-phone devices", () => {
    const laptop = devices.find((device) => device.category === "laptop");
    if (!laptop || !laptop.storage[0]) throw new Error("Missing laptop fixture");
    expect(requestedQuote(2, laptop, laptop.storage[0], initialCondition)).toBeUndefined();
    expect(requestedQuote(3, laptop, laptop.storage[0], initialCondition)?.total).toBe(laptop.price);
  });
});