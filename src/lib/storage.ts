import { storage } from "wxt/utils/storage";
import type {
  CvdType,
  ApplicationType,
  SeverityPreset,
  ThemeMode,
  ColorAidSettings,
} from "./types";
import { DEFAULT_SETTINGS } from "./constants";

export const enabledItem = storage.defineItem<boolean>("sync:enabled", {
  fallback: DEFAULT_SETTINGS.enabled,
});

export const cvdTypeItem = storage.defineItem<CvdType>("sync:cvdType", {
  fallback: DEFAULT_SETTINGS.cvdType,
});

export const applicationTypeItem = storage.defineItem<ApplicationType>(
  "sync:applicationType",
  { fallback: DEFAULT_SETTINGS.applicationType },
);

export const severityPresetItem = storage.defineItem<SeverityPreset>(
  "sync:severityPreset",
  { fallback: DEFAULT_SETTINGS.severityPreset },
);

export const contrastItem = storage.defineItem<number>("sync:contrast", {
  fallback: DEFAULT_SETTINGS.contrast,
});

export const blacklistedDomainsItem = storage.defineItem<string[]>(
  "sync:blacklistedDomains",
  { fallback: DEFAULT_SETTINGS.blacklistedDomains },
);

export const themeItem = storage.defineItem<ThemeMode>("sync:theme", {
  fallback: DEFAULT_SETTINGS.theme,
});

export async function getAllSettings(): Promise<ColorAidSettings> {
  const [enabled, cvdType, applicationType, severityPreset, contrast, blacklistedDomains, theme] =
    await Promise.all([
      enabledItem.getValue(),
      cvdTypeItem.getValue(),
      applicationTypeItem.getValue(),
      severityPresetItem.getValue(),
      contrastItem.getValue(),
      blacklistedDomainsItem.getValue(),
      themeItem.getValue(),
    ]);

  return { enabled, cvdType, applicationType, severityPreset, contrast, blacklistedDomains, theme };
}
