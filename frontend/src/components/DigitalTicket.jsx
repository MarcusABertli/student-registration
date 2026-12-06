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
  Trophy,
} from "lucide-react";
import { getTicketPdfUrl, resolveBackendAssetUrl } from "../api/client";
import { formatEventDayLabel } from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";
import MagneticButton from "./MagneticButton";

export default function DigitalTicket({ ticket, emailNote }) {
  const [copied, setCopied] = useState(false);
  const event = ticket.event;
  const dayLabel = formatEventDayLabel(event).toUpperCase();
  const pdfUrl = resolveBackendAssetUrl(
    ticket.pdf_download_url || getTicketPdfUrl(ticket.ticket_id)
  );
  const qrUrl = resolveBackendAssetUrl(ticket.qr_code_url);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(ticket.ticket_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span className="font-semibold">
            Registration Confirmed for {event.event_name}!
          </span>
        </div>
        {emailNote && <span className="font-tech text-[11px] text-emerald-300">{emailNote}</span>}
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-[#b75ff6]/55 bg-gradient-to-br from-[#0e0716] via-[#06040a] to-[#170b28] p-6 shadow-[0_0_40px_rgba(183,95,246,0.22)] sm:p-7">
        <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <img
              src={FEST_CONFIG.logoBadge}
              alt={FEST_CONFIG.collegeShort}
              className="h-11 w-11 rounded-lg object-contain"
            />
            <div>
              <p className="font-tech text-[10px] tracking-[0.22em] text-[#fbb144] uppercase">
                {ticket.college_name || FEST_CONFIG.collegeName}
              </p>
              <h3 className="font-display text-lg font-extrabold text-white">
                {ticket.fest_name || FEST_CONFIG.festName}
              </h3>
            </div>
          </div>

          <span className="rounded-full border border-emerald-400/60 bg-emerald-500/15 px-3.5 py-1 font-tech text-xs font-bold tracking-wider text-emerald-300 uppercase">
            {ticket.registration_status}
          </span>
        </div>

        <div className="relative mt-6 grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div className="space-y-4">
            <div>
              <p className="font-tech text-[11px] tracking-widest text-[#b75ff6] uppercase">
                {dayLabel} • {event.category} PASS
              </p>
              <h4 className="mt-1 font-display text-2xl font-black text-white uppercase">
                {event.event_name}
              </h4>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                <span className="block font-tech text-[10px] text-white/50 uppercase">
                  Participant
                </span>
                <span className="mt-0.5 block text-sm font-bold text-white">
                  {ticket.full_name}
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                <span className="block font-tech text-[10px] text-white/50 uppercase">
                  Department / Institution
                </span>
                <span className="mt-0.5 block text-sm font-bold text-white">
                  {ticket.department}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#b75ff6]" />
                {event.date || event.audience || dayLabel}
              </span>
              {event.time && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#fbb144]" />
                  {event.time}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#b75ff6]" />
                {event.venue || FEST_CONFIG.collegeShort}
              </span>
              {event.prize_pool && (
                <span className="inline-flex items-center gap-1.5 text-[#fbb144]">
                  <Trophy className="h-3.5 w-3.5" />
                  Prize: {event.prize_pool}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[#b75ff6]/40 bg-black/70 px-4 py-2.5">
              <div>
                <span className="block font-tech text-[10px] text-white/50 uppercase">
                  Unique Ticket ID
                </span>
                <span className="font-tech text-sm font-bold tracking-wider text-[#fbb144]">
                  {ticket.ticket_id}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyId}
                className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1.5 font-tech text-[11px] text-white hover:border-[#b75ff6] hover:text-[#b75ff6]"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-white/20 bg-white p-3.5 shadow-lg">
            {qrUrl ? (
              <img
                src={qrUrl}
                alt={`QR Code for ${ticket.ticket_id}`}
                className="h-36 w-36 object-contain"
              />
            ) : (
              <div className="flex h-36 w-36 items-center justify-center text-xs text-slate-700">
                QR Ready
              </div>
            )}
            <span className="mt-2 font-tech text-[10px] font-bold tracking-widest text-black uppercase">
              SCAN AT GATE
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <a href={pdfUrl} target="_blank" rel="noreferrer" className="flex-1 sm:flex-none">
          <MagneticButton variant="primary" className="w-full sm:w-auto">
            <Download className="h-4 w-4" />
            Download Ticket (PDF)
          </MagneticButton>
        </a>

        <Link
          to={`/ticket/${encodeURIComponent(ticket.ticket_id)}`}
          className="inline-flex items-center justify-center gap-2 rounded border border-white/20 bg-white/5 px-5 py-3 font-display text-xs font-bold tracking-wider text-white uppercase transition hover:border-[#b75ff6] hover:text-[#b75ff6]"
        >
          Open Verification Page
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
