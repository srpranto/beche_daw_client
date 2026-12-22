"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Menu } from "lucide-react";
import { Logo } from "@/components/icons/brand";
import { NotificationBell } from "@/components/layout/notification-bell";
import { UserMenu } from "@/components/layout/user-menu";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ClientSessionUser } from "@/lib/auth-client";
import type { ServerUser } from "@/lib/session-server";
import { navForRole, type DashboardNavItem } from "@/components/dashboard/nav-config";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

function NavList({ items, onNavigate }: { items: DashboardNavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  // Longest matching href wins, so nested routes (e.g. listings/create) highlight only one item.
  const matches = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const activeHref = items.filter((i) => matches(i.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <nav aria-label="Dashboard" className="space-y-1">
      {items.map((item) => {
        const active = item.href === activeHref;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
              active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-surface hover:text-ink",
            )}
          >
            <item.icon className="size-5 shrink-0" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardShell({ user, children }: { user: ServerUser; children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = navForRole(user.role);
  const clientUser = user as unknown as ClientSessionUser;

  return (
    <div className="bg-surface min-h-dvh">
      <div className="mx-auto flex max-w-[90rem]">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-border bg-card p-4 lg:block" aria-label="Dashboard sidebar">
          <Link href="/" className="mb-6 block px-2 pt-2" aria-label="Bechedaw home">
            <Logo />
          </Link>
          <NavList items={items} />
          <div className="mt-8 border-t border-border pt-4 px-2">
            <Link href="/" className="text-muted-foreground hover:text-primary text-sm font-medium">
              ← Back to marketplace
            </Link>
            <div className="bg-surface mt-5 flex items-center gap-3 rounded-2xl p-3 ring-1 ring-border/60">
              <span className="from-primary to-primary-hover text-primary-foreground font-display flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-bold">
                {initials(user.name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{user.name}</span>
                <span className="text-muted-foreground block text-xs capitalize">{user.role}</span>
              </span>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="bg-card/95 sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-border px-4 backdrop-blur sm:px-6">
            <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
                  <Menu className="size-6" />
                </Button>
              </DialogTrigger>
              <DialogContent className="top-0 left-0 h-full max-h-none w-72 max-w-[85vw] translate-x-0 translate-y-0 rounded-none rounded-r-2xl sm:max-w-xs">
                <DialogHeader>
                  <DialogTitle>
                    <Logo compact /> Bechedaw
                  </DialogTitle>
                  <DialogDescription>Your dashboard navigation.</DialogDescription>
                </DialogHeader>
                <NavList items={items} onNavigate={() => setMobileOpen(false)} />
              </DialogContent>
            </Dialog>
            <Link href="/" className="lg:hidden" aria-label="Bechedaw home">
              <Logo compact />
            </Link>
            <div className="ml-auto flex items-center gap-1">
              <NotificationBell />
              <UserMenu user={clientUser} />
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
