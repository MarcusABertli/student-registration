import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  LogIn,
  Mail,
  RefreshCw,
  School,
  ShieldCheck,
} from "lucide-react";
import {
  requestEmailOtp,
  staffLogin,
  verifyEmailOtp,
  verifyFirebaseIdToken,
} from "../api/client";
import { useAuth } from "../context/AuthContext";
import {
  isFirebaseConfigured,
  reloadAndGetVerifiedFirebaseToken,
  resendFirebaseVerification,
  signInWithGoogleFirebase,
  signUpAndSendFirebaseVerification,
} from "../utils/firebaseClient";

function GoogleGIcon({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

const INITIAL_FORM = {
  category: "COLLEGE",
  full_name: "",
  email: "",
  whatsapp_number: "",
  institution_name: "",
  class_course_dept: "",
  semester: "",
  firebase_password: "",
};

export default function ParticipantAuthPanel({
  initialMode = "register",
  onSuccess,
  onContinueAction,
  continueLabel = "Continue",
  showHeader = true,
  allowTeacherLogin = false,
}) {
  const navigate = useNavigate();
  const { completeHeroAuth, visibilityConfig } = useAuth();

  const [mode, setMode] = useState(initialMode === "login" ? "login" : "register");
  const [loginAccountType, setLoginAccountType] = useState("participant"); // "participant" | "teacher"
  const [staffIdentifier, setStaffIdentifier] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [showStaffPassword, setShowStaffPassword] = useState(false);
  const [authMethod, setAuthMethod] = useState(null); // null | "otp" | "firebase"
  const [otpSent, setOtpSent] = useState(false);
  const [step, setStep] = useState("form"); // "form" | "verify_firebase" | "success"
  const [form, setForm] = useState(INITIAL_FORM);
  const [otpCode, setOtpCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [verifiedData, setVerifiedData] = useState(null);

  const firebaseClientReady = isFirebaseConfigured();
  const firebaseBackendReady = Boolean(visibilityConfig?.firebase_enabled);
  const firebaseAvailable = firebaseClientReady && firebaseBackendReady;

  useEffect(() => {
    setMode(initialMode === "login" ? "login" : "register");
    setLoginAccountType("participant");
    setAuthMethod(null);
    setOtpSent(false);
    setStep("form");
    setOtpCode("");
    setError("");
    setStatusMsg("");
    setVerifiedData(null);
  }, [initialMode]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const isSchool = form.category === "SCHOOL";

  const validateRegisterFields = () => {
    if (!form.full_name.trim()) return "Full Name is required.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      return "Enter a valid Email ID.";
    }
    const digits = form.whatsapp_number.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      return "Enter a valid 10–15 digit WhatsApp Number.";
    }
    if (!form.institution_name.trim()) {
      return `Please enter your ${isSchool ? "School" : "College"} Name.`;
    }
    if (!form.class_course_dept.trim()) {
      return isSchool ? "Please enter your Class." : "Please enter your Course / Department.";
    }
    if (!isSchool && !form.semester.trim()) {
      return "Semester is mandatory for College participants.";
    }
    return "";
  };

  const handleSessionSuccess = (session) => {
    completeHeroAuth(session);
    setVerifiedData(session);
    setStep("success");
    onSuccess?.(session);
  };

  const handleStaffLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!staffIdentifier.trim() || !staffPassword) {
      setError("Enter your Teacher / Coordinator username (or email) and password.");
      return;
    }
    setLoading(true);
    try {
      const session = await staffLogin({
        identifier: staffIdentifier.trim(),
        password: staffPassword,
      });
      completeHeroAuth(session);
      onContinueAction?.();
      navigate("/teacher/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Invalid coordinator username/email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setStatusMsg("");

    if (mode === "register") {
      const validationError = validateRegisterFields();
      if (validationError) {
        setError(validationError);
        return;
      }
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      setError("Enter your registered Email ID.");
      return;
    }

    setLoading(true);
    try {
      const payload =
        mode === "register"
          ? {
              purpose: "PARTICIPANT_REGISTER",
              full_name: form.full_name.trim(),
              email: form.email.trim().toLowerCase(),
              whatsapp_number: form.whatsapp_number.trim(),
              category: form.category,
              institution_name: form.institution_name.trim(),
              class_course_dept: form.class_course_dept.trim(),
              semester: isSchool ? "" : form.semester.trim(),
            }
          : {
              purpose: "PARTICIPANT_LOGIN",
              email: form.email.trim().toLowerCase(),
            };
      const res = await requestEmailOtp(payload);
      setOtpSent(true);
      setCooldown(Number(res.resend_cooldown_seconds || 45));
      setStatusMsg(res.detail || "Verification code sent to your inbox.");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          Object.values(err.response?.data || {}).flat().join(" ") ||
          "Could not send OTP right now."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    if (!otpCode.trim() || otpCode.trim().length < 4) {
      setError("Enter the 6-digit OTP sent to your email.");
      return;
    }
    setLoading(true);
    try {
      const session = await verifyEmailOtp({
        email: form.email.trim().toLowerCase(),
        otp: otpCode.trim(),
      });
      handleSessionSuccess(session);
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleFirebaseSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    if (mode === "register") {
      const validationError = validateRegisterFields();
      if (validationError) {
        setError(validationError);
        return;
      }
    }
    if (!form.firebase_password || form.firebase_password.length < 6) {
      setError("Please enter a Firebase account password (minimum 6 characters).");
      return;
    }

    setLoading(true);
    try {
      const res = await signUpAndSendFirebaseVerification({
        email: form.email.trim().toLowerCase(),
        password: form.firebase_password,
        fullName: form.full_name.trim(),
      });
      if (res.emailVerified && res.idToken) {
        const session = await verifyFirebaseIdToken({
          id_token: res.idToken,
          ...(mode === "register"
            ? {
                full_name: form.full_name.trim(),
                whatsapp_number: form.whatsapp_number.trim(),
                category: form.category,
                institution_name: form.institution_name.trim(),
                class_course_dept: form.class_course_dept.trim(),
                semester: isSchool ? "" : form.semester.trim(),
              }
            : {}),
        });
        handleSessionSuccess(session);
      } else {
        setStep("verify_firebase");
        setStatusMsg(
          `Verification email sent to ${res.email}. Open your inbox, click the Firebase verification link, then click "Check Verification & Continue".`
        );
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Firebase authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckFirebaseVerified = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await reloadAndGetVerifiedFirebaseToken();
      if (!res.verified) {
        setError("Email not verified yet. Please click the verification link in your inbox first.");
        setLoading(false);
        return;
      }
      const session = await verifyFirebaseIdToken({
        id_token: res.idToken,
        ...(mode === "register"
          ? {
              full_name: form.full_name.trim(),
              whatsapp_number: form.whatsapp_number.trim(),
              category: form.category,
              institution_name: form.institution_name.trim(),
              class_course_dept: form.class_course_dept.trim(),
              semester: isSchool ? "" : form.semester.trim(),
            }
          : {}),
      });
      handleSessionSuccess(session);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Verification check failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleFirebase = async () => {
    setError("");
    if (mode === "register") {
      const { full_name, whatsapp_number, institution_name, class_course_dept, semester } = form;
      if (
        !full_name.trim() ||
        !whatsapp_number.trim() ||
        !institution_name.trim() ||
        !class_course_dept.trim() ||
        (!isSchool && !semester.trim())
      ) {
        setError("Please fill in your participant details above before continuing with Google.");
        return;
      }
    }
    setLoading(true);
    try {
      const g = await signInWithGoogleFirebase();
      const session = await verifyFirebaseIdToken({
        id_token: g.idToken,
        ...(mode === "register"
          ? {
              full_name: form.full_name.trim() || g.displayName,
              whatsapp_number: form.whatsapp_number.trim(),
              category: form.category,
              institution_name: form.institution_name.trim(),
              class_course_dept: form.class_course_dept.trim(),
              semester: isSchool ? "" : form.semester.trim(),
            }
          : {}),
      });
      handleSessionSuccess(session);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  if (step === "success" && verifiedData) {
    return (
      <div className="space-y-5 py-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div>
          <p className="font-tech text-xs font-bold tracking-[0.2em] text-emerald-300 uppercase">
            Account Verified &amp; Signed In
          </p>
          <h2 className="mt-1 font-display text-2xl font-black text-white uppercase">
            Welcome, {verifiedData.participant?.full_name || "Participant"}
          </h2>
          <p className="mt-2 text-xs text-white/70 sm:text-sm">
            Your {verifiedData.participant?.category === "SCHOOL" ? "School" : "College"} profile (
            {verifiedData.participant?.institution_name}) is saved cleanly. Pick any competition to
            register without re-entering your personal info.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => {
              onContinueAction?.();
              navigate("/events");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8b2fd6] px-6 py-3 font-display text-xs font-bold tracking-widest text-white uppercase hover:bg-[#a148ec]"
          >
            <span>EXPLORE EVENTS</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          {onContinueAction && (
            <button
              type="button"
              onClick={onContinueAction}
              className="rounded-lg border border-white/20 bg-white/5 px-5 py-3 font-display text-xs font-bold tracking-wider text-white uppercase hover:border-white/40"
            >
              {continueLabel}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      {showHeader && (
        <div className="mb-5">
          <p className="font-tech text-[11px] font-bold tracking-[0.22em] text-[#fbb144] uppercase">
            VIBRANZA // 2027 PARTICIPANT ACCOUNT
          </p>
          <h2 className="mt-1 font-display text-xl font-black text-white uppercase sm:text-2xl">
            {mode === "register" ? "Participant Registration" : "Participant Sign In"}
          </h2>
          <p className="mt-1 text-xs text-white/70">
            Verify once to unlock instant competition signups across all Day 01 &amp; Day 02 events.
          </p>
        </div>
      )}

      {step === "form" && (
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-black/55 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setLoginAccountType("participant");
              setOtpSent(false);
              setError("");
            }}
            className={`rounded-lg py-2 font-display text-xs font-bold tracking-wider uppercase transition ${
              mode === "register" ? "bg-[#8b2fd6] text-white" : "text-white/65 hover:text-white"
            }`}
          >
            New Registration
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setOtpSent(false);
              setError("");
            }}
            className={`rounded-lg py-2 font-display text-xs font-bold tracking-wider uppercase transition ${
              mode === "login" ? "bg-[#8b2fd6] text-white" : "text-white/65 hover:text-white"
            }`}
          >
            Existing Account
          </button>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg border border-rose-500/45 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
          {error}
        </div>
      )}

      {statusMsg && (
        <div className="mb-4 rounded-lg border border-emerald-400/45 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-200">
          {statusMsg}
        </div>
      )}

      {step === "verify_firebase" ? (
        <div className="space-y-4">
          <button
            type="button"
            disabled={loading}
            onClick={handleCheckFirebaseVerified}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#8b2fd6] py-3 font-display text-xs font-bold tracking-widest text-white uppercase hover:bg-[#a148ec]"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            <span>I Verified My Email — Continue</span>
          </button>
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setStep("form")}
              className="text-white/65 hover:text-white"
            >
              Back
            </button>
            <button
              type="button"
              onClick={resendFirebaseVerification}
              className="text-[#fbb144] hover:underline"
            >
              Resend Verification Email
            </button>
          </div>
        </div>
      ) : allowTeacherLogin && mode === "login" && loginAccountType === "teacher" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-black/50 p-1">
            <button
              type="button"
              onClick={() => {
                setLoginAccountType("participant");
                setError("");
              }}
              className="rounded-lg py-2 font-tech text-[11px] font-bold tracking-wider text-white/70 uppercase transition hover:text-white"
            >
              Student / Participant
            </button>
            <button
              type="button"
              className="rounded-lg bg-[#fbb144]/20 border border-[#fbb144]/60 py-2 font-tech text-[11px] font-bold tracking-wider text-[#ffe39b] uppercase"
            >
              Teacher / Coordinator
            </button>
          </div>

          <form onSubmit={handleStaffLoginSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                Coordinator Username or Email *
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={staffIdentifier}
                onChange={(e) => setStaffIdentifier(e.target.value)}
                placeholder="Enter username or email"
                className="w-full rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#fbb144]"
              />
            </div>

            <div>
              <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showStaffPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 pr-10 text-sm text-white outline-none focus:border-[#fbb144]"
                />
                <button
                  type="button"
                  onClick={() => setShowStaffPassword((s) => !s)}
                  aria-label={showStaffPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-white/60 hover:text-white"
                >
                  {showStaffPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#156242] py-3 font-display text-xs font-bold tracking-[0.18em] text-white uppercase shadow-[0_0_20px_rgba(21,98,66,0.4)] transition hover:bg-[#1b7a54] disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              <span>Sign In to Coordinator Dashboard</span>
            </button>
          </form>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            if (authMethod === "firebase") {
              e.preventDefault();
              handleGoogleFirebase();
            } else if (authMethod === "otp") {
              if (otpSent || otpCode.trim().length >= 4) {
                handleVerifyOtp(e);
              } else {
                handleRequestOtp(e);
              }
            } else {
              e.preventDefault();
              setError("Please choose Sign with Email or Sign with Google below.");
            }
          }}
          className="space-y-4"
        >
          {allowTeacherLogin && mode === "login" && (
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-black/50 p-1">
              <button
                type="button"
                className="rounded-lg border border-[#b75ff6]/60 bg-[#b75ff6]/20 py-2 font-tech text-[11px] font-bold tracking-wider text-white uppercase"
              >
                Student / Participant
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginAccountType("teacher");
                  setError("");
                }}
                className="rounded-lg py-2 font-tech text-[11px] font-bold tracking-wider text-white/70 uppercase transition hover:text-white"
              >
                Teacher / Coordinator
              </button>
            </div>
          )}

          {mode === "register" && (
            <>
              <div>
                <label className="mb-1.5 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                  Participant Category *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "SCHOOL", label: "School Student", Icon: School },
                    { value: "COLLEGE", label: "College Student", Icon: GraduationCap },
                  ].map(({ value, label, Icon }) => {
                    const selected = form.category === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() =>
                          setForm((f) => ({
                            ...f,
                            category: value,
                            semester: value === "SCHOOL" ? "" : f.semester,
                          }))
                        }
                        className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 font-display text-xs font-bold uppercase transition ${
                          selected
                            ? "border-[#b75ff6] bg-[#8b2fd6]/30 text-white shadow-[0_0_20px_rgba(183,95,246,0.25)]"
                            : "border-white/15 bg-black/50 text-white/70 hover:border-white/35"
                        }`}
                      >
                        <Icon className="h-4 w-4 text-[#fbb144]" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.full_name}
                    onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#b75ff6]"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.whatsapp_number}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, whatsapp_number: e.target.value }))
                    }
                    placeholder="10-digit WhatsApp number"
                    className="w-full rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#b75ff6]"
                  />
                </div>
              </div>
            </>
          )}

          {mode === "register" && (
            <>
              <div>
                <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                  {isSchool ? "Name of School *" : "Name of College *"}
                </label>
                <input
                  type="text"
                  required
                  value={form.institution_name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, institution_name: e.target.value }))
                  }
                  placeholder={
                    isSchool
                      ? "e.g., Christ Nagar Senior Secondary School"
                      : "e.g., Christ College, Vizhinjam"
                  }
                  className="w-full rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#b75ff6]"
                />
              </div>

              <div className={`grid gap-3.5 ${isSchool ? "grid-cols-1" : "sm:grid-cols-2"}`}>
                <div>
                  <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                    {isSchool ? "Class *" : "Course / Department *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.class_course_dept}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, class_course_dept: e.target.value }))
                    }
                    placeholder={isSchool ? "e.g., Class 11 / Plus Two" : "e.g., BSc Computer Science / BBA"}
                    className="w-full rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#b75ff6]"
                  />
                </div>

                {!isSchool && (
                  <div>
                    <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-[#fbb144] uppercase">
                      Semester *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.semester}
                      onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))}
                      placeholder="e.g., S2 / S4 / S6"
                      className="w-full rounded-lg border border-[#fbb144]/40 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#fbb144]"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          <div className="rounded-xl border border-white/12 bg-black/50 p-3.5">
            <p className="mb-2.5 font-tech text-[10px] font-bold tracking-[0.18em] text-[#ebddf7]/80 uppercase">
              Select Authentication Method
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod("otp");
                  setError("");
                }}
                className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 px-3 text-xs font-bold uppercase transition ${
                  authMethod === "otp"
                    ? "border-[#b75ff6] bg-[#b75ff6]/20 text-white shadow-[0_0_16px_rgba(183,95,246,0.22)]"
                    : "border-white/15 bg-white/[0.03] text-white/75 hover:border-white/35 hover:text-white"
                }`}
              >
                <Mail className="h-4 w-4 text-[#fbb144]" />
                <span>Sign with Email</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMethod("firebase");
                  setOtpSent(false);
                  setError("");
                }}
                className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 px-3 text-xs font-bold transition ${
                  authMethod === "firebase"
                    ? "border-white bg-white text-[#1f1f1f] shadow-[0_0_18px_rgba(255,255,255,0.28)]"
                    : "border-white/25 bg-white/95 text-[#1f1f1f] hover:bg-white"
                }`}
              >
                <GoogleGIcon className="h-4 w-4 shrink-0" />
                <span>Sign with Google</span>
              </button>
            </div>

            <AnimatePresence initial={false}>
              {authMethod === "otp" && (
                <motion.div
                  key="email-otp-fields"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3.5 space-y-3 border-t border-white/10 pt-3.5">
                    <div>
                      <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                        Email ID *
                      </label>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                          placeholder="you@example.com"
                          className="w-full rounded-lg border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#b75ff6]"
                        />
                        <button
                          type="button"
                          disabled={loading || (otpSent && cooldown > 0)}
                          onClick={() => handleRequestOtp()}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#b75ff6]/60 bg-[#b75ff6]/15 px-3.5 py-2.5 font-tech text-[11px] font-bold tracking-wider text-white uppercase transition hover:bg-[#b75ff6]/30 disabled:opacity-50"
                        >
                          {otpSent ? (
                            <>
                              <RefreshCw className="h-3.5 w-3.5 text-[#fbb144]" />
                              <span>{cooldown > 0 ? `${cooldown}s` : "Resend OTP"}</span>
                            </>
                          ) : (
                            <span>Send OTP</span>
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-[#fbb144] uppercase">
                        Email OTP Code *
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={8}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Enter 6-digit OTP"
                        className="w-full rounded-lg border border-[#b75ff6]/50 bg-black/80 px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.35em] text-[#fbb144] outline-none focus:border-[#b75ff6]"
                      />
                      <p className="mt-1 text-[11px] text-white/55">
                        {otpSent
                          ? `Code sent to ${form.email}. Enter the OTP and click Verify below.`
                          : "Click Send OTP above to receive your 6-digit verification code."}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {authMethod === "firebase" && !firebaseAvailable && (
              <div className="mt-3">
                <p className="rounded border border-amber-400/35 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                  Firebase keys are not set in `.env` (`VITE_FIREBASE_*` / `FIREBASE_PROJECT_ID`). Use Sign with Email right above or configure your Firebase project keys.
                </p>
              </div>
            )}
          </div>

          {authMethod === "firebase" ? (
            <button
              type="submit"
              disabled={loading || !firebaseAvailable}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-white/80 bg-white py-3 text-sm font-semibold text-[#1f1f1f] shadow-md transition hover:bg-gray-100 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin text-[#1f1f1f]" /> : <GoogleGIcon className="h-4 w-4" />}
              <span>Sign with Google</span>
            </button>
          ) : authMethod === "otp" ? (
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#8b2fd6] py-3 font-display text-xs font-bold tracking-[0.18em] text-white uppercase transition hover:bg-[#9f46ea] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : otpSent || otpCode.trim().length >= 4 ? (
                <ShieldCheck className="h-4 w-4" />
              ) : (
                <Mail className="h-4 w-4" />
              )}
              <span>
                {otpSent || otpCode.trim().length >= 4
                  ? "Verify OTP & Continue"
                  : "Send Email OTP Code"}
              </span>
            </button>
          ) : null}
        </form>
      )}
    </div>
  );
}
