import { AccessManagement } from "../components/sections/AccessManagement";
import { AttendeeCheckin } from "../components/sections/AttendeeCheckin";
import { Faq } from "../components/sections/Faq";
import { FinalCta } from "../components/sections/FinalCta";
import { Footer } from "../components/sections/Footer";
import { Hero } from "../components/sections/Hero";
import { HowItWorks } from "../components/sections/HowItWorks";
import { Integrations } from "../components/sections/Integrations";
import { LiveAttendance } from "../components/sections/LiveAttendance";
import { Navbar } from "../components/sections/Navbar";
import { Pricing } from "../components/sections/Pricing";
import { Products } from "../components/sections/Products";
import { QrSection } from "../components/sections/QrSection";
import { StartAnywhere } from "../components/sections/StartAnywhere";
import { UseCases } from "../components/sections/UseCases";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="overflow-x-clip">
        <Hero />
        <Products />
        <AttendeeCheckin />
        <QrSection />
        <StartAnywhere />
        <HowItWorks />
        <UseCases />
        <AccessManagement />
        <Integrations />
        <LiveAttendance />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
