import { cn } from "@/lib/utils";
import { AssistantListingCard } from "@/components/assistant/assistant-listing-card";
import type { SafeListing } from "@/types/api";

export interface ChatMessageData {
  role: "user" | "assistant";
  content: string;
  listings?: SafeListing[];
  failed?: boolean;
}

export function ChatMessage({ message }: { message: ChatMessageData }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex flex-col gap-2", isUser ? "items-end" : "items-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap",
          isUser ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-surface text-ink rounded-bl-sm",
          message.failed && "border border-danger/40 bg-danger/5",
        )}
      >
        {message.content}
      </div>
      {message.listings && message.listings.length > 0 ? (
        <div className="flex w-full flex-col gap-2">
          {message.listings.map((listing) => (
            <AssistantListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
