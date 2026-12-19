import { Skeleton } from "@/components/ui/skeleton";

/** Static placeholder while the server checks the session cookie for a dashboard route. */
export function DashboardGateSkeleton() {
  return (
    <div className="bg-surface flex min-h-dvh" aria-busy="true" aria-label="Loading dashboard">
      <div className="hidden w-64 shrink-0 flex-col gap-3 border-r border-border p-4 md:flex">
        <Skeleton className="h-10 w-full" />
        <div className="mt-4 space-y-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="bg-card flex h-16 items-center justify-between border-b border-border px-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="size-9 rounded-full" />
        </div>
        <div className="space-y-6 p-6">
          <Skeleton className="h-9 w-64" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/** Page-level placeholder for profile pages that also read the session server-side. */
export function ProfileGateSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6" aria-busy="true">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  );
}
