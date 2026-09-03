"use client";

import { useState, useRef, useEffect } from "react";
import { Search, HelpCircle, Menu, BookOpen, MessageCircle, Settings, ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserMenu } from "@/features/auth/components/user-menu";
import { NotificationPanel } from "@/features/prms/components/notifications/notification-panel";
import { useAuth } from "@/features/auth/contexts/auth-context";
import { ROLES } from "@/features/auth/types/roles";
import { usePathname, useRouter } from "next/navigation";
import { useDashboardStats } from "@/features/prms/hooks/use-dashboard";
import { API_CONFIG } from "@/lib/api";

// ─── Breadcrumb ───────────────────────────────────────────────────────────────

function useBreadcrumb() {
  const pathname = usePathname();
  const segments = pathname
    .replace(/^\/prms\/?/, "")
    .split("/")
    .filter(Boolean);

  const label = segments.length
    ? segments[0]
        .split("-")
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" ")
    : "Dashboard";

  return { top: "Procurement & Resource Management", sub: label };
}

// ─── Backend reachability check ───────────────────────────────────────────────

/**
 * Polls the Spring Boot actuator health endpoint once on mount and then
 * every 60 s.  Uses the same base URL as the rest of the API client but
 * replaces "/api/v1" with "/actuator/health".
 *
 * Returns true  → backend is reachable and healthy
 * Returns false → backend is unreachable or returned an error
 */
function useBackendHealth() {
  const [online, setOnline] = useState<boolean | null>(null); // null = checking

  useEffect(() => {
    const healthUrl = API_CONFIG.baseUrl.replace(/\/api\/v1\/?$/, "") + "/actuator/health";

    async function check() {
      try {
        const res = await fetch(healthUrl, {
          method: "GET",
          signal: AbortSignal.timeout(5000),
          // No auth header required — Spring Security has permitAll for /actuator/health
        });
        setOnline(res.ok);
      } catch {
        setOnline(false);
      }
    }

    check();
    const interval = setInterval(check, 60_000);
    return () => clearInterval(interval);
  }, []);

  return online;
}

// ─── Help panel ───────────────────────────────────────────────────────────────

function HelpPanel() {
  const [open, setOpen] = useState(false);
  const ref             = useRef<HTMLDivElement>(null);
  const router          = useRouter();

  useEffect(() => {
    function close(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const items = [
    { icon: BookOpen,       label: "User Guide",            sub: "How to use PRMS",               action: () => { window.open("https://insa.gov.et", "_blank"); setOpen(false); } },
    { icon: MessageCircle,  label: "Contact Support",       sub: "support@insa.gov.et",            action: () => { window.location.href = "mailto:support@insa.gov.et"; setOpen(false); } },
    { icon: Settings,       label: "System Settings",       sub: "Configure PRMS preferences",    action: () => { router.push("/prms/settings"); setOpen(false); } },
    { icon: ExternalLink,   label: "INSA Portal",           sub: "insa.gov.et",                   action: () => { window.open("https://insa.gov.et", "_blank"); setOpen(false); } },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800 ${open ? "bg-gray-100 text-gray-800" : ""}`}
        aria-label="Help"
      >
        <HelpCircle size={18} />
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-72 rounded-2xl border border-gray-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <span className="text-sm font-bold text-gray-900">Help &amp; Support</span>
            <button onClick={() => setOpen(false)} className="rounded p-0.5 text-gray-400 hover:text-gray-700"><X size={14} /></button>
          </div>

          <div className="p-2">
            {items.map(({ icon: Icon, label, sub, action }) => (
              <button
                key={label}
                onClick={action}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100">
                  <Icon className="h-4 w-4 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{label}</p>
                  <p className="text-xs text-gray-400">{sub}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="border-t border-gray-100 px-4 py-2.5 text-center">
            <p className="text-xs text-gray-400">PRMS v1.0 · INSA ERP System</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Stat chip ────────────────────────────────────────────────────────────────

function StatChip({
  dot,
  label,
  value,
  valueClass = "text-gray-800 font-semibold",
  loading = false,
}: {
  dot?: string;
  label: string;
  value?: string | number;
  valueClass?: string;
  loading?: boolean;
}) {
  return (
    <div className="flex flex-shrink-0 items-center gap-1.5">
      {dot && <span className={`h-2 w-2 rounded-full ${dot}`} />}
      <span className="text-xs text-gray-400">{label}</span>
      {loading ? (
        <span className="text-xs text-gray-400">…</span>
      ) : (
        value !== undefined && (
          <span className={`text-xs ${valueClass}`}>{value}</span>
        )
      )}
    </div>
  );
}

// ─── Stats strip per role ─────────────────────────────────────────────────────

function AdminStatsStrip() {
  const { data: stats, isLoading } = useDashboardStats();
  const backendOnline = useBackendHealth();

  // Determine the system status dot colour
  const statusDot =
    backendOnline === null
      ? "bg-gray-400"          // still checking
      : backendOnline
      ? "bg-green-500"         // online
      : "bg-red-500";          // offline

  const statusLabel =
    backendOnline === null
      ? "System: Checking…"
      : backendOnline
      ? "System: Online"
      : "System: Offline";

  return (
    <div className="flex items-center gap-6 overflow-x-auto border-t border-gray-100 px-6 py-1.5 no-scrollbar">
      <StatChip dot={statusDot} label={statusLabel} />
      <StatChip
        label="Open PRs:"
        value={stats?.openPurchaseRequests}
        loading={isLoading}
      />
      <StatChip
        label="Pending Approvals:"
        value={stats?.pendingApprovals}
        valueClass="text-amber-600 font-semibold"
        loading={isLoading}
      />
      <StatChip
        label="Active Suppliers:"
        value={stats?.activeVendors}
        loading={isLoading}
      />
      <StatChip
        label="Unpaid Invoices:"
        value={stats?.pendingInvoices}
        valueClass="text-red-600 font-semibold"
        loading={isLoading}
      />
    </div>
  );
}

function RequesterStatsStrip() {
  const { data: stats, isLoading } = useDashboardStats();
  const backendOnline = useBackendHealth();

  const statusDot =
    backendOnline === null ? "bg-gray-400" : backendOnline ? "bg-green-500" : "bg-red-500";
  const statusLabel =
    backendOnline === null ? "System: Checking…" : backendOnline ? "System: Online" : "System: Offline";

  return (
    <div className="flex items-center gap-6 overflow-x-auto border-t border-gray-100 px-6 py-1.5 no-scrollbar">
      <StatChip dot={statusDot} label={statusLabel} />
      <StatChip
        label="My Open PRs:"
        value={stats?.openPurchaseRequests}
        loading={isLoading}
      />
      <StatChip
        label="Pending:"
        value={stats?.pendingApprovals}
        valueClass="text-amber-600 font-semibold"
        loading={isLoading}
      />
    </div>
  );
}

function SupplierStatsStrip() {
  const { data: stats, isLoading } = useDashboardStats();
  const backendOnline = useBackendHealth();

  const statusDot =
    backendOnline === null ? "bg-gray-400" : backendOnline ? "bg-green-500" : "bg-red-500";
  const statusLabel =
    backendOnline === null ? "System: Checking…" : backendOnline ? "System: Online" : "System: Offline";

  return (
    <div className="flex items-center gap-6 overflow-x-auto border-t border-gray-100 px-6 py-1.5 no-scrollbar">
      <StatChip dot={statusDot} label={statusLabel} />
      <StatChip
        label="Available RFQs:"
        value={stats?.openRfqs}
        loading={isLoading}
      />
      <StatChip
        label="Active POs:"
        value={stats?.totalPurchaseOrders}
        loading={isLoading}
      />
    </div>
  );
}

// ─── Main header ──────────────────────────────────────────────────────────────

export function PRMSHeader() {
  const { role } = useAuth();
  const { top } = useBreadcrumb();

  const showSearch =
    role === ROLES.PROCUREMENT_ADMIN || role === ROLES.SUPPLIER;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left — title */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-9 w-9 text-gray-500 hover:bg-gray-100"
          >
            <Menu size={20} />
          </Button>

          <div>
            <p className="text-[13px] font-medium text-gray-900">{top}</p>
            <p className="text-xs text-gray-400">INSA Enterprise Resource Planning System</p>
          </div>
        </div>

        {/* Right — search + actions */}
        <div className="flex items-center gap-2">
          {showSearch && (
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
              <Input
                type="search"
                placeholder="Search…"
                className="h-9 w-56 rounded-full border-gray-200 bg-gray-50 pl-9 pr-4 text-sm placeholder:text-gray-400 focus:bg-white lg:w-72"
              />
            </div>
          )}

          <NotificationPanel />
          <HelpPanel />

          <div className="ml-1 border-l border-gray-200 pl-3">
            <UserMenu />
          </div>
        </div>
      </div>

      {/* Role-aware stats strip — all values come from real backend data */}
      {role === ROLES.PROCUREMENT_ADMIN && <AdminStatsStrip />}
      {role === ROLES.REQUESTER         && <RequesterStatsStrip />}
      {role === ROLES.SUPPLIER          && <SupplierStatsStrip />}
    </header>
  );
}
