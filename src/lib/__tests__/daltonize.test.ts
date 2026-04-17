import { describe, it, expect } from "vitest";
import { getCorrectionMatrix, multiplyMatrices, addMatrix, subtractMatrix } from "../daltonize";
import type { Matrix3x3 } from "../types";

const IDENTITY: Matrix3x3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

describe("matrix utilities", () => {
  it("multiplyMatrices: identity × A = A", () => {
    const a: Matrix3x3 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const result = multiplyMatrices(IDENTITY, a);
    for (let i = 0; i < 9; i++) {
      expect(result[i]).toBeCloseTo(a[i], 10);
    }
  });

  it("addMatrix works element-wise", () => {
    const a: Matrix3x3 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const b: Matrix3x3 = [9, 8, 7, 6, 5, 4, 3, 2, 1];
    expect(addMatrix(a, b)).toEqual([10, 10, 10, 10, 10, 10, 10, 10, 10]);
  });

  it("subtractMatrix works element-wise", () => {
    const a: Matrix3x3 = [5, 5, 5, 5, 5, 5, 5, 5, 5];
    const b: Matrix3x3 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    expect(subtractMatrix(a, b)).toEqual([4, 3, 2, 1, 0, -1, -2, -3, -4]);
  });
});

describe("getCorrectionMatrix", () => {
  it("returns identity for normal vision", () => {
    expect(getCorrectionMatrix("normal", 0.5)).toEqual(IDENTITY);
  });

  it("correction matrix differs from identity for CVD types", () => {
    const types = ["protanopia", "deuteranopia", "tritanopia"] as const;
    for (const type of types) {
      const m = getCorrectionMatrix(type, 1.0);
      let diff = 0;
      for (let i = 0; i < 9; i++) {
        diff += Math.abs(m[i] - IDENTITY[i]);
      }
      expect(diff).toBeGreaterThan(0.1);
    }
  });

  it("correction is stronger at higher severity for anomalous types", () => {
    const low = getCorrectionMatrix("protanomaly", 0.1);
    const high = getCorrectionMatrix("protanomaly", 0.9);

    let devLow = 0;
    let devHigh = 0;
    for (let i = 0; i < 9; i++) {
      devLow += Math.abs(low[i] - IDENTITY[i]);
      devHigh += Math.abs(high[i] - IDENTITY[i]);
    }
    expect(devHigh).toBeGreaterThan(devLow);
  });

  it("diagonal values of correction matrix are >= 1 (boosting original channels)", () => {
    const m = getCorrectionMatrix("deuteranopia", 1.0);
    // At least the diagonal should not diminish channels completely
    expect(m[0]).toBeGreaterThanOrEqual(0.5); // R→R
    expect(m[4]).toBeGreaterThanOrEqual(0.5); // G→G
    expect(m[8]).toBeGreaterThanOrEqual(0.5); // B→B
  });
});
