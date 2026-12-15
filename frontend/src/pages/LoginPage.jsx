import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, LogIn, ShieldCheck } from "lucide-react";
import Footer from "../components/Footer";
import { staffLogin } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { FEST_CONFIG } from "../utils/festConfig";

export default function LoginPage() {
  const navigate = useNavigate();
  const { isTeacher, isStaff, isParticipantAuthenticated, completeHeroAuth, openHeroAuthModal } = useAuth();
  const [username, setUsername] = useState("");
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
    const cleanedUsername = username.trim();
    if (!cleanedUsername || !password) {
      setError("Enter your Coordinator username and password.");
      return;
    }
    if (cleanedUsername.includes("@")) {
      setError("Please sign in using your Coordinator username and password, not your email address.");
      return;
    }
    setLoading(true);
    try {
      const session = await staffLogin({ username: cleanedUsername, password });
      completeHeroAuth(session);
      navigate("/teacher/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.detail || "Invalid username or password. Please contact Main Admin."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-[#eafff6]">
      <main className="relative z-[2] mx-auto flex min-h-[82vh] max-w-md flex-col justify-center px-4 pt-28 pb-16">
        <div className="rounded-[4px] border border-[#00ff9c]/40 bg-[#030f0a] p-6 shadow-[0_0_50px_rgba(0,255,156,0.16)] sm:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#00ff9c]/50 bg-[#00ff9c]/15 text-[#00ff9c]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 data-wave-text className="font-display text-2xl font-black tracking-wide text-[#eafff6] uppercase">
              Coordinator Sign In
            </h1>
            <p className="mt-1.5 text-xs text-[#aebbb5]">
              Sign in with the Teacher / Coordinator username and password created by the administrator to manage registrations for your assigned events.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded border border-rose-500/45 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-bold tracking-wider text-[#9dffd6] uppercase">
                Username *
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your coordinator username"
                className="w-full rounded-[3px] border border-[#00ff9c]/25 bg-black/75 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff9c]"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] font-bold tracking-wider text-[#9dffd6] uppercase">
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
                  className="w-full rounded-[3px] border border-[#00ff9c]/25 bg-black/75 px-3.5 py-2.5 pr-10 text-sm text-white outline-none focus:border-[#00ff9c]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#9dffd6]/65 hover:text-[#00ff9c]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="doom-cta flex w-full items-center justify-center gap-2 py-3 text-xs disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              <span>Sign In to Dashboard</span>
            </button>
          </form>

          <div className="mt-6 border-t border-[#00ff9c]/15 pt-4 text-center">
            <p className="text-xs text-[#aebbb5]">
              Participating as a student?{" "}
              <button
                type="button"
                onClick={() => openHeroAuthModal({ mode: "register" })}
                className="font-semibold text-[#00ff9c] hover:underline"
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
