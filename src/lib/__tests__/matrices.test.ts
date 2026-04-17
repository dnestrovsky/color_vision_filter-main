import { describe, it, expect } from "vitest";
import { getSimulationMatrix, interpolateMatrix } from "../matrices";
import type { Matrix3x3 } from "../types";

const IDENTITY: Matrix3x3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

function sumRow(m: Matrix3x3, row: number): number {
  return m[row * 3] + m[row * 3 + 1] + m[row * 3 + 2];
}

describe("getSimulationMatrix", () => {
  it("returns identity for normal vision", () => {
    expect(getSimulationMatrix("normal", 0.5)).toEqual(IDENTITY);
  });

  it("returns BT.709 luminance matrix for achromatopsia", () => {
    const m = getSimulationMatrix("achromatopsia", 0.5);
    // All three rows should be identical (same luminance weights)
    expect(m[0]).toBeCloseTo(m[3]);
    expect(m[1]).toBeCloseTo(m[4]);
    expect(m[2]).toBeCloseTo(m[5]);
    // Row sum should be ~1.0
    expect(sumRow(m, 0)).toBeCloseTo(1.0, 4);
  });

  it("returns identity-like matrix at severity 0 for anomalous types", () => {
    const m = getSimulationMatrix("protanomaly", 0);
    for (let i = 0; i < 9; i++) {
      expect(m[i]).toBeCloseTo(IDENTITY[i], 1);
    }
  });

  it("returns full dichromacy matrix for -opia types regardless of severity", () => {
    const m1 = getSimulationMatrix("protanopia", 0.1);
    const m2 = getSimulationMatrix("protanopia", 0.9);
    for (let i = 0; i < 9; i++) {
      expect(m1[i]).toBeCloseTo(m2[i], 5);
    }
  });

  it("rows sum to ~1.0 for all simulation matrices (energy preservation)", () => {
    const types = [
      "protanopia", "protanomaly", "deuteranopia", "deuteranomaly",
      "tritanopia", "tritanomaly", "achromatopsia", "achromatomaly",
    ] as const;

    for (const type of types) {
      const m = getSimulationMatrix(type, 0.6);
      for (let row = 0; row < 3; row++) {
        expect(sumRow(m, row)).toBeCloseTo(1.0, 2);
      }
    }
  });

  it("achromatomaly interpolates between identity and achromatopsia", () => {
    const m0 = getSimulationMatrix("achromatomaly", 0);
    const m1 = getSimulationMatrix("achromatomaly", 1);
    const mHalf = getSimulationMatrix("achromatomaly", 0.5);

    // At 0, should be close to identity
    for (let i = 0; i < 9; i++) {
      expect(m0[i]).toBeCloseTo(IDENTITY[i], 5);
    }

    // At 0.5, should be between identity and full achroma
    for (let i = 0; i < 9; i++) {
      const expected = (IDENTITY[i] + m1[i]) / 2;
      expect(mHalf[i]).toBeCloseTo(expected, 5);
    }
  });

  it("severity increases deviation from identity for anomalous types", () => {
    const low = getSimulationMatrix("deuteranomaly", 0.1);
    const high = getSimulationMatrix("deuteranomaly", 0.9);

    // Higher severity should deviate more from identity
    let deviationLow = 0;
    let deviationHigh = 0;
    for (let i = 0; i < 9; i++) {
      deviationLow += Math.abs(low[i] - IDENTITY[i]);
      deviationHigh += Math.abs(high[i] - IDENTITY[i]);
    }
    expect(deviationHigh).toBeGreaterThan(deviationLow);
  });
});

describe("interpolateMatrix", () => {
  it("returns a at t=0", () => {
    const a: Matrix3x3 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const b: Matrix3x3 = [9, 8, 7, 6, 5, 4, 3, 2, 1];
    expect(interpolateMatrix(a, b, 0)).toEqual(a);
  });

  it("returns b at t=1", () => {
    const a: Matrix3x3 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const b: Matrix3x3 = [9, 8, 7, 6, 5, 4, 3, 2, 1];
    expect(interpolateMatrix(a, b, 1)).toEqual(b);
  });

  it("returns midpoint at t=0.5", () => {
    const a: Matrix3x3 = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    const b: Matrix3x3 = [2, 4, 6, 8, 10, 12, 14, 16, 18];
    const mid = interpolateMatrix(a, b, 0.5);
    expect(mid).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
});
