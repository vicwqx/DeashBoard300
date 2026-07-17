"use client";

import { useActionState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Car, Phone, User as UserIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitPublicQuote } from "@/lib/actions/public-lead-actions";

export function QuoteRequestForm({ code }: { code: string }) {
  const action = submitPublicQuote.bind(null, code);
  const [state, formAction, isPending] = useActionState(action, undefined);

  if (state?.success) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4 py-8 text-center"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="size-7" />
        </span>
        <p className="text-lg font-semibold">Cotação enviada!</p>
        <p className="text-sm text-muted-foreground">{state.message}</p>
      </motion.div>
    );
  }

  return (
    <motion.form
      action={formAction}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="clientName">Seu nome</Label>
        <div className="relative">
          <UserIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="clientName" name="clientName" placeholder="Nome completo" required className="pl-9" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="clientPhone">WhatsApp</Label>
        <div className="relative">
          <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="clientPhone" name="clientPhone" placeholder="(00) 00000-0000" required className="pl-9" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="vehicleModel">Veículo</Label>
        <div className="relative">
          <Car className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="vehicleModel" name="vehicleModel" placeholder="Ex: Onix 1.0 LT 2021" required className="pl-9" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="plate">Placa (opcional)</Label>
        <Input id="plate" name="plate" placeholder="ABC1D23" />
      </div>

      {state?.success === false && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.message}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isPending} className="mt-1 w-full">
        {isPending ? "Enviando..." : "Solicitar cotação gratuita"}
      </Button>
    </motion.form>
  );
}
