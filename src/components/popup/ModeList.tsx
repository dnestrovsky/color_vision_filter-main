import React from "react";
import type { CvdType } from "@/lib/types";
import { CVD_TYPE_ORDER } from "@/lib/constants";
import { CvdModeCard } from "./CvdModeCard";

interface ModeListProps {
  current: CvdType;
  onChange: (type: CvdType) => void;
}

export function ModeList({ current, onChange }: ModeListProps) {
  return (
    <div className="flex flex-col gap-0.5">
      {CVD_TYPE_ORDER.map((type) => (
        <CvdModeCard
          key={type}
          type={type}
          active={current === type}
          onClick={() => onChange(type)}
        />
      ))}
    </div>
  );
}
