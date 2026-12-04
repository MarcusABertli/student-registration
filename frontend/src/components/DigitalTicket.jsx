import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  MapPin,
  Sparkles,
} from "lucide-react";
import { getTicketPdfUrl } from "../api/client";
import { FEST_CONFIG } from "../utils/festConfig";
import MagneticButton from "./MagneticButton";

export default function DigitalTicket({ ticket, emailNote }) {
  const [copied, setCopied] = useState(false);
  const event = ticket.event;
  const pdfUrl = ticket.pdf_download_url || getTicketPdfUrl(ticket.ticket_id);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(ticket.ticket_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div className="space-y-5">
      {/* Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span className="font-semibold">
            Registration Confirmed for {event.event_name}!
          </span>
        </div>
        {emailNote && <span className="font-mono text-[11px] text-emerald-300">{emailNote}</span>}
      </div>

      {/* Esports Pass Card */}
      <div className="relative overflow-hidden rounded-3xl border border-cyan-400/50 bg-gradient-to-br from-[#0E162B] via-[#0A0F1F] to-[#170C2E] p-6 shadow-neon-cyan sm:p-7">
        {/* Corner neon accents */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-purple-600/25 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-cyan-500/20 blur-2xl" />

        {/* Header */}
        <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-500/15">
              <Sparkles className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.22em] text-cyan-400 uppercase">
                {ticket.college_name || FEST_CONFIG.collegeName}
              </p>
              <h3 className="font-display text-lg font-extrabold text-white">
                {ticket.fest_name || FEST_CONFIG.festName}
              </h3>
            </div>
          </div>

          <span className="rounded-full border border-emerald-400/60 bg-emerald-500/15 px-3.5 py-1 font-mono text-xs font-bold tracking-wider text-emerald-300 uppercase">
            {ticket.registration_status}
          </span>
        </div>

        {/* Body Grid */}
        <div className="relative mt-6 grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div className="space-y-4">
            <div>
              <p className="font-mono text-[11px] tracking-widest text-purple-400 uppercase">
                DAY 0{event.day} • {event.category} PASS
              </p>
              <h4 className="mt-1 font-display text-2xl font-black text-white">
                {event.event_name}
              </h4>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <span className="block font-mono text-[10px] text-slate-400 uppercase">
                  Participant
                </span>
                <span className="mt-0.5 block text-sm font-bold text-white">
                  {ticket.full_name}
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <span className="block font-mono text-[10px] text-slate-400 uppercase">
                  Department
                </span>
                <span className="mt-0.5 block text-sm font-bold text-white">
                  {ticket.department}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                {event.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-purple-400" />
                {event.time}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-pink-400" />
                {event.venue}
              </span>
            </div>

            {/* Ticket ID */}
            <div className="flex items-center justify-between rounded-xl border border-cyan-400/30 bg-slate-950/70 px-4 py-2.5">
              <div>
                <span className="block font-mono text-[10px] text-slate-400 uppercase">
                  Unique Ticket ID
                </span>
                <span className="font-mono text-sm font-bold tracking-wider text-cyan-300">
                  {ticket.ticket_id}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyId}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-[11px] text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          {/* QR Code Box */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/15 bg-white p-3.5 shadow-lg">
            {ticket.qr_code_url ? (
              <img
                src={ticket.qr_code_url}
                alt={`QR Code for ${ticket.ticket_id}`}
                className="h-36 w-36 object-contain"
              />
            ) : (
              <div className="flex h-36 w-36 items-center justify-center text-xs text-slate-700">
                QR Ready
              </div>
            )}
            <span className="mt-2 font-mono text-[10px] font-bold tracking-widest text-slate-900 uppercase">
              SCAN AT ARENA
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a href={pdfUrl} target="_blank" rel="noreferrer" className="flex-1 sm:flex-none">
          <MagneticButton variant="primary" className="w-full sm:w-auto">
            <Download className="h-4 w-4" />
            Download Ticket (PDF)
          </MagneticButton>
        </a>

        <Link
          to={`/ticket/${encodeURIComponent(ticket.ticket_id)}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-xs font-bold tracking-wider text-slate-200 uppercase transition hover:border-purple-400/60 hover:text-purple-300"
        >
          Open Verification Page
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
