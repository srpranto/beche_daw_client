"use client";

import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api, friendlyError } from "@/lib/api";
import { useNotifications } from "@/lib/queries";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export function NotificationBell() {
  const queryClient = useQueryClient();
  const { data } = useNotifications();
  const unread = data?.unreadCount ?? 0;

  const markRead = useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["notifications"] }),
    onError: (err) => toast.error(friendlyError(err)),
  });

  const markAll = useMutation({
    mutationFn: () => api.patch("/notifications/read-all"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("All notifications marked as read");
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
          <Bell className="size-5" />
          {unread > 0 ? (
            <span className="bg-danger text-white absolute top-1 right-1 flex min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
        <DropdownMenuLabel className="flex items-center justify-between">
          Notifications
          {unread > 0 ? (
            <button type="button" className="text-primary text-xs font-medium hover:underline" onClick={() => markAll.mutate()}>
              Mark all read
            </button>
          ) : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {!data || data.items.length === 0 ? (
          <p className="text-muted-foreground px-3 py-6 text-center text-sm">No notifications yet.</p>
        ) : (
          data.items.slice(0, 10).map((n) => (
            <DropdownMenuItem key={n.id} asChild className="items-start py-2">
              <Link
                href={n.link}
                className={cn("flex w-full flex-col gap-0.5 whitespace-normal", !n.isRead && "bg-primary/5")}
                onClick={() => markRead.mutate(n.id)}
              >
                <span className="flex items-center gap-2 font-medium">
                  {n.title}
                  {!n.isRead ? <span className="bg-primary size-2 rounded-full" aria-label="Unread" /> : null}
                </span>
                <span className="text-muted-foreground text-xs">{n.body}</span>
                <span className="text-muted-foreground text-xs">{formatDateTime(n.createdAt)}</span>
              </Link>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
