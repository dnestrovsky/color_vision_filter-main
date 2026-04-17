import React, { useState } from "react";
import { useSettings } from "@/hooks/useSettings";
import { useTheme } from "@/hooks/useTheme";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ModeList } from "@/components/popup/ModeList";
import { TypeToggle } from "@/components/popup/TypeToggle";
import { SeveritySelector } from "@/components/popup/SeveritySelector";
import { ContrastSlider } from "@/components/popup/ContrastSlider";
import { GradientPreview } from "@/components/popup/GradientPreview";
import { DomainBlacklist } from "@/components/options/DomainBlacklist";
import { ThemeSelector } from "@/components/options/ThemeSelector";
import { HotkeyInfo } from "@/components/options/HotkeyInfo";
import { Switch } from "@/components/ui/switch";
import { ANOMALOUS_TYPES, SEVERITY_MAP } from "@/lib/constants";
import { t } from "@/utils/i18n";

export default function App() {
  const { settings, loading, updateSetting } = useSettings();
  const [tab, setTab] = useState("filters");
  useTheme(settings.theme);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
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
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Color Vision Filter</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              {settings.enabled ? t("filterEnabled") : t("filterDisabled")}
            </span>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(v) => updateSetting("enabled", v)}
            />
          </div>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full grid grid-cols-4">
            <TabsTrigger value="filters">{t("filters")}</TabsTrigger>
            <TabsTrigger value="domains">{t("domains")}</TabsTrigger>
            <TabsTrigger value="appearance">{t("appearance")}</TabsTrigger>
            <TabsTrigger value="shortcuts">{t("shortcuts")}</TabsTrigger>
          </TabsList>

          {/* Filters tab */}
          <TabsContent value="filters">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <TypeToggle
                  value={settings.applicationType}
                  onChange={(v) => updateSetting("applicationType", v)}
                />
                <GradientPreview payload={payload} />
                <ModeList
                  current={settings.cvdType}
                  onChange={(v) => updateSetting("cvdType", v)}
                />
                {showSeverity && (
                  <>
                    <Separator />
                    <SeveritySelector
                      value={settings.severityPreset}
                      onChange={(v) => updateSetting("severityPreset", v)}
                    />
                  </>
                )}
                <Separator />
                <ContrastSlider
                  value={settings.contrast}
                  onChange={(v) => updateSetting("contrast", v)}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Domains tab */}
          <TabsContent value="domains">
            <Card>
              <CardHeader>
                <CardTitle>{t("blacklistedDomains")}</CardTitle>
              </CardHeader>
              <CardContent>
                <DomainBlacklist
                  domains={settings.blacklistedDomains}
                  onChange={(v) => updateSetting("blacklistedDomains", v)}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Appearance tab */}
          <TabsContent value="appearance">
            <Card>
              <CardHeader>
                <CardTitle>{t("theme")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ThemeSelector
                  value={settings.theme}
                  onChange={(v) => updateSetting("theme", v)}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Shortcuts tab */}
          <TabsContent value="shortcuts">
            <Card>
              <CardHeader>
                <CardTitle>{t("shortcuts")}</CardTitle>
              </CardHeader>
              <CardContent>
                <HotkeyInfo />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
