import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { t } from "@/utils/i18n";

interface DomainBlacklistProps {
  domains: string[];
  onChange: (domains: string[]) => void;
}

export function DomainBlacklist({ domains, onChange }: DomainBlacklistProps) {
  const [input, setInput] = useState("");

  function addDomain() {
    const domain = input.trim().toLowerCase();
    if (domain && !domains.includes(domain)) {
      onChange([...domains, domain]);
    }
    setInput("");
  }

  function removeDomain(domain: string) {
    onChange(domains.filter((d) => d !== domain));
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("addDomain")}
          onKeyDown={(e) => e.key === "Enter" && addDomain()}
        />
        <Button onClick={addDomain} size="sm">
          +
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {domains.length === 0 && (
          <span className="text-sm text-muted-foreground">{t("noDomains")}</span>
        )}
        {domains.map((domain) => (
          <Badge key={domain} variant="secondary" className="gap-1">
            {domain}
            <button onClick={() => removeDomain(domain)} className="hover:text-destructive">
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
}
