import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, LogIn, ShieldCheck } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { staffLogin } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { FEST_CONFIG } from "../utils/festConfig";

export default function LoginPage() {
  const navigate = useNavigate();
  const { isTeacher, isStaff, isParticipantAuthenticated, completeHeroAuth, openHeroAuthModal } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isTeacher || (isStaff && !isParticipantAuthenticated)) {
      navigate("/teacher/dashboard", { replace: true });
    }
  }, [isTeacher, isStaff, isParticipantAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!identifier.trim() || !password) {
      setError("Enter your Coordinator username (or email) and password.");
      return;
    }
    setLoading(true);
    try {
      const session = await staffLogin({ identifier: identifier.trim(), password });
      completeHeroAuth(session);
      navigate("/teacher/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.detail || "Invalid username/email or password. Please contact Main Admin."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] mx-auto flex min-h-[82vh] max-w-md flex-col justify-center px-4 pt-28 pb-16">
        <div className="rounded-2xl border border-[#b75ff6]/40 bg-[#0d0814]/95 p-6 shadow-[0_0_50px_rgba(183,95,246,0.2)] sm:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#b75ff6]/50 bg-[#b75ff6]/15 text-[#fbb144]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <p className="font-tech text-[11px] font-bold tracking-[0.2em] text-[#b75ff6] uppercase">
              {FEST_CONFIG.festName} • FACULTY PORTAL
            </p>
            <h1 className="mt-1 font-display text-2xl font-black text-white uppercase">
              Coordinator Sign In
            </h1>
            <p className="mt-1.5 text-xs text-white/65">
              Sign in with the Teacher / Coordinator account created by the administrator to manage registrations for your assigned events.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-rose-500/45 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/80 uppercase">
                Username or Email *
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter your coordinator username or email"
                className="w-full rounded-lg border border-white/15 bg-black/75 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#b75ff6]"
              />
            </div>

            <div>
              <label className="mb-1 block font-tech text-[11px] font-bold tracking-wider text-white/80 uppercase">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-white/15 bg-black/75 px-3.5 py-2.5 pr-10 text-sm text-white outline-none focus:border-[#b75ff6]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-white/60 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#8b2fd6] py-3 font-display text-xs font-bold tracking-[0.18em] text-white uppercase shadow-[0_0_24px_rgba(139,47,214,0.4)] hover:bg-[#9f46ea] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              <span>Sign In to Dashboard</span>
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <p className="text-xs text-white/60">
              Participating as a student?{" "}
              <button
                type="button"
                onClick={() => openHeroAuthModal({ mode: "register" })}
                className="font-semibold text-[#fbb144] hover:underline"
              >
                Open Student Verification Portal
              </button>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
