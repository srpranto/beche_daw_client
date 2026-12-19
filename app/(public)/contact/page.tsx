"use client";

import { useState } from "react";
import { Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) return setError("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Please enter a valid email address.");
    if (subject.trim().length < 3) return setError("Please add a short subject.");
    if (message.trim().length < 10) return setError("Please write a message of at least 10 characters.");
    setSending(true);
    const params = new URLSearchParams({
      subject: `[Bechedaw] ${subject.trim()}`,
      body: `Hi Bechedaw team,\n\n${message.trim()}\n\n— ${name.trim()} (${email.trim()})`,
    });
    // Real behavior with no fake backend: compose the visitor's mail client.
    window.location.href = `mailto:hello@bechedaw.com?${params.toString()}`;
    setSending(false);
    toast.success("Opening your email client — we'll reply within one business day.");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Contact us</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">
        Questions about an order, a listing, or becoming a seller? Write to us — a real human (usually within one business day) will reply.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {[
            { icon: Mail, title: "Email", lines: ["hello@bechedaw.com", "support@bechedaw.com"] },
            { icon: Phone, title: "Phone", lines: ["+880 1700-000000", "Sat–Thu, 10am–7pm (Dhaka)"] },
            { icon: MapPin, title: "Office", lines: ["House 12, Road 5, Dhanmondi", "Dhaka 1205, Bangladesh"] },
          ].map((item) => (
            <div key={item.title} className="bg-card flex gap-4 rounded-2xl border border-border p-5 shadow-sm">
              <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                <item.icon className="size-6" aria-hidden />
              </span>
              <div>
                <h2 className="font-display font-semibold">{item.title}</h2>
                {item.lines.map((line) => (
                  <p key={line} className="text-muted-foreground text-sm">{line}</p>
                ))}
              </div>
            </div>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Send a message</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4" noValidate>
              {error ? (
                <p className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2.5 text-sm text-danger" role="alert">{error}</p>
              ) : null}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact-name">Your name</Label>
                  <Input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-email">Email</Label>
                  <Input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-subject">Subject</Label>
                <Input id="contact-subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Help with my order" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-message">Message</Label>
                <Textarea id="contact-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={6} placeholder="How can we help?" />
              </div>
              <Button type="submit" disabled={sending}>
                {sending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
                {sending ? "Opening email…" : "Send via email"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
