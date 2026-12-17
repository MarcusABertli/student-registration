import { useState } from "react";
import { AlertCircle, CheckCircle2, Clock, ExternalLink, Loader2, Mail, MapPin, Navigation, Phone, Send } from "lucide-react";
import { sendContactMessage } from "../api/client";
import Footer from "../components/Footer";
import MagneticButton from "../components/MagneticButton";
import { FEST_CONFIG } from "../utils/festConfig";

function EventStyleCardFrame({ topTag, rightTag, children, className = "" }) {
  const verticalChars = rightTag.toUpperCase().split("");
  return (
    <div
      className={`cogni-card-wrapper is-yellow-pop-frame group relative !h-auto cursor-default backdrop-blur-md ${className}`}
    >
      <div className="cogni-hover-glow-top" aria-hidden="true" />
      <div className="cogni-hover-glow-bottom" aria-hidden="true" />

      {/* Top Notched Event Card Tab */}
      <div className="pointer-events-none flex justify-center">
        <span
          className="inline-block border-x border-b border-[#00ff9c]/45 bg-[#02120b] px-5 py-1 font-['Orbitron',sans-serif] text-[9px] font-bold tracking-[0.26em] text-[#9dffd6] uppercase transition-colors duration-300 group-hover:border-[#fac738] group-hover:text-[#fac738]"
          style={{ clipPath: "polygon(0 0, 100% 0, 92% 100%, 8% 100%)" }}
        >
          {topTag}
        </span>
      </div>

      {/* Left 4 White Boxes + Diagonal Striped Strip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 left-1.5 z-20 flex flex-col items-center gap-2"
      >
        <div className="flex flex-col gap-1.5">
          {[0, 1, 2, 3].map((dot) => (
            <span key={dot} className="block h-1.5 w-1.5 bg-white/85" />
          ))}
        </div>
        <div className="hud-striped-corner mt-1 h-24 w-2 opacity-80" />
      </div>

      {/* Right Vertical Stacked Event Ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 right-2 z-20 hidden flex-col items-center sm:flex"
      >
        {verticalChars.map((ch, idx) => (
          <span
            key={idx}
            className="block font-['Orbitron',sans-serif] text-[7.5px] leading-[1.45] font-semibold text-[#9dffd6]/55 uppercase"
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </div>

      <div className="p-6 sm:p-8 sm:px-9">{children}</div>
    </div>
  );
}

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const mapQuery = encodeURIComponent("Christ College Vizhinjam Thiruvananthapuram Kerala");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
    };
    if (!payload.name || !payload.email || !payload.message) return;

    setSending(true);
    setError("");
    try {
      await sendContactMessage(payload);
      setSubmitted(true);
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      const apiErr = err.response?.data;
      const msg =
        apiErr?.detail ||
        (apiErr && typeof apiErr === "object"
          ? Object.values(apiErr).flat().join(" ")
          : null) ||
        "Failed to send message. Please try again.";
      setError(msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-[#eafff6]">
      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-12 px-4 text-center">
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#00ff9c] uppercase">
            VENUE &amp; HELP DESK • {FEST_CONFIG.collegeShort}
          </p>
          <h1 data-wave-text className="page-metallic-title mt-2">
            CONTACT
          </h1>
        </div>

        <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-2">
          {/* Campus HQ Card Styled Like Event Card */}
          <EventStyleCardFrame topTag="CAMPUS HQ" rightTag="VIZHINJAM" className="space-y-6">
            <div className="space-y-6">
              <div className="overflow-hidden rounded-[3px] border border-[#00ff9c]/25 bg-[#020805]">
                <img
                  src="/images/campus/christ-college-main.jpg"
                  alt="Christ College, Vizhinjam Main Campus"
                  className="h-56 w-full object-cover scale-105 contrast-105 transition duration-500 group-hover:scale-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="overflow-hidden rounded-[3px] border border-[#00ff9c]/20 bg-[#020805]">
                  <img
                    src="/images/campus/christ-college-portico.jpg"
                    alt="Christ College Entrance Portico"
                    className="h-28 w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-[3px] border border-[#00ff9c]/20 bg-[#020805]">
                  <img
                    src="/images/campus/christ-college-sign.jpg"
                    alt="Christ College Vizhinjam Sign"
                    className="h-28 w-full object-cover"
                  />
                </div>
              </div>

              <div className="space-y-3 text-sm text-[#c7ddd4]">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00ff9c]" />
                  <span>{FEST_CONFIG.address}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#00ff9c]" />
                  <a href={`mailto:${FEST_CONFIG.contact.email}`} className="hover:text-[#fac738]">
                    {FEST_CONFIG.contact.email}
                  </a>
                </p>
                <p className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#9dffd6]" />
                  <span>{FEST_CONFIG.contact.phone}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-[#00ff9c]" />
                  <span>{FEST_CONFIG.contact.hours}</span>
                </p>
                <p className="flex items-center gap-3">
                  <ExternalLink className="h-4 w-4 shrink-0 text-[#00ff9c]" />
                  <a
                    href={FEST_CONFIG.contact.web}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#fac738]"
                  >
                    {FEST_CONFIG.contact.web}
                  </a>
                </p>
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                target="_blank"
                rel="noreferrer"
                className="cogni-view-brackets inline-flex items-center gap-2 px-5 py-2.5 text-xs"
              >
                <Navigation className="h-4 w-4" />
                <span>Open Campus in Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </EventStyleCardFrame>

          {/* Direct Inquiry Form Wrapped in Cognizance Event Card Frame */}
          <EventStyleCardFrame topTag="ORGANISING DESK" rightTag="CONTACT US">
            <h2 className="font-display text-xl font-bold tracking-wider text-[#eafff6] uppercase transition-colors duration-300 group-hover:text-[#fac738]">
              REACH THE ORGANISING DESK
            </h2>
            <p className="mt-2 text-sm text-[#aebbb5]">
              Questions on school or college team registrations, event details?
              Send a message below.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-[4px] border border-[#00ff9c]/50 bg-[#00ff9c]/10 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#00ff9c]" />
                <h3 className="mt-3 font-display text-lg font-bold tracking-wide text-white uppercase">
                  Inquiry Logged
                </h3>
                <p className="mt-2 text-xs text-[#c7ddd4]">
                  Thank you! Our Christ College Vizhinjam fest coordinators will reply via{" "}
                  {FEST_CONFIG.contact.email}.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 doom-cta px-5 py-2.5 text-xs"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div className="flex items-start gap-2 rounded-[3px] border border-rose-500/45 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{error}</span>
                  </div>
                )}
                <div>
                  <label className="mb-1.5 block font-mono text-xs font-bold tracking-wider text-[#9dffd6] uppercase">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Full name"
                    className="w-full rounded-[3px] border border-[#00ff9c]/25 bg-black/75 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#fac738] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-xs font-bold tracking-wider text-[#9dffd6] uppercase">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@college.edu.in"
                    className="w-full rounded-[3px] border border-[#00ff9c]/25 bg-black/75 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#fac738] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-xs font-bold tracking-wider text-[#9dffd6] uppercase">
                    Message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="How can our team help you?"
                    className="w-full rounded-[3px] border border-[#00ff9c]/25 bg-black/75 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#fac738] focus:outline-none"
                  />
                </div>
                <MagneticButton type="submit" variant="primary" disabled={sending} className="w-full py-3.5">
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {sending ? "Sending..." : "Send Message"}
                </MagneticButton>
              </form>
            )}
          </EventStyleCardFrame>
        </div>
      </main>

      <Footer />
    </div>
  );
}
