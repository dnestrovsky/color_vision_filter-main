import React, { useMemo } from "react";
import type { FilterPayload } from "@/lib/types";
import { buildSvgFilter } from "@/lib/filters";
import { FILTER_SVG_ID } from "@/lib/constants";

interface GradientPreviewProps {
  payload: FilterPayload;
}

export function GradientPreview({ payload }: GradientPreviewProps) {
  const svgHtml = useMemo(() => {
    if (!payload.enabled || payload.cvdType === "normal") return "";
    return buildSvgFilter(payload);
  }, [payload]);

  const filterId = `${FILTER_SVG_ID}-preview`;
  const previewSvg = svgHtml.replace(FILTER_SVG_ID, filterId);

  const filterStyle =
    payload.enabled && payload.cvdType !== "normal"
      ? { filter: `url(#${filterId})` }
      : {};

  return (
    <div className="relative w-full h-6 rounded-md overflow-hidden">
      {previewSvg && (
        <div
          dangerouslySetInnerHTML={{ __html: previewSvg }}
          style={{ position: "absolute", width: 0, height: 0 }}
        />
      )}
      <div
        className="w-full h-full"
        style={{
          background:
            "linear-gradient(to right, #ff0000, #ff8000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff, #ff00ff)",
          ...filterStyle,
        }}
      />
    </div>
  );
}
