export type CvdType =
  | "normal"
  | "protanopia"
  | "protanomaly"
  | "deuteranopia"
  | "deuteranomaly"
  | "tritanopia"
  | "tritanomaly"
  | "achromatopsia"
  | "achromatomaly";

export type ApplicationType = "simulation" | "correction";

export type SeverityPreset = "mild" | "moderate" | "severe";

export type ThemeMode = "system" | "light" | "dark";

/** 3×3 color matrix stored as a flat 9-element array (row-major). */
export type Matrix3x3 = [
  number, number, number,
  number, number, number,
  number, number, number,
];

export interface ColorAidSettings {
  enabled: boolean;
  cvdType: CvdType;
  applicationType: ApplicationType;
  severityPreset: SeverityPreset;
  contrast: number;
  blacklistedDomains: string[];
  theme: ThemeMode;
}

export interface FilterPayload {
  enabled: boolean;
  cvdType: CvdType;
  applicationType: ApplicationType;
  severity: number;
  contrast: number;
}
