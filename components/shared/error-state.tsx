"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ title = "This page could not be loaded", message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-danger/30 bg-danger/5 px-6 py-14 text-center" role="alert">
      <span className="text-danger flex size-14 items-center justify-center rounded-full bg-danger/10">
        <AlertTriangle className="size-7" aria-hidden />
      </span>
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      <p className="text-muted-foreground max-w-sm text-sm">{message ?? "Check your connection, then try again. If the problem continues, go back home and reload."}</p>
      {onRetry ? (
        <Button variant="outline" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden /> Try again
        </Button>
      ) : null}
    </div>
  );
}
