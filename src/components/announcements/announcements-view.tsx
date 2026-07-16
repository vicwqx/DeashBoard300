"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Trash2, Megaphone } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AnnouncementFormDialog } from "./announcement-form-dialog";
import { deleteAnnouncement } from "@/lib/actions/announcement-actions";
import { formatDateTime, initials } from "@/lib/utils";

export interface AnnouncementRow {
  id: string;
  title: string;
  body: string;
  priority: "LOW" | "NORMAL" | "HIGH";
  createdAt: string;
  authorName: string;
  authorAvatar: string | null;
  teamName: string | null;
}

const PRIORITY_VARIANT: Record<string, "secondary" | "warning" | "destructive"> = {
  LOW: "secondary",
  NORMAL: "warning",
  HIGH: "destructive",
};
const PRIORITY_LABEL: Record<string, string> = { LOW: "Baixa", NORMAL: "Normal", HIGH: "Alta" };

export function AnnouncementsView({
  announcements,
  canManage,
  teams,
}: {
  announcements: AnnouncementRow[];
  canManage: boolean;
  teams?: { id: string; name: string }[];
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Comunicados</h1>
          <p className="text-sm text-muted-foreground">Central de avisos e comunicados internos.</p>
        </div>
        {canManage && <AnnouncementFormDialog teams={teams} />}
      </div>

      <div className="flex flex-col gap-3">
        {announcements.map((item, index) => (
          <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: index * 0.03 }}>
            <Card>
              <CardContent className="flex items-start gap-4">
                <Avatar className="mt-0.5 size-9">
                  {item.authorAvatar && <AvatarImage src={item.authorAvatar} alt={item.authorName} />}
                  <AvatarFallback>{initials(item.authorName)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <Badge variant={PRIORITY_VARIANT[item.priority]}>{PRIORITY_LABEL[item.priority]}</Badge>
                    {item.teamName && <Badge variant="outline">{item.teamName}</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{item.body}</p>
                  <p className="mt-2 text-xs text-muted-foreground/70">
                    {item.authorName} · {formatDateTime(item.createdAt)}
                  </p>
                </div>
                {canManage && (
                  <Button
                    size="icon"
                    variant="ghost"
                    disabled={isPending}
                    onClick={() => {
                      if (confirm("Remover este comunicado?")) {
                        startTransition(async () => {
                          await deleteAnnouncement(item.id);
                          toast.success("Comunicado removido.");
                        });
                      }
                    }}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
        {announcements.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-sm text-muted-foreground">
            <Megaphone className="size-8 opacity-40" />
            Nenhum comunicado publicado ainda.
          </div>
        )}
      </div>
    </div>
  );
}
