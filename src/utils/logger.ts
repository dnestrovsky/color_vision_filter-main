const isDev = import.meta.env.DEV;

export const logger = {
  log: (...args: unknown[]) => {
    if (isDev) console.log("[CVFilter]", ...args);
  },
  warn: (...args: unknown[]) => {
    if (isDev) console.warn("[CVFilter]", ...args);
  },
  error: (...args: unknown[]) => {
    if (isDev) console.error("[CVFilter]", ...args);
  },
};
