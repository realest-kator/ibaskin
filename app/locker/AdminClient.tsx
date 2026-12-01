"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Music2,
  Play,
  ShoppingBag,
  HeartHandshake,
  Sparkles,
  Mic2,
  Settings,
  LogOut,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Check,
  CheckCircle,
  AlertCircle,
  Search,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  ArrowLeft,
  Lock,
  Mail,
  KeyRound,
  Upload,
  ExternalLink,
  BookMarked,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
} from "lucide-react";

// ── Types ────────────────────────────────────────────────────────────────────

interface AdminSession {
  email: string;
  role: string;
}

function AdminUploadButton({
  kind,
  label,
  onUploaded,
}: {
  kind: "image" | "ebook";
  label: string;
  onUploaded: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", kind);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
      } else if (data.url) {
        onUploaded(data.url);
      }
    } catch {
      setError("Network error while uploading");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col items-end gap-1 shrink-0">
      <input
        ref={inputRef}
        type="file"
        accept={kind === "ebook" ? ".pdf,.epub,application/pdf,application/epub+zip" : "image/jpeg,image/png,image/webp,image/gif"}
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold bg-[#0d503f] text-white hover:bg-[#0a3f31] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
      >
        {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
        <span>{uploading ? "Uploading..." : label}</span>
      </button>
      {error && <span className="text-[11px] text-[#d44c0c]">{error}</span>}
    </div>
  );
}

function MediaLibraryPickerButton({
  kind = "image",
  onSelect,
}: {
  kind?: "image" | "ebook";
  onSelect: (url: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resources, setResources] = useState<Array<{ public_id: string; secure_url: string; format?: string }>>([]);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setErr(null);
    try {
      const resType = kind === "ebook" ? "raw" : "image";
      const res = await fetch(`/api/admin/cloudinary/resources?resource_type=${resType}`);
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to load media library");
      } else {
        setResources(data.resources || []);
      }
    } catch {
      setErr("Network error loading media library");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          load();
        }}
        className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold border border-[#0d503f] text-[#0d503f] hover:bg-[#0d503f] hover:text-white transition-colors whitespace-nowrap cursor-pointer shrink-0"
      >
        <ImageIcon className="w-3.5 h-3.5" />
        <span>Media Library</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white border border-[#1d1e1c14] max-w-3xl w-full max-h-[80vh] flex flex-col shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#1d1e1c14] flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-[#1f1e1d]">
                Select {kind === "ebook" ? "eBook / PDF" : "Image"} from Media Library
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-[#757575] hover:text-[#1f1e1d] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">
              {loading ? (
                <div className="flex items-center justify-center py-12 text-sm text-[#757575] gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading Cloudinary library...</span>
                </div>
              ) : err ? (
                <p className="text-sm text-[#d44c0c] py-6 text-center">{err}</p>
              ) : resources.length === 0 ? (
                <p className="text-sm text-[#757575] py-8 text-center">
                  No {kind === "ebook" ? "raw files" : "images"} found in Cloudinary yet.
                </p>
              ) : kind === "ebook" ? (
                <div className="space-y-2">
                  {resources.map((r) => (
                    <button
                      key={r.public_id}
                      type="button"
                      onClick={() => {
                        onSelect(r.secure_url);
                        setOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 border border-[#1d1e1c14] hover:border-[#0d503f] hover:bg-[#f9f9f9] flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <span className="text-sm font-medium text-[#1f1e1d] truncate">{r.public_id}</span>
                      <span className="text-xs text-[#0d503f] font-semibold shrink-0">Select</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {resources.map((r) => (
                    <button
                      key={r.public_id}
                      type="button"
                      onClick={() => {
                        onSelect(r.secure_url);
                        setOpen(false);
                      }}
                      className="group border border-[#1d1e1c14] hover:border-[#0d503f] overflow-hidden text-left bg-[#f5f5f5] cursor-pointer"
                    >
                      <div className="aspect-square overflow-hidden">
                        <img
                          src={r.secure_url}
                          alt={r.public_id}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="px-2 py-1.5 text-[11px] text-[#666662] truncate bg-white">
                        {r.public_id.split("/").pop()}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

type Tab =
  | "dashboard"
  | "catalog"
  | "journal"
  | "watch"
  | "orders"
  | "donations"
  | "submissions"
  | "whats-new"
  | "media"
  | "settings";

interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: "book" | "magazine" | "music";
  price_usd: number;
  format: "digital" | "physical" | "both";
  cover_image: string;
  description: string;
  heyzine_embed_url?: string;
  download_file_url?: string;
  badge?: string;
  featured: boolean;
  active: boolean;
  year_or_issue?: string;
  external_url?: string;
}

interface JournalPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  read_time: string;
  excerpt: string;
  cover_image: string;
  published_at: string;
  status: "draft" | "published" | "archived";
}

interface Order {
  id: string;
  paystack_reference: string;
  customer_name: string;
  customer_email: string;
  amount_usd: number;
  payment_status: string;
  fulfillment_status: string;
  items: Array<{ title: string; category: string; quantity: number }>;
  created_at: string;
  access_token?: string;
}

interface Donation {
  id: string;
  paystack_reference: string;
  giving_type: string;
  donor_name: string;
  donor_email: string;
  amount_usd: number;
  payment_status: string;
  note?: string;
  created_at: string;
}

interface Submission {
  id: string;
  author_name: string;
  author_email: string;
  title: string;
  excerpt?: string;
  content?: string;
  admin_notes?: string;
  status: string;
  created_at: string;
}

interface WhatsNewItem {
  id: string;
  title: string;
  tag: string;
  summary: string;
  date: string;
  image?: string;
  cta_label?: string;
  cta_href?: string;
  pinned: boolean;
  status: "draft" | "published" | "archived";
}

// ── Toast Component ──────────────────────────────────────────────────────────

function Toast({
  message,
  type,
}: {
  message: string;
  type: "success" | "error";
}) {
  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 shadow-lg text-sm font-medium ${
        type === "success"
          ? "bg-[#0d503f] text-white"
          : "bg-[#d44c0c] text-white"
      }`}
    >
      {type === "success" ? (
        <CheckCircle className="w-4 h-4 shrink-0" />
      ) : (
        <AlertCircle className="w-4 h-4 shrink-0" />
      )}
      {message}
    </div>
  );
}

// ── Login Screen ─────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }: { onLogin: (s: AdminSession) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onLogin({ email: data.email, role: data.role });
      } else {
        setError(data.error || "Invalid credentials.");
      }
    } catch {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0d503f] flex items-center justify-center px-5">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center space-y-2">
          <span className="font-display text-3xl font-semibold text-white">
            iBaskin
          </span>
          <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-[#ffe51f]">
            Admin Portal
          </span>
        </div>
        <form
          onSubmit={handleSubmit}
          className="bg-white p-8 space-y-4 shadow-2xl"
        >
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#757575]" />
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="Admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
          </div>
          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#757575]" />
            <input
              type={showPwd ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-10 py-3 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#757575] hover:text-[#1f1e1d] cursor-pointer"
            >
              {showPwd ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {error && (
            <p className="text-xs text-[#d44c0c] font-medium">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#1f1e1d] hover:bg-[#0d503f] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="bg-white border border-[#1d1e1c14] p-6 space-y-1">
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#757575]">
        {label}
      </div>
      <div className="font-display text-3xl font-semibold text-[#1f1e1d]">
        {value}
      </div>
      {sub && <div className="text-xs text-[#666662]">{sub}</div>}
    </div>
  );
}

// ── Main Admin Dashboard ──────────────────────────────────────────────────────

export default function IBaskinAdmin() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const showToast = useCallback(
    (message: string, type: "success" | "error" = "success") => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 3500);
    },
    []
  );

  // Check existing session
  useEffect(() => {
    fetch("/api/admin/auth/check")
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated && d.email) setSession({ email: d.email, role: d.role });
      })
      .catch(() => {})
      .finally(() => setCheckingSession(false));
  }, []);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setSession(null);
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#0d503f] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <LoginScreen onLogin={setSession} />;
  }

  const NAV_ITEMS: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: "catalog",
      label: "Catalog",
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: "journal",
      label: "Journal",
      icon: <FileText className="w-4 h-4" />,
    },
    { id: "watch", label: "Watch Media", icon: <Play className="w-4 h-4" /> },
    {
      id: "orders",
      label: "Orders & Access",
      icon: <ShoppingBag className="w-4 h-4" />,
    },
    {
      id: "donations",
      label: "Donations",
      icon: <HeartHandshake className="w-4 h-4" />,
    },
    {
      id: "submissions",
      label: "Submissions",
      icon: <Mic2 className="w-4 h-4" />,
    },
    {
      id: "whats-new",
      label: "What's New",
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      id: "media",
      label: "Media",
      icon: <BookMarked className="w-4 h-4" />,
    },
    {
      id: "settings",
      label: "Settings",
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f9f9f9] flex font-sans text-[#1f1e1d]">
      {toast && <Toast message={toast.message} type={toast.type} />}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-60 bg-[#0d503f] text-white flex flex-col transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 lg:static lg:flex`}
      >
        {/* Logo */}
        <div className="px-6 py-5 border-b border-white/10">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-xl font-semibold">iBaskin</span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#ffe51f]">
              MEDIA
            </span>
          </div>
          <div className="text-[11px] text-white/50 mt-0.5">Admin Dashboard</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === item.id
                  ? "bg-white/15 text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t border-white/10 space-y-1">
          <div className="px-3.5 py-2 text-xs text-white/50">
            {session.email}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-10 bg-white border-b border-[#1d1e1c14] px-5 sm:px-8 h-16 flex items-center gap-4">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-1.5 text-[#666662] hover:text-[#1f1e1d] cursor-pointer"
          >
            <LayoutDashboard className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-semibold capitalize">
            {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
          </h1>
        </header>

        {/* Tab Panels */}
        <div className="p-5 sm:p-8">
          {activeTab === "dashboard" && (
            <DashboardTab showToast={showToast} />
          )}
          {activeTab === "catalog" && <CatalogTab showToast={showToast} />}
          {activeTab === "journal" && <JournalTab showToast={showToast} />}
          {activeTab === "watch" && <WatchTab showToast={showToast} />}
          {activeTab === "orders" && <OrdersTab showToast={showToast} />}
          {activeTab === "donations" && <DonationsTab showToast={showToast} />}
          {activeTab === "submissions" && (
            <SubmissionsTab showToast={showToast} />
          )}
          {activeTab === "whats-new" && <WhatsNewTab showToast={showToast} />}
          {activeTab === "media" && <MediaTab showToast={showToast} />}
          {activeTab === "settings" && <SettingsTab showToast={showToast} />}
        </div>
      </div>
    </div>
  );
}

// ── Dashboard Tab ─────────────────────────────────────────────────────────────

function DashboardTab({
  showToast,
}: {
  showToast: (m: string, t?: "success" | "error") => void;
}) {
  const [stats, setStats] = useState({
    total_orders: 0,
    paid_orders: 0,
    total_revenue_usd: 0,
    total_donations_usd: 0,
    pending_submissions: 0,
    pending_counseling: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/ibaskin/stats")
      .then((r) => r.json())
      .then((d) => { if (d.stats) setStats(d.stats); })
      .catch(() => showToast("Could not load stats", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 text-[#0d503f] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Total Orders" value={stats.total_orders} />
        <StatCard label="Paid Orders" value={stats.paid_orders} />
        <StatCard
          label="Revenue (USD)"
          value={`$${stats.total_revenue_usd.toFixed(2)}`}
        />
        <StatCard
          label="Donations (USD)"
          value={`$${stats.total_donations_usd.toFixed(2)}`}
        />
        <StatCard
          label="New Submissions"
          value={stats.pending_submissions}
          sub="Awaiting review"
        />
        <StatCard
          label="Counseling"
          value={stats.pending_counseling}
          sub="Pending"
        />
      </div>

      <div className="bg-white border border-[#1d1e1c14] p-6">
        <h2 className="font-display text-lg font-semibold mb-3">
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0d503f] text-white text-sm font-medium hover:bg-[#0d4c3b] transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            View Live Site
          </a>
          <a
            href="/books"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#1d1e1c14] bg-white text-sm font-medium hover:border-[#0d503f] transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            View Books Page
          </a>
        </div>
      </div>
    </div>
  );
}

// ── Catalog Tab ───────────────────────────────────────────────────────────────

function CatalogTab({
  showToast,
}: {
  showToast: (m: string, t?: "success" | "error") => void;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"all" | "book" | "magazine" | "music">("all");

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/ibaskin/catalog");
    const d = await res.json();
    setProducts(d.products || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this item?")) return;
    const res = await fetch(`/api/admin/ibaskin/catalog/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("Deleted successfully");
      fetchProducts();
    } else {
      showToast("Delete failed", "error");
    }
  };

  const handleSave = async (product: Partial<Product>) => {
    const method = product.id ? "PUT" : "POST";
    const url = product.id
      ? `/api/admin/ibaskin/catalog/${product.id}`
      : "/api/admin/ibaskin/catalog";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });
    if (res.ok) {
      showToast(product.id ? "Updated successfully" : "Created successfully");
      setEditing(null);
      setCreating(false);
      fetchProducts();
    } else {
      const d = await res.json().catch(() => ({}));
      showToast(d.error || "Save failed", "error");
    }
  };

  const filtered = products.filter((p) => {
    if (catFilter !== "all" && p.category !== catFilter) return false;
    if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  if (editing || creating) {
    return (
      <CatalogForm
        initial={editing || undefined}
        onSave={handleSave}
        onCancel={() => { setEditing(null); setCreating(false); }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#757575]" />
          <input
            type="text"
            placeholder="Search catalog..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-[#1d1e1c14] bg-white focus:border-[#0d503f] outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          {(["all", "book", "magazine", "music"] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                catFilter === c
                  ? "bg-[#1f1e1d] text-white border-[#1f1e1d]"
                  : "bg-white text-[#666662] border-[#1d1e1c14] hover:border-[#0d503f]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0d503f] text-white text-sm font-medium hover:bg-[#0d4c3b] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Item
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-[#0d503f] animate-spin" />
        </div>
      ) : (
        <div className="bg-white border border-[#1d1e1c14] overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1d1e1c14] text-left">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Title</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Category</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Price</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Format</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Status</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-[#1d1e1c14] last:border-0 hover:bg-[#f9f9f9]">
                  <td className="px-4 py-3 font-medium text-[#1f1e1d] max-w-[200px] truncate">{p.title}</td>
                  <td className="px-4 py-3">
                    <span className="inline-block px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider bg-[#fff8f5] text-[#d44c0c]">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">${p.price_usd?.toFixed(2)}</td>
                  <td className="px-4 py-3 text-[#666662] capitalize">{p.format}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${p.active ? "text-[#0d503f]" : "text-[#757575]"}`}>
                      {p.active ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                      {p.active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(p)}
                        className="p-1.5 text-[#666662] hover:text-[#0d503f] cursor-pointer"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 text-[#666662] hover:text-[#d44c0c] cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#757575]">
                    No items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CatalogForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Product;
  onSave: (p: Partial<Product>) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<Partial<Product>>(
    initial || {
      title: "",
      slug: "",
      category: "book",
      price_usd: 9.99,
      format: "digital",
      cover_image: "",
      description: "",
      featured: false,
      active: true,
      year_or_issue: "",
      external_url: "",
    }
  );

  const set = (key: keyof Product, value: unknown) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="p-1.5 text-[#666662] hover:text-[#1f1e1d] cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="font-display text-xl font-semibold">
          {initial ? "Edit Item" : "New Catalog Item"}
        </h2>
      </div>

      <div className="bg-white border border-[#1d1e1c14] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Title *</span>
            <input
              type="text"
              required
              value={form.title || ""}
              onChange={(e) => set("title", e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Slug *</span>
            <input
              type="text"
              required
              value={form.slug || ""}
              onChange={(e) => set("slug", e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Category *</span>
            <select
              value={form.category || "book"}
              onChange={(e) => set("category", e.target.value as Product["category"])}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none bg-white"
            >
              <option value="book">Book</option>
              <option value="magazine">Magazine</option>
              <option value="music">Music</option>
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Price (USD) *</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price_usd || 0}
              onChange={(e) => set("price_usd", Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Format</span>
            <select
              value={form.format || "digital"}
              onChange={(e) => set("format", e.target.value as Product["format"])}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none bg-white"
            >
              <option value="digital">Digital Only</option>
              <option value="physical">Physical Only</option>
              <option value="both">Both</option>
            </select>
          </label>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Cover Image URL *</span>
          <div className="flex gap-2 items-start">
            <input
              type="url"
              value={form.cover_image || ""}
              onChange={(e) => set("cover_image", e.target.value)}
              placeholder="https://res.cloudinary.com/..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
            <AdminUploadButton
              kind="image"
              label="Upload Image"
              onUploaded={(url) => set("cover_image", url)}
            />
            <MediaLibraryPickerButton
              kind="image"
              onSelect={(url) => set("cover_image", url)}
            />
          </div>
          <p className="text-[11px] text-[#757575]">Stored in Cloudinary (ibaskin_media/images).</p>
        </div>

        <label className="space-y-1.5 block">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Heyzine Embed URL (online reader)</span>
          <input
            type="url"
            value={form.heyzine_embed_url || ""}
            onChange={(e) => set("heyzine_embed_url", e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            placeholder="https://heyzine.com/flip-book/..."
          />
          <p className="text-[11px] text-[#757575]">Shown as &ldquo;Read Online (Heyzine)&rdquo; to customers after payment.</p>
        </label>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Download File URL (PDF/eBook)</span>
          <div className="flex gap-2 items-start">
            <input
              type="url"
              value={form.download_file_url || ""}
              onChange={(e) => set("download_file_url", e.target.value)}
              placeholder="https://res.cloudinary.com/..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
            <AdminUploadButton
              kind="ebook"
              label="Upload PDF/eBook"
              onUploaded={(url) => set("download_file_url", url)}
            />
            <MediaLibraryPickerButton
              kind="ebook"
              onSelect={(url) => set("download_file_url", url)}
            />
          </div>
          <p className="text-[11px] text-[#757575]">Stored in Cloudinary (ibaskin_media/ebooks). Only accessible to paid customers via secure token.</p>
        </div>

        <label className="space-y-1.5 block">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Description</span>
          <textarea
            rows={3}
            value={form.description || ""}
            onChange={(e) => set("description", e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none resize-none"
          />
        </label>

        <label className="space-y-1.5 block">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Subtitle</span>
          <input
            type="text"
            value={form.subtitle || ""}
            onChange={(e) => set("subtitle", e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none rounded"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Year / Issue</span>
            <input
              type="text"
              value={form.year_or_issue || ""}
              onChange={(e) => set("year_or_issue", e.target.value)}
              placeholder="e.g. 2024 or October 2026"
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none rounded"
            />
          </label>
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">External URL</span>
            <input
              type="url"
              value={form.external_url || ""}
              onChange={(e) => set("external_url", e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none rounded"
            />
            <p className="text-[11px] text-[#757575]">Link to external store (optional)</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-5">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={!!form.featured}
              onChange={(e) => set("featured", e.target.checked)}
              className="w-4 h-4 accent-[#0d503f]"
            />
            <span className="text-sm font-medium">Featured</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={!!form.active}
              onChange={(e) => set("active", e.target.checked)}
              className="w-4 h-4 accent-[#0d503f]"
            />
            <span className="text-sm font-medium">Active (visible on site)</span>
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => onSave(form)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {initial ? "Update Item" : "Create Item"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 border border-[#1d1e1c14] text-sm font-medium hover:border-[#d44c0c] transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Orders Tab ────────────────────────────────────────────────────────────────

function OrdersTab({
  showToast,
}: {
  showToast: (m: string, t?: "success" | "error") => void;
}) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/ibaskin/orders");
    const d = await res.json();
    setOrders(d.orders || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleGrantAccess = async (orderId: string) => {
    const res = await fetch(`/api/admin/ibaskin/orders/${orderId}/grant-access`, {
      method: "POST",
    });
    if (res.ok) {
      showToast("Access granted and email sent");
      fetchOrders();
    } else {
      showToast("Failed to grant access", "error");
    }
  };

  const filtered = orders.filter((o) => {
    if (statusFilter !== "all" && o.payment_status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        o.customer_email.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.paystack_reference.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#757575]" />
          <input
            type="text"
            placeholder="Search by name, email, or reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-[#1d1e1c14] bg-white focus:border-[#0d503f] outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          {(["all", "pending", "paid", "refunded"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                statusFilter === s
                  ? "bg-[#1f1e1d] text-white border-[#1f1e1d]"
                  : "bg-white text-[#666662] border-[#1d1e1c14] hover:border-[#0d503f]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={fetchOrders}
          className="p-2 text-[#666662] hover:text-[#0d503f] border border-[#1d1e1c14] bg-white cursor-pointer"
          title="Refresh"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-[#0d503f] animate-spin" />
        </div>
      ) : (
        <div className="bg-white border border-[#1d1e1c14] overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1d1e1c14] text-left">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Customer</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Amount</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Status</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Date</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="border-b border-[#1d1e1c14] last:border-0 hover:bg-[#f9f9f9]">
                  <td className="px-4 py-3">
                    <div className="font-medium">{o.customer_name}</div>
                    <div className="text-xs text-[#757575]">{o.customer_email}</div>
                    <div className="text-[11px] text-[#757575] font-mono">{o.paystack_reference}</div>
                  </td>
                  <td className="px-4 py-3 font-semibold">${Number(o.amount_usd).toFixed(2)} USD</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                        o.payment_status === "paid"
                          ? "bg-[#0d503f]/10 text-[#0d503f]"
                          : o.payment_status === "pending"
                          ? "bg-[#ffe51f]/30 text-[#1f1e1d]"
                          : "bg-[#d44c0c]/10 text-[#d44c0c]"
                      }`}
                    >
                      {o.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#757575]">
                    {new Date(o.created_at).toLocaleDateString("en-US")}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {o.access_token && (
                        <a
                          href={`/access/${o.access_token}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-[#0d503f] hover:text-[#0d4c3b] cursor-pointer"
                          title="Open Access"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      {o.payment_status === "paid" && !o.access_token && (
                        <button
                          type="button"
                          onClick={() => handleGrantAccess(o.id)}
                          className="text-xs px-2.5 py-1 bg-[#0d503f] text-white hover:bg-[#0d4c3b] transition-colors cursor-pointer"
                        >
                          Grant Access
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-[#757575]">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Donations Tab ─────────────────────────────────────────────────────────────

function DonationsTab({
  showToast,
}: {
  showToast: (m: string, t?: "success" | "error") => void;
}) {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalUsd, setTotalUsd] = useState(0);

  useEffect(() => {
    setLoading(true);
    fetch("/api/admin/ibaskin/donations")
      .then((r) => r.json())
      .then((d) => {
        setDonations(d.donations || []);
        setTotalUsd(d.total_usd || 0);
      })
      .catch(() => showToast("Could not load donations", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#1d1e1c14] p-5 flex items-center gap-6">
        <StatCard
          label="Total Donated"
          value={`$${totalUsd.toFixed(2)}`}
          sub="USD received"
        />
        <StatCard
          label="Total Donors"
          value={donations.filter((d) => d.payment_status === "paid").length}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-[#0d503f] animate-spin" />
        </div>
      ) : (
        <div className="bg-white border border-[#1d1e1c14] overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1d1e1c14] text-left">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Donor</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Type</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Amount</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Status</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Note</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Date</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((d) => (
                <tr key={d.id} className="border-b border-[#1d1e1c14] last:border-0 hover:bg-[#f9f9f9]">
                  <td className="px-4 py-3">
                    <div className="font-medium">{d.donor_name}</div>
                    <div className="text-xs text-[#757575]">{d.donor_email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#0d503f]">
                      {d.giving_type === "partner" ? "Partner" : "One-Time"}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold">${Number(d.amount_usd).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold uppercase ${d.payment_status === "paid" ? "text-[#0d503f]" : "text-[#757575]"}`}>
                      {d.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#666662] max-w-[150px] truncate">{d.note || "—"}</td>
                  <td className="px-4 py-3 text-xs text-[#757575]">
                    {new Date(d.created_at).toLocaleDateString("en-US")}
                  </td>
                </tr>
              ))}
              {donations.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#757575]">
                    No donations yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Submissions Tab ───────────────────────────────────────────────────────────

function SubmissionsTab({
  showToast,
}: {
  showToast: (m: string, t?: "success" | "error") => void;
}) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"stories" | "counseling">("stories");

  const [counselingRequests, setCounselingRequests] = useState<
    Array<{
      id: string;
      requester_name: string;
      requester_email: string;
      message: string;
      status: string;
      created_at: string;
      preferred_time?: string;
      scheduled_at?: string;
      admin_notes?: string;
    }>
  >([]);

  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingNotes, setSavingNotes] = useState<Record<string, boolean>>({});
  const [expandedCounseling, setExpandedCounseling] = useState<Record<string, boolean>>({});
  const [counselingDraft, setCounselingDraft] = useState<Record<string, { scheduled_at?: string; admin_notes?: string }>>({});
  const [savingCounseling, setSavingCounseling] = useState<Record<string, boolean>>({});

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [sRes, cRes] = await Promise.all([
      fetch("/api/admin/ibaskin/submissions"),
      fetch("/api/admin/ibaskin/counseling"),
    ]);
    const sData = await sRes.json().catch(() => ({}));
    const cData = await cRes.json().catch(() => ({}));
    setSubmissions(sData.submissions || []);
    setCounselingRequests(cData.requests || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const updateStatus = async (
    type: "submission" | "counseling",
    id: string,
    status: string
  ) => {
    const url =
      type === "submission"
        ? `/api/admin/ibaskin/submissions/${id}`
        : `/api/admin/ibaskin/counseling/${id}`;
    const res = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast("Status updated");
      fetchData();
    } else {
      showToast("Update failed", "error");
    }
  };

  const saveNotes = async (id: string) => {
    setSavingNotes((p) => ({ ...p, [id]: true }));
    const res = await fetch(`/api/admin/ibaskin/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ admin_notes: notesDraft[id] ?? "" }),
    });
    setSavingNotes((p) => ({ ...p, [id]: false }));
    if (res.ok) showToast("Notes saved");
    else showToast("Save failed", "error");
  };

  const saveCounseling = async (id: string) => {
    setSavingCounseling((p) => ({ ...p, [id]: true }));
    const draft = counselingDraft[id] ?? {};
    const res = await fetch(`/api/admin/ibaskin/counseling/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scheduled_at: draft.scheduled_at,
        admin_notes: draft.admin_notes ?? "",
      }),
    });
    setSavingCounseling((p) => ({ ...p, [id]: false }));
    if (res.ok) showToast("Counseling updated");
    else showToast("Save failed", "error");
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        {(["stories", "counseling"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-semibold capitalize border transition-colors cursor-pointer ${
              tab === t
                ? "bg-[#1f1e1d] text-white border-[#1f1e1d]"
                : "bg-white text-[#666662] border-[#1d1e1c14] hover:border-[#0d503f]"
            }`}
          >
            {t === "stories" ? "Submit a Story" : "Listening Ear"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-[#0d503f] animate-spin" />
        </div>
      ) : tab === "stories" ? (
        <div className="bg-white border border-[#1d1e1c14] overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1d1e1c14] text-left">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Author</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Title</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Status</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Date</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <React.Fragment key={s.id}>
                  <tr className="border-b border-[#1d1e1c14] hover:bg-[#f9f9f9]">
                    <td className="px-4 py-3">
                      <div className="font-medium">{s.author_name}</div>
                      <div className="text-xs text-[#757575]">{s.author_email}</div>
                    </td>
                    <td className="px-4 py-3 font-medium max-w-[180px] truncate">{s.title}</td>
                    <td className="px-4 py-3">
                      <select
                        value={s.status}
                        onChange={(e) => updateStatus("submission", s.id, e.target.value)}
                        className="text-xs border border-[#1d1e1c14] px-2 py-1 outline-none bg-white cursor-pointer"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#757575]">
                      {new Date(s.created_at).toLocaleDateString("en-US")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setExpandedRows((p) => ({ ...p, [s.id]: !p[s.id] }))}
                          className="text-xs text-[#0d503f] hover:underline cursor-pointer"
                        >
                          {expandedRows[s.id] ? "Less" : "View"}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus("submission", s.id, "archived")}
                          className="text-xs text-[#d44c0c] hover:underline cursor-pointer"
                        >
                          Archive
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expandedRows[s.id] && (
                    <tr className="border-b border-[#1d1e1c14] bg-[#f9f9f9]">
                      <td colSpan={5} className="px-4 py-4 space-y-3">
                        {(s as unknown as { excerpt?: string }).excerpt && (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">Excerpt</p>
                            <p className="text-sm text-[#666662]">{(s as unknown as { excerpt?: string }).excerpt}</p>
                          </div>
                        )}
                        {(s as unknown as { content?: string }).content && (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">Content</p>
                            <p className="text-sm text-[#666662] whitespace-pre-wrap">{(s as unknown as { content?: string }).content}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">Admin Notes</p>
                          <textarea
                            rows={3}
                            value={notesDraft[s.id] ?? (s as unknown as { admin_notes?: string }).admin_notes ?? ""}
                            onChange={(e) => setNotesDraft((p) => ({ ...p, [s.id]: e.target.value }))}
                            className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none resize-none"
                            placeholder="Internal notes..."
                          />
                          <button
                            type="button"
                            onClick={() => saveNotes(s.id)}
                            disabled={savingNotes[s.id]}
                            className="mt-2 px-4 py-2 bg-[#0d503f] text-white text-xs font-medium hover:bg-[#0d4c3b] disabled:opacity-50 cursor-pointer"
                          >
                            {savingNotes[s.id] ? "Saving..." : "Save Notes"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {submissions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-[#757575]">
                    No story submissions yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border border-[#1d1e1c14] overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1d1e1c14] text-left">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Requester</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Message</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Status</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Date</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {counselingRequests.map((r) => (
                <React.Fragment key={r.id}>
                  <tr className="border-b border-[#1d1e1c14] hover:bg-[#f9f9f9]">
                    <td className="px-4 py-3">
                      <div className="font-medium">{r.requester_name}</div>
                      <div className="text-xs text-[#757575]">{r.requester_email}</div>
                      {r.preferred_time && (
                        <div className="text-xs text-[#666662] mt-0.5">Preferred: {r.preferred_time}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#666662] max-w-[220px]">
                      <p className={expandedCounseling[r.id] ? "" : "truncate"}>{r.message}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={r.status}
                        onChange={(e) => updateStatus("counseling", r.id, e.target.value)}
                        className="text-xs border border-[#1d1e1c14] px-2 py-1 outline-none bg-white cursor-pointer"
                      >
                        <option value="pending">Pending</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="completed">Completed</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#757575]">
                      {new Date(r.created_at).toLocaleDateString("en-US")}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setExpandedCounseling((p) => ({ ...p, [r.id]: !p[r.id] }))}
                        className="text-xs text-[#0d503f] hover:underline cursor-pointer"
                      >
                        {expandedCounseling[r.id] ? "Less" : "Details"}
                      </button>
                    </td>
                  </tr>
                  {expandedCounseling[r.id] && (
                    <tr className="border-b border-[#1d1e1c14] bg-[#f9f9f9]">
                      <td colSpan={5} className="px-4 py-4 space-y-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">Schedule Session</p>
                          <input
                            type="datetime-local"
                            value={counselingDraft[r.id]?.scheduled_at ?? r.scheduled_at ?? ""}
                            onChange={(e) => setCounselingDraft((p) => ({ ...p, [r.id]: { ...p[r.id], scheduled_at: e.target.value } }))}
                            className="px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
                          />
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">Admin Notes</p>
                          <textarea
                            rows={3}
                            value={counselingDraft[r.id]?.admin_notes ?? r.admin_notes ?? ""}
                            onChange={(e) => setCounselingDraft((p) => ({ ...p, [r.id]: { ...p[r.id], admin_notes: e.target.value } }))}
                            className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none resize-none"
                            placeholder="Internal notes..."
                          />
                          <button
                            type="button"
                            onClick={() => saveCounseling(r.id)}
                            disabled={savingCounseling[r.id]}
                            className="mt-2 px-4 py-2 bg-[#0d503f] text-white text-xs font-medium hover:bg-[#0d4c3b] disabled:opacity-50 cursor-pointer"
                          >
                            {savingCounseling[r.id] ? "Saving..." : "Save"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {counselingRequests.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-[#757575]">
                    No counseling requests yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── What's New Tab ────────────────────────────────────────────────────────────

function WhatsNewTab({
  showToast,
}: {
  showToast: (m: string, t?: "success" | "error") => void;
}) {
  const [items, setItems] = useState<WhatsNewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<WhatsNewItem | null>(null);
  const [creating, setCreating] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/ibaskin/whats-new");
    const d = await res.json();
    setItems(d.items || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this update?")) return;
    const res = await fetch(`/api/admin/ibaskin/whats-new/${id}`, { method: "DELETE" });
    if (res.ok) { showToast("Deleted"); fetchItems(); }
    else showToast("Delete failed", "error");
  };

  const handleSave = async (item: Partial<WhatsNewItem>) => {
    const method = item.id ? "PUT" : "POST";
    const url = item.id ? `/api/admin/ibaskin/whats-new/${item.id}` : "/api/admin/ibaskin/whats-new";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    if (res.ok) {
      showToast(item.id ? "Updated" : "Created");
      setEditing(null);
      setCreating(false);
      fetchItems();
    } else {
      showToast("Save failed", "error");
    }
  };

  if (editing || creating) {
    return (
      <WhatsNewForm
        initial={editing || undefined}
        onSave={handleSave}
        onCancel={() => { setEditing(null); setCreating(false); }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0d503f] text-white text-sm font-medium hover:bg-[#0d4c3b] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Update
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-[#0d503f] animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#1d1e1c14] p-5 flex items-start justify-between gap-4"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d44c0c]">
                    {item.tag}
                  </span>
                  {item.pinned && (
                    <span className="text-[11px] font-semibold text-[#0d503f]">· Pinned</span>
                  )}
                  <span
                    className={`text-[11px] font-semibold ${
                      item.status === "published" ? "text-[#0d503f]" : "text-[#757575]"
                    }`}
                  >
                    · {item.status}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                <p className="text-sm text-[#666662]">{item.summary}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="p-1.5 text-[#666662] hover:text-[#0d503f] cursor-pointer"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 text-[#666662] hover:text-[#d44c0c] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <div className="text-center py-16 text-sm text-[#757575]">
              No updates yet. Create your first &quot;What&apos;s New&quot; item.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function WhatsNewForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: WhatsNewItem;
  onSave: (item: Partial<WhatsNewItem>) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<Partial<WhatsNewItem>>(
    initial || {
      title: "",
      tag: "Update",
      summary: "",
      date: new Date().toISOString().split("T")[0],
      pinned: false,
      status: "draft",
    }
  );

  const set = (key: keyof WhatsNewItem, value: unknown) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onCancel} className="p-1.5 text-[#666662] hover:text-[#1f1e1d] cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="font-display text-xl font-semibold">
          {initial ? "Edit Update" : "New Update"}
        </h2>
      </div>

      <div className="bg-white border border-[#1d1e1c14] p-6 space-y-4">
        <label className="space-y-1.5 block">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Title *</span>
          <input
            type="text"
            value={form.title || ""}
            onChange={(e) => set("title", e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Tag</span>
            <input
              type="text"
              value={form.tag || ""}
              onChange={(e) => set("tag", e.target.value)}
              placeholder="e.g. Book Release, Magazine, Foundation"
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Date</span>
            <input
              type="date"
              value={form.date || ""}
              onChange={(e) => set("date", e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
          </label>
        </div>

        <label className="space-y-1.5 block">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Summary</span>
          <textarea
            rows={3}
            value={form.summary || ""}
            onChange={(e) => set("summary", e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none resize-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">CTA Label</span>
            <input
              type="text"
              value={form.cta_label || ""}
              onChange={(e) => set("cta_label", e.target.value)}
              placeholder="e.g. Get the Book"
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">CTA Link</span>
            <input
              type="text"
              value={form.cta_href || ""}
              onChange={(e) => set("cta_href", e.target.value)}
              placeholder="/books"
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
          </label>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Image URL</span>
          <div className="flex gap-2 items-start">
            <input
              type="url"
              value={form.image || ""}
              onChange={(e) => set("image", e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
            <AdminUploadButton
              kind="image"
              label="Upload Image"
              onUploaded={(url) => set("image", url)}
            />
            <MediaLibraryPickerButton
              kind="image"
              onSelect={(url) => set("image", url)}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 items-center">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={!!form.pinned}
              onChange={(e) => set("pinned", e.target.checked)}
              className="w-4 h-4 accent-[#0d503f]"
            />
            <span className="text-sm font-medium">Pinned (shown first)</span>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Status</span>
            <select
              value={form.status || "draft"}
              onChange={(e) => set("status", e.target.value as WhatsNewItem["status"])}
              className="ml-2 text-sm border border-[#1d1e1c14] px-3 py-1.5 outline-none bg-white"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => onSave(form)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {initial ? "Update" : "Publish Update"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 border border-[#1d1e1c14] text-sm font-medium hover:border-[#d44c0c] transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Journal Tab ──────────────────────────────────────────────────────────────

interface JournalFormState {
  id?: string;
  slug: string;
  title: string;
  category: string;
  readTime: string;
  excerpt: string;
  coverImage: string;
  publishedAt: string;
  content: string; // newline-separated paragraphs in the form
  status: "draft" | "published" | "archived";
}

const BLANK_JOURNAL: JournalFormState = {
  slug: "", title: "", category: "Faith", readTime: "5 min read",
  excerpt: "", coverImage: "", publishedAt: new Date().toISOString().split("T")[0], content: "",
  status: "draft",
};

function JournalTab({ showToast }: { showToast: (m: string, t?: "success" | "error") => void }) {
  const [articles, setArticles] = useState<JournalFormState[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<JournalFormState>(BLANK_JOURNAL);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/ibaskin/journal");
    if (res.ok) {
      const json = await res.json();
      setArticles(json.articles ?? []);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(BLANK_JOURNAL); setEditing(true); };
  const openEdit = (a: JournalFormState) => {
    setForm({
      ...a,
      content: Array.isArray((a as unknown as { content?: string[] }).content) ? (a as unknown as { content: string[] }).content.join("\n\n") : ((a as unknown as { content?: string }).content ?? ""),
      status: (a as unknown as { status?: "draft" | "published" | "archived" }).status ?? "draft",
    });
    setEditing(true);
  };
  const cancel = () => { setEditing(false); setForm(BLANK_JOURNAL); };

  const save = async () => {
    if (!form.slug || !form.title) { showToast("Slug and title are required", "error"); return; }
    setSaving(true);
    const payload = { ...form, content: form.content.split("\n\n").filter(Boolean) };
    const isNew = !form.id;
    const url = isNew ? "/api/admin/ibaskin/journal" : `/api/admin/ibaskin/journal/${form.slug}`;
    const method = isNew ? "POST" : "PUT";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setSaving(false);
    if (res.ok) { showToast(isNew ? "Article created" : "Article updated"); cancel(); load(); }
    else showToast("Save failed", "error");
  };

  const del = async (slug: string) => {
    if (!confirm("Delete this article?")) return;
    const res = await fetch(`/api/admin/ibaskin/journal/${slug}`, { method: "DELETE" });
    if (res.ok) { showToast("Deleted"); load(); }
    else showToast("Delete failed", "error");
  };

  if (editing) return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">{form.id ? "Edit Article" : "New Article"}</h2>
        <button onClick={cancel} className="text-sm text-[#666662] hover:text-[#1f1e1d]">Cancel</button>
      </div>
      <div className="bg-white border border-[#1d1e1c14] p-6 space-y-4">
        {(["title", "slug", "category", "readTime", "coverImage", "publishedAt"] as const).map((f) => (
          <div key={f} className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">{f === "readTime" ? "Read Time" : f === "coverImage" ? "Cover Image URL" : f === "publishedAt" ? "Published Date" : f.charAt(0).toUpperCase() + f.slice(1)}</span>
            <div className="flex gap-2 items-start">
              <input
                type={f === "publishedAt" ? "date" : "text"}
                value={(form as unknown as Record<string, string>)[f]}
                onChange={(e) => setForm((p) => ({ ...p, [f]: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
              />
              {f === "coverImage" && (
                <>
                  <AdminUploadButton
                    kind="image"
                    label="Upload Image"
                    onUploaded={(url) => setForm((p) => ({ ...p, coverImage: url }))}
                  />
                  <MediaLibraryPickerButton
                    kind="image"
                    onSelect={(url) => setForm((p) => ({ ...p, coverImage: url }))}
                  />
                </>
              )}
            </div>
          </div>
        ))}
        <div className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Status</span>
          <select
            value={form.status || "draft"}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as JournalFormState["status"] }))}
            className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none bg-white"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Excerpt</span>
          <textarea rows={2} value={form.excerpt} onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))} className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none resize-y" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Content (separate paragraphs with blank line)</span>
          <textarea rows={10} value={form.content} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none resize-y font-mono" />
        </label>
        <button onClick={save} disabled={saving} className="px-6 py-2.5 bg-[#0d503f] text-white text-sm font-semibold hover:bg-[#0a3f31] disabled:opacity-50 transition-colors">
          {saving ? "Saving..." : form.id ? "Update Article" : "Create Article"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Journal ({articles.length})</h2>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-[#0d503f] text-white text-sm font-semibold hover:bg-[#0a3f31] transition-colors">
          <Plus className="w-4 h-4" /> New Article
        </button>
      </div>
      {loading ? <p className="text-sm text-[#666662]">Loading...</p> : (
        <div className="bg-white border border-[#1d1e1c14] divide-y divide-[#1d1e1c08]">
          {articles.length === 0 && <p className="p-6 text-sm text-[#666662] text-center">No articles yet. Create your first one above.</p>}
          {articles.map((a) => (
            <div key={a.slug} className="flex items-center gap-4 px-5 py-3.5">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1f1e1d] truncate">{a.title}</p>
                <p className="text-xs text-[#666662]">{a.category} · {(a as unknown as { published_at?: string }).published_at ?? a.publishedAt}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => openEdit(a)} className="p-2 text-[#666662] hover:text-[#0d503f]"><Edit className="w-4 h-4" /></button>
                <button onClick={() => del(a.slug)} className="p-2 text-[#666662] hover:text-[#d44c0c]"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Watch Tab ─────────────────────────────────────────────────────────────────

interface WatchFormState {
  id?: string;
  title: string;
  episode: string;
  category: string;
  youtubeEmbedUrl: string;
  youtubeUrl: string;
  description: string;
  thumbnail: string;
  sort_order: number;
  active: boolean;
}

const BLANK_WATCH: WatchFormState = {
  title: "", episode: "", category: "Episode",
  youtubeEmbedUrl: "", youtubeUrl: "", description: "",
  thumbnail: "", sort_order: 0, active: true,
};

function WatchTab({ showToast }: { showToast: (m: string, t?: "success" | "error") => void }) {
  const [videos, setVideos] = useState<WatchFormState[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<WatchFormState>(BLANK_WATCH);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/ibaskin/watch");
    if (res.ok) {
      const json = await res.json();
      setVideos(json.videos ?? []);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(BLANK_WATCH); setEditing(true); };
  const openEdit = (v: WatchFormState) => {
    setForm({
      ...v,
      youtubeEmbedUrl: (v as unknown as { youtube_embed_url?: string }).youtube_embed_url ?? v.youtubeEmbedUrl,
      youtubeUrl: (v as unknown as { youtube_url?: string }).youtube_url ?? v.youtubeUrl,
      thumbnail: (v as unknown as { thumbnail?: string }).thumbnail ?? v.thumbnail ?? "",
      sort_order: (v as unknown as { sort_order?: number }).sort_order ?? v.sort_order ?? 0,
      active: (v as unknown as { active?: boolean }).active !== false,
    });
    setEditing(true);
  };
  const cancel = () => { setEditing(false); setForm(BLANK_WATCH); };

  const save = async () => {
    if (!form.title) { showToast("Title is required", "error"); return; }
    setSaving(true);
    const isNew = !form.id;
    const url = isNew ? "/api/admin/ibaskin/watch" : `/api/admin/ibaskin/watch/${form.id}`;
    const method = isNew ? "POST" : "PUT";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setSaving(false);
    if (res.ok) { showToast(isNew ? "Video added" : "Video updated"); cancel(); load(); }
    else showToast("Save failed", "error");
  };

  const del = async (id: string) => {
    if (!confirm("Delete this video?")) return;
    const res = await fetch(`/api/admin/ibaskin/watch/${id}`, { method: "DELETE" });
    if (res.ok) { showToast("Deleted"); load(); }
    else showToast("Delete failed", "error");
  };

  if (editing) return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">{form.id ? "Edit Video" : "Add Video"}</h2>
        <button onClick={cancel} className="text-sm text-[#666662] hover:text-[#1f1e1d]">Cancel</button>
      </div>
      <div className="bg-white border border-[#1d1e1c14] p-6 space-y-4">
        {([
          { key: "title", label: "Title" },
          { key: "episode", label: "Episode / Series Label" },
          { key: "category", label: "Category" },
          { key: "youtubeUrl", label: "YouTube URL" },
          { key: "youtubeEmbedUrl", label: "YouTube Embed URL" },
        ] as { key: keyof WatchFormState; label: string }[]).map(({ key, label }) => (
          <label key={key} className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">{label}</span>
            <input
              type="text"
              value={(form as unknown as Record<string, string>)[key]}
              onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
          </label>
        ))}
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Description</span>
          <textarea rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none resize-y" />
        </label>
        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Thumbnail</span>
          <div className="flex gap-2 items-start">
            <input
              type="url"
              value={form.thumbnail}
              onChange={(e) => setForm((p) => ({ ...p, thumbnail: e.target.value }))}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
            <AdminUploadButton
              kind="image"
              label="Upload Image"
              onUploaded={(url) => setForm((p) => ({ ...p, thumbnail: url }))}
            />
            <MediaLibraryPickerButton
              kind="image"
              onSelect={(url) => setForm((p) => ({ ...p, thumbnail: url }))}
            />
          </div>
        </div>
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Sort Order</span>
          <input
            type="number"
            min={0}
            value={form.sort_order}
            onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value) }))}
            className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
          />
          <p className="text-[11px] text-[#757575]">Lower number = shown first</p>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
            className="w-4 h-4 accent-[#0d503f]"
          />
          <span className="text-sm font-medium">Active (visible on site)</span>
        </label>
        <button onClick={save} disabled={saving} className="px-6 py-2.5 bg-[#0d503f] text-white text-sm font-semibold hover:bg-[#0a3f31] disabled:opacity-50 transition-colors">
          {saving ? "Saving..." : form.id ? "Update Video" : "Add Video"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Watch Media ({videos.length})</h2>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 bg-[#0d503f] text-white text-sm font-semibold hover:bg-[#0a3f31] transition-colors">
          <Plus className="w-4 h-4" /> Add Video
        </button>
      </div>
      {loading ? <p className="text-sm text-[#666662]">Loading...</p> : (
        <div className="bg-white border border-[#1d1e1c14] divide-y divide-[#1d1e1c08]">
          {videos.length === 0 && <p className="p-6 text-sm text-[#666662] text-center">No videos yet. Add your first one above.</p>}
          {videos.map((v) => (
            <div key={v.id} className="flex items-center gap-4 px-5 py-3.5">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1f1e1d] truncate">{v.title}</p>
                <p className="text-xs text-[#666662]">{v.episode ? `${v.episode} · ` : ""}{v.category}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => openEdit(v)} className="p-2 text-[#666662] hover:text-[#0d503f]"><Edit className="w-4 h-4" /></button>
                <button onClick={() => del(v.id!)} className="p-2 text-[#666662] hover:text-[#d44c0c]"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Media Tab ─────────────────────────────────────────────────────────────────

interface CloudinaryResource {
  public_id: string;
  secure_url: string;
  format: string;
  bytes: number;
  resource_type: string;
  width?: number;
  height?: number;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function MediaTab({
  showToast,
}: {
  showToast: (m: string, t?: "success" | "error") => void;
}) {
  const [resourceType, setResourceType] = useState<"image" | "raw">("image");
  const [items, setItems] = useState<CloudinaryResource[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const fetchMedia = useCallback(
    async (cursor?: string) => {
      if (!cursor) {
        setLoading(true);
        setItems([]);
        setNextCursor(null);
      } else {
        setLoadingMore(true);
      }
      try {
        const params = new URLSearchParams({ resource_type: resourceType });
        if (cursor) params.set("next_cursor", cursor);
        const res = await fetch(`/api/admin/cloudinary/resources?${params.toString()}`);
        const data = await res.json();
        const newItems: CloudinaryResource[] = (data.resources || []).map((r: Record<string, unknown>) => ({
          public_id: r.public_id as string,
          secure_url: (r.url as string) || (r.secure_url as string) || "",
          format: r.format as string,
          bytes: r.bytes as number,
          resource_type: r.resource_type as string,
          width: r.width as number | undefined,
          height: r.height as number | undefined,
        }));
        if (cursor) {
          setItems((prev) => [...prev, ...newItems]);
        } else {
          setItems(newItems);
        }
        setNextCursor(data.next_cursor || null);
      } catch {
        showToast("Failed to load media", "error");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [resourceType, showToast]
  );

  useEffect(() => {
    setSelected(new Set());
    setConfirmDelete(false);
    fetchMedia();
  }, [fetchMedia]);

  const toggleSelect = (publicId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(publicId)) next.delete(publicId);
      else next.add(publicId);
      return next;
    });
  };

  const handleCopyUrls = () => {
    const urls = items
      .filter((item) => selected.has(item.public_id))
      .map((item) => item.secure_url)
      .join("\n");
    navigator.clipboard.writeText(urls).then(() => showToast("URLs copied"));
  };

  const handleDelete = async () => {
    setDeleting(true);
    let count = 0;
    for (const publicId of selected) {
      try {
        await fetch("/api/admin/cloudinary/resources", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ public_id: publicId, resource_type: resourceType }),
        });
        count++;
      } catch {
        // continue
      }
    }
    setDeleting(false);
    setConfirmDelete(false);
    setSelected(new Set());
    showToast(`Deleted ${count} file${count !== 1 ? "s" : ""}`);
    fetchMedia();
  };

  return (
    <div className="space-y-5">
      {/* Toolbar row */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Filter buttons */}
        <div className="flex items-center gap-2">
          {(["image", "raw"] as const).map((rt) => (
            <button
              key={rt}
              type="button"
              onClick={() => setResourceType(rt)}
              className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                resourceType === rt
                  ? "bg-[#1f1e1d] text-white border-[#1f1e1d]"
                  : "bg-white text-[#666662] border-[#1d1e1c14] hover:border-[#0d503f]"
              }`}
            >
              {rt === "image" ? "Images" : "Files"}
            </button>
          ))}
        </div>

        {/* Selection actions */}
        {selected.size > 0 && (
          <div className="flex items-center gap-2 flex-1">
            <span className="text-sm text-[#666662]">{selected.size} selected</span>
            <button
              type="button"
              onClick={handleCopyUrls}
              className="px-4 py-2 border border-[#1d1e1c14] text-sm font-medium hover:border-[#0d503f] transition-colors cursor-pointer bg-white"
            >
              Copy URLs
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="px-4 py-2 border border-[#d44c0c] text-[#d44c0c] text-sm font-medium hover:bg-[#d44c0c] hover:text-white transition-colors cursor-pointer"
            >
              Delete
            </button>
          </div>
        )}

        {/* Upload buttons */}
        <div className="flex items-center gap-2 ml-auto">
          <AdminUploadButton
            kind="image"
            label="Upload Image"
            onUploaded={() => fetchMedia()}
          />
          <AdminUploadButton
            kind="ebook"
            label="Upload File"
            onUploaded={() => fetchMedia()}
          />
        </div>
      </div>

      {/* Confirm delete strip */}
      {confirmDelete && (
        <div className="flex items-center gap-3 px-4 py-3 bg-white border border-[#d44c0c] text-sm">
          <span className="text-[#1f1e1d] font-medium">
            Delete {selected.size} file{selected.size !== 1 ? "s" : ""}?
          </span>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="px-4 py-1.5 bg-[#d44c0c] text-white text-sm font-medium hover:bg-[#b83d0a] disabled:opacity-50 cursor-pointer"
          >
            {deleting ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Deleting...
              </span>
            ) : (
              "Confirm"
            )}
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(false)}
            disabled={deleting}
            className="px-4 py-1.5 border border-[#1d1e1c14] text-sm font-medium hover:border-[#0d503f] disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 text-[#0d503f] animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-sm text-[#757575]">No media found.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {items.map((item) => {
            const isSelected = selected.has(item.public_id);
            const filename = item.public_id.split("/").pop() || item.public_id;
            return (
              <div
                key={item.public_id}
                onClick={() => toggleSelect(item.public_id)}
                className={`relative bg-white border border-[#1d1e1c14] overflow-hidden cursor-pointer select-none transition-all ${
                  isSelected ? "ring-2 ring-[#0d503f]" : ""
                }`}
              >
                {/* Checkbox */}
                <div className="absolute top-2 left-2 z-10">
                  <input
                    type="checkbox"
                    readOnly
                    checked={isSelected}
                    className="w-3.5 h-3.5 accent-[#0d503f] cursor-pointer"
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => toggleSelect(item.public_id)}
                  />
                </div>

                {/* Thumbnail */}
                <div className="aspect-square">
                  {item.resource_type === "image" ? (
                    <img
                      src={item.secure_url}
                      alt={item.public_id}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#f9f9f9] border-b border-[#1d1e1c14] flex items-center justify-center">
                      <span className="text-sm font-semibold text-[#666662] uppercase">
                        {item.format || "file"}
                      </span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="px-2 py-1.5">
                  <p className="text-xs text-[#666662] truncate" title={filename}>
                    {filename}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[11px] text-[#757575]">
                      {formatBytes(item.bytes)}
                    </span>
                    <span className="inline-block px-1.5 py-0.5 text-[10px] font-semibold uppercase bg-[#f9f9f9] border border-[#1d1e1c14] text-[#757575]">
                      {item.format}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Load more */}
      {nextCursor && !loading && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => fetchMedia(nextCursor)}
            disabled={loadingMore}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#1d1e1c14] text-sm font-medium hover:border-[#0d503f] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loadingMore && <Loader2 className="w-4 h-4 animate-spin" />}
            {loadingMore ? "Loading..." : "Load More"}
          </button>
        </div>
      )}
    </div>
  );
}

function SettingsTab({ showToast }: { showToast: (m: string, t?: "success" | "error") => void }) {
  const [settings, setSettings] = useState({ brand_email: "", social_youtube: "", social_instagram: "", social_facebook: "", social_tiktok: "" });
  const [saving, setSaving] = useState(false);
  const [subscribers, setSubscribers] = useState<Array<{ id: string; email: string; created_at: string }>>([]);
  const [subLoading, setSubLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/ibaskin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setSettings({
            brand_email: d.settings.brand_email || "",
            social_youtube: d.settings.social_youtube || "",
            social_instagram: d.settings.social_instagram || "",
            social_facebook: d.settings.social_facebook || "",
            social_tiktok: d.settings.social_tiktok || "",
          });
        }
      })
      .catch(() => {});
  }, []);

  const fetchSubscribers = useCallback(async () => {
    setSubLoading(true);
    const res = await fetch("/api/newsletter");
    const data = await res.json().catch(() => []);
    setSubscribers(Array.isArray(data) ? data : []);
    setSubLoading(false);
  }, []);

  useEffect(() => { fetchSubscribers(); }, [fetchSubscribers]);

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/ibaskin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (res.ok) showToast("Settings saved");
    else showToast("Save failed", "error");
  };

  return (
    <div className="max-w-xl space-y-5">
      <div className="bg-white border border-[#1d1e1c14] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold">Site Settings</h2>

        <label className="space-y-1.5 block">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Contact Email</span>
          <input
            type="email"
            value={settings.brand_email}
            onChange={(e) => setSettings((s) => ({ ...s, brand_email: e.target.value }))}
            placeholder="Contact email"
            className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
          />
        </label>

        {(["social_youtube", "social_instagram", "social_facebook", "social_tiktok"] as const).map((key) => (
          <label key={key} className="space-y-1.5 block">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">
              {key.replace("social_", "").charAt(0).toUpperCase() + key.replace("social_", "").slice(1)} URL
            </span>
            <input
              type="url"
              value={(settings as Record<string, string>)[key]}
              onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
            />
          </label>
        ))}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      <div className="bg-white border border-[#1d1e1c14] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">
            Newsletter Subscribers {!subLoading && <span className="text-[#757575] font-normal text-base">({subscribers.length})</span>}
          </h2>
          <button
            type="button"
            onClick={fetchSubscribers}
            className="p-2 text-[#666662] hover:text-[#0d503f] border border-[#1d1e1c14] cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {subLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 text-[#0d503f] animate-spin" />
          </div>
        ) : subscribers.length === 0 ? (
          <p className="text-sm text-[#757575] py-4 text-center">No subscribers yet.</p>
        ) : (
          <div className="border border-[#1d1e1c14] overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1d1e1c14] text-left">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Email</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]">Subscribed</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((sub) => (
                  <tr key={sub.id} className="border-b border-[#1d1e1c14] last:border-0 hover:bg-[#f9f9f9]">
                    <td className="px-4 py-3 text-sm text-[#1f1e1d]">{sub.email}</td>
                    <td className="px-4 py-3 text-xs text-[#757575]">
                      {new Date(sub.created_at).toLocaleDateString("en-US")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
