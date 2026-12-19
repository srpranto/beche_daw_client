"use client";

import { useState } from "react";
import { MessageCircleHeart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatPanel } from "@/components/assistant/chat-panel";
import { cn } from "@/lib/utils";

export function AssistantWidget() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {open ? (
        <section
          aria-label="Bechedaw Assistant chat"
          className={cn(
            "bg-card fixed z-50 flex flex-col overflow-hidden border border-border shadow-xl",
            "right-4 bottom-24 h-[min(34rem,calc(100dvh-8rem))] w-[min(24rem,calc(100vw-2rem))] rounded-2xl",
          )}
        >
          <header className="bg-primary text-primary-foreground flex items-center justify-between px-4 py-3">
            <div>
              <p className="font-display font-semibold">Bechedaw Assistant</p>
              <p className="text-xs opacity-80">Real listings, grounded answers</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close assistant" className="text-white hover:bg-white/15">
              <X className="size-5" />
            </Button>
          </header>
          <ChatPanel />
        </section>
      ) : null}
      <Button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close Bechedaw Assistant" : "Open Bechedaw Assistant"}
        aria-expanded={open}
        className="bg-primary hover:bg-primary-hover text-primary-foreground fixed right-4 bottom-4 z-50 size-14 rounded-full shadow-lg min-h-14"
        size="icon"
      >
        {open ? <X className="size-6" /> : <MessageCircleHeart className="size-6" />}
      </Button>
    </>
  );
}
