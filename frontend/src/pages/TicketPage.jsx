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
    <div className="relative min-h-screen bg-[#080B14] text-slate-100">
      <div aria-hidden="true" className="cyber-grid-bg pointer-events-none fixed inset-0 z-0 opacity-65" />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold tracking-wider text-slate-200 uppercase hover:border-cyan-400 hover:text-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Festival Home
        </Link>

        {loading ? (
          <div className="glass-panel flex h-72 flex-col items-center justify-center gap-3 rounded-3xl">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
            <p className="font-mono text-xs tracking-widest text-slate-400 uppercase">
              Verifying Event Pass...
            </p>
          </div>
        ) : error ? (
          <div className="glass-panel flex flex-col items-center justify-center gap-4 rounded-3xl border-rose-500/40 p-10 text-center">
            <AlertTriangle className="h-10 w-10 text-rose-400" />
            <h1 className="font-display text-xl font-bold text-white">Ticket Not Found</h1>
            <p className="text-sm text-slate-400">{error}</p>
            <Link
              to="/"
              className="rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950 uppercase"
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
