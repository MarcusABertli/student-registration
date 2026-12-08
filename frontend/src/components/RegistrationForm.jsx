import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  FileUp,
  Loader2,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { registerForEvent, resolveBackendAssetUrl } from "../api/client";
import { useAuth } from "../context/AuthContext";

function createBlankMember() {
  return { name: "", class_course_dept: "", semester: "" };
}

export default function RegistrationForm({ event, onSuccess, prefillEmail = "" }) {
  const {
    participant,
    isParticipantAuthenticated,
    registeredEventIds,
    openHeroAuthModal,
    markEventRegistered,
    visibilityConfig,
  } = useAuth();

  const fc = useMemo(
    () => (event?.form_config && typeof event.form_config === "object" ? event.form_config : {}),
    [event]
  );

  const regMode = String(event?.registration_mode || "TEAM").toUpperCase();
  const minTeam = Math.max(Number(event?.min_team_size || 1), 1);
  const maxTeam = Math.max(Number(event?.max_team_size || minTeam), minTeam);
  const isFixedTeam = Boolean(event?.is_fixed_team_size);
  const isCollegeContext =
    participant?.category === "COLLEGE" || Number(event?.day) === 2;

  const isAlreadyRegistered =
    Boolean(event?.id) && registeredEventIds.includes(Number(event.id));

  const [participationType, setParticipationType] = useState(
    regMode === "TEAM" ? "TEAM" : "SOLO"
  );
  const [teamSize, setTeamSize] = useState(
    regMode === "TEAM" ? minTeam : 1
  );
  const [teamName, setTeamName] = useState("");
  const [altContact, setAltContact] = useState("");
  const [members, setMembers] = useState([]);
  const [transactionId, setTransactionId] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState(null);
  const [idCardFiles, setIdCardFiles] = useState([]);
  const [acceptedRules, setAcceptedRules] = useState(!fc.require_declaration);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const mode = String(event?.registration_mode || "TEAM").toUpperCase();
    const minT = Math.max(Number(event?.min_team_size || 1), 1);
    setParticipationType(mode === "TEAM" ? "TEAM" : "SOLO");
    setTeamSize(mode === "TEAM" ? minT : 1);
    setTeamName("");
    setAltContact("");
    setTransactionId("");
    setPaymentScreenshot(null);
    setIdCardFiles([]);
    setAcceptedRules(!(event?.form_config?.require_declaration));
    setError("");
  }, [event?.id, event?.registration_mode, event?.min_team_size, event?.form_config?.require_declaration]);

  const effectiveSize = useMemo(() => {
    if (regMode === "SOLO") return 1;
    if (regMode === "DUAL" && participationType === "SOLO") return 1;
    return Math.min(Math.max(Number(teamSize) || minTeam, minTeam), maxTeam);
  }, [regMode, participationType, teamSize, minTeam, maxTeam]);

  const additionalCount = Math.max(effectiveSize - 1, 0);

  useEffect(() => {
    setMembers((prev) => {
      if (prev.length === additionalCount) return prev;
      const next = [...prev];
      while (next.length < additionalCount) next.push(createBlankMember());
      return next.slice(0, additionalCount);
    });
  }, [additionalCount]);

  if (!event) return null;

  if (regMode === "NONE" || event.is_registration_open === false) {
    return (
      <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-5 text-sm text-amber-200">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div>
            <p className="font-display text-sm font-bold text-amber-100 uppercase">
              Direct Online Registration Closed / Selected Only
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-100/85">
              {event.no_registration_message ||
                "Registration for this event is handled directly by organizers or closed online."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Enforce Verified Participant Session (never ask logged-in user to re-type profile!)
  if (!isParticipantAuthenticated || !participant) {
    return (
      <div className="space-y-4 rounded-xl border border-[#b75ff6]/45 bg-[#120b1c]/90 p-5 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-[#fbb144]" />
        <div>
          <h4 className="font-display text-base font-bold text-white uppercase">
            Verify Your Participant Account First
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-white/75">
            Sign in once with your School / College profile (Email or Google). Your details
            will be attached automatically to every competition you join—no re-typing needed.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openHeroAuthModal({ mode: "register" })}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8b2fd6] px-6 py-2.5 font-display text-xs font-bold tracking-widest text-white uppercase shadow-[0_0_24px_rgba(139,47,214,0.45)] hover:bg-[#a148ec]"
        >
          <span>Register / Verify Participant Profile</span>
        </button>
      </div>
    );
  }

  if (isAlreadyRegistered) {
    return (
      <div className="space-y-3 rounded-xl border border-emerald-400/45 bg-emerald-500/15 p-5 text-center">
        <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-300" />
        <h4 className="font-display text-base font-bold text-white uppercase">
          Already Registered for {event.title || event.event_name}
        </h4>
        <p className="text-xs text-emerald-100/85">
          Your verified email (<strong>{participant.email}</strong>) already has an active pass for this event.
        </p>
      </div>
    );
  }

  const qrImageSrc = resolveBackendAssetUrl(
    event.effective_payment_qr_url ||
      visibilityConfig?.default_payment_qr_url ||
      "/images/fest/payment-qr.jpg"
  );
  const upiId = event.upi_id || visibilityConfig?.default_upi_id || "shynialbert-1@okaxis";
  const upiName = event.upi_name || visibilityConfig?.default_upi_name || "Shyni Viju";

  const showPaymentSection =
    Boolean(fc.show_payment_qr) ||
    Boolean(fc.payment_required) ||
    Boolean(fc.show_payment_fields);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleMemberChange = (idx, key, val) => {
    setMembers((prev) => prev.map((m, i) => (i === idx ? { ...m, [key]: val } : m)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (event.isOfflineFallback) {
      setError("Connect to Django backend server before submitting registration.");
      return;
    }

    const isTeamSubmission = regMode === "TEAM" || (regMode === "DUAL" && participationType === "TEAM");

    if (fc.show_team_name && isTeamSubmission && !teamName.trim()) {
      setError("Please enter your Team Name.");
      return;
    }

    if (fc.show_alt_contact) {
      const digits = altContact.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 15) {
        setError("Please enter a valid 10–15 digit Alternative Contact number.");
        return;
      }
    }

    if (additionalCount > 0) {
      for (let i = 0; i < additionalCount; i += 1) {
        const mem = members[i] || {};
        if (!mem.name?.trim()) {
          setError(`Please enter Name for Team Member #${i + 2}.`);
          return;
        }
        if (fc.per_participant_details) {
          if (!mem.class_course_dept?.trim()) {
            setError(`Please enter Class / Course / Department for Player #${i + 2}.`);
            return;
          }
          if (isCollegeContext && fc.show_semester && !mem.semester?.trim()) {
            setError(`Please enter Semester for Player #${i + 2}.`);
            return;
          }
        }
      }
    }

    if (fc.payment_required) {
      if (!paymentScreenshot) {
        setError("Please upload your Payment Screenshot.");
        return;
      }
      if (!transactionId.trim()) {
        setError("Please enter the UPI / Bank Transaction ID.");
        return;
      }
    }

    if (fc.show_id_upload && idCardFiles.length === 0) {
      setError(fc.id_upload_label || "Please upload your required Student ID Card.");
      return;
    }

    if (fc.require_declaration && !acceptedRules) {
      setError("Please accept the event declaration before submitting.");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("event", String(event.id));
      fd.append("participation_type", isTeamSubmission ? "TEAM" : "SOLO");
      fd.append("team_size", String(effectiveSize));
      if (teamName.trim()) fd.append("team_name", teamName.trim());
      if (altContact.trim()) fd.append("alternative_contact", altContact.trim());
      fd.append(
        "participants_data",
        JSON.stringify(
          members.slice(0, additionalCount).map((m) => ({
            name: m.name.trim(),
            class_course_dept: (m.class_course_dept || "").trim(),
            semester: (m.semester || "").trim(),
          }))
        )
      );
      if (transactionId.trim()) fd.append("transaction_id", transactionId.trim());
      if (paymentScreenshot) fd.append("payment_screenshot", paymentScreenshot);
      idCardFiles.forEach((f) => fd.append("id_cards", f));
      fd.append("accepted_rules", acceptedRules ? "true" : "false");

      const data = await registerForEvent(fd);
      markEventRegistered(event.id);
      onSuccess?.({
        ticket: data,
        email_sent: data.email_sent,
        email_mode: data.email_mode,
        email_message: data.email_message,
      });
    } catch (err) {
      const apiErr = err.response?.data;
      let message = "Registration failed. Please verify all inputs.";
      if (typeof apiErr === "string") {
        message = apiErr;
      } else if (apiErr?.detail) {
        message = Array.isArray(apiErr.detail) ? apiErr.detail[0] : apiErr.detail;
      } else if (apiErr && typeof apiErr === "object") {
        message = Object.values(apiErr)
          .flat()
          .map((v) => String(v))
          .join(" ");
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Verified Participant Profile Auto-Linked Banner (No re-entry of common fields) */}
      <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-tech text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
            <UserCheck className="h-3.5 w-3.5" />
            Verified Profile Auto-Attached
          </span>
          <span className="rounded border border-white/15 bg-black/50 px-2 py-0.5 font-tech text-[10px] text-white/80 uppercase">
            {participant.category}
          </span>
        </div>
        <p className="mt-1 text-xs font-semibold text-white">
          {participant.full_name} • {participant.email} • {participant.whatsapp_number}
        </p>
        <p className="mt-0.5 text-[11px] text-white/75">
          {participant.institution_name} — {participant.class_course_dept}
          {participant.semester ? ` (Sem ${participant.semester})` : ""}
        </p>
      </div>

      {fc.form_notice && (
        <div className="rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3.5 py-2 text-xs text-cyan-200">
          {fc.form_notice}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-500/45 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* DUAL Participation Switcher (Individual vs Group/Team) */}
      {regMode === "DUAL" && (
        <div>
          <label className="mb-1.5 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
            Participation Mode *
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { value: "SOLO", label: fc.solo_participant_label || "Individual" },
              { value: "TEAM", label: `Team (${minTeam}–${maxTeam})` },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setParticipationType(opt.value);
                  setTeamSize(opt.value === "SOLO" ? 1 : minTeam);
                }}
                className={`rounded-lg border py-2 font-display text-xs font-bold uppercase transition ${
                  participationType === opt.value
                    ? "border-[#b75ff6] bg-[#8b2fd6]/30 text-white"
                    : "border-white/15 bg-black/50 text-white/70 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Team Name / Size / Members (Only when Multi-Member or Team Mode) */}
      {(regMode === "TEAM" || (regMode === "DUAL" && participationType === "TEAM")) && (
        <div className="space-y-3 rounded-xl border border-white/12 bg-black/45 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-tech text-xs font-bold tracking-wider text-[#fbb144] uppercase">
              <Users className="h-4 w-4" />
              Team Entry Details
            </span>
            <span className="font-tech text-[11px] text-white/70">
              {isFixedTeam ? `Fixed Size: ${minTeam} Members` : `${minTeam}–${maxTeam} Members`}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {fc.show_team_name && (
              <div>
                <label className="mb-1 block font-tech text-[10px] font-bold tracking-wider text-white/75 uppercase">
                  Team Name *
                </label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Enter official team name"
                  className="w-full rounded-lg border border-white/15 bg-black/70 px-3 py-2 text-xs text-white outline-none focus:border-[#b75ff6]"
                />
              </div>
            )}

            {fc.show_alt_contact && (
              <div>
                <label className="mb-1 block font-tech text-[10px] font-bold tracking-wider text-white/75 uppercase">
                  Alternative Contact *
                </label>
                <input
                  type="tel"
                  required
                  value={altContact}
                  onChange={(e) => setAltContact(e.target.value)}
                  placeholder="Emergency / Vice-Captain phone"
                  className="w-full rounded-lg border border-white/15 bg-black/70 px-3 py-2 text-xs text-white outline-none focus:border-[#b75ff6]"
                />
              </div>
            )}

            {!isFixedTeam && (
              <div>
                <label className="mb-1 block font-tech text-[10px] font-bold tracking-wider text-white/75 uppercase">
                  Number of Participants *
                </label>
                <select
                  value={teamSize}
                  onChange={(e) => setTeamSize(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/15 bg-black/70 px-3 py-2 text-xs text-white outline-none focus:border-[#b75ff6]"
                >
                  {Array.from(
                    { length: Math.max(maxTeam - minTeam + 1, 1) },
                    (_, i) => minTeam + i
                  ).map((n) => (
                    <option key={n} value={n}>
                      {n} Members (You + {n - 1} Teammate{n - 1 === 1 ? "" : "s"})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Teammates 2..N */}
          {additionalCount > 0 && (
            <div className="space-y-2.5 pt-1">
              <p className="font-tech text-[10px] font-bold tracking-wider text-[#ebddf7]/80 uppercase">
                Additional Teammates ({additionalCount}) — Member #1 is {participant.full_name}
              </p>
              {members.slice(0, additionalCount).map((m, idx) => (
                <div
                  key={idx}
                  className="grid gap-2 rounded-lg border border-white/10 bg-black/55 p-2.5 sm:grid-cols-3"
                >
                  <input
                    type="text"
                    required
                    value={m.name}
                    onChange={(e) => handleMemberChange(idx, "name", e.target.value)}
                    placeholder={`Participant #${idx + 2} Full Name *`}
                    className={`rounded border border-white/15 bg-black px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#b75ff6] ${
                      fc.per_participant_details ? "" : "sm:col-span-3"
                    }`}
                  />
                  {fc.per_participant_details && (
                    <>
                      <input
                        type="text"
                        required
                        value={m.class_course_dept}
                        onChange={(e) =>
                          handleMemberChange(idx, "class_course_dept", e.target.value)
                        }
                        placeholder={isCollegeContext ? "Course / Dept *" : "Class *"}
                        className="rounded border border-white/15 bg-black px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#b75ff6]"
                      />
                      {isCollegeContext && fc.show_semester && (
                        <input
                          type="text"
                          required
                          value={m.semester}
                          onChange={(e) => handleMemberChange(idx, "semester", e.target.value)}
                          placeholder="Semester *"
                          className="rounded border border-white/15 bg-black px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#b75ff6]"
                        />
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Payment QR + Screenshot Upload + Transaction ID */}
      {showPaymentSection && (
        <div className="space-y-3 rounded-xl border border-[#fbb144]/35 bg-[#120d06]/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-tech text-xs font-bold tracking-wider text-[#fbb144] uppercase">
              <QrCode className="h-4 w-4" />
              UPI Payment &amp; Verification
            </span>
            {fc.payment_required ? (
              <span className="rounded bg-[#fbb144]/15 px-2 py-0.5 font-tech text-[10px] font-bold text-[#ffe39b]">
                REQUIRED
              </span>
            ) : (
              <span className="rounded bg-white/10 px-2 py-0.5 font-tech text-[10px] text-white/75">
                IF APPLICABLE
              </span>
            )}
          </div>

          {fc.show_payment_qr && (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-white/10 bg-black/55 p-3 sm:flex-row">
              <div className="h-32 w-32 shrink-0 overflow-hidden rounded-lg border border-white/20 bg-white p-1.5">
                <img
                  src={qrImageSrc}
                  alt={`UPI QR for ${upiName}`}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="space-y-1.5 text-center sm:text-left">
                <p className="font-display text-xs font-bold text-white uppercase">
                  Scan to Pay with any UPI App
                </p>
                <p className="text-xs text-white/80">
                  Payee: <strong className="text-[#fbb144]">{upiName}</strong>
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <code className="rounded border border-white/15 bg-black px-2 py-1 text-xs text-emerald-300">
                    {upiId}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="inline-flex items-center gap-1 rounded border border-white/20 px-2 py-1 text-[10px] text-white/80 hover:border-[#fbb144]"
                  >
                    {copiedUpi ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
                    {copiedUpi ? "Copied" : "Copy UPI"}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-tech text-[10px] font-bold tracking-wider text-white/75 uppercase">
                Upload Payment Screenshot {fc.payment_required ? "*" : "(Optional)"}
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/25 bg-black/60 px-3 py-2 text-xs text-white/80 hover:border-[#b75ff6]">
                <FileUp className="h-4 w-4 shrink-0 text-[#b75ff6]" />
                <span className="truncate">
                  {paymentScreenshot ? paymentScreenshot.name : "Choose PNG / JPG / PDF"}
                </span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  className="hidden"
                  onChange={(e) => setPaymentScreenshot(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div>
              <label className="mb-1 block font-tech text-[10px] font-bold tracking-wider text-white/75 uppercase">
                UPI Transaction ID {fc.payment_required ? "*" : "(If Applicable)"}
              </label>
              <input
                type="text"
                required={Boolean(fc.payment_required)}
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="e.g., 432198765432"
                className="w-full rounded-lg border border-white/15 bg-black/70 px-3 py-2 text-xs text-white outline-none focus:border-[#b75ff6]"
              />
            </div>
          </div>
        </div>
      )}

      {/* ID Card / Authorisation Upload */}
      {fc.show_id_upload && (
        <div>
          <label className="mb-1 block font-tech text-[10px] font-bold tracking-wider text-white/75 uppercase">
            {fc.id_upload_label || "Upload Student ID Card"} *
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/25 bg-black/60 px-3.5 py-2.5 text-xs text-white/80 hover:border-[#b75ff6]">
            <FileUp className="h-4 w-4 shrink-0 text-[#fbb144]" />
            <span className="truncate">
              {idCardFiles.length > 0
                ? `${idCardFiles.length} file(s): ${idCardFiles.map((f) => f.name).join(", ")}`
                : fc.id_upload_multiple
                ? "Select one or multiple ID Card files (JPG/PNG/PDF)"
                : "Select ID Card (JPG/PNG/PDF)"}
            </span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              multiple={Boolean(fc.id_upload_multiple)}
              className="hidden"
              onChange={(e) => setIdCardFiles(Array.from(e.target.files || []))}
            />
          </label>
        </div>
      )}

      {/* Official Declaration Checkbox (Football etc.) */}
      {fc.require_declaration && (
        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-white/15 bg-black/45 p-3 text-xs text-white/85">
          <input
            type="checkbox"
            checked={acceptedRules}
            onChange={(e) => setAcceptedRules(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded accent-[#b75ff6]"
          />
          <span className="leading-relaxed">
            {fc.declaration_text ||
              "I confirm all provided details are authentic and agree to abide by VIBRANZA 2027 rules."}
          </span>
        </label>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#8b2fd6] py-3 font-display text-xs font-bold tracking-[0.18em] text-white uppercase shadow-[0_0_24px_rgba(139,47,214,0.45)] transition hover:bg-[#9f46ea] disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Submitting Registration...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>Confirm Registration &amp; Mint Pass</span>
          </>
        )}
      </button>
    </form>
  );
}
