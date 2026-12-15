import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Eye, EyeOff, FileUp, Loader2, LogIn } from "lucide-react";
import { staffLogin, verifyFirebaseIdToken } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { isFirebaseConfigured, signInWithGoogleFirebase } from "../utils/firebaseClient";
import {
  COLLEGE_SEMESTER_OPTIONS,
  getEventAudienceMode,
  SCHOOL_CLASS_OPTIONS,
} from "../utils/registrationOptions";
import GoogleGIcon from "./GoogleGIcon";

export default function ParticipantAuthPanel({
  initialMode = "register",
  event = null,
  onSuccess,
  onContinueAction,
  continueLabel = "Continue",
  showHeader = true,
  allowTeacherLogin = false,
}) {
  const navigate = useNavigate();
  const { completeHeroAuth, visibilityConfig } = useAuth();

  const eventAudienceMode = event ? getEventAudienceMode(event) : "BOTH";

  const [mode, setMode] = useState(initialMode === "login" ? "login" : "register"); // "register" | "login"
  const [loginAccountType, setLoginAccountType] = useState("participant"); // "participant" | "teacher"
  const [category, setCategory] = useState(
    eventAudienceMode === "SCHOOL" ? "SCHOOL" : "COLLEGE"
  );
  const [fullName, setFullName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [institutionName, setInstitutionName] = useState("");
  const [classCourseDept, setClassCourseDept] = useState("");
  const [semester, setSemester] = useState("");
  const [idCardFile, setIdCardFile] = useState(null);
  const [staffIdentifier, setStaffIdentifier] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [showStaffPassword, setShowStaffPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verifiedData, setVerifiedData] = useState(null);

  const effectiveCategory =
    eventAudienceMode === "SCHOOL"
      ? "SCHOOL"
      : eventAudienceMode === "COLLEGE"
      ? "COLLEGE"
      : category;

  useEffect(() => {
    setMode(initialMode === "login" ? "login" : "register");
    setError("");
  }, [initialMode]);

  useEffect(() => {
    if (eventAudienceMode === "SCHOOL") {
      setCategory("SCHOOL");
      setClassCourseDept("");
      setSemester("");
    } else if (eventAudienceMode === "COLLEGE") {
      setCategory("COLLEGE");
      setClassCourseDept("");
    }
  }, [eventAudienceMode]);

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    setClassCourseDept("");
    setSemester("");
    setError("");
  };

  const firebaseAvailable =
    isFirebaseConfigured() &&
    (visibilityConfig ? Boolean(visibilityConfig.firebase_enabled) : true);

  const handleNewRegistrationSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!fullName.trim()) {
      setError("Please enter your full name before continuing with Google.");
      return;
    }
    const digits = whatsappNumber.replace(/[^0-9]/g, "");
    if (digits.length < 10 || digits.length > 15) {
      setError("Please enter a valid 10 to 15 digit WhatsApp number.");
      return;
    }
    if (!institutionName.trim()) {
      setError(`Please enter your ${effectiveCategory === "SCHOOL" ? "School" : "College"} name.`);
      return;
    }
    if (!classCourseDept.trim()) {
      setError(
        effectiveCategory === "SCHOOL"
          ? "Please select your Class."
          : "Please enter your Course / Department."
      );
      return;
    }
    if (effectiveCategory === "COLLEGE" && !semester.trim()) {
      setError("Please select your Semester.");
      return;
    }
    if (!idCardFile) {
      setError(
        `Please upload your ${effectiveCategory === "SCHOOL" ? "School ID Card" : "College ID Card"}.`
      );
      return;
    }

    setLoading(true);
    try {
      const g = await signInWithGoogleFirebase();
      const formData = new FormData();
      formData.append("id_token", g.idToken);
      formData.append("auth_mode", "register");
      formData.append("full_name", fullName.trim());
      formData.append("whatsapp_number", whatsappNumber.trim());
      formData.append("category", effectiveCategory);
      formData.append("institution_name", institutionName.trim());
      formData.append("class_course_dept", classCourseDept.trim());
      formData.append("semester", effectiveCategory === "COLLEGE" ? semester.trim() : "");
      formData.append("id_card", idCardFile);
      const session = await verifyFirebaseIdToken(formData);
      completeHeroAuth(session);
      setVerifiedData(session);
      onSuccess?.(session);
    } catch (err) {
      const data = err.response?.data;
      const firstFieldErr =
        data && typeof data === "object"
          ? Object.values(data).flat().find((v) => typeof v === "string")
          : null;
      setError(
        data?.detail ||
          firstFieldErr ||
          err.message ||
          "Google verification failed or was cancelled."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDirectGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    try {
      const g = await signInWithGoogleFirebase();
      const session = await verifyFirebaseIdToken({
        id_token: g.idToken,
        auth_mode: "login",
      });
      completeHeroAuth(session);
      setVerifiedData(session);
      onSuccess?.(session);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.message ||
          "Google sign-in failed or was cancelled."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStaffLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const cleanedUsername = staffIdentifier.trim();
    if (!cleanedUsername || !staffPassword) {
      setError("Enter your Teacher / Coordinator username and password.");
      return;
    }
    if (cleanedUsername.includes("@")) {
      setError("Teachers and coordinators must sign in using their username, not email.");
      return;
    }
    setLoading(true);
    try {
      const session = await staffLogin({
        username: cleanedUsername,
        password: staffPassword,
      });
      completeHeroAuth(session);
      onContinueAction?.();
      navigate("/teacher/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Invalid coordinator username or password."
      );
    } finally {
      setLoading(false);
    }
  };

  if (verifiedData) {
    return (
      <div className="space-y-5 py-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div>
          <p className="font-tech text-xs font-bold tracking-[0.2em] text-emerald-300 uppercase">
            Signed In With Google
          </p>
          <h2 className="mt-1 font-display text-2xl font-black text-white uppercase">
            Welcome, {verifiedData.participant?.full_name || "Participant"}
          </h2>
          <p className="mt-2 text-xs text-white/70 sm:text-sm">
            {verifiedData.participant?.email} is now verified. Select an event on the registration page to enter your School / College details and ID card.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => {
              onContinueAction?.();
              navigate("/register");
            }}
            className="doom-cta inline-flex items-center justify-center gap-2 px-6 py-3 text-xs"
          >
            <span>GO TO REGISTRATION</span>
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
    <div className="space-y-4">
      {showHeader && (
        <div className="mb-1">
          <p className="font-mono text-[11px] font-bold tracking-[0.22em] text-[#00ff9c] uppercase">
            VIBRANZA // 2027 PARTICIPANT PORTAL
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-wide text-white uppercase sm:text-2xl">
            {loginAccountType === "teacher"
              ? "Coordinator Sign In"
              : mode === "register"
              ? "New Registration"
              : "Existing Account Sign In"}
          </h2>
          <p className="mt-1 text-xs text-white/70">
            {loginAccountType === "teacher"
              ? "Sign in with your coordinator credentials to access the dashboard."
              : mode === "register"
              ? "Enter your contact details and verify with Google to unlock competition selection."
              : "Sign in directly with Google to register for another competition or view your passes."}
          </p>
        </div>
      )}

      {allowTeacherLogin && (
        <div className="grid grid-cols-2 gap-2 rounded-[3px] border border-[#00ff9c]/25 bg-black/50 p-1">
          <button
            type="button"
            onClick={() => {
              setLoginAccountType("participant");
              setError("");
            }}
            className={`rounded-[2px] py-2 font-tech text-[11px] font-bold tracking-wider uppercase transition ${
              loginAccountType === "participant"
                ? "border border-[#00ff9c]/60 bg-[#00ff9c]/15 text-[#9dffd6]"
                : "text-white/70 hover:text-white"
            }`}
          >
            Student / Participant
          </button>
          <button
            type="button"
            onClick={() => {
              setLoginAccountType("teacher");
              setError("");
            }}
            className={`rounded-[2px] py-2 font-tech text-[11px] font-bold tracking-wider uppercase transition ${
              loginAccountType === "teacher"
                ? "border border-[#00ff9c]/60 bg-[#00ff9c]/15 text-[#9dffd6]"
                : "text-white/70 hover:text-white"
            }`}
          >
            Teacher / Coordinator
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-rose-500/45 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
          {error}
        </div>
      )}

      {allowTeacherLogin && loginAccountType === "teacher" ? (
        <form onSubmit={handleStaffLoginSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
              Coordinator Username *
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={staffIdentifier}
              onChange={(e) => setStaffIdentifier(e.target.value)}
              placeholder="Enter coordinator username"
              className="w-full rounded-[3px] border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff9c]"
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
                className="w-full rounded-[3px] border border-white/15 bg-black/70 px-3.5 py-2.5 pr-10 text-sm text-white outline-none focus:border-[#00ff9c]"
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
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-[3px] border border-[#00ff9c]/25 bg-black/55 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`rounded-[2px] py-2 font-display text-xs font-bold tracking-wider uppercase transition ${
                mode === "register"
                  ? "bg-[#00ff9c] text-[#02120b]"
                  : "text-white/65 hover:text-white"
              }`}
            >
              New Registration
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`rounded-[2px] py-2 font-display text-xs font-bold tracking-wider uppercase transition ${
                mode === "login"
                  ? "bg-[#00ff9c] text-[#02120b]"
                  : "text-white/65 hover:text-white"
              }`}
            >
              Existing Account
            </button>
          </div>

          {!firebaseAvailable && (
            <p className="rounded border border-amber-400/35 bg-amber-500/10 p-2.5 text-[11px] text-amber-200">
              Firebase Google sign-in requires valid keys in `frontend/.env` (`VITE_FIREBASE_*`) and `backend/.env` (`FIREBASE_PROJECT_ID`).
            </p>
          )}

          {mode === "register" ? (
            <form onSubmit={handleNewRegistrationSubmit} className="space-y-3.5">
              {eventAudienceMode === "BOTH" ? (
                <div>
                  <label className="mb-1.5 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                    Student Level *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: "SCHOOL", label: "School Student" },
                      { value: "COLLEGE", label: "College Student" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleCategoryChange(opt.value)}
                        className={`rounded-[3px] border py-2 font-display text-xs font-bold uppercase transition ${
                          effectiveCategory === opt.value
                            ? "border-[#00ff9c] bg-[#00ff9c]/20 text-[#9dffd6]"
                            : "border-white/15 bg-black/55 text-white/70 hover:text-white"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-[3px] border border-[#00ff9c]/30 bg-[#00ff9c]/10 px-3 py-2 text-[11px] text-[#9dffd6]">
                  <span className="font-tech font-bold uppercase">
                    {effectiveCategory === "SCHOOL"
                      ? "School Level Registration"
                      : "College Level Registration"}
                  </span>
                  <span className="font-mono text-[10px] uppercase">Event Locked</span>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-[3px] border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff9c]"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="10-digit WhatsApp number"
                    className="w-full rounded-[3px] border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff9c]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                  {effectiveCategory === "SCHOOL" ? "Name of School *" : "Name of College *"}
                </label>
                <input
                  type="text"
                  required
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder={
                    effectiveCategory === "SCHOOL"
                      ? "e.g., Christ Nagar Senior Secondary School"
                      : "e.g., Christ College, Vizhinjam"
                  }
                  className="w-full rounded-[3px] border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff9c]"
                />
              </div>

              {effectiveCategory === "SCHOOL" ? (
                <div>
                  <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-[#00ff9c] uppercase">
                    Class *
                  </label>
                  <select
                    required
                    value={classCourseDept}
                    onChange={(e) => setClassCourseDept(e.target.value)}
                    className="w-full rounded-[3px] border border-[#00ff9c]/35 bg-black/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff9c]"
                  >
                    <option value="">Select Class</option>
                    {SCHOOL_CLASS_OPTIONS.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                      Course / Department *
                    </label>
                    <input
                      type="text"
                      required
                      value={classCourseDept}
                      onChange={(e) => setClassCourseDept(e.target.value)}
                      placeholder="e.g., BSc CS / BBA / BCom"
                      className="w-full rounded-[3px] border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff9c]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-[#00ff9c] uppercase">
                      Semester *
                    </label>
                    <select
                      required
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      className="w-full rounded-[3px] border border-[#00ff9c]/35 bg-black/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff9c]"
                    >
                      <option value="">Select Semester</option>
                      {COLLEGE_SEMESTER_OPTIONS.map((sem) => (
                        <option key={sem} value={sem}>
                          {sem}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/75 uppercase">
                  {effectiveCategory === "SCHOOL"
                    ? "Upload School ID Card *"
                    : "Upload College ID Card *"}
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-[3px] border border-dashed border-white/25 bg-black/65 px-3.5 py-2.5 text-xs text-white/80 hover:border-[#00ff9c]">
                  <FileUp className="h-4 w-4 shrink-0 text-[#00ff9c]" />
                  <span className="truncate">
                    {idCardFile
                      ? idCardFile.name
                      : `Upload ${effectiveCategory === "SCHOOL" ? "School" : "College"} ID Card (JPG/PNG/PDF)`}
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    className="hidden"
                    onChange={(e) => setIdCardFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={loading || !firebaseAvailable}
                className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-white/80 bg-white py-3 text-sm font-semibold text-[#1f1f1f] shadow-md transition hover:bg-gray-100 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#1f1f1f]" />
                ) : (
                  <GoogleGIcon className="h-4 w-4 shrink-0" />
                )}
                <span>Sign with Google</span>
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <p className="rounded-lg border border-white/10 bg-black/45 p-3 text-xs text-white/75">
                Already registered for another event? Sign in directly with your Google account to unlock competition registration.
              </p>
              <button
                type="button"
                disabled={loading || !firebaseAvailable}
                onClick={handleDirectGoogleSignIn}
                className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-white/80 bg-white py-3 text-sm font-semibold text-[#1f1f1f] shadow-md transition hover:bg-gray-100 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#1f1f1f]" />
                ) : (
                  <GoogleGIcon className="h-4 w-4 shrink-0" />
                )}
                <span>Sign with Google</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
