import { describe, it, expect } from "vitest";
import { browseDevices, cataloguePageSize } from "./catalogue";
import { devices } from "./devices";
describe("A–Z phone catalogue", () => {
  it("filters by company and model search", () => {
    const rows = browseDevices(devices, "phone", "Apple", "iPhone 15", "name");
    expect(rows.some((d) => d.id === "iphone15pro")).toBe(true);
    expect(rows.every((d) => d.brand === "Apple" && d.name.includes("15"))).toBe(true);
  });
  it("browses all companies without excluding Samsung or Apple", () => {
    const rows = browseDevices(devices, "phone", "All brands", "", "name");
    expect(rows.some((d) => d.brand === "Apple")).toBe(true);
    expect(rows.some((d) => d.brand === "Samsung")).toBe(true);
  });
  it("filters by the selected alphabet letter", () => {
    const rows = browseDevices(devices, "phone", "All brands", "", "name", "G");
    expect(rows.some((d) => d.name.startsWith("Galaxy"))).toBe(true);
    expect(rows.every((d) => d.name.toUpperCase().startsWith("G"))).toBe(true);
  });
  it("sorts names A–Z and uses 24 models per page", () => {
    const rows = browseDevices(devices, "phone", "All brands", "", "name");
    expect(rows.map((d) => d.name)).toEqual(
      rows.map((d) => d.name).sort((a, b) => a.localeCompare(b, "en", { numeric: true })),
    );
    expect(cataloguePageSize).toBe(24);
  });
});
