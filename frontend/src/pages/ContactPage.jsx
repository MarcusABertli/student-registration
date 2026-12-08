import { useState } from "react";
import { CheckCircle2, Clock, ExternalLink, Mail, MapPin, Navigation, Phone, Send } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import MagneticButton from "../components/MagneticButton";
import { FEST_CONFIG } from "../utils/festConfig";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const mapQuery = encodeURIComponent("Christ College Vizhinjam Thiruvananthapuram Kerala");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitted(true);
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-12 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#b75ff6] uppercase">
            VENUE &amp; HELP DESK • {FEST_CONFIG.collegeShort}
          </p>
          <h1 className="page-metallic-title mt-2">CONTACT</h1>
        </div>

        <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-2">
          {/* Campus Card & Info */}
          <div className="space-y-6 rounded-2xl border border-white/12 bg-black/75 p-6 backdrop-blur-sm sm:p-8">
            <div className="overflow-hidden rounded-xl border border-white/10">
              <img
                src="/images/campus/christ-college-main.jpg"
                alt="Christ College, Vizhinjam Main Campus"
                className="h-56 w-full object-cover"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <img
                src="/images/campus/christ-college-portico.jpg"
                alt="Christ College Entrance Portico"
                className="h-28 w-full rounded-lg border border-white/10 object-cover"
              />
              <img
                src="/images/campus/christ-college-sign.jpg"
                alt="Christ College Vizhinjam Sign"
                className="h-28 w-full rounded-lg border border-white/10 object-cover"
              />
            </div>

            <div className="space-y-3 text-sm text-white/80">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#b75ff6]" />
                <span>{FEST_CONFIG.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#b75ff6]" />
                <a href={`mailto:${FEST_CONFIG.contact.email}`} className="hover:text-[#b75ff6]">
                  {FEST_CONFIG.contact.email}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#fbb144]" />
                <span>{FEST_CONFIG.contact.phone}</span>
              </p>
              <p className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#b75ff6]" />
                <span>{FEST_CONFIG.contact.hours}</span>
              </p>
              <p className="flex items-center gap-3">
                <ExternalLink className="h-4 w-4 shrink-0 text-[#b75ff6]" />
                <a href={FEST_CONFIG.contact.web} target="_blank" rel="noreferrer" className="hover:text-[#b75ff6]">
                  {FEST_CONFIG.contact.web}
                </a>
              </p>
            </div>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded border border-[#b75ff6] bg-[#b75ff6]/15 px-5 py-2.5 font-display text-xs font-bold tracking-wider text-white uppercase transition hover:bg-[#b75ff6] hover:text-black"
            >
              <Navigation className="h-4 w-4" />
              Open Campus in Maps
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Direct Inquiry Form */}
          <div className="rounded-2xl border border-white/12 bg-black/75 p-6 backdrop-blur-sm sm:p-8">
            <h2 className="font-display text-xl font-bold text-white uppercase">
              REACH THE ORGANISING DESK
            </h2>
            <p className="mt-2 text-sm text-white/65">
              Questions on school or college team registrations, event details?
              Send a message below.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-xl border border-emerald-400/50 bg-emerald-500/10 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <h3 className="mt-3 font-display text-lg font-bold text-white">
                  Inquiry Logged
                </h3>
                <p className="mt-2 text-xs text-white/75">
                  Thank you! Our Christ College Vizhinjam fest coordinators will reply via{" "}
                  {FEST_CONFIG.contact.email}.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 event-know-more-btn"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block font-tech text-xs text-white/80 uppercase">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Full name"
                    className="w-full rounded-lg border border-white/15 bg-black/70 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#b75ff6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-tech text-xs text-white/80 uppercase">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@college.edu.in"
                    className="w-full rounded-lg border border-white/15 bg-black/70 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#b75ff6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-tech text-xs text-white/80 uppercase">
                    Message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="How can our team help you?"
                    className="w-full rounded-lg border border-white/15 bg-black/70 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#b75ff6] focus:outline-none"
                  />
                </div>
                <MagneticButton type="submit" variant="primary" className="w-full py-3.5">
                  <Send className="h-4 w-4" />
                  Send Message
                </MagneticButton>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
