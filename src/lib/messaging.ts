import { defineExtensionMessaging } from "@webext-core/messaging";
import type { FilterPayload } from "./types";

interface ProtocolMap {
  applyFilter(payload: FilterPayload): void;
  removeFilter(): void;
}

export const { sendMessage, onMessage } = defineExtensionMessaging<ProtocolMap>();
