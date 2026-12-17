import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Filter,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import {
  downloadDashboardExport,
  fetchAttendanceRecords,
  fetchDashboardOverview,
  fetchDashboardRegistrations,
  markAttendanceQr,
  resolveBackendAssetUrl,
  softDeleteRegistration,
  spotRegisterParticipant,
  staffLogin,
  updateDashboardRegistration,
  verifyAttendanceQr,
} from "../api/client";
import { useAuth } from "../context/AuthContext";

const INITIAL_FILTERS = {
  search: "",
  event: "",
  day: "",
  date_scope: "any",
  date: "",
  date_from: "",
  date_to: "",
  registration_type: "",
  registration_status: "",
  attendance_status: "",
  payment_status: "",
  sort_by: "created_at",
  sort_dir: "desc",
};

const AVATAR_TONES = [
  "bg-emerald-100 text-emerald-800 border-emerald-200",
  "bg-sky-100 text-sky-800 border-sky-200",
  "bg-amber-100 text-amber-800 border-amber-200",
  "bg-teal-100 text-teal-800 border-teal-200",
  "bg-indigo-100 text-indigo-800 border-indigo-200",
];

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "VB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDateLabel(rawDate) {
  if (!rawDate) return "—";
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return String(rawDate);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatRelativeTime(rawIso) {
  if (!rawIso) return "—";
  const d = new Date(rawIso);
  if (Number.isNaN(d.getTime())) return "—";
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDateLabel(rawIso);
}

function CoordinatorLoginCard({ onSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      const data = await staffLogin({ username: cleanedUsername, password });
      onSuccess(data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Invalid coordinator username or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative z-20 flex min-h-screen items-center justify-center bg-white px-4 py-12 text-[#1A2420]">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E4DC] bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0C3828] text-[#F3B749]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-[#156242] uppercase">
              VIBRANZA 2027
            </p>
            <h1 className="font-serif text-2xl font-bold text-[#15201B]">
              Coordinator Portal
            </h1>
          </div>
        </div>

        <p className="mb-5 text-sm text-[#5A655F]">
          Sign in with your Teacher / Coordinator username and password to manage
          assigned event registrations, filter by date, and track attendance.
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#36423C]">
              Username *
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your coordinator username"
              className="w-full rounded-xl border border-[#D7DDD6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1A2420] outline-none focus:border-[#156242] focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#36423C]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-[#D7DDD6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1A2420] outline-none focus:border-[#156242] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#156242] py-3 text-sm font-semibold text-white transition hover:bg-[#104D34] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            <span>Sign In to Dashboard</span>
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-[#ECEEE8] pt-4 text-xs text-[#64706A]">
          <Link to="/register" className="font-medium text-[#156242] hover:underline">
            Sign in via Registration Form →
          </Link>
          <Link to="/" className="hover:text-[#1A2420]">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function TeacherDashboardPage() {
  const {
    user,
    role,
    permissions,
    isStaff,
    authLoading,
    completeHeroAuth,
    logout,
  } = useAuth();

  const canUseDashboard =
    isStaff &&
    ["TEACHER", "COORDINATOR", "SUB_ADMIN", "MAIN_ADMIN", "VOLUNTEER"].includes(
      role
    );

  const [activeTab, setActiveTab] = useState("registrations"); // overview | events | registrations | attendance
  const [statusQuickTab, setStatusQuickTab] = useState("all");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [overview, setOverview] = useState(null);
  const [regsData, setRegsData] = useState({
    results: [],
    total: 0,
    page: 1,
    total_pages: 1,
  });
  const [attendanceList, setAttendanceList] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);

  const [loadingOverview, setLoadingOverview] = useState(false);
  const [loadingTable, setLoadingTable] = useState(false);
  const [exporting, setExporting] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const [detailRow, setDetailRow] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Spot Registration Modal state
  const [spotModalOpen, setSpotModalOpen] = useState(false);
  const [spotSubmitting, setSpotSubmitting] = useState(false);
  const [spotForm, setSpotForm] = useState({
    event: "",
    full_name: "",
    email: "",
    whatsapp_number: "",
    category: "COLLEGE",
    institution_name: "",
    class_course_dept: "",
    semester: "",
    registration_type: "INDIVIDUAL",
    team_name: "",
    team_size: 1,
    payment_status: "SPOT_PAID",
  });

  // QR Verification / Attendance Desk state
  const [qrInput, setQrInput] = useState("");
  const [qrEventId, setQrEventId] = useState("");
  const [qrChecking, setQrChecking] = useState(false);
  const [qrResult, setQrResult] = useState(null);

  const activeParams = useMemo(() => {
    const out = { page, page_size: 20 };
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== "" && v !== null && v !== undefined) out[k] = v;
    });
    return out;
  }, [filters, page]);

  const loadOverview = useCallback(async () => {
    if (!canUseDashboard) return;
    setLoadingOverview(true);
    try {
      const data = await fetchDashboardOverview();
      setOverview(data);
    } catch {
      setOverview(null);
    } finally {
      setLoadingOverview(false);
    }
  }, [canUseDashboard]);

  const loadRegistrations = useCallback(async () => {
    if (!canUseDashboard) return;
    setLoadingTable(true);
    try {
      const data = await fetchDashboardRegistrations(activeParams);
      setRegsData(data);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err.response?.data?.detail || "Could not load event registrations.",
      });
    } finally {
      setLoadingTable(false);
    }
  }, [canUseDashboard, activeParams]);

  const loadAttendance = useCallback(async () => {
    if (!canUseDashboard) return;
    try {
      const data = await fetchAttendanceRecords(
        filters.event ? { event: filters.event } : {}
      );
      setAttendanceList(Array.isArray(data) ? data : []);
    } catch {
      setAttendanceList([]);
    }
  }, [canUseDashboard, filters.event]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  useEffect(() => {
    if (activeTab === "attendance") {
      loadAttendance();
    }
  }, [activeTab, loadAttendance]);

  const updateFilter = (key, val) => {
    setPage(1);
    setFilters((f) => ({ ...f, [key]: val }));
  };

  const applyQuickStatusTab = (tabKey) => {
    setStatusQuickTab(tabKey);
    setPage(1);
    setFilters((f) => {
      const next = { ...f, registration_status: "", attendance_status: "" };
      if (tabKey === "confirmed") next.registration_status = "CONFIRMED";
      if (tabKey === "pending") next.registration_status = "PENDING";
      if (tabKey === "cancelled") next.registration_status = "CANCELLED";
      if (tabKey === "present") next.attendance_status = "PRESENT";
      return next;
    });
  };

  const resetDateFilters = () => {
    setPage(1);
    setFilters((f) => ({
      ...f,
      day: "",
      date: "",
      date_from: "",
      date_to: "",
      date_scope: "any",
    }));
  };

  const resetAllFilters = () => {
    setStatusQuickTab("all");
    setPage(1);
    setFilters(INITIAL_FILTERS);
  };

  const hasDateFilter = Boolean(
    filters.day || filters.date || filters.date_from || filters.date_to
  );

  const exportCount = selectedIds.length > 0 ? selectedIds.length : regsData.total;

  const handleExport = async (format) => {
    setExporting(format);
    setFeedback({ type: "", message: "" });
    try {
      const exportParams = {};
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== "" && v !== null && v !== undefined) exportParams[k] = v;
      });
      if (selectedIds.length > 0) {
        exportParams.ids = selectedIds.join(",");
      }
      await downloadDashboardExport(format, exportParams);
      setFeedback({
        type: "success",
        message: `Exported ${exportCount} filtered registration(s) as ${format.toUpperCase()}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.detail || "Export failed.",
      });
    } finally {
      setExporting("");
    }
  };

  const handlePatchRow = async (regId, payload, successLabel) => {
    try {
      const updated = await updateDashboardRegistration(regId, payload);
      setRegsData((prev) => ({
        ...prev,
        results: prev.results.map((r) => (r.id === regId ? updated : r)),
      }));
      if (detailRow?.id === regId) setDetailRow(updated);
      setFeedback({
        type: "success",
        message: successLabel || `Updated ${updated.ticket_id}.`,
      });
      loadOverview();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.detail || "Could not update registration.",
      });
    }
  };

  const handleConfirmDelete = async (e) => {
    e.preventDefault();
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await softDeleteRegistration(
        deleteTarget.id,
        deleteReason.trim() || "Removed via Coordinator Dashboard"
      );
      setDeleteTarget(null);
      setDeleteReason("");
      setFeedback({
        type: "success",
        message: `Registration ${deleteTarget.ticket_id} removed.`,
      });
      loadRegistrations();
      loadOverview();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.detail || "Failed to remove registration.",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleSpotSubmit = async (e) => {
    e.preventDefault();
    setSpotSubmitting(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await spotRegisterParticipant({
        ...spotForm,
        accepted_rules: true,
      });
      setSpotModalOpen(false);
      setSpotForm({
        event: "",
        full_name: "",
        email: "",
        whatsapp_number: "",
        category: "COLLEGE",
        institution_name: "",
        class_course_dept: "",
        semester: "",
        registration_type: "INDIVIDUAL",
        team_name: "",
        team_size: 1,
        payment_status: "SPOT_PAID",
      });
      setFeedback({
        type: "success",
        message: `Spot registration created: ${res.registration?.ticket_id || "Ticket minted"}`,
      });
      loadRegistrations();
      loadOverview();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err.response?.data?.detail ||
          Object.values(err.response?.data || {}).flat().join(" ") ||
          "Spot registration failed.",
      });
    } finally {
      setSpotSubmitting(false);
    }
  };

  const handleQrVerify = async (e) => {
    e.preventDefault();
    if (!qrInput.trim()) return;
    setQrChecking(true);
    setQrResult(null);
    try {
      const res = await verifyAttendanceQr({ qr_payload: qrInput.trim() });
      setQrResult({ ok: true, data: res });
    } catch (err) {
      setQrResult({
        ok: false,
        message: err.response?.data?.detail || "Invalid or unauthorized pass.",
      });
    } finally {
      setQrChecking(false);
    }
  };

  const handleQrMarkPresent = async () => {
    if (!qrInput.trim()) return;
    setQrChecking(true);
    try {
      const res = await markAttendanceQr({
        qr_payload: qrInput.trim(),
        ...(qrEventId ? { event_id: qrEventId } : {}),
      });
      setFeedback({ type: "success", message: res.detail || "Marked PRESENT." });
      setQrResult({ ok: true, data: { valid: true, already_checked_in: true, registration: res.registration } });
      loadAttendance();
      loadOverview();
      loadRegistrations();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.detail || "Check-in failed.",
      });
    } finally {
      setQrChecking(false);
    }
  };

  const stats = overview?.stats || {};
  const eventsList = useMemo(() => overview?.event_breakdown || [], [overview]);
  const totalRegs = stats.total_registrations || 0;
  const confirmedPct = totalRegs
    ? Math.round(((stats.confirmed_count || 0) / totalRegs) * 100)
    : 0;
  const presentPct = totalRegs
    ? Math.round(((stats.checked_in_count || 0) / totalRegs) * 100)
    : 0;
  const pendingCancelledTotal =
    (stats.pending_count || 0) + (stats.cancelled_count || 0);
  const pendingPct = totalRegs
    ? Math.round((pendingCancelledTotal / totalRegs) * 100)
    : 0;

  const filteredEventsByDate = useMemo(() => {
    return eventsList.filter((ev) => {
      if (filters.day && String(ev.day) !== String(filters.day)) return false;
      if (filters.date && ev.event_date !== filters.date) return false;
      if (filters.date_from && ev.event_date && ev.event_date < filters.date_from)
        return false;
      if (filters.date_to && ev.event_date && ev.event_date > filters.date_to)
        return false;
      if (
        filters.search &&
        !`${ev.title || ev.event_name}`.toLowerCase().includes(filters.search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [eventsList, filters]);

  const toggleSelectAll = () => {
    if (selectedIds.length === regsData.results.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(regsData.results.map((r) => r.id));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  if (authLoading) {
    return (
      <div className="relative z-20 flex min-h-screen items-center justify-center bg-white text-[#156242]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!canUseDashboard) {
    return <CoordinatorLoginCard onSuccess={(data) => completeHeroAuth(data)} />;
  }

  const staffName = user?.full_name || user?.username || "Coordinator";
  const roleLabel =
    role === "MAIN_ADMIN"
      ? "Main Administrator"
      : role === "COORDINATOR"
      ? "Event Coordinator"
      : role === "TEACHER"
      ? "Faculty Coordinator"
      : role;

  const navItems = [
    { id: "overview", label: "Overview", Icon: LayoutDashboard },
    {
      id: "events",
      label: "Events",
      Icon: Calendar,
      badge: eventsList.length,
    },
    {
      id: "registrations",
      label: "Registrations",
      Icon: Users,
      badge: totalRegs,
    },
    {
      id: "attendance",
      label: "Attendance & QR",
      Icon: QrCode,
      badge: stats.checked_in_count || 0,
    },
  ];

  return (
    <div className="relative z-20 flex min-h-screen bg-white text-[#1A2420]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/45 lg:hidden"
        />
      )}

      {/* Left Deep Forest Green Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between bg-[#0C3828] text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Brand */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D69D36]/20 border border-[#D69D36]/40 text-[#F3B749]">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="font-serif text-base font-bold leading-tight text-white">
                  Vibranza 2027
                </p>
                <p className="text-[10px] font-semibold tracking-[0.16em] text-emerald-200/70 uppercase">
                  Coordinator Desk
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="text-white/70 hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Management Links */}
          <div className="px-3 pt-5">
            <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.16em] text-emerald-200/50 uppercase">
              Management
            </p>
            <nav className="space-y-1">
              {navItems.map(({ id, label, Icon, badge }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setActiveTab(id);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-[#1A6B49] text-white shadow-sm"
                        : "text-emerald-100/80 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 opacity-90" />
                      <span>{label}</span>
                    </span>
                    {badge !== undefined && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                          active
                            ? "bg-[#E6A23C] text-[#11221B]"
                            : "bg-white/10 text-emerald-100"
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* System Section */}
            <p className="mt-7 px-3 pb-2 text-[10px] font-bold tracking-[0.16em] text-emerald-200/50 uppercase">
              Tools &amp; Export
            </p>
            <div className="space-y-1">
              {permissions?.can_export_data && (
                <>
                  <button
                    type="button"
                    onClick={() => handleExport("csv")}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-emerald-100/80 transition hover:bg-white/5 hover:text-white"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport("xlsx")}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-emerald-100/80 transition hover:bg-white/5 hover:text-white"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    <span>Export Excel</span>
                  </button>
                </>
              )}
              <Link
                to="/"
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-emerald-100/80 transition hover:bg-white/5 hover:text-white"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Public Fest Site</span>
              </Link>
            </div>
          </div>
        </div>

        {/* User Footer */}
        <div className="border-t border-white/10 p-3.5">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1F7A54] text-xs font-bold text-white">
                {getInitials(staffName)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">
                  {staffName}
                </p>
                <p className="truncate text-[10px] text-emerald-200/70">
                  {roleLabel}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              className="rounded-lg p-1.5 text-emerald-200/75 hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top White Utility Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E5E6DF] bg-white/95 px-4 py-3 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#DCE0D8] p-2 text-[#2E3A34] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#6E7872]">
              <span>Management</span>
              <span>›</span>
              <span className="font-semibold text-[#1A2420] capitalize">
                {activeTab === "attendance" ? "Attendance & QR" : activeTab}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C8680]" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
                placeholder="Search participant, event, ticket..."
                className="w-64 rounded-full border border-[#E2E4DC] bg-[#F7F6F1] py-1.5 pr-3 pl-8 text-xs text-[#1A2420] outline-none focus:border-[#156242] focus:bg-white"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                loadOverview();
                loadRegistrations();
              }}
              title="Refresh Data"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E4DC] bg-white text-[#4E5A54] hover:border-[#156242] hover:text-[#156242]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingOverview || loadingTable ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-8">
          {feedback.message && (
            <div
              className={`mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-medium ${
                feedback.type === "error"
                  ? "border-rose-200 bg-rose-50 text-rose-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              <span>{feedback.message}</span>
              <button
                type="button"
                onClick={() => setFeedback({ type: "", message: "" })}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Header Banner */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#68736D] uppercase">
                —{" "}
                {activeTab === "events"
                  ? "EVENT SCHEDULE & CAPACITY"
                  : activeTab === "attendance"
                  ? "QR CHECK-IN & ATTENDANCE"
                  : activeTab === "overview"
                  ? "COORDINATOR OVERVIEW"
                  : "REGISTRATION MANAGEMENT"}
              </p>
              <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-[#15201B]">
                {activeTab === "events"
                  ? "Assigned Events"
                  : activeTab === "attendance"
                  ? "Attendance & QR Verification"
                  : activeTab === "overview"
                  ? "Fest Coordinator Overview"
                  : "Event Registrations"}
              </h1>
              <p className="mt-1 text-sm text-[#5D6862]">
                Manage participants across your assigned events, filter by event
                or registration date, confirm entries, and mark attendance.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {permissions?.can_export_data && (
                <>
                  <button
                    type="button"
                    disabled={Boolean(exporting)}
                    onClick={() => handleExport("csv")}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#D7DDD6] bg-white px-4 py-2.5 text-xs font-semibold text-[#1A2420] shadow-xs transition hover:border-[#156242] hover:text-[#156242] disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>
                      {exporting === "csv"
                        ? "Exporting..."
                        : `Export CSV (${exportCount})`}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(exporting)}
                    onClick={() => handleExport("xlsx")}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#D7DDD6] bg-white px-4 py-2.5 text-xs font-semibold text-[#1A2420] shadow-xs transition hover:border-[#156242] hover:text-[#156242] disabled:opacity-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-[#156242]" />
                    <span>
                      {exporting === "xlsx"
                        ? "Exporting..."
                        : `Export Excel (${exportCount})`}
                    </span>
                  </button>
                </>
              )}
              {permissions?.can_create_registrations && (
                <button
                  type="button"
                  onClick={() => {
                    setSpotForm((f) => ({
                      ...f,
                      event: f.event || (eventsList[0]?.id ? String(eventsList[0].id) : ""),
                    }));
                    setSpotModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#156242] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#104D34]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Spot Registration</span>
                </button>
              )}
            </div>
          </div>

          {/* 4 Clean KPI Cards */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#E4E6DE] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Users className="h-4 w-4" />
              </div>
              <p className="text-[11px] font-bold tracking-[0.12em] text-[#7A847E] uppercase">
                Total Registrations
              </p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-[#15201B]">
                {totalRegs}
              </p>
              <p className="mt-1.5 text-xs font-medium text-emerald-700">
                ↑ {stats.total_participants || 0} total participants ({stats.team_registrations || 0} teams)
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E6DE] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <p className="text-[11px] font-bold tracking-[0.12em] text-[#7A847E] uppercase">
                Confirmed
              </p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-[#15201B]">
                {stats.confirmed_count || 0}
              </p>
              <p className="mt-1.5 text-xs font-medium text-emerald-700">
                ↑ {confirmedPct}% of registrations
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E6DE] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <UserCheck className="h-4 w-4" />
              </div>
              <p className="text-[11px] font-bold tracking-[0.12em] text-[#7A847E] uppercase">
                Present / Checked In
              </p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-[#15201B]">
                {stats.checked_in_count || 0}
              </p>
              <p className="mt-1.5 text-xs font-medium text-amber-700">
                ↑ {presentPct}% attendance rate
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E6DE] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <XCircle className="h-4 w-4" />
              </div>
              <p className="text-[11px] font-bold tracking-[0.12em] text-[#7A847E] uppercase">
                Pending / Cancelled
              </p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-[#15201B]">
                {pendingCancelledTotal}
              </p>
              <p className="mt-1.5 text-xs font-medium text-[#6C7771]">
                {pendingPct}% ({stats.pending_count || 0} pending · {stats.cancelled_count || 0} cancelled)
              </p>
            </div>
          </div>

          {/* VIEW: OVERVIEW OR REGISTRATIONS */}
          {(activeTab === "registrations" || activeTab === "overview") && (
            <>
              {/* Filter & Date Management Card */}
              <div className="mb-4 space-y-3 rounded-2xl border border-[#E4E6DE] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.02)]">
                {/* Row 1: Status Tabs + Event Dropdown + Search */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { key: "all", label: `All (${totalRegs})` },
                      { key: "confirmed", label: `Confirmed ${stats.confirmed_count || 0}` },
                      { key: "pending", label: `Pending ${stats.pending_count || 0}` },
                      { key: "present", label: `Present ${stats.checked_in_count || 0}` },
                      { key: "cancelled", label: `Cancelled ${stats.cancelled_count || 0}` },
                    ].map((tab) => {
                      const active = statusQuickTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => applyQuickStatusTab(tab.key)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                            active
                              ? "bg-[#E2EFE8] text-[#0F5137]"
                              : "text-[#5D6862] hover:bg-[#F3F4EF] hover:text-[#1A2420]"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={filters.event}
                      onChange={(e) => updateFilter("event", e.target.value)}
                      className="rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-1.5 text-xs font-medium text-[#1A2420] outline-none focus:border-[#156242]"
                    >
                      <option value="">All Assigned Events</option>
                      {eventsList.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          Day {ev.day} — {ev.title || ev.event_name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={filters.registration_type}
                      onChange={(e) => updateFilter("registration_type", e.target.value)}
                      className="rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-1.5 text-xs font-medium text-[#1A2420] outline-none focus:border-[#156242]"
                    >
                      <option value="">All Types</option>
                      <option value="INDIVIDUAL">Individual</option>
                      <option value="TEAM">Team</option>
                    </select>

                    {permissions?.can_export_data ? (
                      <select
                        aria-label="Download filtered registrations"
                        value=""
                        disabled={Boolean(exporting)}
                        onChange={(e) => {
                          const fmt = e.target.value;
                          if (fmt) handleExport(fmt);
                        }}
                        className="cursor-pointer rounded-xl border border-[#B8D7C8] bg-[#E2EFE8] px-3 py-1.5 text-xs font-semibold text-[#0F5137] outline-none transition hover:bg-[#D4E9DF] focus:border-[#156242] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <option value="">
                          {exporting
                            ? `Exporting ${exporting.toUpperCase()}...`
                            : `Download (${exportCount})...`}
                        </option>
                        <option value="csv">Download CSV (.csv)</option>
                        <option value="xlsx">Download Excel (.xlsx)</option>
                      </select>
                    ) : (
                      <span
                        title="Only Teacher, Coordinator, and Main Admin accounts can export data"
                        className="rounded-xl border border-[#E5E8E1] bg-[#FAF9F5] px-3 py-1.5 text-[11px] font-medium text-[#7C8680]"
                      >
                        Download (Teacher/Coordinator only)
                      </span>
                    )}

                    <div className="relative sm:hidden">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#7C8680]" />
                      <input
                        type="text"
                        value={filters.search}
                        onChange={(e) => updateFilter("search", e.target.value)}
                        placeholder="Search..."
                        className="w-40 rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] py-1.5 pr-2.5 pl-8 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Row 2: Dedicated Date Filter Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFF1EC] pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#5A655F] uppercase">
                      <CalendarDays className="h-3.5 w-3.5 text-[#156242]" />
                      <span>Filter by Date:</span>
                    </span>

                    {[
                      { label: "All Dates", day: "", date: "" },
                      { label: "Day 01 (15 Jan)", day: "1", date: "" },
                      { label: "Day 02 (16 Jan)", day: "2", date: "" },
                    ].map((preset) => {
                      const active =
                        filters.day === preset.day &&
                        !filters.date &&
                        !filters.date_from &&
                        !filters.date_to;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setPage(1);
                            setFilters((f) => ({
                              ...f,
                              day: preset.day,
                              date: "",
                              date_from: "",
                              date_to: "",
                            }));
                          }}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? "border-[#156242] bg-[#156242] text-white"
                              : "border-[#DCE0D8] bg-[#FAF9F5] text-[#47534D] hover:border-[#156242]"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={filters.date_scope}
                      onChange={(e) => updateFilter("date_scope", e.target.value)}
                      className="rounded-lg border border-[#DCE0D8] bg-[#FAF9F5] px-2.5 py-1 text-xs font-medium text-[#34403A] outline-none focus:border-[#156242]"
                    >
                      <option value="any">Event or Reg Date</option>
                      <option value="event">Event Date Only</option>
                      <option value="registered">Registered Date Only</option>
                    </select>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-[#6C7771]">Exact:</span>
                      <input
                        type="date"
                        value={filters.date}
                        onChange={(e) =>
                          setFilters((f) => ({
                            ...f,
                            date: e.target.value,
                            date_from: "",
                            date_to: "",
                          }))
                        }
                        className="rounded-lg border border-[#DCE0D8] bg-[#FAF9F5] px-2.5 py-1 text-xs text-[#1A2420] outline-none focus:border-[#156242]"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-[#6C7771]">From:</span>
                      <input
                        type="date"
                        value={filters.date_from}
                        onChange={(e) =>
                          setFilters((f) => ({
                            ...f,
                            date_from: e.target.value,
                            date: "",
                          }))
                        }
                        className="rounded-lg border border-[#DCE0D8] bg-[#FAF9F5] px-2.5 py-1 text-xs text-[#1A2420] outline-none focus:border-[#156242]"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-[#6C7771]">To:</span>
                      <input
                        type="date"
                        value={filters.date_to}
                        onChange={(e) =>
                          setFilters((f) => ({
                            ...f,
                            date_to: e.target.value,
                            date: "",
                          }))
                        }
                        className="rounded-lg border border-[#DCE0D8] bg-[#FAF9F5] px-2.5 py-1 text-xs text-[#1A2420] outline-none focus:border-[#156242]"
                      />
                    </div>

                    {(hasDateFilter ||
                      filters.event ||
                      filters.search ||
                      statusQuickTab !== "all") && (
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <Filter className="h-3 w-3" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Registrations Table Card */}
              <div className="overflow-hidden rounded-2xl border border-[#E4E6DE] bg-white shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[920px] text-left text-sm">
                    <thead className="border-b border-[#EAE5D7] bg-[#F5F1E6] text-[11px] font-bold tracking-[0.1em] text-[#6E6A5E] uppercase">
                      <tr>
                        <th className="w-10 px-4 py-3.5">
                          <input
                            type="checkbox"
                            checked={
                              regsData.results.length > 0 &&
                              selectedIds.length === regsData.results.length
                            }
                            onChange={toggleSelectAll}
                            className="h-3.5 w-3.5 rounded border-[#C8CCC2] accent-[#156242]"
                          />
                        </th>
                        <th className="px-4 py-3.5">Participant / Team</th>
                        <th className="px-4 py-3.5">Event</th>
                        <th className="px-4 py-3.5">Date</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5">Registered</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#F0F1EC]">
                      {loadingTable ? (
                        <tr>
                          <td colSpan={7} className="py-14 text-center text-[#6B7670]">
                            <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#156242]" />
                          </td>
                        </tr>
                      ) : regsData.results.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-14 text-center">
                            <p className="text-sm font-medium text-[#4A554F]">
                              No registrations match the current filters or date range.
                            </p>
                            {hasDateFilter && (
                              <button
                                type="button"
                                onClick={resetDateFilters}
                                className="mt-2 text-xs font-semibold text-[#156242] hover:underline"
                              >
                                Reset date filters
                              </button>
                            )}
                          </td>
                        </tr>
                      ) : (
                        regsData.results.map((reg, idx) => {
                          const displayName =
                            reg.registration_type === "TEAM" && reg.team_name
                              ? reg.team_name
                              : reg.leader_name || "Participant";
                          const subEmail = reg.leader_email || "";
                          const tone = AVATAR_TONES[idx % AVATAR_TONES.length];
                          const isPresent = reg.attendance_status === "PRESENT";
                          const isCancelled = reg.registration_status === "CANCELLED";
                          const isPending = reg.registration_status === "PENDING";

                          return (
                            <tr
                              key={reg.id}
                              className="transition hover:bg-[#FAFBF8]"
                            >
                              <td className="px-4 py-3.5">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(reg.id)}
                                  onChange={() => toggleSelectRow(reg.id)}
                                  className="h-3.5 w-3.5 rounded border-[#C8CCC2] accent-[#156242]"
                                />
                              </td>

                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-3">
                                  <div
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${tone}`}
                                  >
                                    {getInitials(displayName)}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="truncate font-semibold text-[#15201B]">
                                      {displayName}
                                    </p>
                                    <p className="truncate text-xs text-[#6B7670]">
                                      {reg.registration_type === "TEAM" && reg.team_name
                                        ? `${reg.leader_name} · ${subEmail}`
                                        : subEmail || reg.ticket_id}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3.5">
                                <p className="font-medium text-[#1A2420]">
                                  {reg.event?.title || reg.event?.event_name}
                                </p>
                                <p className="text-xs text-[#6B7670]">
                                  {reg.registration_type === "TEAM"
                                    ? `Team (${reg.team_size})`
                                    : "Individual"}{" "}
                                  · {reg.ticket_id}
                                </p>
                              </td>

                              <td className="px-4 py-3.5 text-xs tabular-nums text-[#34403A]">
                                {formatDateLabel(
                                  reg.event?.event_date || reg.created_at
                                )}
                              </td>

                              <td className="px-4 py-3.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {isPresent ? (
                                    <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-sky-700 uppercase">
                                      Present
                                    </span>
                                  ) : isCancelled ? (
                                    <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-rose-700 uppercase">
                                      Cancelled
                                    </span>
                                  ) : isPending ? (
                                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-amber-800 uppercase">
                                      Pending
                                    </span>
                                  ) : (
                                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-emerald-800 uppercase">
                                      Confirmed
                                    </span>
                                  )}
                                  {reg.payment_status === "PENDING" && (
                                    <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                      Pay Pending
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="px-4 py-3.5 text-xs text-[#6B7670]">
                                {formatRelativeTime(reg.created_at)}
                              </td>

                              <td className="px-4 py-3.5">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setDetailRow(reg)}
                                    title="View Details & Manage"
                                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E4DC] bg-white text-[#4A554F] hover:border-[#156242] hover:text-[#156242]"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>

                                  {(permissions?.can_edit_registrations || !isPresent) && (
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        if (permissions?.can_edit_registrations) {
                                          handlePatchRow(
                                            reg.id,
                                            {
                                              attendance_status: isPresent
                                                ? "PENDING"
                                                : "PRESENT",
                                            },
                                            isPresent
                                              ? `Marked ${reg.ticket_id} Pending`
                                              : `Checked in ${reg.ticket_id} (Present)`
                                          );
                                        } else {
                                          try {
                                            const res = await markAttendanceQr({
                                              ticket_id: reg.ticket_id,
                                            });
                                            setFeedback({
                                              type: "success",
                                              message:
                                                res.detail ||
                                                `Checked in ${reg.ticket_id} (Present)`,
                                            });
                                            loadRegistrations();
                                            loadOverview();
                                          } catch (err) {
                                            setFeedback({
                                              type: "error",
                                              message:
                                                err.response?.data?.detail ||
                                                "Check-in failed.",
                                            });
                                          }
                                        }
                                      }}
                                      title={
                                        isPresent
                                          ? "Undo Present"
                                          : "Mark Attendance Present"
                                      }
                                      className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                                        isPresent
                                          ? "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"
                                          : "border-[#E2E4DC] bg-white text-[#4A554F] hover:border-emerald-500 hover:text-emerald-700"
                                      }`}
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                    </button>
                                  )}

                                  {reg.leader_email && (
                                    <a
                                      href={`mailto:${reg.leader_email}`}
                                      title={`Email ${reg.leader_email}`}
                                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E4DC] bg-white text-[#4A554F] hover:border-[#156242] hover:text-[#156242]"
                                    >
                                      <Mail className="h-3.5 w-3.5" />
                                    </a>
                                  )}

                                  {reg.leader_whatsapp && (
                                    <a
                                      href={`tel:${reg.leader_whatsapp}`}
                                      title={`Call ${reg.leader_whatsapp}`}
                                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E4DC] bg-white text-[#4A554F] hover:border-[#156242] hover:text-[#156242]"
                                    >
                                      <Phone className="h-3.5 w-3.5" />
                                    </a>
                                  )}

                                  {permissions?.can_delete_registrations && (
                                    <button
                                      type="button"
                                      onClick={() => setDeleteTarget(reg)}
                                      title="Remove Registration"
                                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E4DC] bg-white text-[#4A554F] hover:border-rose-400 hover:text-rose-600"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEEE8] bg-[#FAF9F5] px-5 py-3 text-xs text-[#5D6862]">
                  <span>
                    Showing page <strong className="text-[#15201B]">{regsData.page}</strong> of{" "}
                    <strong className="text-[#15201B]">{regsData.total_pages || 1}</strong> (
                    {regsData.total} records)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DCE0D8] bg-white px-2.5 py-1.5 font-medium text-[#1A2420] hover:border-[#156242] disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={page >= (regsData.total_pages || 1)}
                      onClick={() => setPage((p) => p + 1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DCE0D8] bg-white px-2.5 py-1.5 font-medium text-[#1A2420] hover:border-[#156242] disabled:opacity-40"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* VIEW: EVENTS BY DATE */}
          {activeTab === "events" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E6DE] bg-white p-4">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { label: "All Event Days", day: "" },
                    { label: "Day 01 (School)", day: "1" },
                    { label: "Day 02 (College)", day: "2" },
                    { label: "Both Days", day: "0" },
                  ].map((d) => (
                    <button
                      key={d.label}
                      type="button"
                      onClick={() => updateFilter("day", d.day)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        filters.day === d.day
                          ? "border-[#156242] bg-[#156242] text-white"
                          : "border-[#DCE0D8] bg-[#FAF9F5] text-[#47534D]"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#68736D]">Event Date:</span>
                  <input
                    type="date"
                    value={filters.date}
                    onChange={(e) => updateFilter("date", e.target.value)}
                    className="rounded-lg border border-[#DCE0D8] bg-[#FAF9F5] px-2.5 py-1.5 text-xs"
                  />
                  {hasDateFilter && (
                    <button
                      type="button"
                      onClick={resetDateFilters}
                      className="text-xs font-semibold text-rose-600 hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEventsByDate.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#E4E6DE] bg-white p-5 shadow-xs transition hover:border-[#156242]/50"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#E2EFE8] px-2.5 py-0.5 text-[11px] font-bold text-[#0F5137]">
                          Day {ev.day === 0 ? "01 & 02" : `0${ev.day}`}
                        </span>
                        <span className="text-xs font-medium text-[#6B7670]">
                          {formatDateLabel(ev.event_date)}
                        </span>
                      </div>
                      <h3 className="mt-3 font-serif text-lg font-bold text-[#15201B]">
                        {ev.title || ev.event_name}
                      </h3>
                      <p className="mt-1 text-xs text-[#6B7670]">
                        Mode: {ev.participation_type} ·{" "}
                        {ev.is_spot_registration_only
                          ? "Spot Registration Only"
                          : ev.is_registration_open
                            ? "Registrations Open"
                            : "Closed"}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#F0F1EC] pt-4">
                      <div className="flex gap-4 text-xs">
                        <div>
                          <p className="text-[#6B7670]">Registrations</p>
                          <p className="text-base font-bold text-[#15201B] tabular-nums">
                            {ev.registration_count || 0}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#6B7670]">Present</p>
                          <p className="text-base font-bold text-emerald-700 tabular-nums">
                            {ev.checked_in_count || 0}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          updateFilter("event", String(ev.id));
                          setActiveTab("registrations");
                        }}
                        className="rounded-xl bg-[#156242] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#104D34]"
                      >
                        Manage →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: ATTENDANCE & QR DESK */}
          {activeTab === "attendance" && (
            <div className="grid gap-6 lg:grid-cols-5">
              <div className="rounded-2xl border border-[#E4E6DE] bg-white p-6 lg:col-span-2">
                <h2 className="font-serif text-xl font-bold text-[#15201B]">
                  QR / Ticket Check-In
                </h2>
                <p className="mt-1 text-xs text-[#64706A]">
                  Enter or scan a participant or team leader&apos;s QR token or
                  Ticket ID (`VB27-...`) to verify and mark attendance PRESENT.
                </p>

                <form onSubmit={handleQrVerify} className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#34403A]">
                      Event Filter (Optional)
                    </label>
                    <select
                      value={qrEventId}
                      onChange={(e) => setQrEventId(e.target.value)}
                      className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2 text-xs outline-none focus:border-[#156242]"
                    >
                      <option value="">Any Assigned Event</option>
                      {eventsList.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.title || ev.event_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#34403A]">
                      Ticket ID or QR Payload *
                    </label>
                    <input
                      type="text"
                      required
                      value={qrInput}
                      onChange={(e) => setQrInput(e.target.value)}
                      placeholder="VB27-E1-... or scanned QR token"
                      className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#156242]"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={qrChecking}
                      className="flex-1 rounded-xl border border-[#156242] bg-white py-2.5 text-xs font-semibold text-[#156242] hover:bg-[#E2EFE8]"
                    >
                      Verify Pass
                    </button>
                    <button
                      type="button"
                      disabled={qrChecking || !qrInput.trim()}
                      onClick={handleQrMarkPresent}
                      className="flex-1 rounded-xl bg-[#156242] py-2.5 text-xs font-semibold text-white hover:bg-[#104D34] disabled:opacity-50"
                    >
                      Mark Present
                    </button>
                  </div>
                </form>

                {qrResult && (
                  <div
                    className={`mt-4 rounded-xl border p-4 text-xs ${
                      qrResult.ok
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-rose-200 bg-rose-50 text-rose-800"
                    }`}
                  >
                    {qrResult.ok ? (
                      <div className="space-y-1">
                        <p className="font-bold">
                          ✓ Valid Ticket: {qrResult.data.registration?.ticket_id}
                        </p>
                        <p>
                          Name:{" "}
                          {qrResult.data.registration?.team_name ||
                            qrResult.data.registration?.leader_name}
                        </p>
                        <p>
                          Event:{" "}
                          {qrResult.data.registration?.event?.title ||
                            qrResult.data.registration?.event?.event_name}
                        </p>
                        <p>
                          Attendance:{" "}
                          <strong>
                            {qrResult.data.already_checked_in
                              ? "ALREADY PRESENT"
                              : "PENDING"}
                          </strong>
                        </p>
                      </div>
                    ) : (
                      <p className="font-medium">{qrResult.message}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#E4E6DE] bg-white lg:col-span-3">
                <div className="flex items-center justify-between border-b border-[#EAE5D7] bg-[#F5F1E6] px-5 py-3.5">
                  <h3 className="text-xs font-bold tracking-wider text-[#5A564C] uppercase">
                    Checked-In Registrations ({attendanceList.length})
                  </h3>
                  <Clock className="h-4 w-4 text-[#6E6A5E]" />
                </div>
                <div className="divide-y divide-[#F0F1EC]">
                  {attendanceList.length === 0 ? (
                    <p className="py-12 text-center text-xs text-[#6B7670]">
                      No participants checked in yet for the selected scope.
                    </p>
                  ) : (
                    attendanceList.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between gap-4 px-5 py-3.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#15201B]">
                            {att.team_name || att.leader_name}{" "}
                            <span className="font-normal text-[#6B7670]">
                              ({att.ticket_id})
                            </span>
                          </p>
                          <p className="text-[#6B7670]">
                            {att.event?.title || att.event?.event_name} ·{" "}
                            {att.registration_type}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-bold text-sky-700 uppercase">
                            Present
                          </span>
                          <p className="mt-1 text-[11px] text-[#6B7670]">
                            {formatRelativeTime(att.checked_in_at)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Registration Detail & Status Modal */}
      {detailRow && (
        <div
          onClick={() => setDetailRow(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E6DE] bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#F0F1EC] pb-4">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-[#156242] uppercase">
                  {detailRow.ticket_id} · {detailRow.registration_type}
                </p>
                <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#15201B]">
                  {detailRow.team_name || detailRow.leader_name}
                </h2>
                <p className="text-xs text-[#6B7670]">
                  {detailRow.event?.title || detailRow.event?.event_name} ·{" "}
                  {formatDateLabel(detailRow.event?.event_date || detailRow.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailRow(null)}
                className="rounded-lg border border-[#E2E4DC] p-1.5 text-[#5D6862] hover:text-[#15201B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl bg-[#FAF9F5] p-3.5">
                <p className="font-bold text-[#6B7670] uppercase">Leader Contact</p>
                <p className="mt-1 font-semibold text-[#15201B]">
                  {detailRow.leader_name}
                </p>
                <p className="text-[#4A554F]">{detailRow.leader_email}</p>
                <p className="text-[#4A554F]">{detailRow.leader_whatsapp}</p>
              </div>
              <div className="rounded-xl bg-[#FAF9F5] p-3.5">
                <p className="font-bold text-[#6B7670] uppercase">Institution</p>
                <p className="mt-1 font-semibold text-[#15201B]">
                  {detailRow.institution_name || "—"}
                </p>
                <p className="text-[#4A554F]">
                  {detailRow.class_course_dept || "—"}{" "}
                  {detailRow.semester ? `(${detailRow.semester})` : ""}
                </p>
                <p className="mt-1 text-[#4A554F]">
                  Payment Ref: {detailRow.payment_reference || "—"}
                </p>
              </div>
            </div>

            {/* Team Members List */}
            {Array.isArray(detailRow.team_members) &&
              detailRow.team_members.length > 0 && (
                <div className="mt-4 rounded-xl border border-[#EAE5D7] bg-[#FBF9F4] p-4">
                  <p className="mb-2 text-xs font-bold tracking-wider text-[#5A564C] uppercase">
                    Team Members ({detailRow.team_members.length})
                  </p>
                  <div className="space-y-1.5 text-xs">
                    {detailRow.team_members.map((m, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-[#ECEEE8]"
                      >
                        <span className="font-medium text-[#15201B]">
                          {idx + 1}. {m.name || m.full_name || "Member"}
                        </span>
                        <span className="text-[#6B7670]">
                          {m.email || m.class_course_dept || ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* Payment Screenshot Preview */}
            {detailRow.payment_screenshot && (
              <div className="mt-4">
                <p className="mb-1.5 text-xs font-bold text-[#6B7670] uppercase">
                  Payment Receipt
                </p>
                <a
                  href={resolveBackendAssetUrl(detailRow.payment_screenshot)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#156242] hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open Payment Screenshot</span>
                </a>
              </div>
            )}

            {/* Status Management Controls */}
            {permissions?.can_edit_registrations && (
              <div className="mt-5 grid gap-3 border-t border-[#F0F1EC] pt-4 sm:grid-cols-3 text-xs">
                <div>
                  <label className="mb-1 block font-semibold text-[#34403A]">
                    Registration Status
                  </label>
                  <select
                    value={detailRow.registration_status}
                    onChange={(e) =>
                      handlePatchRow(detailRow.id, {
                        registration_status: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2 font-medium"
                  >
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="PENDING">Pending</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#34403A]">
                    Payment Status
                  </label>
                  <select
                    value={detailRow.payment_status}
                    onChange={(e) =>
                      handlePatchRow(detailRow.id, {
                        payment_status: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2 font-medium"
                  >
                    <option value="VERIFIED">Verified</option>
                    <option value="PENDING">Pending Verification</option>
                    <option value="SPOT_PAID">Spot Paid</option>
                    <option value="NOT_REQUIRED">Not Required</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#34403A]">
                    Attendance
                  </label>
                  <select
                    value={detailRow.attendance_status}
                    onChange={(e) =>
                      handlePatchRow(detailRow.id, {
                        attendance_status: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2 font-medium"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="PRESENT">Present</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Spot Registration Modal */}
      {spotModalOpen && (
        <div
          onClick={() => setSpotModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E4E6DE] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#F0F1EC] pb-3">
              <h2 className="font-serif text-xl font-bold text-[#15201B]">
                Add Spot Registration
              </h2>
              <button
                type="button"
                onClick={() => setSpotModalOpen(false)}
                className="text-[#6B7670] hover:text-[#15201B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSpotSubmit} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold">Event *</label>
                <select
                  required
                  value={spotForm.event}
                  onChange={(e) =>
                    setSpotForm((f) => ({ ...f, event: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2"
                >
                  <option value="">Select event</option>
                  {eventsList.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title || ev.event_name}
                      {ev.is_spot_registration_only ? " (Spot Reg Only)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={spotForm.full_name}
                    onChange={(e) =>
                      setSpotForm((f) => ({ ...f, full_name: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Email *</label>
                  <input
                    type="email"
                    required
                    value={spotForm.email}
                    onChange={(e) =>
                      setSpotForm((f) => ({ ...f, email: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={spotForm.whatsapp_number}
                    onChange={(e) =>
                      setSpotForm((f) => ({
                        ...f,
                        whatsapp_number: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Category *</label>
                  <select
                    value={spotForm.category}
                    onChange={(e) =>
                      setSpotForm((f) => ({ ...f, category: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2"
                  >
                    <option value="COLLEGE">College</option>
                    <option value="SCHOOL">School</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">
                    {spotForm.category === "SCHOOL" ? "School Name *" : "College Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={spotForm.institution_name}
                    onChange={(e) =>
                      setSpotForm((f) => ({
                        ...f,
                        institution_name: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    {spotForm.category === "SCHOOL" ? "Class *" : "Course / Dept *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={spotForm.class_course_dept}
                    onChange={(e) =>
                      setSpotForm((f) => ({
                        ...f,
                        class_course_dept: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2"
                  />
                </div>
              </div>

              {spotForm.category === "COLLEGE" && (
                <div>
                  <label className="mb-1 block font-semibold">Year *</label>
                  <input
                    type="text"
                    required
                    value={spotForm.semester}
                    onChange={(e) =>
                      setSpotForm((f) => ({ ...f, semester: e.target.value }))
                    }
                    placeholder="e.g. 2nd Year"
                    className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2"
                  />
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Type</label>
                  <select
                    value={spotForm.registration_type}
                    onChange={(e) =>
                      setSpotForm((f) => ({
                        ...f,
                        registration_type: e.target.value,
                        team_size: e.target.value === "INDIVIDUAL" ? 1 : 2,
                      }))
                    }
                    className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2"
                  >
                    <option value="INDIVIDUAL">Individual</option>
                    <option value="TEAM">Team</option>
                  </select>
                </div>
                {spotForm.registration_type === "TEAM" && (
                  <div>
                    <label className="mb-1 block font-semibold">Team Name</label>
                    <input
                      type="text"
                      value={spotForm.team_name}
                      onChange={(e) =>
                        setSpotForm((f) => ({ ...f, team_name: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] px-3 py-2"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={spotSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#156242] py-2.5 text-xs font-semibold text-white hover:bg-[#104D34] disabled:opacity-50"
              >
                {spotSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                <span>Create Spot Registration</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#E4E6DE] bg-white p-6 shadow-xl"
          >
            <h3 className="font-serif text-lg font-bold text-[#15201B]">
              Remove Registration {deleteTarget.ticket_id}?
            </h3>
            <p className="mt-1 text-xs text-[#6B7670]">
              This will soft-delete the registration from active event rosters.
            </p>
            <form onSubmit={handleConfirmDelete} className="mt-4 space-y-3">
              <textarea
                rows={2}
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="Reason (optional)"
                className="w-full rounded-xl border border-[#DCE0D8] bg-[#FAF9F5] p-3 text-xs outline-none focus:border-[#156242]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-xl border border-[#DCE0D8] px-4 py-2 text-xs font-semibold text-[#4A554F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deleting}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {deleting ? "Removing..." : "Remove"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
