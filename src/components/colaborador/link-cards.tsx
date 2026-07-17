"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function LinkField({ label, description, url }: { label: string; description: string; url: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Card>
      <CardContent className="flex flex-col gap-2">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
        <div className="flex items-center gap-2">
          <Input readOnly value={url} className="text-xs" />
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(url);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function LinkCards({ executiveUrl, affiliateUrl }: { executiveUrl: string | null; affiliateUrl: string | null }) {
  if (!executiveUrl && !affiliateUrl) return null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {executiveUrl && (
        <LinkField
          label="Seu Link Executivo"
          description="Cotações feitas com seu link já serão atribuídas à sua conta."
          url={executiveUrl}
        />
      )}
      {affiliateUrl && (
        <LinkField
          label="Seu Link de Afiliado"
          description="Cotações feitas com seu link de indicação já serão atribuídas à sua conta."
          url={affiliateUrl}
        />
      )}
    </div>
  );
}
