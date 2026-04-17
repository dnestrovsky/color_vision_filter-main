import type { CvdType, SeverityPreset, ColorAidSettings } from "./types";

export const FILTER_SVG_ID = "coloraid-cvd-filter";
export const FILTER_CONTAINER_ID = "coloraid-svg-container";
export const FILTER_TRANSITION_MS = 200;

export const SEVERITY_MAP: Record<SeverityPreset, number> = {
  mild: 0.3,
  moderate: 0.6,
  severe: 0.9,
};

/** CVD types that support severity adjustment (anomalous trichromacy). */
export const ANOMALOUS_TYPES: CvdType[] = [
  "protanomaly",
  "deuteranomaly",
  "tritanomaly",
  "achromatomaly",
];

export const CVD_LABELS: Record<CvdType, { icon: string; i18nKey: string }> = {
  normal: { icon: "👁", i18nKey: "normal" },
  protanopia: { icon: "🔴", i18nKey: "protanopia" },
  protanomaly: { icon: "🟠", i18nKey: "protanomaly" },
  deuteranopia: { icon: "🟢", i18nKey: "deuteranopia" },
  deuteranomaly: { icon: "🟡", i18nKey: "deuteranomaly" },
  tritanopia: { icon: "🔵", i18nKey: "tritanopia" },
  tritanomaly: { icon: "🟣", i18nKey: "tritanomaly" },
  achromatopsia: { icon: "⚫", i18nKey: "achromatopsia" },
  achromatomaly: { icon: "⚪", i18nKey: "achromatomaly" },
};

export const CVD_TYPE_ORDER: CvdType[] = [
  "normal",
  "protanopia",
  "protanomaly",
  "deuteranopia",
  "deuteranomaly",
  "tritanopia",
  "tritanomaly",
  "achromatopsia",
  "achromatomaly",
];

export const DEFAULT_SETTINGS: ColorAidSettings = {
  enabled: true,
  cvdType: "normal",
  applicationType: "simulation",
  severityPreset: "moderate",
  contrast: 100,
  blacklistedDomains: [],
  theme: "system",
};
