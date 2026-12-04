import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Loader2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import DigitalTicket from "../components/DigitalTicket";
import { getTicketById } from "../api/client";

export default function TicketPage() {
  const { ticketId } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getTicketById(ticketId)
      .then((data) => {
        if (active) setTicket(data);
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 404) {
          setError(`No ticket found matching ID "${ticketId}".`);
        } else {
          setError("Unable to verify ticket right now. Check backend connectivity.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ticketId]);

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 rounded border border-white/20 bg-white/5 px-4 py-2 font-display text-xs font-bold tracking-wider text-white uppercase transition hover:border-[#b75ff6] hover:text-[#b75ff6]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to VIBRANZE // 27
        </Link>

        {loading ? (
          <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-2xl border border-white/15 bg-black/75">
            <Loader2 className="h-8 w-8 animate-spin text-[#b75ff6]" />
            <p className="font-tech text-xs tracking-widest text-white/60 uppercase">
              Verifying Event Pass...
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-rose-500/40 bg-black/80 p-10 text-center">
            <AlertTriangle className="h-10 w-10 text-rose-400" />
            <h1 className="font-display text-xl font-bold text-white uppercase">
              Ticket Not Found
            </h1>
            <p className="text-sm text-white/65">{error}</p>
            <Link
              to="/events"
              className="rounded bg-[#8b2fd6] px-5 py-2.5 font-display text-xs font-bold text-white uppercase hover:bg-[#9d45e6]"
            >
              Browse Events
            </Link>
          </div>
        ) : (
          <DigitalTicket ticket={ticket} />
        )}
      </main>

      <Footer />
    </div>
  );
}
