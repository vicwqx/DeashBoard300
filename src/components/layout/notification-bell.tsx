"use client";

import { useState, useTransition } from "react";
import { Bell, Megaphone, Target, ShoppingBag, ClipboardCheck, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn, formatDateTime } from "@/lib/utils";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/actions/notification-actions";
import type { Notification, NotificationType } from "@/generated/prisma/client";

const ICONS: Record<NotificationType, typeof Bell> = {
  ANNOUNCEMENT: Megaphone,
  GOAL: Target,
  SALE: ShoppingBag,
  SYSTEM: Info,
  APPROVAL: ClipboardCheck,
};

export function NotificationBell({ notifications }: { notifications: Notification[] }) {
  const [items, setItems] = useState(notifications);
  const [isPending, startTransition] = useTransition();
  const unread = items.filter((n) => !n.read).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="size-4" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
          <span className="sr-only">Notificações</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-semibold">Notificações</p>
          {unread > 0 && (
            <button
              disabled={isPending}
              onClick={() =>
                startTransition(async () => {
                  setItems((prev) => prev.map((n) => ({ ...n, read: true })));
                  await markAllNotificationsRead();
                })
              }
              className="text-xs text-primary hover:underline disabled:opacity-50"
            >
              Marcar todas como lidas
            </button>
          )}
        </div>
        <ScrollArea className="max-h-80">
          {items.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">Nenhuma notificação por aqui.</p>
          ) : (
            <ul className="flex flex-col">
              {items.map((notification) => {
                const Icon = ICONS[notification.type];
                return (
                  <li key={notification.id}>
                    <button
                      onClick={() =>
                        startTransition(async () => {
                          setItems((prev) => prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n)));
                          await markNotificationRead(notification.id);
                        })
                      }
                      className={cn(
                        "flex w-full gap-3 border-b border-border/60 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-white/5",
                        !notification.read && "bg-primary/[0.04]",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
                          notification.read ? "bg-white/5 text-muted-foreground" : "bg-primary/15 text-primary",
                        )}
                      >
                        <Icon className="size-3.5" />
                      </span>
                      <span className="flex-1 space-y-0.5">
                        <span className="block text-sm font-medium leading-snug">{notification.title}</span>
                        <span className="block text-xs text-muted-foreground leading-snug">{notification.body}</span>
                        <span className="block text-[11px] text-muted-foreground/70">
                          {formatDateTime(notification.createdAt)}
                        </span>
                      </span>
                      {!notification.read && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
