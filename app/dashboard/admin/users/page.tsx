"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCircle2, Eye, Search, Store, UserRoundX } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { TableSkeleton } from "@/components/shared/skeletons";
import { api, friendlyError } from "@/lib/api";
import { formatDate, initials } from "@/lib/format";
import { useAdminUsers } from "@/lib/queries";
import type { ManagedUser } from "@/types/api";

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [selected, setSelected] = useState<ManagedUser | null>(null);
  const { data, isPending, isError, error, refetch } = useAdminUsers(page, {
    q: q || undefined,
    role: role === "all" ? undefined : role,
  });

  function invalidate() {
    void queryClient.invalidateQueries({ queryKey: ["admin-users"] });
  }

  const banToggle = useMutation({
    mutationFn: (input: { id: string; banned: boolean }) => api.patch(`/admin/users/${input.id}/ban`, { banned: input.banned }),
    onSuccess: (_data, vars) => {
      toast.success(vars.banned ? "User banned" : "User unbanned");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const promote = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/users/${id}/promote`),
    onSuccess: () => {
      toast.success("User promoted to approved seller");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Manage users</h1>
        <p className="text-muted-foreground mt-1">Search accounts, view details, ban/unban, or promote to seller. Admins can&apos;t be banned.</p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1 space-y-1.5 sm:max-w-xs">
          <Label htmlFor="admin-users-search">Search name or email</Label>
          <div className="relative">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input id="admin-users-search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search…" className="pl-9" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admin-users-role">Role</Label>
          <Select value={role} onValueChange={(v) => { setRole(v); setPage(1); }}>
            <SelectTrigger id="admin-users-role" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="user">User</SelectItem>
              <SelectItem value="seller">Seller</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isPending ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="No users found" description="Try a different search or role filter." />
      ) : (
        <>
          <div className="bg-card overflow-x-auto rounded-2xl shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Seller status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarFallback>{initials(user.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-muted-foreground text-xs">{user.email}</p>
                        </div>
                        {user.isBanned ? <Badge variant="destructive">Banned</Badge> : null}
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">{user.role}</TableCell>
                    <TableCell>{user.role === "seller" ? <StatusBadge status={user.sellerStatus ?? "pending"} /> : "—"}</TableCell>
                    <TableCell>{formatDate(user.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => setSelected(user)}>
                          <Eye className="size-3.5" aria-hidden /> Details
                        </Button>
                        {user.role !== "admin" ? (
                          <ConfirmDialog
                            trigger={
                              <Button size="sm" variant={user.isBanned ? "outline" : "destructive"} disabled={banToggle.isPending}>
                                {user.isBanned ? <CheckCircle2 className="size-3.5" /> : <Ban className="size-3.5" />}
                                {user.isBanned ? "Unban" : "Ban"}
                              </Button>
                            }
                            title={user.isBanned ? "Unban this user?" : "Ban this user?"}
                            description={user.isBanned ? `${user.name} will be able to sign in again.` : `${user.name} will be blocked at sign-in and on every API call immediately.`}
                            confirmLabel={user.isBanned ? "Unban" : "Ban user"}
                            destructive={!user.isBanned}
                            onConfirm={() => banToggle.mutate({ id: user.id, banned: !user.isBanned })}
                          />
                        ) : null}
                        {user.role === "user" ? (
                          <ConfirmDialog
                            trigger={
                              <Button size="sm" variant="secondary" disabled={promote.isPending}>
                                <Store className="size-3.5" /> Promote to seller
                              </Button>
                            }
                            title="Promote to seller?"
                            description={`${user.name} becomes an approved seller immediately. An audit application is recorded.`}
                            confirmLabel="Promote"
                            onConfirm={() => promote.mutate(user.id)}
                          />
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <PaginationBar page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User details</DialogTitle>
            <DialogDescription>Profile and account state. Role changes happen instantly (fresh DB reads on every API call).</DialogDescription>
          </DialogHeader>
          {selected ? (
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Name</dt><dd className="font-medium">{selected.name}</dd></div>
              <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Email</dt><dd className="font-medium">{selected.email}</dd></div>
              <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Phone</dt><dd className="font-medium">{selected.phone ?? "—"}</dd></div>
              <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Address</dt><dd className="font-medium">{selected.address ?? "—"}</dd></div>
              <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Role</dt><dd className="font-medium capitalize">{selected.role}</dd></div>
              <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Seller status</dt><dd className="font-medium">{selected.sellerStatus ?? "—"}</dd></div>
              <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Wishlist</dt><dd className="font-medium">{selected.wishlistCount} items</dd></div>
              <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Joined</dt><dd className="font-medium">{formatDate(selected.createdAt)}</dd></div>
              {selected.businessName ? <div className="bg-surface col-span-2 rounded-xl p-3"><dt className="text-muted-foreground text-xs">Business</dt><dd className="font-medium">{selected.businessName}</dd></div> : null}
            </dl>
          ) : null}
          {selected ? (
            <div className="flex gap-2">
              <Button asChild size="sm" variant="outline">
                <a href={`/dashboard/admin/orders?q=${encodeURIComponent(selected.email)}`}>
                  <UserRoundX className="size-3.5" aria-hidden /> View orders
                </a>
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelected(null)}>Close</Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <p className="text-muted-foreground text-xs">Order drill-downs live under Orders — search by user name or email.</p>
    </div>
  );
}
