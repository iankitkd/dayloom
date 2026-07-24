import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ProblemSection } from "@/components/ProblemSection";
import { Features } from "@/components/Features";
import { FAQSection } from "@/components/FAQSection";
import { DownloadCTA } from "@/components/DownloadCTA";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-text selection:bg-primary-soft selection:text-primary transition-colors">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <ProblemSection />
        <Features />
        <FAQSection />
        <DownloadCTA />
      </main>
      <Footer />
    </div>
  );
}
