import { describe, it, expect } from "vitest";
import { devices } from "./devices";
import { referenceDevices } from "./reference-devices";
import { referencePictures } from "./reference-pictures";
import coverage from "./catalogue-coverage.json";
describe("Complete reference phone catalogue", () => {
  it("includes all 40 Apple models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "Apple").length).toBe(40);
  });
  it("includes all 15 Google models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "Google").length).toBe(15);
  });
  it("includes all 15 Infinix models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "Infinix").length).toBe(15);
  });
  it("includes all 33 iQOO models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "iQOO").length).toBe(33);
  });
  it("includes all 27 Motorola models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "Motorola").length).toBe(27);
  });
  it("includes all 11 Nothing models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "Nothing").length).toBe(11);
  });
  it("includes all 40 OnePlus models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "OnePlus").length).toBe(40);
  });
  it("includes all 93 Oppo models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "Oppo").length).toBe(93);
  });
  it("includes all 30 POCO models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "POCO").length).toBe(30);
  });
  it("includes all 132 Realme models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "Realme").length).toBe(132);
  });
  it("includes all 130 Samsung models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "Samsung").length).toBe(130);
  });
  it("includes all 15 TECNO models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "TECNO").length).toBe(15);
  });
  it("includes all 126 Vivo models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "Vivo").length).toBe(126);
  });
  it("includes all 71 Xiaomi models from the reference", () => {
    expect(referenceDevices.filter((d) => d.brand === "Xiaomi").length).toBe(71);
  });
  it("has a matching photograph for every imported phone", () => {
    for (const d of referenceDevices)
      expect(referencePictures[d.id], d.name).toMatch(/^\/__l5e\/assets-v1\//);
  });
  it("makes every reference model selectable", () => {
    const ids = new Set(devices.map((d) => d.id));
    for (const d of referenceDevices) expect(ids.has(d.id), d.name).toBe(true);
  });
  it("has no failed reference pages or photo downloads", () => {
    expect(coverage.pageFailures).toEqual([]);
    expect(coverage.imageFailures).toEqual([]);
  });
});
