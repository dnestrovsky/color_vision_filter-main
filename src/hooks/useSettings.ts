import { useState, useEffect, useCallback } from "react";
import type { ColorAidSettings } from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import {
  getAllSettings,
  enabledItem,
  cvdTypeItem,
  applicationTypeItem,
  severityPresetItem,
  contrastItem,
  blacklistedDomainsItem,
  themeItem,
} from "@/lib/storage";

const STORAGE_ITEMS = {
  enabled: enabledItem,
  cvdType: cvdTypeItem,
  applicationType: applicationTypeItem,
  severityPreset: severityPresetItem,
  contrast: contrastItem,
  blacklistedDomains: blacklistedDomainsItem,
  theme: themeItem,
} as const;

export function useSettings() {
  const [settings, setSettings] = useState<ColorAidSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllSettings().then((s) => {
      setSettings(s);
      setLoading(false);
    });

    // Watch each storage item for changes
    const unwatchers: (() => void)[] = [];

    for (const [key, item] of Object.entries(STORAGE_ITEMS)) {
      const unwatch = item.watch((val: any) => {
        setSettings((prev) => ({ ...prev, [key]: val }));
      });
      unwatchers.push(unwatch);
    }

    return () => unwatchers.forEach((u) => u());
  }, []);

  const updateSetting = useCallback(
    <K extends keyof ColorAidSettings>(key: K, value: ColorAidSettings[K]) => {
      const item = STORAGE_ITEMS[key] as any;
      item.setValue(value);
      // Optimistic update
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  return { settings, loading, updateSetting };
}
