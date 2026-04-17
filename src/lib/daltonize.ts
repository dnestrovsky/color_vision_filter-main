import type { CvdType, Matrix3x3 } from "./types";
import { getSimulationMatrix, interpolateMatrix } from "./matrices";

const IDENTITY: Matrix3x3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/**
 * Multiply two 3×3 matrices (row-major).
 */
export function multiplyMatrices(a: Matrix3x3, b: Matrix3x3): Matrix3x3 {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}

/**
 * Add two 3×3 matrices element-wise.
 */
export function addMatrix(a: Matrix3x3, b: Matrix3x3): Matrix3x3 {
  return a.map((v, i) => v + b[i]) as Matrix3x3;
}

/**
 * Subtract matrix b from matrix a element-wise.
 */
export function subtractMatrix(a: Matrix3x3, b: Matrix3x3): Matrix3x3 {
  return a.map((v, i) => v - b[i]) as Matrix3x3;
}

/**
 * Error shift matrices.
 * These redirect the "lost" color information to channels
 * the user can still perceive.
 *
 * Protan/Deutan: red/green errors shifted to blue+green channels.
 * Tritan: blue errors shifted to red+green channels.
 */
const SHIFT_MATRICES: Record<string, Matrix3x3> = {
  protan: [
    0, 0, 0,
    0.7, 1, 0,
    0.7, 0, 1,
  ],
  deutan: [
    1, 0.7, 0,
    0, 0, 0,
    0, 0.7, 1,
  ],
  tritan: [
    1, 0, 0.7,
    0, 1, 0.7,
    0, 0, 0,
  ],
};

function getShiftKey(cvdType: CvdType): string {
  if (cvdType.startsWith("protan")) return "protan";
  if (cvdType.startsWith("deutan")) return "deutan";
  if (cvdType.startsWith("tritan")) return "tritan";
  // Achromatopsia/achromatomaly: use a balanced shift
  return "deutan";
}

/**
 * Compute the daltonization (correction) matrix.
 *
 * Formula: CorrectionMatrix = I + Shift × (I − Sim)
 *
 * Where:
 * - Sim = simulation matrix for the given CVD type & severity
 * - Shift = error redistribution matrix
 * - I = identity matrix
 *
 * The idea: compute what colors are lost (I − Sim), redirect them
 * via Shift to perceivable channels, then add back to original (I +).
 */
export function getCorrectionMatrix(cvdType: CvdType, severity: number): Matrix3x3 {
  if (cvdType === "normal") return [...IDENTITY];

  const sim = getSimulationMatrix(cvdType, severity);
  const error = subtractMatrix(IDENTITY, sim); // I − Sim
  const shift = SHIFT_MATRICES[getShiftKey(cvdType)];
  const shifted = multiplyMatrices(shift, error); // Shift × (I − Sim)

  return addMatrix(IDENTITY, shifted); // I + Shift × (I − Sim)
}

export { interpolateMatrix };
