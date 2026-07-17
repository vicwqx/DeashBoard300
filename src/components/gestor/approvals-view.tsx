"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Check, ClipboardCheck, X } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { reviewApprovalRequest } from "@/lib/actions/approval-actions";
import { formatDateTime, initials } from "@/lib/utils";

export interface ApprovalRow {
  id: string;
  type: string;
  description: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  requesterName: string;
  requesterAvatar: string | null;
}

const STATUS_LABEL: Record<string, string> = { PENDING: "Pendente", APPROVED: "Aprovado", REJECTED: "Recusado" };
const STATUS_VARIANT: Record<string, "warning" | "success" | "destructive"> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "destructive",
};

export function ApprovalsView({ requests }: { requests: ApprovalRow[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <ClipboardCheck className="size-5 text-primary" /> Aprovações
        </h1>
        <p className="text-sm text-muted-foreground">Solicitações da sua equipe aguardando decisão.</p>
      </div>

      <div className="flex flex-col gap-3">
        {requests.map((request) => (
          <Card key={request.id}>
            <CardContent className="flex items-start gap-4">
              <Avatar className="mt-0.5 size-9">
                {request.requesterAvatar && <AvatarImage src={request.requesterAvatar} alt={request.requesterName} />}
                <AvatarFallback>{initials(request.requesterName)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold">{request.type}</h3>
                  <Badge variant={STATUS_VARIANT[request.status]}>{STATUS_LABEL[request.status]}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{request.description}</p>
                <p className="mt-2 text-xs text-muted-foreground/70">
                  {request.requesterName} · {formatDateTime(request.createdAt)}
                </p>
              </div>
              {request.status === "PENDING" && (
                <div className="flex shrink-0 gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await reviewApprovalRequest(request.id, "REJECTED");
                        toast.success("Solicitação recusada.");
                      })
                    }
                  >
                    <X className="size-4" />
                  </Button>
                  <Button
                    size="icon"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await reviewApprovalRequest(request.id, "APPROVED");
                        toast.success("Solicitação aprovada.");
                      })
                    }
                  >
                    <Check className="size-4" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        {requests.length === 0 && (
          <p className="py-16 text-center text-sm text-muted-foreground">Nenhuma solicitação encontrada.</p>
        )}
      </div>
    </div>
  );
}
