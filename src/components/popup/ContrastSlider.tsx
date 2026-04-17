import React from "react";
import { Slider } from "@/components/ui/slider";
import { t } from "@/utils/i18n";

interface ContrastSliderProps {
  value: number;
  onChange: (value: number) => void;
}

export function ContrastSlider({ value, onChange }: ContrastSliderProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted-foreground shrink-0">{t("contrast")}</span>
      <Slider value={value} min={0} max={300} step={5} onValueChange={onChange} />
      <span className="text-sm font-medium w-12 text-right shrink-0">{value}%</span>
    </div>
  );
}
