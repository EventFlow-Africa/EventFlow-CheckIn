import type { Metadata } from "next";
import { CreditPackages } from "@/components/pricing/CreditPackages";
import { FreeStarter } from "@/components/pricing/FreeStarter";
import { HowCreditsWork } from "@/components/pricing/HowCreditsWork";
import { PricingFaq } from "@/components/pricing/PricingFaq";
import { PricingHero } from "@/components/pricing/PricingHero";
import { Footer } from "@/components/sections/Footer";
import { Navbar } from "@/components/sections/Navbar";

export const metadata: Metadata = {
  title: "Pricing — EventFlow Check-in",
  description: "Start with 50 free attendee credits. Buy more when your event needs it. One-time purchases in naira, no monthly subscription.",
};

export default function PricingPage() {
  return (
    <>
      <Navbar variant="site" />
      <main className="overflow-x-clip">
        <PricingHero />
        <FreeStarter />
        <CreditPackages />
        <HowCreditsWork />
        <PricingFaq />
      </main>
      <Footer variant="site" />
    </>
  );
}