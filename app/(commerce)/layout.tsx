import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

// Commerce pages render their own <main>; this layout only adds the site chrome
// so checkout/payment screens match every other page.
export default function CommerceLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
