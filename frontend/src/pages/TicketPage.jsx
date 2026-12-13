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
    <div className="relative min-h-screen bg-transparent text-[#eafff6]">
      <Navbar />

      <main className="relative z-[2] mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 rounded-[2px] border border-[#00ff9c]/35 bg-[#03120c]/85 px-4 py-2 font-mono text-xs font-bold tracking-wider text-[#9dffd6] uppercase transition hover:border-[#00ff9c] hover:text-[#00ff9c]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to VIBRANZE // 27
        </Link>

        {loading ? (
          <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-[4px] border border-[#00ff9c]/25 bg-[#030d09]/85 backdrop-blur-md">
            <Loader2 className="h-8 w-8 animate-spin text-[#00ff9c]" />
            <p className="font-mono text-xs tracking-widest text-[#9dffd6]/70 uppercase">
              Verifying Event Pass...
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-[4px] border border-rose-500/40 bg-[#070506]/90 p-10 text-center backdrop-blur-md">
            <AlertTriangle className="h-10 w-10 text-rose-400" />
            <h1 data-wave-text className="font-display text-2xl font-bold tracking-wider text-white uppercase sm:text-3xl">
              Ticket Not Found
            </h1>
            <p className="text-sm text-[#aebbb5]">{error}</p>
            <Link
              to="/events"
              className="doom-cta px-6 py-2.5 text-xs"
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
