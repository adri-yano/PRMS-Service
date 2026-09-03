"use client";

import { BarChart3 } from "lucide-react";

/**
 * SpendChart — placeholder until FMS (Finance Management System) integration
 * provides real budget/spend data.
 *
 * The previous implementation used hardcoded mock data which has been removed.
 * This component will be implemented once the FMS API is available.
 */
export function SpendChart() {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-2">
      <BarChart3 className="h-10 w-10 text-gray-300" />
      <p className="text-sm font-medium text-gray-500">Spend analysis not available.</p>
      <p className="text-xs text-gray-400">Requires FMS integration (pending).</p>
    </div>
  );
}
