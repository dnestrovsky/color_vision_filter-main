import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  srcDir: "src",
  modules: ["@wxt-dev/module-react"],
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  manifest: {
    name: "__MSG_extName__",
    description: "__MSG_extDescription__",
    default_locale: "en",
    permissions: ["storage"],
    icons: {
      16: "icon-16.png",
      32: "icon-32.png",
      48: "icon-48.png",
      128: "icon-128.png",
    },
    commands: {
      "toggle-filter": {
        suggested_key: {
          default: "Alt+Shift+F",
        },
        description: "__MSG_cmdToggleFilter__",
      },
      "cycle-mode": {
        suggested_key: {
          default: "Alt+Shift+M",
        },
        description: "__MSG_cmdCycleMode__",
      },
      "toggle-sim-correction": {
        suggested_key: {
          default: "Alt+Shift+S",
        },
        description: "__MSG_cmdToggleSimCorrection__",
      },
    },
  },
});
