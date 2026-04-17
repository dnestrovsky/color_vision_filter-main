import {
  enabledItem,
  cvdTypeItem,
  applicationTypeItem,
} from "@/lib/storage";
import { CVD_TYPE_ORDER } from "@/lib/constants";
import { logger } from "@/utils/logger";

export default defineBackground(() => {
  chrome.commands.onCommand.addListener(async (command) => {
    logger.log("Command received:", command);

    switch (command) {
      case "toggle-filter": {
        const current = await enabledItem.getValue();
        await enabledItem.setValue(!current);
        break;
      }
      case "cycle-mode": {
        const current = await cvdTypeItem.getValue();
        const idx = CVD_TYPE_ORDER.indexOf(current);
        const next = CVD_TYPE_ORDER[(idx + 1) % CVD_TYPE_ORDER.length];
        await cvdTypeItem.setValue(next);
        break;
      }
      case "toggle-sim-correction": {
        const current = await applicationTypeItem.getValue();
        await applicationTypeItem.setValue(
          current === "simulation" ? "correction" : "simulation",
        );
        break;
      }
    }
  });
});
