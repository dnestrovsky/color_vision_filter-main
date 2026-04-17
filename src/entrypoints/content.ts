import { FILTER_SVG_ID, FILTER_CONTAINER_ID, FILTER_TRANSITION_MS, SEVERITY_MAP } from "@/lib/constants";
import type { FilterPayload } from "@/lib/types";
import { buildSvgFilter } from "@/lib/filters";
import {
  enabledItem,
  cvdTypeItem,
  applicationTypeItem,
  severityPresetItem,
  contrastItem,
  blacklistedDomainsItem,
} from "@/lib/storage";
import { logger } from "@/utils/logger";

export default defineContentScript({
  matches: ["<all_urls>"],
  allFrames: true,
  runAt: "document_start",

  async main() {
    // Wait for document.documentElement to be available
    const html = document.documentElement;

    // Check blacklist
    const blacklist = await blacklistedDomainsItem.getValue();
    if (blacklist.some((d) => location.hostname.includes(d))) {
      logger.log("Domain blacklisted, skipping filter");
      return;
    }

    // Read initial settings and apply
    const enabled = await enabledItem.getValue();
    const cvdType = await cvdTypeItem.getValue();
    const applicationType = await applicationTypeItem.getValue();
    const severityPreset = await severityPresetItem.getValue();
    const contrast = await contrastItem.getValue();

    const payload: FilterPayload = {
      enabled,
      cvdType,
      applicationType,
      severity: SEVERITY_MAP[severityPreset],
      contrast,
    };

    if (enabled && cvdType !== "normal") {
      waitForBody(() => applyFilter(payload));
    }

    // Watch for settings changes
    enabledItem.watch((val) => {
      payload.enabled = val;
      updateFilter(payload);
    });

    cvdTypeItem.watch((val) => {
      payload.cvdType = val;
      updateFilter(payload);
    });

    applicationTypeItem.watch((val) => {
      payload.applicationType = val;
      updateFilter(payload);
    });

    severityPresetItem.watch((val) => {
      payload.severity = SEVERITY_MAP[val];
      updateFilter(payload);
    });

    contrastItem.watch((val) => {
      payload.contrast = val;
      updateFilter(payload);
    });

    blacklistedDomainsItem.watch((val) => {
      if (val.some((d) => location.hostname.includes(d))) {
        removeFilter();
      } else {
        updateFilter(payload);
      }
    });

    function updateFilter(p: FilterPayload) {
      if (p.enabled && p.cvdType !== "normal") {
        waitForBody(() => applyFilter(p));
      } else {
        removeFilter();
      }
    }

    function applyFilter(p: FilterPayload) {
      let container = document.getElementById(FILTER_CONTAINER_ID);
      if (!container) {
        container = document.createElement("div");
        container.id = FILTER_CONTAINER_ID;
        container.setAttribute("aria-hidden", "true");
        container.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
        document.body.appendChild(container);
      }

      container.innerHTML = buildSvgFilter(p);

      const contrastVal = p.contrast !== 100 ? ` contrast(${p.contrast}%)` : "";
      html.style.transition = `filter ${FILTER_TRANSITION_MS}ms ease`;
      html.style.filter = `url(#${FILTER_SVG_ID})${contrastVal}`;

      logger.log("Filter applied:", p.cvdType, p.applicationType);
    }

    function removeFilter() {
      const container = document.getElementById(FILTER_CONTAINER_ID);
      if (container) container.remove();
      html.style.transition = `filter ${FILTER_TRANSITION_MS}ms ease`;
      html.style.filter = "";
      logger.log("Filter removed");
    }

    function waitForBody(fn: () => void) {
      if (document.body) {
        fn();
        return;
      }
      const observer = new MutationObserver(() => {
        if (document.body) {
          observer.disconnect();
          fn();
        }
      });
      observer.observe(html, { childList: true });
    }
  },
});
