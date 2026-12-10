import { describe, expect, it } from "vitest";
import {
  phoneAssessmentSchema,
  phoneAssessmentStageComplete,
  conditionFromPhoneAssessment,
  derivePhoneAssessment,
  phoneAccessoryOptions,
  phonePhysicalChoiceOptions,
  devices,
  quote,
  type PhoneAssessment,
} from "./devices";

const complete: PhoneAssessment = {
  on: true,
  calls: true,
  touch: true,
  originalScreen: true,
  unlocked: true,
  physicalDefects: [],
  screen: "flawless",
  body: "flawless",
  camera: "flawless",
  faults: [],
  accessories: [],
  bill: false,
  age: 0,
  warranty: "Not sure",
};

describe("Cashify-style phone assessment", () => {
  it("requires explicit basic answers including original screen, but accepts No", () => {
    expect(phoneAssessmentStageComplete({}, 0)).toBe(false);
    expect(
      phoneAssessmentStageComplete(
        { on: false, calls: false, touch: false, unlocked: false },
        0,
      ),
    ).toBe(false);
    expect(
      phoneAssessmentStageComplete(
        { on: false, calls: false, touch: false, originalScreen: false, unlocked: false },
        0,
      ),
    ).toBe(true);
  });
  it("requires explicit defect and functional-problem choices and supports none", () => {
    expect(phoneAssessmentStageComplete({}, 1)).toBe(false);
    expect(phoneAssessmentStageComplete({ physicalDefects: [] }, 1)).toBe(true);
    expect(phoneAssessmentStageComplete({}, 2)).toBe(false);
    expect(phoneAssessmentStageComplete({ faults: [] }, 2)).toBe(true);
  });
  it("derives existing price inputs from a non-original screen and physical defects", () => {
    const derived = derivePhoneAssessment({
      originalScreen: false,
      physicalDefects: ["Device panel missing/broken"],
    });
    expect(derived.screen).toBe("duplicate");
    expect(derived.body).toBe("below-average");
    expect(derived.camera).toBeUndefined();
  });
  it("derives a severe screen grade only when a screen defect is reported", () => {
    expect(
      derivePhoneAssessment({
        originalScreen: true,
        physicalDefects: ["Dead Spot/Visible line and Discoloration on screen"],
      }).screen,
    ).toBe("below-average");
    expect(
      derivePhoneAssessment({ originalScreen: true, physicalDefects: [] }).screen,
    ).toBe("flawless");
  });
  it.each(phonePhysicalChoiceOptions)("accepts and stores the detailed defect %s without adding a new rate", (defect) => {
    const assessment = { ...complete, physicalDefects: [defect] };
    const parsed = phoneAssessmentSchema.parse(derivePhoneAssessment(assessment));
    expect(parsed.physicalDefects).toEqual([defect]);
    const screenDefect = defect.includes("screen");
    const condition = conditionFromPhoneAssessment(assessment);
    expect(condition.screen).toBe(screenDefect ? 2 : 0);
    expect(condition.body).toBe(screenDefect ? 0 : 2);
    expect(condition.issues).toEqual([]);
    const device = devices.find((item) => item.id === "iphone14pro");
    if (!device) throw new Error("Missing iPhone 14 Pro");
    expect(quote(device, "128 GB", condition).total).toBe(screenDefect ? 31875 : 39500);
  });
  it("recalculates price inputs from answers instead of trusting inconsistent derived values", () => {
    const condition = conditionFromPhoneAssessment({
      ...complete,
      originalScreen: false,
      physicalDefects: ["Broken/scratch on device screen", "Device panel missing/broken"],
      screen: "flawless",
      body: "flawless",
      faults: ["Back Camera not working"],
      camera: "flawless",
    });
    expect(condition.screen).toBe(2);
    expect(condition.body).toBe(2);
    expect(condition.issues).toContain("Camera fault");
  });
  it("keeps box, charger and original earphones and permits none", () => {
    expect(phoneAccessoryOptions).toEqual(["Original Box", "Charger", "Original Earphone"]);
    expect(phoneAssessmentSchema.safeParse(complete).success).toBe(true);
  });
  it("does not allow missing age, bill, warranty or accessories", () => {
    for (const key of ["age", "bill", "warranty", "accessories"] as const) {
      const draft: Partial<PhoneAssessment> = { ...complete };
      delete draft[key];
      expect(phoneAssessmentStageComplete(draft, 3)).toBe(false);
    }
  });
  it("rejects unknown or duplicate answers and invalid ages", () => {
    expect(phoneAssessmentSchema.safeParse({ ...complete, faults: ["unknown"] }).success).toBe(
      false,
    );
    expect(
      phoneAssessmentSchema.safeParse({
        ...complete,
        faults: ["Speaker Faulty", "Speaker Faulty"],
      }).success,
    ).toBe(false);
    expect(
      phoneAssessmentSchema.safeParse({
        ...complete,
        physicalDefects: ["Device panel missing/broken", "Device panel missing/broken"],
      }).success,
    ).toBe(false);
    expect(phoneAssessmentSchema.safeParse({ ...complete, age: 4 }).success).toBe(false);
  });
  it("preserves the existing flawless iPhone 14 Pro estimate", () => {
    const device = devices.find((item) => item.id === "iphone14pro");
    if (!device) throw new Error("Missing iPhone 14 Pro");
    expect(quote(device, "128 GB", conditionFromPhoneAssessment(complete)).total).toBe(42500);
  });
  it("does not double-deduct camera and audio faults in the expanded flow", () => {
    const derived = derivePhoneAssessment({
      ...complete,
      faults: [
        "Back Camera not working",
        "Front Camera not working",
        "Speaker Faulty",
        "Microphone not working",
      ],
    });
    const condition = conditionFromPhoneAssessment(derived);
    expect(condition.issues).toEqual(["Camera fault", "Speaker / Mic"]);
  });
  it("records an 80–85% battery answer without applying the under-80% deduction", () => {
    const condition = conditionFromPhoneAssessment({ ...complete, faults: ["Battery Health 80-85%"] });
    expect(condition.issues).not.toContain("Battery health <80%");
    const serviced = conditionFromPhoneAssessment({
      ...complete,
      faults: ["Battery in Service (Health is less than 80%)"],
    });
    expect(serviced.issues).toContain("Battery health <80%");
  });
});
