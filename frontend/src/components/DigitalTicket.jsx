import { useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Trophy,
  Users,
} from "lucide-react";
import { getTicketPdfUrl, resolveBackendAssetUrl } from "../api/client";
import { formatEventAudienceLabel, formatEventDayLabel } from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";

export default function DigitalTicket({ ticket, emailNote }) {
  const [copied, setCopied] = useState(false);

  if (!ticket) return null;

  const event = ticket.event || {};
  const eventTitle = event.title || event.event_name || "VIBRANZA 2027 Event";
  const dayLabel = formatEventDayLabel(event).toUpperCase();
  const audienceLabel = formatEventAudienceLabel(event).toUpperCase();
  const refId = ticket.reference_id || ticket.ticket_id;
  const pdfUrl = resolveBackendAssetUrl(
    ticket.pdf_download_url || getTicketPdfUrl(ticket.ticket_id)
  );
  const qrUrl = resolveBackendAssetUrl(ticket.qr_code_url);
  const participants = Array.isArray(ticket.participants_data) ? ticket.participants_data : [];
  const primaryName = ticket.team_name
    ? `${ticket.team_name} (${ticket.leader_name || ticket.full_name})`
    : ticket.leader_name || ticket.full_name;
  const institutionDisplay = ticket.institution_name || ticket.department;
  const whatsappLink = (ticket.whatsapp_invite_link || "").trim();

  const handleCopyTicketId = async () => {
    try {
      await navigator.clipboard.writeText(refId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          <span className="font-semibold">
            Registration Confirmed for {eventTitle}!
          </span>
        </div>
        {emailNote && (
          <span className="inline-flex items-center gap-1 font-tech text-[11px] text-emerald-100/90">
            <Mail className="h-3.5 w-3.5" />
            {emailNote}
          </span>
        )}
      </div>

      {/* Digital Pass Container */}
      <div className="relative overflow-hidden rounded-2xl border border-[#b75ff6]/65 bg-gradient-to-br from-[#0e0917] via-[#07040b] to-[#130a22] p-6 shadow-[0_0_50px_rgba(183,95,246,0.24)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <img
              src={FEST_CONFIG.logoBadge}
              alt={FEST_CONFIG.collegeShort}
              className="h-9 w-9 rounded-md object-contain"
            />
            <div>
              <span className="block font-tech text-[10px] tracking-[0.2em] text-[#fbb144] uppercase">
                {FEST_CONFIG.collegeName}
              </span>
              <h3 className="font-display text-lg font-extrabold tracking-widest text-white uppercase">
                {FEST_CONFIG.festName} OFFICIAL PASS
              </h3>
            </div>
          </div>

          <span className="rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 font-tech text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
            {ticket.registration_status || "CONFIRMED"}
          </span>
        </div>

        <div className="mt-6 grid items-start gap-6 md:grid-cols-[1fr_210px]">
          <div className="space-y-4">
            <div>
              <p className="font-tech text-[11px] tracking-widest text-[#b75ff6] uppercase">
                {dayLabel} • {audienceLabel} • {event.category} PASS
              </p>
              <h4 className="mt-1 font-display text-2xl font-black text-white uppercase">
                {eventTitle}
              </h4>
            </div>

            <div className="grid gap-3 rounded-xl border border-white/10 bg-black/45 p-4 sm:grid-cols-2">
              <div>
                <span className="block font-tech text-[10px] text-white/50 uppercase">
                  {ticket.team_name ? "Team / Captain" : "Participant / Team Lead"}
                </span>
                <span className="mt-0.5 block text-sm font-bold text-white">
                  {primaryName}
                </span>
              </div>
              <div>
                <span className="block font-tech text-[10px] text-white/50 uppercase">
                  School / College
                </span>
                <span className="mt-0.5 block text-sm font-semibold text-white/90">
                  {institutionDisplay}
                </span>
              </div>
              {(ticket.class_course_dept || ticket.semester) && (
                <div>
                  <span className="block font-tech text-[10px] text-white/50 uppercase">
                    Class / Course / Semester
                  </span>
                  <span className="mt-0.5 block text-xs text-white/85">
                    {ticket.class_course_dept}
                    {ticket.semester ? ` • Sem ${ticket.semester}` : ""}
                  </span>
                </div>
              )}
              <div>
                <span className="block font-tech text-[10px] text-white/50 uppercase">
                  Reference ID
                </span>
                <button
                  type="button"
                  onClick={handleCopyTicketId}
                  className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-[#fbb144] hover:text-white"
                >
                  <span>{refId}</span>
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 opacity-70" />
                  )}
                </button>
              </div>
              <div>
                <span className="block font-tech text-[10px] text-white/50 uppercase">
                  Team &amp; Payment
                </span>
                <span className="mt-0.5 block text-xs text-white/80">
                  {ticket.participation_type === "TEAM"
                    ? `Team (${ticket.team_size} members)`
                    : "Individual (Solo)"}{" "}
                  • {ticket.payment_status || "PENDING"}
                </span>
              </div>
              {ticket.transaction_id && (
                <div>
                  <span className="block font-tech text-[10px] text-white/50 uppercase">
                    Transaction ID
                  </span>
                  <span className="mt-0.5 block font-mono text-xs text-emerald-300">
                    {ticket.transaction_id}
                  </span>
                </div>
              )}
            </div>

            {participants.length > 0 && (
              <div className="rounded-xl border border-white/10 bg-black/35 p-3.5">
                <span className="mb-1.5 flex items-center gap-1.5 font-tech text-[10px] font-bold tracking-wider text-[#b75ff6] uppercase">
                  <Users className="h-3.5 w-3.5" />
                  Additional Team Members ({participants.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {participants.map((m, idx) => {
                    const label = typeof m === "string" ? m : m?.name;
                    if (!label) return null;
                    return (
                      <span
                        key={`${label}-${idx}`}
                        className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] text-white/85"
                      >
                        {idx + 2}. {label}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-4 text-xs text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#b75ff6]" />
                {event.date_display || event.date || dayLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#b75ff6]" />
                {event.time || "TBA"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#fbb144]" />
                {event.venue || "Campus Arena"}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#fbb144]">
                <Trophy className="h-3.5 w-3.5" />
                Prize: {event.prize_pool || "Official Event"}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-[#b75ff6]/40 bg-white p-3.5 text-center shadow-lg">
            {qrUrl ? (
              <img
                src={qrUrl}
                alt={`QR Code for ${refId}`}
                className="h-44 w-44 object-contain"
              />
            ) : (
              <div className="flex h-44 w-44 items-center justify-center text-xs text-black">
                QR Ready at Desk
              </div>
            )}
            <span className="mt-1 font-tech text-[10px] font-bold tracking-wider text-slate-900 uppercase">
              SCAN AT ARENA ENTRY
            </span>
          </div>
        </div>

        {/* Action Buttons: PDF Pass + WhatsApp Group Join */}
        <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded bg-[#8b2fd6] px-5 py-2.5 font-display text-xs font-bold tracking-wider text-white uppercase shadow-[0_0_20px_rgba(139,47,214,0.45)] transition hover:bg-[#a148ec]"
          >
            <Download className="h-4 w-4" />
            Download Official PDF Pass
          </a>

          <a
            href={`/ticket/${encodeURIComponent(ticket.ticket_id)}`}
            className="inline-flex items-center gap-2 rounded border border-white/25 bg-black/50 px-5 py-2.5 font-display text-xs font-bold tracking-wider text-white uppercase transition hover:border-[#b75ff6] hover:text-[#b75ff6]"
          >
            <span>Open Shareable Ticket</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded bg-emerald-600 px-5 py-2.5 font-display text-xs font-bold tracking-wider text-white uppercase shadow-[0_0_20px_rgba(22,163,74,0.4)] transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Join WhatsApp Group</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
