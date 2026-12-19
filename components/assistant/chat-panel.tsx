"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, friendlyError } from "@/lib/api";
import { ChatMessage, type ChatMessageData } from "@/components/assistant/chat-message";
import type { SafeListing } from "@/types/api";

const SUGGESTIONS = ["Used iPhone under ৳30,000 in Dhaka", "How do I become a seller?"];

export function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessageData[]>([
    { role: "assistant", content: "Hi! I'm the Bechedaw Assistant. Tell me what you're looking for — budget, condition, city — and I'll search real listings for you." },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || sending) return;
    setInput("");
    const next: ChatMessageData[] = [...messages, { role: "user", content }];
    setMessages(next);
    setSending(true);
    try {
      const history = next.slice(-20).map((m) => ({ role: m.role, content: m.content }));
      const result = await api.post<{ reply: string; listings: SafeListing[] }>("/ai/chat", { messages: history });
      setMessages([...next, { role: "assistant", content: result.reply, listings: result.listings }]);
    } catch (err) {
      toast.error(friendlyError(err));
      setMessages([...next, { role: "assistant", content: "Sorry — I couldn't reach the assistant right now. Please try again in a moment.", failed: true }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4" aria-live="polite">
        {messages.map((m, i) => (
          <ChatMessage key={i} message={m} />
        ))}
        {sending ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <Loader2 className="size-4 animate-spin" aria-hidden /> Bechedaw Assistant is thinking…
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 px-4 pb-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => void send(s)}
            disabled={sending}
            className="border-primary/40 text-primary hover:bg-primary/10 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"
          >
            <Sparkles className="mr-1 inline size-3" aria-hidden />
            {s}
          </button>
        ))}
      </div>

      <form
        className="flex gap-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for a product, budget, city…"
          aria-label="Message Bechedaw Assistant"
          disabled={sending}
        />
        <Button type="submit" size="icon" disabled={sending || !input.trim()} aria-label="Send message">
          {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        </Button>
      </form>
    </div>
  );
}
