import React from "react";
import type { ApplicationType } from "@/lib/types";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { t } from "@/utils/i18n";

interface TypeToggleProps {
  value: ApplicationType;
  onChange: (value: ApplicationType) => void;
}

export function TypeToggle({ value, onChange }: TypeToggleProps) {
  return (
    <ToggleGroup
      value={value}
      onValueChange={(v) => onChange(v as ApplicationType)}
      className="w-full grid grid-cols-2"
    >
      <ToggleGroupItem value="simulation">{t("simulation")}</ToggleGroupItem>
      <ToggleGroupItem value="correction">{t("correction")}</ToggleGroupItem>
    </ToggleGroup>
  );
}
