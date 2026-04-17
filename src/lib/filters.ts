import type { FilterPayload, Matrix3x3 } from "./types";
import { FILTER_SVG_ID } from "./constants";
import { getSimulationMatrix } from "./matrices";
import { getCorrectionMatrix } from "./daltonize";

/**
 * Convert a 3×3 matrix to the 20-value string expected by feColorMatrix.
 * feColorMatrix expects a 4×5 (RGBA + offset) matrix in row-major order.
 *
 * Our 3×3 maps RGB→RGB; we add identity for alpha and zero offsets.
 * Layout: [r0 r1 r2 0 0  g0 g1 g2 0 0  b0 b1 b2 0 0  0 0 0 1 0]
 */
function matrix3x3ToFeValues(m: Matrix3x3): string {
  return [
    m[0], m[1], m[2], 0, 0,
    m[3], m[4], m[5], 0, 0,
    m[6], m[7], m[8], 0, 0,
    0, 0, 0, 1, 0,
  ]
    .map((v) => v.toFixed(6))
    .join(" ");
}

/**
 * Build an SVG string containing the CVD filter.
 *
 * Critical: `color-interpolation-filters="linearRGB"` is required because
 * the Machado matrices operate in linear RGB space.
 */
export function buildSvgFilter(payload: FilterPayload): string {
  const { cvdType, applicationType, severity } = payload;

  let matrix: Matrix3x3;
  if (applicationType === "correction") {
    matrix = getCorrectionMatrix(cvdType, severity);
  } else {
    matrix = getSimulationMatrix(cvdType, severity);
  }

  const values = matrix3x3ToFeValues(matrix);

  return `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden">
  <defs>
    <filter id="${FILTER_SVG_ID}" color-interpolation-filters="linearRGB">
      <feColorMatrix type="matrix" values="${values}" />
    </filter>
  </defs>
</svg>`;
}
