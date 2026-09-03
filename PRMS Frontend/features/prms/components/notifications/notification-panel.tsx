"use client";

import { useState, useRef, useEffect } from "react";
import { Bell, X } from "lucide-react";

/**
 * NotificationPanel
 *
 * The PRMS backend does not yet have a notification implementation.
 * This panel shows an empty state rather than fake/demo notifications.
 *
 * When the notification API is available, replace the empty `notifications`
 * state with a real React Query hook (e.g. useNotifications()).
 */
export function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const panelRef        = useRef<HTMLDivElement>(null);

  // No real notifications yet — backend notification feature is pending.
  const notifications: never[] = [];
  const unread = 0;

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#c1121f] text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 top-11 z-50 w-[320px] rounded-2xl border border-gray-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <span className="text-sm font-bold text-gray-900">Notifications</span>
            <button
              onClick={() => setOpen(false)}
              className="rounded p-0.5 text-gray-400 hover:text-gray-700"
              aria-label="Close notifications"
            >
              <X size={14} />
            </button>
          </div>

          {/* Empty state */}
          <div className="py-12 text-center">
            <Bell className="mx-auto mb-3 h-8 w-8 text-gray-300" />
            <p className="text-sm font-medium text-gray-500">No notifications available.</p>
            <p className="mt-1 text-xs text-gray-400">
              You're all caught up.
            </p>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-100 px-4 py-2.5 text-center">
            <a
              href="/prms/audit"
              className="text-xs font-medium text-[#1e50c8] hover:underline"
              onClick={() => setOpen(false)}
            >
              View activity log →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
