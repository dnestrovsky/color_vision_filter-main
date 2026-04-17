import React from "react";
import type { CvdType } from "@/lib/types";
import { CVD_LABELS } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { t } from "@/utils/i18n";
import { Check } from "lucide-react";

interface CvdModeCardProps {
  type: CvdType;
  active: boolean;
  onClick: () => void;
}

export function CvdModeCard({ type, active, onClick }: CvdModeCardProps) {
  const label = CVD_LABELS[type];

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition-colors text-left",
        active
          ? "bg-primary/10 text-foreground"
          : "hover:bg-accent text-muted-foreground hover:text-foreground",
      )}
    >
      <span className="text-base shrink-0">{label.icon}</span>
      <span className="flex-1 truncate">{t(label.i18nKey)}</span>
      {active && <Check className="h-4 w-4 shrink-0 text-primary" />}
    </button>
  );
}
