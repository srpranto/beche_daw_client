import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import { Toaster } from "sonner";
import "./globals.css";
import { QueryProvider } from "@/lib/query-provider";
import { AssistantWidget } from "@/components/assistant/assistant-widget";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Bechedaw.com — বেচে দাও | Bangladesh's Trusted Pre-Owned Marketplace",
    template: "%s | Bechedaw.com",
  },
  description:
    "Buy and sell pre-owned electronics, furniture, vehicles and more from verified sellers across Bangladesh. Moderated listings, secure Stripe payments, community reviews.",
  openGraph: {
    title: "Bechedaw.com — Give good things a second life",
    description: "Bangladesh's trusted pre-owned marketplace with verified sellers and secure payments.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {/* Some browser extensions inject bis_skin_checked into elements before
            React hydrates. Strip it early so those pages don't produce false
            hydration-mismatch warnings. */}
        <Script id="strip-injected-attrs" strategy="beforeInteractive">{`(function(){function c(){document.querySelectorAll('[bis_skin_checked]').forEach(function(e){e.removeAttribute('bis_skin_checked')})}c();if(window.MutationObserver){new MutationObserver(c).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['bis_skin_checked']})}})();`}</Script>
        <QueryProvider>
          {children}
          <AssistantWidget />
          <Toaster position="top-right" richColors closeButton />
        </QueryProvider>
      </body>
    </html>
  );
}
