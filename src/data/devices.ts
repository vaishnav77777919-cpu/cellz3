import { expandedDevices } from "./expanded-devices";
import { referenceDevices } from "./reference-devices";
import storageSpecifications from "./storage-specifications.json";
import { z } from "zod";
export type Category = "phone" | "laptop" | "tablet" | "watch";
export const categories: { id: Category; name: string; label: string }[] = [
  { id: "phone", name: "Phones", label: "Sell Phone" },
  { id: "laptop", name: "Laptops", label: "Sell Laptop" },
  { id: "tablet", name: "Tablets", label: "Sell Tablet" },
  { id: "watch", name: "Smartwatches", label: "Sell Watch" },
];
export const brands = [
  "Apple",
  "Samsung",
  "OnePlus",
  "Google",
  "Vivo",
  "Oppo",
  "Realme",
  "Xiaomi",
  "iQOO",
  "POCO",
  "Motorola",
  "Nothing",
  "TECNO",
  "Infinix",
];
export const cities = ["Delhi", "Noida", "Gurugram", "Faridabad", "Ghaziabad", "Aligarh"];
export interface Device {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  storage: string[];
  storagePriceOffsets?: Record<string, number>;
}
const primaryDevices: Device[] = [
  ["iphone15pro", "iPhone 15 Pro", "Apple", "phone", 52000],
  ["iphone15", "iPhone 15", "Apple", "phone", 36500],
  ["iphone14pro", "iPhone 14 Pro", "Apple", "phone", 42500],
  ["iphone14", "iPhone 14", "Apple", "phone", 28500],
  ["iphone13", "iPhone 13", "Apple", "phone", 22000],
  ["s24ultra", "Galaxy S24 Ultra", "Samsung", "phone", 58000],
  ["s24", "Galaxy S24", "Samsung", "phone", 35000],
  ["s23", "Galaxy S23", "Samsung", "phone", 26000],
  ["oneplus12", "OnePlus 12", "OnePlus", "phone", 32000],
  ["oneplus11", "OnePlus 11", "OnePlus", "phone", 23000],
  ["pixel8", "Pixel 8", "Google", "phone", 26500],
  ["pixel7", "Pixel 7", "Google", "phone", 18000],
  ["vivo", "Vivo X100", "Vivo", "phone", 30000],
  ["oppo", "Oppo Reno 11", "Oppo", "phone", 15000],
  ["realme", "Realme 12 Pro", "Realme", "phone", 13000],
  ["xiaomi", "Xiaomi 14", "Xiaomi", "phone", 34000],
  ["iqoo", "iQOO 12", "iQOO", "phone", 30000],
  ["poco", "POCO F6", "POCO", "phone", 18000],
  ["motorola", "Motorola Edge 50 Pro", "Motorola", "phone", 19000],
  ["nothing", "Nothing Phone (2)", "Nothing", "phone", 22000],
  ["tecno", "TECNO Camon 30", "TECNO", "phone", 10000],
  ["infinix", "Infinix GT 20 Pro", "Infinix", "phone", 12000],
  ["macbookm2", "MacBook Air M2", "Apple", "laptop", 52000],
  ["macbookm1", "MacBook Air M1", "Apple", "laptop", 35000],
  ["galaxybook", "Galaxy Book4", "Samsung", "laptop", 38000],
  ["ipad", "iPad Air (5th gen)", "Apple", "tablet", 28000],
  ["ipadpro", "iPad Pro 11-inch", "Apple", "tablet", 42000],
  ["galaxytab", "Galaxy Tab S9", "Samsung", "tablet", 32000],
  ["onepluspad", "OnePlus Pad", "OnePlus", "tablet", 18000],
  ["applewatch", "Apple Watch Series 9", "Apple", "watch", 19000],
  ["galaxywatch", "Galaxy Watch6", "Samsung", "watch", 9500],
  ["onepluswatch", "OnePlus Watch 2", "OnePlus", "watch", 11000],
].map(([id, name, brand, category, price]) => ({
  id: String(id),
  name: String(name),
  brand: String(brand),
  category: category as Category,
  price: Number(price),
  storage:
    category === "watch"
      ? ["GPS", "GPS + Cellular"]
      : category === "laptop"
        ? ["256 GB", "512 GB", "1 TB"]
        : ["128 GB", "256 GB", "512 GB"],
}));
const establishedDevices: Device[] = [
  ...primaryDevices,
  ...expandedDevices
    .filter((d) => !primaryDevices.some((p) => p.id === d.id))
    .map((d) => ({ ...d, storage: [...d.storage] })),
];
const catalogueDevices: Device[] = [
  ...establishedDevices,
  ...referenceDevices
    .filter((d) => !establishedDevices.some((p) => p.id === d.id))
    .map((d) => ({ ...d, storage: [...d.storage] })),
];
export const deviceStorageSpecifications: Record<
  string,
  { storage: string[]; sources: string[]; evidence: string }
> = storageSpecifications;
export const devices: Device[] = catalogueDevices.map((device) => {
  const specification = deviceStorageSpecifications[device.id];
  if (!specification) return device;
  const storage = [...specification.storage];
  const storagePriceOffsets = Object.fromEntries(
    storage.map((capacity, index) => {
      const originalIndex = device.storage.indexOf(capacity);
      return [capacity, (originalIndex >= 0 ? originalIndex : index) * 3500];
    }),
  );
  return {
    ...device,
    ...(device.id === "ipadpro" ? { name: "iPad Pro 11-inch (4th gen, 2022)" } : {}),
    storage,
    storagePriceOffsets,
  };
});
export const money = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
export interface Condition {
  on: boolean;
  screen: number;
  body: number;
  issues: string[];
  accessories: string[];
  age: number;
}
export const initialCondition: Condition = {
  on: true,
  screen: 0,
  body: 0,
  issues: [],
  accessories: [],
  age: 0,
};
export const issueDeductions: Record<string, number> = {
  "Battery health <80%": 1500,
  "Camera fault": 2500,
  "Speaker / Mic": 1000,
  "Face ID / Fingerprint": 3000,
  "Charging port": 1200,
};
export const phonePhysicalOptions = [
  { value: "flawless", label: "Flawless", detail: "No scratches or dents" },
  { value: "good", label: "Good", detail: "1–3 minor scratches; no dents or cracks" },
  { value: "average", label: "Average", detail: "Heavy scratches, dents or chipped glass" },
  { value: "below-average", label: "Below average", detail: "Cracks, spots, patches or lines" },
] as const;
export const phoneCameraOptions = [
  { value: "flawless", label: "Flawless", detail: "Clear photos; no lens damage" },
  { value: "good", label: "Good", detail: "Minor scratches" },
  { value: "average", label: "Average", detail: "Heavy scratches" },
  {
    value: "below-average",
    label: "Below average",
    detail: "Spots, broken lens or blurred photos",
  },
] as const;
export const phonePhysicalChoiceOptions = [
  "Light scratches on device screen",
  "Deep scratches on device screen",
  "Cracked/broken device screen",
  "Dead spots on device screen",
  "Visible lines on device screen",
  "Discoloration/patches on device screen",
  "Light scratches on device body",
  "Heavy scratches on device body",
  "Dents on device body",
  "Cracked/broken back panel",
  "Device panel missing/broken",
  "Bent device body/frame",
] as const;
export const phonePhysicalDefects = [
  ...phonePhysicalChoiceOptions,
  // Retain legacy combined answers for existing pickup requests.
  "Broken/scratch on device screen",
  "Dead Spot/Visible line and Discoloration on screen",
  "Scratch/Dent on device body",
] as const;
export const phoneFaults = [
  "Front Camera not working",
  "Back Camera not working",
  "Volume Button not working",
  "Finger Touch not working",
  "WiFi not working",
  "Speaker Faulty",
  "Silent Button not working",
  "Face Sensor not working",
  "Power Button not working",
  "Charging Port not working",
  "Audio Receiver not working",
  "Camera Glass Broken",
  "Microphone not working",
  "Bluetooth not working",
  "Vibrator is not working",
  "Proximity Sensor not working",
  "Battery in Service (Health is less than 80%)",
  "Battery Health 80-85%",
  "Battery Faulty",
  "Battery swollen / overheating",
  "Home / navigation buttons",
  "SIM / network",
  "SIM tray",
  "Headphone jack",
  "Motion sensors",
  "Water damage",
  "Rooted / modified software",
  "Carrier lock",
] as const;
export const phoneAccessoryOptions = ["Original Box", "Charger", "Original Earphone"] as const;
export const phoneAgeOptions = [
  "Under 6 months",
  "6–12 months",
  "1–2 years",
  "Over 2 years",
] as const;
export const phoneAssessmentSchema = z.object({
  on: z.boolean(),
  calls: z.boolean(),
  touch: z.boolean(),
  originalScreen: z.boolean(),
  unlocked: z.boolean(),
  physicalDefects: z
    .array(z.enum(phonePhysicalDefects))
    .max(phonePhysicalDefects.length)
    .refine((items) => new Set(items).size === items.length),
  screen: z.enum(["flawless", "good", "average", "below-average", "duplicate"]),
  body: z.enum(["flawless", "good", "average", "below-average", "bent"]),
  camera: z.enum(["flawless", "good", "average", "below-average"]),
  faults: z
    .array(z.enum(phoneFaults))
    .max(phoneFaults.length)
    .refine((items) => new Set(items).size === items.length),
  accessories: z
    .array(z.enum(phoneAccessoryOptions))
    .max(3)
    .refine((items) => new Set(items).size === items.length),
  bill: z.boolean(),
  age: z.number().int().min(0).max(3),
  warranty: z.enum(["In warranty", "Out of warranty", "Not sure"]),
});
export type PhoneAssessment = z.infer<typeof phoneAssessmentSchema>;
export type PhoneAssessmentDraft = Partial<PhoneAssessment>;
export const phoneAssessmentStages = [
  "Device details",
  "Screen & body",
  "Functional problems",
  "Accessories & history",
] as const;
export function derivePhoneAssessment(draft: PhoneAssessmentDraft): PhoneAssessmentDraft {
  const next = { ...draft };
  if (draft.originalScreen !== undefined || draft.physicalDefects !== undefined) {
    const defects = draft.physicalDefects ?? [];
    const hasScreenDefect = defects.some((defect) => defect.includes("screen"));
    const hasBodyDefect = defects.some(
      (defect) => defect.includes("body") || defect.includes("panel"),
    );
    next.screen = hasScreenDefect
      ? "below-average"
      : draft.originalScreen === false
        ? "duplicate"
        : "flawless";
    next.body = hasBodyDefect ? "below-average" : "flawless";
  }
  if (draft.faults !== undefined) {
    next.camera = draft.faults.some((fault) =>
      ["Front Camera not working", "Back Camera not working", "Camera Glass Broken"].includes(
        fault,
      ),
    )
      ? "below-average"
      : "flawless";
  }
  return next;
}
export function phoneAssessmentStageComplete(draft: PhoneAssessmentDraft, stage: number) {
  const derived = derivePhoneAssessment(draft);
  if (stage === 0)
    return [draft.on, draft.calls, draft.touch, draft.originalScreen, draft.unlocked].every(
      (answer) => typeof answer === "boolean",
    );
  if (stage === 1) return draft.physicalDefects !== undefined;
  if (stage === 2) return draft.faults !== undefined;
  if (stage === 3) return phoneAssessmentSchema.safeParse(derived).success;
  return false;
}
export function conditionFromPhoneAssessment(input: unknown): Condition {
  const assessment = phoneAssessmentSchema.parse(
    typeof input === "object" && input !== null
      ? derivePhoneAssessment(input as PhoneAssessmentDraft)
      : input,
  );
  const issues = new Set<string>();
  for (const fault of assessment.faults) {
    if (fault in issueDeductions) issues.add(fault);
    if (fault === "Battery in Service (Health is less than 80%)")
      issues.add("Battery health <80%");
    if (["Speaker Faulty", "Audio Receiver not working", "Microphone not working"].includes(fault))
      issues.add("Speaker / Mic");
    if (
      ["Front Camera not working", "Back Camera not working", "Camera Glass Broken"].includes(fault)
    )
      issues.add("Camera fault");
    if (["Finger Touch not working", "Face Sensor not working"].includes(fault))
      issues.add("Face ID / Fingerprint");
    if (fault === "Charging Port not working") issues.add("Charging port");
  }
  if (assessment.camera === "average" || assessment.camera === "below-average")
    issues.add("Camera fault");
  if (!assessment.touch) issues.add("Display / touch functionality");
  if (!assessment.calls) issues.add("Calling / network functionality");
  const screen = assessment.screen === "flawless" ? 0 : assessment.screen === "good" ? 1 : 2;
  const body = assessment.body === "flawless" ? 0 : assessment.body === "good" ? 1 : 2;
  return {
    on: assessment.on,
    screen,
    body,
    age: assessment.age,
    issues: [...issues],
    accessories: [...assessment.accessories, ...(assessment.bill ? ["Valid GST Bill"] : [])],
  };
}
export function quote(device: Device, storage: string, condition: Condition, promo = "") {
  const base =
    device.price +
    (device.storagePriceOffsets?.[storage] ?? Math.max(0, device.storage.indexOf(storage)) * 3500);
  const rows = [
    { label: "Device & variant value", amount: base },
    { label: "Power & functionality", amount: condition.on ? 0 : -Math.round(base * 0.65) },
    {
      label: "Screen condition",
      amount: -([0, 1000, Math.round(base * 0.25)][condition.screen] ?? 0),
    },
    { label: "Body condition", amount: -([0, 800, 3000][condition.body] ?? 0) },
    ...condition.issues.map((issue) => ({ label: issue, amount: -(issueDeductions[issue] ?? 0) })),
    { label: "Device age", amount: -([0, 1000, 2500, 4500][condition.age] ?? 0) },
    { label: "Accessories bonus", amount: condition.accessories.length * 250 },
    { label: "BONUS500 offer", amount: promo.trim().toUpperCase() === "BONUS500" ? 500 : 0 },
  ];
  return {
    rows,
    total: Math.max(
      500,
      rows.reduce((sum, row) => sum + row.amount, 0),
    ),
  };
}
export function serviceable(pincode: string) {
  return /^\d{6}$/.test(pincode) && /^(110|121|122|201|202)/.test(pincode);
}
export const timeSlots = ["10 AM – 12 PM", "12 PM – 2 PM", "2 PM – 4 PM", "4 PM – 6 PM"];
