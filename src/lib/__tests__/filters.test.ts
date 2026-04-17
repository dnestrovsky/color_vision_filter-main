import { describe, it, expect } from "vitest";
import { buildSvgFilter } from "../filters";

describe("buildSvgFilter", () => {
  it("generates valid SVG with feColorMatrix", () => {
    const svg = buildSvgFilter({
      enabled: true,
      cvdType: "protanopia",
      applicationType: "simulation",
      severity: 1.0,
      contrast: 100,
    });

    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");
    expect(svg).toContain("feColorMatrix");
    expect(svg).toContain('type="matrix"');
    expect(svg).toContain('id="coloraid-cvd-filter"');
  });

  it("uses linearRGB color interpolation", () => {
    const svg = buildSvgFilter({
      enabled: true,
      cvdType: "deuteranopia",
      applicationType: "simulation",
      severity: 1.0,
      contrast: 100,
    });

    expect(svg).toContain('color-interpolation-filters="linearRGB"');
  });

  it("produces 20 values in feColorMatrix (4x5 matrix)", () => {
    const svg = buildSvgFilter({
      enabled: true,
      cvdType: "tritanopia",
      applicationType: "correction",
      severity: 0.6,
      contrast: 100,
    });

    const match = svg.match(/values="([^"]+)"/);
    expect(match).toBeTruthy();
    const values = match![1].trim().split(/\s+/);
    expect(values.length).toBe(20);
  });

  it("correction and simulation produce different matrices", () => {
    const sim = buildSvgFilter({
      enabled: true,
      cvdType: "protanopia",
      applicationType: "simulation",
      severity: 1.0,
      contrast: 100,
    });

    const corr = buildSvgFilter({
      enabled: true,
      cvdType: "protanopia",
      applicationType: "correction",
      severity: 1.0,
      contrast: 100,
    });

    expect(sim).not.toEqual(corr);
  });
});
