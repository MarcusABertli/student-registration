import { useState } from "react";
import { AlertCircle, Building2, CheckCircle2, Loader2, Mail, Send, User } from "lucide-react";
import { registerForEvent } from "../api/client";
import { formatEventFee } from "../data/eventsData";
import MagneticButton from "./MagneticButton";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegistrationForm({ event, onSuccess }) {
  const [form, setForm] = useState({
    full_name: "",
    department: "",
    email: "",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.full_name.trim() || form.full_name.trim().length < 2) {
      next.full_name = "Full name is required (at least 2 characters).";
    }
    if (!form.department.trim() || form.department.trim().length < 2) {
      next.department = "Department is required.";
    }
    if (!form.email.trim()) {
      next.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    if (apiError) setApiError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (event?.isOfflineFallback) {
      setApiError("Live registration requires the Django API server to be running.");
      return;
    }
    if (!validate()) return;

    setSubmitting(true);
    setApiError("");
    try {
      const response = await registerForEvent({
        full_name: form.full_name.trim(),
        department: form.department.trim(),
        email: form.email.trim().toLowerCase(),
        event: event.id,
      });
      onSuccess?.(response);
    } catch (err) {
      const data = err.response?.data;
      if (data?.non_field_errors?.[0]) {
        setApiError(data.non_field_errors[0]);
      } else if (data?.email?.[0]) {
        setApiError(data.email[0]);
      } else if (data?.event?.[0]) {
        setApiError(data.event[0]);
      } else if (data?.detail) {
        setApiError(data.detail);
      } else {
        setApiError("Unable to complete registration. Check backend connection and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!event.is_registration_open) {
    return (
      <div className="rounded-xl border border-[#fbb144]/40 bg-[#fbb144]/10 p-5 text-sm text-[#fbb144]">
        Registration for this event is currently closed.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-display text-base font-bold tracking-wider text-white uppercase">
          Slot Registration
        </h4>
        <span className="font-tech text-[11px] font-semibold text-[#b75ff6] uppercase">
          Instant QR + PDF Pass
        </span>
      </div>

      {(event?.registration_fee !== null && event?.registration_fee !== undefined) || event?.team_size ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-[11px]">
          {event?.registration_fee !== null && event?.registration_fee !== undefined && (
            <span className="font-tech font-bold text-[#fbb144] uppercase">
              Fee: {formatEventFee(event)}
              {event.fee_note ? ` • Provisional` : ""}
            </span>
          )}
          {event?.team_size && (
            <span className="font-tech text-white/75">Team: {event.team_size}</span>
          )}
        </div>
      ) : null}

      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-rose-500/50 bg-rose-500/10 p-3.5 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{apiError}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="reg-full-name"
          className="mb-1.5 block font-tech text-xs font-semibold text-white/80 uppercase"
        >
          Full Name *
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
          <input
            id="reg-full-name"
            type="text"
            value={form.full_name}
            onChange={handleChange("full_name")}
            placeholder="e.g. Aarav Menon"
            className="w-full rounded-lg border border-white/15 bg-black/70 py-3 pl-10 pr-4 text-sm text-white placeholder:text-white/35 focus:border-[#b75ff6] focus:outline-none focus:ring-1 focus:ring-[#b75ff6]/50"
          />
        </div>
        {errors.full_name && <p className="mt-1 text-xs text-rose-400">{errors.full_name}</p>}
      </div>

      <div>
        <label
          htmlFor="reg-department"
          className="mb-1.5 block font-tech text-xs font-semibold text-white/80 uppercase"
        >
          Department / School / College *
        </label>
        <div className="relative">
          <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
          <input
            id="reg-department"
            type="text"
            value={form.department}
            onChange={handleChange("department")}
            placeholder="e.g. Class XII / BSc CS • School or College Name"
            className="w-full rounded-lg border border-white/15 bg-black/70 py-3 pl-10 pr-4 text-sm text-white placeholder:text-white/35 focus:border-[#b75ff6] focus:outline-none focus:ring-1 focus:ring-[#b75ff6]/50"
          />
        </div>
        {errors.department && <p className="mt-1 text-xs text-rose-400">{errors.department}</p>}
      </div>

      <div>
        <label
          htmlFor="reg-email"
          className="mb-1.5 block font-tech text-xs font-semibold text-white/80 uppercase"
        >
          Email Address *
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
          <input
            id="reg-email"
            type="email"
            value={form.email}
            onChange={handleChange("email")}
            placeholder="student@christcollege.edu.in"
            className="w-full rounded-lg border border-white/15 bg-black/70 py-3 pl-10 pr-4 text-sm text-white placeholder:text-white/35 focus:border-[#b75ff6] focus:outline-none focus:ring-1 focus:ring-[#b75ff6]/50"
          />
        </div>
        {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
      </div>

      <MagneticButton
        type="submit"
        variant="primary"
        disabled={submitting}
        className="w-full py-3.5"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Generating Pass...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Register &amp; Get QR Pass
          </>
        )}
      </MagneticButton>

      <p className="flex items-center gap-1.5 text-[11px] text-white/60">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
        Event-specific QR code &amp; PDF pass are generated immediately upon confirmation.
      </p>
    </form>
  );
}
