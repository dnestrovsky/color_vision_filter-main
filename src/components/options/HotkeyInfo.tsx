import React from "react";
import { Button } from "@/components/ui/button";
import { t } from "@/utils/i18n";
import { Keyboard } from "lucide-react";

export function HotkeyInfo() {
  const shortcuts = [
    { keys: "Alt+Shift+F", action: "cmdToggleFilter" },
    { keys: "Alt+Shift+M", action: "cmdCycleMode" },
    { keys: "Alt+Shift+S", action: "cmdToggleSimCorrection" },
  ];

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{t("shortcutsDescription")}</p>
      <div className="space-y-2">
        {shortcuts.map((s) => (
          <div key={s.keys} className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t(s.action)}</span>
            <kbd className="px-2 py-1 rounded bg-muted text-xs font-mono">{s.keys}</kbd>
          </div>
        ))}
      </div>
      <Button
        variant="outline"
        size="sm"
        className="gap-2"
        onClick={() => chrome.tabs.create({ url: "chrome://extensions/shortcuts" })}
      >
        <Keyboard className="h-4 w-4" />
        {t("openShortcutSettings")}
      </Button>
    </div>
  );
}
