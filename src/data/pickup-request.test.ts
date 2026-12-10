import { describe, expect, it } from "vitest";
import { devices, initialCondition, conditionFromPhoneAssessment } from "./devices";
import { validatePickupRequest } from "./pickup-request";

const device = devices.find((item) => item.category === "laptop");
if (!device || !device.storage[0])
  throw new Error("A laptop variant is required for pickup tests.");
const input = {
  submissionKey: "02c3a99f-f03d-486b-beb3-6ddf30c989d8",
  deviceId: device.id,
  storage: device.storage[0],
  name: "Test Seller",
  mobile: "9876543210",
  address: "House 12, Test Street, Delhi",
  pincode: "110001",
  date: "2026-12-05",
  slot: "10 AM – 12 PM",
  payment: "Cash on Pickup",
  promo: "",
  condition: initialCondition,
};
const now = new Date("2026-12-04T17:38:00Z");
describe("Guest pickup requests", () => {
  it("accepts seller details without sign-in, an account or an OTP", () => {
    const result = validatePickupRequest(input, now);
    expect(result.data.mobile).toBe("9876543210");
    expect(result.device.id).toBe(device.id);
  });
  it("rejects invalid contact details", () => {
    expect(() => validatePickupRequest({ ...input, mobile: "123" }, now)).toThrow();
  });
  it("only accepts a device's actual storage variants", () => {
    expect(() => validatePickupRequest({ ...input, storage: "999 GB" }, now)).toThrow();
  });
  it("keeps pickup within the existing coverage", () => {
    expect(() => validatePickupRequest({ ...input, pincode: "400001" }, now)).toThrow();
  });
  it("rejects past and impossible preferred dates", () => {
    expect(() => validatePickupRequest({ ...input, date: "2026-12-03" }, now)).toThrow();
    expect(() => validatePickupRequest({ ...input, date: "2027-02-30" }, now)).toThrow();
  });
  it("calculates the quote rather than accepting a visitor's price", () => {
    const result = validatePickupRequest({ ...input, total: 1 }, now);
    expect(result.total).toBe(device.price);
  });
  it("requires completed assessment answers for phone requests", () => {
    const phone = devices.find((item) => item.id === "iphone14pro");
    if (!phone || !phone.storage[0]) throw new Error("Phone variant missing");
    expect(() =>
      validatePickupRequest({ ...input, deviceId: phone.id, storage: phone.storage[0] }, now),
    ).toThrow("Complete your phone condition questions.");
  });
  it("retains phone fault and earphone answers in a guest request", () => {
    const phone = devices.find((item) => item.id === "iphone14pro");
    if (!phone || !phone.storage[0]) throw new Error("Phone variant missing");
    const assessment = {
      on: true,
      calls: false,
      touch: false,
      unlocked: true,
      originalScreen: true,
      physicalDefects: [],
      screen: "flawless",
      body: "flawless",
      camera: "flawless",
      faults: ["Charging Port not working"],
      accessories: ["Original Earphone"],
      bill: false,
      age: 0,
      warranty: "In warranty",
    };
    const result = validatePickupRequest(
      {
        ...input,
        deviceId: phone.id,
        storage: phone.storage[0],
        assessment,
        condition: conditionFromPhoneAssessment(assessment),
      },
      now,
    );
    expect(result.data.assessment?.accessories).toEqual(["Original Earphone"]);
    expect(result.data.assessment?.originalScreen).toBe(true);
    expect(result.data.assessment?.physicalDefects).toEqual([]);
    expect(result.condition.issues).toContain("Display / touch functionality");
    expect(result.condition.issues).toContain("Calling / network functionality");
    expect(result.condition.issues).toContain("Charging port");
  });
});
