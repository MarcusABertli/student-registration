import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LiveMusicalSection from "../sections/LiveMusicalSection";
import { FEST_CONFIG } from "../utils/festConfig";

export default function ProShowsPage() {
  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-6 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#b75ff6] uppercase">
            {FEST_CONFIG.locationFull}
          </p>
          <h1 className="page-metallic-title mt-2">PRO SHOWS</h1>
        </div>

        <LiveMusicalSection />
      </main>

      <Footer />
    </div>
  );
}
