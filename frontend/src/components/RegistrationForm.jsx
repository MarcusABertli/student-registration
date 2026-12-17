import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  FileUp,
  Loader2,
  LogOut,
  QrCode,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { registerForEvent } from "../api/client";
import { useAuth } from "../context/AuthContext";
import {
  COLLEGE_SEMESTER_OPTIONS,
  getEventAudienceMode,
  isDayOneFreeEvent,
  isParticipantEligibleForEvent,
  SCHOOL_CLASS_OPTIONS,
} from "../utils/registrationOptions";

function createBlankMember() {
  return { name: "", class_course_dept: "", semester: "" };
}

export default function RegistrationForm({ event, onSuccess }) {
  const {
    participant,
    isParticipantAuthenticated,
    registeredEventIds,
    completeHeroAuth,
    markEventRegistered,
    logout,
    visibilityConfig,
  } = useAuth();

  const fc = useMemo(
    () => (event?.form_config && typeof event.form_config === "object" ? event.form_config : {}),
    [event]
  );

  const audienceMode = useMemo(() => getEventAudienceMode(event), [event]);
  const isEligible = isParticipantEligibleForEvent(participant, event);

  const effectiveCategory =
    participant?.category === "SCHOOL" || participant?.category === "COLLEGE"
      ? participant.category
      : audienceMode === "SCHOOL"
      ? "SCHOOL"
      : "COLLEGE";

  const isSchoolContext = effectiveCategory === "SCHOOL";
  const isCollegeContext = !isSchoolContext;
  const isDayOneFree = isDayOneFreeEvent(event);

  const regMode = String(event?.registration_mode || "TEAM").toUpperCase();
  const minTeam = Math.max(Number(event?.min_team_size || 1), 1);
  const maxTeam = Math.max(Number(event?.max_team_size || minTeam), minTeam);
  const isFixedTeam = Boolean(event?.is_fixed_team_size);

  const isAlreadyRegistered =
    Boolean(event?.id) && registeredEventIds.includes(Number(event.id));

  // Unified participant & event state
  const [fullName, setFullName] = useState(() => participant?.full_name || "");
  const [whatsappNumber, setWhatsappNumber] = useState(() => participant?.whatsapp_number || "");
  const [institutionName, setInstitutionName] = useState(() =>
    isSchoolContext
      ? participant?.school_name || ""
      : participant?.college_name || ""
  );
  const [classCourseDept, setClassCourseDept] = useState(() =>
    isSchoolContext
      ? participant?.student_class || ""
      : participant?.department || ""
  );
  const [semester, setSemester] = useState(() =>
    isCollegeContext ? participant?.semester || "" : ""
  );

  const [participationType, setParticipationType] = useState(
    regMode === "TEAM" ? "TEAM" : "SOLO"
  );
  const [teamSize, setTeamSize] = useState(regMode === "TEAM" ? minTeam : 1);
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

  // Sync appropriate School/College stored values whenever chosen event or signed-in participant changes
  useEffect(() => {
    if (!participant) return;
    setFullName(participant.full_name || "");
    setWhatsappNumber((prev) => prev || participant.whatsapp_number || "");
  }, [participant]);

  useEffect(() => {
    if (isSchoolContext) {
      setInstitutionName((prev) => {
        if (!participant) return prev;
        const savedCollege = participant.college_name || "";
        if (!prev || (savedCollege && prev === savedCollege && !participant.school_name)) {
          return participant.school_name || "";
        }
        return prev;
      });
      setClassCourseDept((prev) => {
        if (SCHOOL_CLASS_OPTIONS.includes(prev)) return prev;
        if (participant?.student_class) return participant.student_class;
        return "";
      });
      setSemester("");
    } else {
      setInstitutionName((prev) => {
        if (!participant) return prev;
        const savedSchool = participant.school_name || "";
        if (!prev || (savedSchool && prev === savedSchool && !participant.college_name)) {
          return participant.college_name || "";
        }
        return prev;
      });
      setClassCourseDept((prev) => {
        if (SCHOOL_CLASS_OPTIONS.includes(prev)) {
          return participant?.department || "";
        }
        return prev || participant?.department || "";
      });
      setSemester((prev) => prev || participant?.semester || "");
    }
  }, [isSchoolContext, participant]);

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
    setAcceptedRules(!event?.form_config?.require_declaration);
    setError("");
  }, [
    event?.id,
    event?.registration_mode,
    event?.min_team_size,
    event?.form_config?.require_declaration,
  ]);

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

  if (event.is_spot_registration_only) {
    return (
      <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-5 text-sm text-amber-100">
        <div className="flex items-start gap-3">
          <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div>
            <p className="font-display text-sm font-bold text-amber-100 uppercase">
              On-Spot Registration Only — No Online Registration Needed
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-100/85">
              {event.no_registration_message ||
                "Online registration is not required for this event. Participants can register directly on the spot at the event venue desk."}
            </p>
          </div>
        </div>
      </div>
    );
  }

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

  if (participant && !isEligible) {
    const isCollegeOnSchool =
      String(participant.category || "").toUpperCase() === "COLLEGE" &&
      audienceMode === "SCHOOL";
    return (
      <div className="space-y-3 rounded-xl border border-rose-500/45 bg-rose-500/12 p-5 text-xs text-rose-100">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
          <div className="space-y-1.5">
            <p className="font-display text-sm font-bold text-white uppercase">
              {isCollegeOnSchool
                ? "College Students Cannot Register For School Events"
                : "School Students Cannot Register For College Events"}
            </p>
            <p className="leading-relaxed text-rose-100/85">
              Your account ({participant.email}) is registered as a{" "}
              <strong>{participant.category === "SCHOOL" ? "School" : "College"} Student</strong>.{" "}
              <strong>{event.title || event.event_name}</strong> is exclusively open to{" "}
              {audienceMode === "SCHOOL" ? "School" : "College"} participants.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded border border-white/20 bg-black/55 px-3 py-1.5 font-tech text-[10px] font-bold text-white/85 uppercase transition hover:border-[#00ff9c] hover:text-[#9dffd6]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out & Switch Account</span>
          </button>
        </div>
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
          Your Google account (<strong>{participant?.email}</strong>) already has an active pass for this event.
        </p>
      </div>
    );
  }

  const qrImageSrc = "/images/fest/payment-qr.png";
  const upiId = event.upi_id || visibilityConfig?.default_upi_id || "christcollege48qr@fbl";
  const upiName = event.upi_name || visibilityConfig?.default_upi_name || "Christ College";

  const showPaymentQr =
    !isDayOneFree &&
    (fc.show_payment_qr !== undefined
      ? Boolean(fc.show_payment_qr)
      : Boolean(fc.payment_required || Number(event?.registration_fee || 0) > 0));

  const showPaymentSection =
    !isDayOneFree &&
    (showPaymentQr ||
      Boolean(fc.payment_required) ||
      Boolean(fc.show_payment_fields) ||
      Number(event?.registration_fee || 0) > 0);

  const showClassDept = fc.show_class_course !== false;
  const hasProfileIdCard = Boolean(participant?.id_card_url);
  const requireIdUpload = fc.show_id_upload !== false && !hasProfileIdCard;
  const idFieldLabel =
    fc.id_upload_label && !/school\s*\/\s*college/i.test(fc.id_upload_label)
      ? fc.id_upload_label
      : isSchoolContext
      ? "Upload School ID Card"
      : "Upload College ID Card";

  const classOptions =
    classCourseDept && !SCHOOL_CLASS_OPTIONS.includes(classCourseDept)
      ? [classCourseDept, ...SCHOOL_CLASS_OPTIONS]
      : SCHOOL_CLASS_OPTIONS;

  const semesterOptions =
    semester && !COLLEGE_SEMESTER_OPTIONS.includes(semester)
      ? [semester, ...COLLEGE_SEMESTER_OPTIONS]
      : COLLEGE_SEMESTER_OPTIONS;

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

    if (participant && !isEligible) {
      setError(
        participant.category === "COLLEGE"
          ? "College students cannot register for School-level events."
          : "School students cannot register for College-level events."
      );
      return;
    }

    if (!fullName.trim()) {
      setError("Participant profile name is missing. Please sign in again.");
      return;
    }

    const waDigits = whatsappNumber.replace(/\D/g, "");
    if (waDigits.length < 10 || waDigits.length > 15) {
      setError("Please enter a valid 10–15 digit WhatsApp Number.");
      return;
    }

    if (requireIdUpload && idCardFiles.length === 0) {
      setError(`Please upload your ${isSchoolContext ? "School ID Card" : "College ID Card"}.`);
      return;
    }

    const isTeamSubmission =
      regMode === "TEAM" || (regMode === "DUAL" && participationType === "TEAM");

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
            setError(
              isSchoolContext
                ? `Please select Class for Player #${i + 2}.`
                : `Please enter Course / Department for Player #${i + 2}.`
            );
            return;
          }
          if (isCollegeContext && fc.show_semester && !mem.semester?.trim()) {
            setError(`Please select Year for Player #${i + 2}.`);
            return;
          }
        }
      }
    }

    if (!isDayOneFree && fc.payment_required) {
      if (!paymentScreenshot) {
        setError("Please upload your Payment Screenshot.");
        return;
      }
      if (!transactionId.trim()) {
        setError("Please enter the UPI / Bank Transaction ID.");
        return;
      }
    }

    if (fc.require_declaration && !acceptedRules) {
      setError("Please accept the event declaration before submitting.");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("event", String(event.id));
      fd.append("category", effectiveCategory);
      fd.append("leader_name", fullName.trim());
      fd.append("leader_whatsapp", whatsappNumber.trim());
      fd.append("institution_name", institutionName.trim());
      fd.append("class_course_dept", classCourseDept.trim());
      fd.append("semester", isSchoolContext ? "" : semester.trim());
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
            semester: isSchoolContext ? "" : (m.semester || "").trim(),
          }))
        )
      );
      if (!isDayOneFree) {
        if (transactionId.trim()) fd.append("transaction_id", transactionId.trim());
        if (paymentScreenshot) fd.append("payment_screenshot", paymentScreenshot);
      }
      idCardFiles.forEach((f) => fd.append("id_cards", f));
      fd.append("accepted_rules", acceptedRules ? "true" : "false");

      const data = await registerForEvent(fd);
      if (data?.participant) {
        completeHeroAuth({ participant: data.participant });
      }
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
      } else if (err.message) {
        message = err.message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Verified Google Account Banner (shown once signed in) */}
      {isParticipantAuthenticated && participant && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-400/40 bg-emerald-500/12 px-3.5 py-2.5">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 font-tech text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
              <UserCheck className="h-3.5 w-3.5 shrink-0" />
              Google Verified
            </span>
            <p className="truncate text-xs font-medium text-white">
              {participant.email}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-black/55 px-2.5 py-1 font-tech text-[10px] font-semibold text-white/75 uppercase transition hover:border-rose-400/60 hover:text-rose-200"
          >
            <LogOut className="h-3 w-3" />
            <span>Sign out</span>
          </button>
        </div>
      )}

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

      {/* Read-only Verified Student Profile Summary (details & ID collected on registration) */}
      <div className="space-y-2.5 rounded-xl border border-white/12 bg-black/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-tech text-[11px] font-bold tracking-wider text-[#00ff9c] uppercase">
            {isSchoolContext ? "Verified School Profile" : "Verified College Profile"}
          </span>
          <div className="flex items-center gap-1.5">
            {hasProfileIdCard && (
              <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-tech text-[10px] font-bold text-emerald-200 uppercase">
                ID Card Verified ✓
              </span>
            )}
            <span className="rounded border border-[#00ff9c]/30 bg-[#00ff9c]/10 px-2 py-0.5 font-tech text-[10px] font-bold text-[#9dffd6] uppercase">
              {isSchoolContext ? "School Student" : "College Student"}
            </span>
          </div>
        </div>

        <div className="grid gap-2 text-xs text-white/85 sm:grid-cols-2">
          <div>
            <span className="block font-tech text-[10px] text-white/55 uppercase">Name</span>
            <span className="font-medium text-white">{fullName || participant?.full_name}</span>
          </div>
          <div>
            <span className="block font-tech text-[10px] text-white/55 uppercase">WhatsApp</span>
            <span className="font-medium text-white">
              {whatsappNumber || participant?.whatsapp_number || "—"}
            </span>
          </div>
          <div>
            <span className="block font-tech text-[10px] text-white/55 uppercase">
              {isSchoolContext ? "School" : "College"}
            </span>
            <span className="font-medium text-white">
              {institutionName || participant?.institution_name || "—"}
            </span>
          </div>
          {showClassDept && (
            <div>
              <span className="block font-tech text-[10px] text-white/55 uppercase">
                {isSchoolContext ? "Class" : "Course & Year"}
              </span>
              <span className="font-medium text-white">
                {isSchoolContext
                  ? classCourseDept || participant?.student_class || "—"
                  : [classCourseDept || participant?.department, semester || participant?.semester]
                      .filter(Boolean)
                      .join(" • ") || "—"}
              </span>
            </div>
          )}
        </div>

        {/* Fallback ID Card Upload only if this legacy account has no ID on file */}
        {requireIdUpload && (
          <div className="pt-1">
            <label className="mb-1 block font-tech text-[10px] font-bold tracking-wider text-white/75 uppercase">
              {idFieldLabel} *
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/25 bg-black/65 px-3.5 py-2.5 text-xs text-white/80 hover:border-[#00ff9c]">
              <FileUp className="h-4 w-4 shrink-0 text-[#00ff9c]" />
              <span className="truncate">
                {idCardFiles.length > 0
                  ? `${idCardFiles.length} file(s): ${idCardFiles.map((f) => f.name).join(", ")}`
                  : `Upload ${isSchoolContext ? "School" : "College"} ID Card (JPG/PNG/PDF)`}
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
      </div>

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
                    ? "border-[#00ff9c] bg-[#00ff9c]/20 text-[#00ff9c]"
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
            <span className="inline-flex items-center gap-1.5 font-tech text-xs font-bold tracking-wider text-[#00ff9c] uppercase">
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
                  className="w-full rounded-lg border border-white/15 bg-black/70 px-3 py-2 text-xs text-white outline-none focus:border-[#00ff9c]"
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
                  className="w-full rounded-lg border border-white/15 bg-black/70 px-3 py-2 text-xs text-white outline-none focus:border-[#00ff9c]"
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
                  className="w-full rounded-lg border border-white/15 bg-black/70 px-3 py-2 text-xs text-white outline-none focus:border-[#00ff9c]"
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
              <p className="font-tech text-[10px] font-bold tracking-wider text-[#9dffd6]/85 uppercase">
                Additional Teammates ({additionalCount}) — Member #1 is {fullName || participant?.full_name || "You"}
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
                    className={`rounded border border-white/15 bg-black px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#00ff9c] ${
                      fc.per_participant_details ? "" : "sm:col-span-3"
                    }`}
                  />
                  {fc.per_participant_details &&
                    (isSchoolContext ? (
                      <select
                        required
                        value={m.class_course_dept}
                        onChange={(e) =>
                          handleMemberChange(idx, "class_course_dept", e.target.value)
                        }
                        className="rounded border border-white/15 bg-black px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#00ff9c] sm:col-span-2"
                      >
                        <option value="">Select Class *</option>
                        {SCHOOL_CLASS_OPTIONS.map((cls) => (
                          <option key={cls} value={cls}>
                            {cls}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <>
                        <input
                          type="text"
                          required
                          value={m.class_course_dept}
                          onChange={(e) =>
                            handleMemberChange(idx, "class_course_dept", e.target.value)
                          }
                          placeholder="Course / Dept *"
                          className="rounded border border-white/15 bg-black px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#00ff9c]"
                        />
                        {fc.show_semester && (
                          <select
                            required
                            value={m.semester}
                            onChange={(e) => handleMemberChange(idx, "semester", e.target.value)}
                            className="rounded border border-white/15 bg-black px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#00ff9c]"
                          >
                            <option value="">Select Year *</option>
                            {COLLEGE_SEMESTER_OPTIONS.map((sem) => (
                              <option key={sem} value={sem}>
                                {sem}
                              </option>
                            ))}
                          </select>
                        )}
                      </>
                    ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Day 1 Free Notice vs Day 2 / Paid Payment QR + Transaction ID */}
      {isDayOneFree ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-4 py-3 text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
            <span>
              Day 1 Registration Fee: <strong className="text-white uppercase">Free</strong> — no QR payment or Transaction ID required.
            </span>
          </div>
          <span className="rounded bg-emerald-500/25 px-2 py-0.5 font-tech text-[10px] font-bold text-emerald-100 uppercase">
            FREE ENTRY
          </span>
        </div>
      ) : (
        showPaymentSection && (
          <div className="space-y-3 rounded-xl border border-[#00ff9c]/40 bg-[#04140e]/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-tech text-xs font-bold tracking-wider text-[#00ff9c] uppercase">
                <QrCode className="h-4 w-4" />
                UPI Payment &amp; Verification
              </span>
              {fc.payment_required ? (
                <span className="rounded bg-[#00ff9c]/15 px-2 py-0.5 font-tech text-[10px] font-bold text-[#9dffd6]">
                  REQUIRED
                </span>
              ) : (
                <span className="rounded bg-white/10 px-2 py-0.5 font-tech text-[10px] text-white/75">
                  IF APPLICABLE
                </span>
              )}
            </div>

            {showPaymentQr && (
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
                    Payee: <strong className="text-[#9dffd6]">{upiName}</strong>
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <code className="rounded border border-white/15 bg-black px-2 py-1 text-xs text-[#00ff9c]">
                      {upiId}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="inline-flex items-center gap-1 rounded border border-white/20 px-2 py-1 text-[10px] text-white/80 hover:border-[#00ff9c]"
                    >
                      {copiedUpi ? <Check className="h-3 w-3 text-[#00ff9c]" /> : <Copy className="h-3 w-3" />}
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
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/25 bg-black/60 px-3 py-2 text-xs text-white/80 hover:border-[#00ff9c]">
                  <FileUp className="h-4 w-4 shrink-0 text-[#00ff9c]" />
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
                  className="w-full rounded-lg border border-white/15 bg-black/70 px-3 py-2 text-xs text-white outline-none focus:border-[#00ff9c]"
                />
              </div>
            </div>
          </div>
        )
      )}

      {/* Official Declaration Checkbox (Football etc.) */}
      {fc.require_declaration && (
        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-white/15 bg-black/45 p-3 text-xs text-white/85">
          <input
            type="checkbox"
            checked={acceptedRules}
            onChange={(e) => setAcceptedRules(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded accent-[#00ff9c]"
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
        className="doom-cta flex w-full items-center justify-center gap-2 py-3 text-xs disabled:opacity-60"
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
