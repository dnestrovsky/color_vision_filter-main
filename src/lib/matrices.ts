import type { CvdType, Matrix3x3 } from "./types";

/**
 * Pre-computed simulation matrices from Machado et al. 2009.
 * "A Physiologically-based Model for Simulation of Color Vision Deficiency"
 *
 * Keys are severity values: 0 (none), 1 (0.1), 3 (0.3), 6 (0.6), 9 (0.9), 10 (full).
 * Linear interpolation is used between these keyframes.
 */

const IDENTITY: Matrix3x3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

// ── Protan ──────────────────────────────────────────────

const PROTAN: Record<number, Matrix3x3> = {
  0: [...IDENTITY],
  1: [
    0.856167, 0.182038, -0.038205,
    0.029342, 0.955115, 0.015544,
    -0.002880, -0.001563, 1.004443,
  ],
  3: [
    0.605511, 0.52882, -0.134331,
    0.155318, 0.833174, 0.011508,
    -0.009376, -0.00437, 1.013746,
  ],
  6: [
    0.385995, 0.769901, -0.155896,
    0.100431, 0.829802, 0.069767,
    -0.00784, 0.022253, 0.985587,
  ],
  9: [
    0.152286, 1.052583, -0.204868,
    0.114503, 0.786281, 0.099216,
    -0.003882, 0.048116, 0.955766,
  ],
  10: [
    0.10889, 1.0623, -0.17118,
    0.11332, 0.78456, 0.10212,
    0.00042, 0.05618, 0.9434,
  ],
};

// ── Deutan ──────────────────────────────────────────────

const DEUTAN: Record<number, Matrix3x3> = {
  0: [...IDENTITY],
  1: [
    0.866435, 0.177704, -0.044139,
    0.049567, 0.939063, 0.01137,
    -0.003453, 0.007233, 0.99622,
  ],
  3: [
    0.610526, 0.528327, -0.138853,
    0.163902, 0.807849, 0.028249,
    -0.011318, 0.023393, 0.987926,
  ],
  6: [
    0.367322, 0.860646, -0.227968,
    0.119338, 0.812366, 0.068296,
    -0.003292, 0.040556, 0.962736,
  ],
  9: [
    0.140352, 1.052466, -0.192818,
    0.102098, 0.806755, 0.091147,
    -0.003089, 0.054485, 0.948604,
  ],
  10: [
    0.10295, 1.05947, -0.16242,
    0.06411, 0.83256, 0.10333,
    0.01391, 0.04292, 0.94317,
  ],
};

// ── Tritan ──────────────────────────────────────────────

const TRITAN: Record<number, Matrix3x3> = {
  0: [...IDENTITY],
  1: [
    0.926670, 0.092514, -0.019184,
    0.021191, 0.964503, 0.014306,
    0.008437, 0.054813, 0.93675,
  ],
  3: [
    1.017277, 0.027029, -0.044306,
    -0.006113, 0.958479, 0.047634,
    0.006379, 0.248708, 0.744913,
  ],
  6: [
    1.104996, -0.046633, -0.058363,
    -0.032137, 0.971635, 0.060503,
    0.001336, 0.317922, 0.680742,
  ],
  9: [
    1.193214, -0.109812, -0.083402,
    -0.058496, 0.97941, 0.079086,
    -0.002346, 0.403492, 0.598854,
  ],
  10: [
    1.25553, -0.076749, -0.178781,
    -0.078411, 0.930809, 0.147602,
    0.004733, 0.691367, 0.3039,
  ],
};

/** BT.709 luminance weights for achromatopsia (complete color blindness). */
const ACHROMATOPSIA: Matrix3x3 = [
  0.2126, 0.7152, 0.0722,
  0.2126, 0.7152, 0.0722,
  0.2126, 0.7152, 0.0722,
];

/**
 * Maps full dichromacy types to their pre-computed matrix tables.
 */
const MACHADO_TABLES: Partial<Record<CvdType, Record<number, Matrix3x3>>> = {
  protanopia: PROTAN,
  protanomaly: PROTAN,
  deuteranopia: DEUTAN,
  deuteranomaly: DEUTAN,
  tritanopia: TRITAN,
  tritanomaly: TRITAN,
};

/**
 * Linear interpolation between two 3×3 matrices.
 */
export function interpolateMatrix(a: Matrix3x3, b: Matrix3x3, t: number): Matrix3x3 {
  return a.map((v, i) => v + (b[i] - v) * t) as Matrix3x3;
}

/**
 * Interpolate within a keyframed table at a given severity (0..1).
 */
function interpolateFromTable(table: Record<number, Matrix3x3>, severity: number): Matrix3x3 {
  const s = Math.max(0, Math.min(1, severity)) * 10;
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b);

  if (s <= keys[0]) return [...table[keys[0]]];
  if (s >= keys[keys.length - 1]) return [...table[keys[keys.length - 1]]];

  let lo = keys[0];
  let hi = keys[keys.length - 1];
  for (const k of keys) {
    if (k <= s) lo = k;
    if (k >= s && k < hi) hi = k;
  }

  if (lo === hi) return [...table[lo]];
  const t = (s - lo) / (hi - lo);
  return interpolateMatrix(table[lo], table[hi], t);
}

/**
 * Returns a 3×3 simulation matrix for a given CVD type and severity (0..1).
 * Severity is only meaningful for anomalous types and achromatomaly.
 * For -opia types, severity is fixed at 1.0.
 */
export function getSimulationMatrix(cvdType: CvdType, severity: number): Matrix3x3 {
  if (cvdType === "normal") return [...IDENTITY];

  if (cvdType === "achromatopsia") return [...ACHROMATOPSIA];

  if (cvdType === "achromatomaly") {
    const s = Math.max(0, Math.min(1, severity));
    return interpolateMatrix(IDENTITY, ACHROMATOPSIA, s);
  }

  const table = MACHADO_TABLES[cvdType];
  if (!table) return [...IDENTITY];

  // Full dichromacy types always use max severity
  if (cvdType === "protanopia" || cvdType === "deuteranopia" || cvdType === "tritanopia") {
    return [...table[10]];
  }

  return interpolateFromTable(table, severity);
}
