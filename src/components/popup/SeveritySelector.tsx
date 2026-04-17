import React from "react";
import type { SeverityPreset } from "@/lib/types";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { t } from "@/utils/i18n";

interface SeveritySelectorProps {
  value: SeverityPreset;
  onChange: (value: SeverityPreset) => void;
}

export function SeveritySelector({ value, onChange }: SeveritySelectorProps) {
  return (
    <ToggleGroup
      value={value}
      onValueChange={(v) => onChange(v as SeverityPreset)}
      className="w-full grid grid-cols-3"
    >
      <ToggleGroupItem value="mild">{t("mild")}</ToggleGroupItem>
      <ToggleGroupItem value="moderate">{t("moderate")}</ToggleGroupItem>
      <ToggleGroupItem value="severe">{t("severe")}</ToggleGroupItem>
    </ToggleGroup>
  );
}
