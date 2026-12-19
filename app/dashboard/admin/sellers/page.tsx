"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCircle2, Eye, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { TableSkeleton } from "@/components/shared/skeletons";
import { api, friendlyError } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { useAdminApplications, useAdminSellers } from "@/lib/queries";
import type { ManagedUser, SellerApplication } from "@/types/api";

export default function AdminSellersPage() {
  const queryClient = useQueryClient();
  const [sellerStatus, setSellerStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [appStatus, setAppStatus] = useState("pending");
  const [rejectTarget, setRejectTarget] = useState<SellerApplication | null>(null);
  const [rejectSellerTarget, setRejectSellerTarget] = useState<ManagedUser | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [viewApp, setViewApp] = useState<SellerApplication | null>(null);
  const [overviewId, setOverviewId] = useState<string | null>(null);

  const sellers = useAdminSellers(page, sellerStatus === "all" ? undefined : sellerStatus);
  const applications = useAdminApplications(appStatus === "all" ? undefined : appStatus);
  const overview = useQuery({
    queryKey: ["admin-seller-overview", overviewId],
    queryFn: () => api.get<{ seller: { name: string; email: string; businessName: string | null }; listings: { id: string; title: string; price: number; status: string }[]; sales: { id: string; amount: number; status: string }[] }>(`/admin/sellers/${overviewId}/overview`),
    enabled: Boolean(overviewId),
  });

  function invalidate() {
    void queryClient.invalidateQueries({ queryKey: ["admin-sellers"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
    void queryClient.invalidateQueries({ queryKey: ["analytics-admin"] });
  }

  const approve = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/applications/${id}/approve`),
    onSuccess: () => {
      toast.success("Application approved — seller notified");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const reject = useMutation({
    mutationFn: (input: { id: string; reason: string }) => api.patch(`/admin/applications/${input.id}/reject`, { reason: input.reason }),
    onSuccess: () => {
      toast.success("Application rejected — applicant notified");
      setRejectTarget(null);
      setRejectReason("");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const banToggle = useMutation({
    mutationFn: (input: { id: string; banned: boolean }) => api.patch(`/admin/users/${input.id}/ban`, { banned: input.banned }),
    onSuccess: (_d, vars) => {
      toast.success(vars.banned ? "Seller banned" : "Seller unbanned");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const approveSeller = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/users/${id}/promote`),
    onSuccess: () => {
      toast.success("Seller approved — applicant notified");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const rejectSeller = useMutation({
    mutationFn: (input: { id: string; reason: string }) => api.patch(`/admin/sellers/${input.id}/reject`, { reason: input.reason }),
    onSuccess: () => {
      toast.success("Seller rejected — applicant notified");
      setRejectSellerTarget(null);
      setRejectReason("");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Manage sellers</h1>
        <p className="text-muted-foreground mt-1">Seller accounts and pending applications. Approvals unlock seller tools instantly.</p>
      </div>

      <Tabs defaultValue="applications">
        <TabsList>
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="sellers">Seller accounts</TabsTrigger>
        </TabsList>

        <TabsContent value="applications" className="space-y-4 pt-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="app-status">Application status</Label>
            <Select value={appStatus} onValueChange={setAppStatus}>
              <SelectTrigger id="app-status" className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="all">All</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {applications.isPending ? (
            <TableSkeleton rows={4} />
          ) : applications.isError ? (
            <ErrorState message={friendlyError(applications.error)} onRetry={() => void applications.refetch()} />
          ) : !applications.data || applications.data.length === 0 ? (
            <EmptyState icon={FileText} title="No applications here" description="Applications with this status will appear here for review." />
          ) : (
            <div className="bg-card overflow-x-auto rounded-2xl shadow-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Business</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.data.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell>
                        <p className="font-medium">{app.applicant?.name ?? "Unknown"}</p>
                        <p className="text-muted-foreground text-xs">{app.applicant?.email}</p>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{app.businessName}</p>
                        <p className="text-muted-foreground line-clamp-1 max-w-56 text-xs">{app.businessDescription}</p>
                      </TableCell>
                      <TableCell>{formatDate(app.createdAt)}</TableCell>
                      <TableCell><StatusBadge status={app.status} /></TableCell>
                      <TableCell>
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Button size="sm" variant="outline" onClick={() => setViewApp(app)}>
                            <Eye className="size-3.5" aria-hidden /> View NID
                          </Button>
                          {app.status === "pending" ? (
                            <>
                              <Button size="sm" disabled={approve.isPending} onClick={() => approve.mutate(app.id)}>
                                <CheckCircle2 className="size-3.5" aria-hidden /> Approve
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => setRejectTarget(app)}>
                                Reject
                              </Button>
                            </>
                          ) : app.rejectionReason ? (
                            <span className="text-danger max-w-40 truncate text-xs" title={app.rejectionReason}>{app.rejectionReason}</span>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="sellers" className="space-y-4 pt-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="seller-status-filter">Seller status</Label>
            <Select value={sellerStatus} onValueChange={(v) => { setSellerStatus(v); setPage(1); }}>
              <SelectTrigger id="seller-status-filter" className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {sellers.isPending ? (
            <TableSkeleton rows={4} />
          ) : sellers.isError ? (
            <ErrorState message={friendlyError(sellers.error)} onRetry={() => void sellers.refetch()} />
          ) : !sellers.data || sellers.data.items.length === 0 ? (
            <EmptyState title="No sellers found" description="Seller accounts with this status will appear here." />
          ) : (
            <>
              <div className="bg-card overflow-x-auto rounded-2xl shadow-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Seller</TableHead>
                      <TableHead>Business</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sellers.data.items.map((seller) => (
                      <TableRow key={seller.id}>
                        <TableCell>
                          <p className="font-medium">{seller.name}</p>
                          <p className="text-muted-foreground text-xs">{seller.email}</p>
                          {seller.isBanned ? <Badge variant="destructive" className="mt-1">Banned</Badge> : null}
                        </TableCell>
                        <TableCell>{seller.businessName ?? "—"}</TableCell>
                        <TableCell><StatusBadge status={seller.sellerStatus ?? "pending"} /></TableCell>
                        <TableCell>{formatDate(seller.createdAt)}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap justify-end gap-1.5">
                            {seller.sellerStatus === "pending" ? (
                              <>
                                <ConfirmDialog
                                  trigger={
                                    <Button size="sm" disabled={approveSeller.isPending}>
                                      <CheckCircle2 className="size-3.5" aria-hidden /> Approve
                                    </Button>
                                  }
                                  title="Approve this seller?"
                                  description={`${seller.name} will be able to create listings right away and will be notified.`}
                                  confirmLabel="Approve seller"
                                  onConfirm={() => approveSeller.mutate(seller.id)}
                                />
                                <Button size="sm" variant="outline" onClick={() => { setRejectReason(""); setRejectSellerTarget(seller); }}>
                                  Reject
                                </Button>
                              </>
                            ) : null}
                            <Button size="sm" variant="outline" onClick={() => setOverviewId(seller.id)}>
                              <Eye className="size-3.5" aria-hidden /> Drill-down
                            </Button>
                            <ConfirmDialog
                              trigger={
                                <Button size="sm" variant={seller.isBanned ? "outline" : "destructive"} disabled={banToggle.isPending}>
                                  {seller.isBanned ? <CheckCircle2 className="size-3.5" /> : <Ban className="size-3.5" />}
                                  {seller.isBanned ? "Unban" : "Ban"}
                                </Button>
                              }
                              title={seller.isBanned ? "Unban this seller?" : "Ban this seller?"}
                              description={seller.isBanned ? "They will regain access immediately." : "They will be blocked at sign-in and on every API call immediately."}
                              confirmLabel={seller.isBanned ? "Unban" : "Ban seller"}
                              destructive={!seller.isBanned}
                              onConfirm={() => banToggle.mutate({ id: seller.id, banned: !seller.isBanned })}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <PaginationBar page={sellers.data.page} totalPages={sellers.data.totalPages} onPageChange={setPage} />
            </>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={Boolean(viewApp)} onOpenChange={(open) => !open && setViewApp(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Application — {viewApp?.businessName}</DialogTitle>
            <DialogDescription>{viewApp?.applicant?.name} · {viewApp?.applicant?.email}</DialogDescription>
          </DialogHeader>
          {viewApp ? (
            <div className="space-y-4">
              <p className="text-sm">{viewApp.businessDescription}</p>
              {viewApp.nidOrDocument ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={viewApp.nidOrDocument} alt="Applicant NID document" className="max-h-80 w-full rounded-xl border border-border object-contain" />
              ) : (
                <p className="text-muted-foreground text-sm">No document uploaded (admin-promoted account).</p>
              )}
              <div className="flex gap-2">
                {viewApp.status === "pending" ? (
                  <>
                    <Button size="sm" disabled={approve.isPending} onClick={() => { approve.mutate(viewApp.id); setViewApp(null); }}>
                      Approve
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => { setRejectTarget(viewApp); setViewApp(null); }}>
                      Reject
                    </Button>
                  </>
                ) : null}
                <Button size="sm" variant="ghost" onClick={() => setViewApp(null)}>Close</Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(rejectTarget)} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject application</DialogTitle>
            <DialogDescription>The applicant sees this reason and can reapply.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reject-reason">Reason</Label>
            <Textarea id="reject-reason" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} placeholder="e.g. NID image is unreadable — please re-upload a clear photo" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button variant="destructive" disabled={reject.isPending || rejectReason.trim().length < 1} onClick={() => rejectTarget && reject.mutate({ id: rejectTarget.id, reason: rejectReason.trim() })}>
              Reject application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(rejectSellerTarget)} onOpenChange={(open) => !open && setRejectSellerTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject seller</DialogTitle>
            <DialogDescription>{rejectSellerTarget?.name} stays a buyer and sees this reason. They can apply again later.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reject-seller-reason">Reason</Label>
            <Textarea id="reject-seller-reason" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} placeholder="e.g. Business details need more information" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectSellerTarget(null)}>Cancel</Button>
            <Button variant="destructive" disabled={rejectSeller.isPending || rejectReason.trim().length < 1} onClick={() => rejectSellerTarget && rejectSeller.mutate({ id: rejectSellerTarget.id, reason: rejectReason.trim() })}>
              Reject seller
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(overviewId)} onOpenChange={(open) => !open && setOverviewId(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Seller drill-down</DialogTitle>
            <DialogDescription>Listings and recent sales.</DialogDescription>
          </DialogHeader>
          {overview.isPending ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : overview.isError ? (
            <ErrorState message={friendlyError(overview.error)} onRetry={() => void overview.refetch()} />
          ) : overview.data ? (
            <div className="space-y-5 text-sm">
              <p>
                <strong>{overview.data.seller.name}</strong> · {overview.data.seller.email}
                {overview.data.seller.businessName ? ` · ${overview.data.seller.businessName}` : ""}
              </p>
              <div>
                <h3 className="font-display font-semibold">Listings ({overview.data.listings.length})</h3>
                <ul className="mt-2 space-y-1.5">
                  {overview.data.listings.map((l) => (
                    <li key={l.id} className="flex items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2">
                      <span className="truncate">{l.title}</span>
                      <span className="flex items-center gap-2">
                        <StatusBadge status={l.status} />
                        <span className="font-medium">{formatBDT(l.price)}</span>
                      </span>
                    </li>
                  ))}
                  {overview.data.listings.length === 0 ? <li className="text-muted-foreground">No listings.</li> : null}
                </ul>
              </div>
              <div>
                <h3 className="font-display font-semibold">Recent sales ({overview.data.sales.length})</h3>
                <ul className="mt-2 space-y-1.5">
                  {overview.data.sales.map((s) => (
                    <li key={s.id} className="flex items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2">
                      <span className="font-mono text-xs">#{s.id.slice(-8)}</span>
                      <span className="flex items-center gap-2">
                        <StatusBadge status={s.status} />
                        <span className="font-medium">{formatBDT(s.amount)}</span>
                      </span>
                    </li>
                  ))}
                  {overview.data.sales.length === 0 ? <li className="text-muted-foreground">No sales yet.</li> : null}
                </ul>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
