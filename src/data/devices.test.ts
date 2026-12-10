import { describe, expect, it } from "vitest";
import { devices, initialCondition, quote, serviceable, timeSlots } from "./devices";
describe("Device pricing", () => {
  const device = devices.find((d) => d.id === "iphone14pro");
  it("uses the realistic 42500 base value for iPhone 14 Pro", () => {
    if (!device) throw new Error("Missing device");
    expect(quote(device, "128 GB", initialCondition).total).toBe(42500);
  });
  it("adds exactly 500 for BONUS500", () => {
    if (!device) throw new Error("Missing device");
    expect(quote(device, "128 GB", initialCondition, "BONUS500").total).toBe(43000);
  });
  it("does not add a bonus for an invalid code", () => {
    if (!device) throw new Error("Missing device");
    expect(quote(device, "128 GB", initialCondition, "INVALID").total).toBe(42500);
  });
  it("deducts screen, body and functional issues transparently", () => {
    if (!device) throw new Error("Missing device");
    expect(
      quote(device, "128 GB", {
        ...initialCondition,
        screen: 1,
        body: 1,
        issues: ["Battery health <80%"],
      }).total,
    ).toBe(39200);
  });
  it("supports Delhi NCR and Aligarh and rejects malformed or unserved pincodes", () => {
    for (const pin of ["110001", "121001", "122001", "201301", "202001"])
      expect(serviceable(pin)).toBe(true);
    for (const pin of ["400001", "11000", "11000x"]) expect(serviceable(pin)).toBe(false);
  });
  it("preserves existing values when expanding the reference catalogue", () => {
    expect(devices.find((d) => d.id === "iphone15pro")?.price).toBe(52000);
    expect(devices.find((d) => d.id === "iphone11")?.name).toBe("iPhone 11");
    expect(new Set(devices.map((d) => d.id)).size).toBe(devices.length);
  });
  it("offers two-hour pickup windows", () => {
    expect(timeSlots).toEqual(["10 AM – 12 PM", "12 PM – 2 PM", "2 PM – 4 PM", "4 PM – 6 PM"]);
  });
});
