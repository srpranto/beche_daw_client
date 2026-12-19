"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { UploadField } from "@/components/shared/upload-field";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/skeletons";
import { api, friendlyError } from "@/lib/api";
import { useAdminCategories } from "@/lib/queries";
import type { Category } from "@/types/api";

interface CategoryForm {
  name: string;
  description: string;
  image: string[];
  isActive: boolean;
}

const EMPTY: CategoryForm = { name: "", description: "", image: [], isActive: true };

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(EMPTY);
  const { data, isPending, isError, error, refetch } = useAdminCategories();

  function invalidate() {
    void queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    void queryClient.invalidateQueries({ queryKey: ["categories"] });
  }

  const save = useMutation({
    mutationFn: () =>
      editing
        ? api.patch(`/admin/categories/${editing.id}`, { name: form.name, description: form.description, image: form.image[0] ?? "", isActive: form.isActive })
        : api.post("/admin/categories", { name: form.name, description: form.description, image: form.image[0] ?? "", isActive: form.isActive }),
    onSuccess: () => {
      toast.success(editing ? "Category updated" : "Category created");
      setDialogOpen(false);
      setEditing(null);
      setForm(EMPTY);
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/categories/${id}`),
    onSuccess: () => {
      toast.success("Category deleted");
      invalidate();
    },
    onError: (err) => toast.error((err as { code?: string }).code === "CATEGORY_IN_USE" ? "Category has listings and cannot be deleted." : friendlyError(err)),
  });

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setDialogOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setForm({ name: category.name, description: category.description, image: category.image ? [category.image] : [], isActive: category.isActive });
    setDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground mt-1">Create, edit and deactivate categories. Deleting is blocked while listings reference a category.</p>
        </div>
        <Button variant="cta" onClick={openCreate}>
          <Plus className="size-4" aria-hidden /> New category
        </Button>
      </div>

      {isPending ? (
        <TableSkeleton rows={5} />
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : !data || data.length === 0 ? (
        <EmptyState title="No categories yet" description="Create the first category to start organizing the marketplace." action={<Button variant="cta" onClick={openCreate}>Create category</Button>} />
      ) : (
        <div className="bg-card overflow-x-auto rounded-2xl shadow-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {category.image ? (
                        // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail; uploaded URLs
                        <img src={category.image} alt="" className="size-11 rounded-lg object-cover" />
                      ) : (
                        <span className="bg-surface size-11 rounded-lg" aria-hidden />
                      )}
                      <div>
                        <p className="font-medium">{category.name}</p>
                        <p className="text-muted-foreground line-clamp-1 max-w-64 text-xs">{category.description}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{category.slug}</TableCell>
                  <TableCell>{category.isActive ? <Badge variant="outline" className="border-emerald-200 bg-emerald-100 text-emerald-900">Active</Badge> : <Badge variant="outline">Inactive</Badge>}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openEdit(category)}>
                        <Pencil className="size-3.5" aria-hidden /> Edit
                      </Button>
                      <ConfirmDialog
                        trigger={
                          <Button size="sm" variant="destructive" disabled={remove.isPending}>
                            <Trash2 className="size-3.5" aria-hidden /> Delete
                          </Button>
                        }
                        title="Delete this category?"
                        description="Categories with listings cannot be deleted (you'll get a clear error). Inactive categories stay hidden from buyers."
                        confirmLabel="Delete"
                        destructive
                        onConfirm={() => remove.mutate(category.id)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit category" : "New category"}</DialogTitle>
            <DialogDescription>Slug is generated from the name automatically.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Name</Label>
              <Input id="cat-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Electronics" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea id="cat-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
            <UploadField label="Image" value={form.image} onChange={(urls) => setForm({ ...form, image: urls })} single />
            <div className="flex items-center gap-3">
              <Switch id="cat-active" checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
              <Label htmlFor="cat-active">Active (visible to buyers)</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button disabled={save.isPending || form.name.trim().length < 2} onClick={() => save.mutate()}>
              {save.isPending ? "Saving…" : editing ? "Save changes" : "Create category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
