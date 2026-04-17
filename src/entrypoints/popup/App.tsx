import React from "react";
import { useSettings } from "@/hooks/useSettings";
import { useTheme } from "@/hooks/useTheme";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ModeList } from "@/components/popup/ModeList";
import { TypeToggle } from "@/components/popup/TypeToggle";
import { GradientPreview } from "@/components/popup/GradientPreview";
import { SeveritySelector } from "@/components/popup/SeveritySelector";
import { ContrastSlider } from "@/components/popup/ContrastSlider";
import { ANOMALOUS_TYPES, SEVERITY_MAP } from "@/lib/constants";
import { Settings } from "lucide-react";
import { t } from "@/utils/i18n";

export default function App() {
  const { settings, loading, updateSetting } = useSettings();
  useTheme(settings.theme);

  if (loading) {
    return (
      <div className="w-[350px] p-4 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground text-sm">Loading...</div>
      </div>
    );
  }

  const showSeverity = ANOMALOUS_TYPES.includes(settings.cvdType);

  const payload = {
    enabled: settings.enabled,
    cvdType: settings.cvdType,
    applicationType: settings.applicationType,
    severity: SEVERITY_MAP[settings.severityPreset],
    contrast: settings.contrast,
  };

  return (
    <div className="w-[350px] flex flex-col bg-background text-foreground">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <h1 className="text-base font-bold">Color Vision Filter</h1>
        <Switch
          checked={settings.enabled}
          onCheckedChange={(v) => updateSetting("enabled", v)}
        />
      </div>

      <Separator />

      <div className="px-4 py-3 space-y-3">
        {/* Simulation / Correction toggle */}
        <TypeToggle
          value={settings.applicationType}
          onChange={(v) => updateSetting("applicationType", v)}
        />

        {/* Gradient preview */}
        <GradientPreview payload={payload} />

        {/* Mode list */}
        <ModeList
          current={settings.cvdType}
          onChange={(v) => updateSetting("cvdType", v)}
        />

        {/* Severity selector (only for anomalous types) */}
        {showSeverity && (
          <SeveritySelector
            value={settings.severityPreset}
            onChange={(v) => updateSetting("severityPreset", v)}
          />
        )}

        <Separator />

        {/* Contrast slider */}
        <ContrastSlider
          value={settings.contrast}
          onChange={(v) => updateSetting("contrast", v)}
        />
      </div>

      <Separator />

      {/* Footer */}
      <div className="px-4 py-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2"
          onClick={() => chrome.runtime.openOptionsPage()}
        >
          <Settings className="h-4 w-4" />
          {t("settings")}
        </Button>
      </div>
    </div>
  );
}
