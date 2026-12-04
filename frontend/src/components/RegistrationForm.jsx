import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, Send, User, Building2 } from "lucide-react";
import { registerForEvent } from "../api/client";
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
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200">
        Registration for this event is currently closed.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-display text-base font-bold tracking-wider text-white uppercase">
          Player Registration
        </h4>
        <span className="font-mono text-[11px] text-cyan-400 uppercase">
          Instant QR + PDF Pass
        </span>
      </div>

      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-500/50 bg-rose-500/10 p-3.5 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{apiError}</span>
        </div>
      )}

      {/* Full Name */}
      <div>
        <label
          htmlFor="reg-full-name"
          className="mb-1.5 block font-mono text-xs font-semibold text-slate-300 uppercase"
        >
          Full Name *
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="reg-full-name"
            type="text"
            value={form.full_name}
            onChange={handleChange("full_name")}
            placeholder="e.g. Aarav Menon"
            className="w-full rounded-xl border border-white/15 bg-slate-950/80 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
          />
        </div>
        {errors.full_name && (
          <p className="mt-1 text-xs text-rose-400">{errors.full_name}</p>
        )}
      </div>

      {/* Department */}
      <div>
        <label
          htmlFor="reg-department"
          className="mb-1.5 block font-mono text-xs font-semibold text-slate-300 uppercase"
        >
          Department *
        </label>
        <div className="relative">
          <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="reg-department"
            type="text"
            value={form.department}
            onChange={handleChange("department")}
            placeholder="e.g. BCA / BSc Computer Science / BTech IT"
            className="w-full rounded-xl border border-white/15 bg-slate-950/80 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
          />
        </div>
        {errors.department && (
          <p className="mt-1 text-xs text-rose-400">{errors.department}</p>
        )}
      </div>

      {/* Email Address */}
      <div>
        <label
          htmlFor="reg-email"
          className="mb-1.5 block font-mono text-xs font-semibold text-slate-300 uppercase"
        >
          Email Address *
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="reg-email"
            type="email"
            value={form.email}
            onChange={handleChange("email")}
            placeholder="student@college.edu"
            className="w-full rounded-xl border border-white/15 bg-slate-950/80 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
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
            Minting Digital Ticket...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Register &amp; Generate Pass
          </>
        )}
      </MagneticButton>

      <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
        Your event-specific QR pass &amp; PDF ticket will also be emailed automatically.
      </p>
    </form>
  );
}
