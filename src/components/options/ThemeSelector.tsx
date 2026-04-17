import React from "react";
import type { ThemeMode } from "@/lib/types";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { t } from "@/utils/i18n";
import { Monitor, Sun, Moon } from "lucide-react";

interface ThemeSelectorProps {
  value: ThemeMode;
  onChange: (value: ThemeMode) => void;
}

export function ThemeSelector({ value, onChange }: ThemeSelectorProps) {
  return (
    <ToggleGroup
      value={value}
      onValueChange={(v) => onChange(v as ThemeMode)}
      className="grid grid-cols-3"
    >
      <ToggleGroupItem value="system" className="gap-2">
        <Monitor className="h-4 w-4" />
        {t("themeSystem")}
      </ToggleGroupItem>
      <ToggleGroupItem value="light" className="gap-2">
        <Sun className="h-4 w-4" />
        {t("themeLight")}
      </ToggleGroupItem>
      <ToggleGroupItem value="dark" className="gap-2">
        <Moon className="h-4 w-4" />
        {t("themeDark")}
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
