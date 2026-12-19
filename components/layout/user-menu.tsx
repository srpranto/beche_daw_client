"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, LayoutDashboard, ListPlus, LogOut, Package, Settings } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/auth-client";
import type { ClientSessionUser } from "@/lib/auth-client";
import { initials as getInitials } from "@/lib/format";

function roleHome(user: ClientSessionUser): string {
  if (user.role === "admin") return "/dashboard/admin";
  if (user.role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

export function UserMenu({ user }: { user: ClientSessionUser }) {
  const router = useRouter();
  const home = roleHome(user);
  const isApprovedSeller = user.role === "seller" && user.sellerStatus === "approved";
  const initials = getInitials(user.name);

  async function handleSignOut() {
    await signOut();
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2 px-2" aria-label="Account menu">
          <Avatar className="size-9">
            {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <span className="hidden max-w-28 truncate text-sm font-medium lg:inline">{user.name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <span className="block truncate">{user.name}</span>
          <span className="text-muted-foreground block truncate text-xs font-normal">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={home}>
            <LayoutDashboard className="size-4" /> Dashboard
          </Link>
        </DropdownMenuItem>
        {isApprovedSeller ? (
          <DropdownMenuItem asChild>
            <Link href="/dashboard/seller/listings">
              <ListPlus className="size-4" /> My listings
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem asChild>
          <Link href={user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"}>
            <Package className="size-4" /> My orders
          </Link>
        </DropdownMenuItem>
        {user.role !== "admin" ? (
          <DropdownMenuItem asChild>
            <Link href="/dashboard/user/wishlist">
              <Heart className="size-4" /> Wishlist
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem asChild>
          <Link href={user.role === "admin" ? "/dashboard/admin" : user.role === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile"}>
            <Settings className="size-4" /> Profile settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => void handleSignOut()}>
          <LogOut className="size-4" /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
