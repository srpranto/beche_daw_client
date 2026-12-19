"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { ClientSessionUser } from "@/lib/auth-client";
import { UserMenu } from "@/components/layout/user-menu";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
];

export function MobileMenu({ user }: { user: ClientSessionUser | null }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    setOpen(false);
    router.push(q.trim() ? `/listings?q=${encodeURIComponent(q.trim())}` : "/listings");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open menu" className="md:hidden">
          <Menu className="size-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="top-0 right-0 left-auto h-full max-h-none w-80 max-w-[85vw] translate-x-0 translate-y-0 rounded-none rounded-l-2xl sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Bechedaw</DialogTitle>
          <DialogDescription>Browse listings, categories and your account.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submitSearch} className="flex gap-2">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search listings…" aria-label="Search listings" />
          <Button type="submit" size="icon" aria-label="Search">
            <Search className="size-4" />
          </Button>
        </form>
        <nav className="flex flex-col gap-1" aria-label="Mobile">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="hover:bg-surface flex min-h-11 items-center rounded-lg px-3 font-medium"
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <div className="mt-2 border-t border-border pt-3">
              <UserMenu user={user} />
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
              <Button asChild variant="outline" onClick={() => setOpen(false)}>
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild onClick={() => setOpen(false)}>
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}
        </nav>
      </DialogContent>
    </Dialog>
  );
}
