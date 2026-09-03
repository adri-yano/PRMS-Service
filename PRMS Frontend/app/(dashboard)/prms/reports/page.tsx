"use client";

import { Card, CardContent } from "@/components/ui/card";
import { BarChart3, FileText, Info } from "lucide-react";

/**
 * Reports Page
 *
 * The PRMS backend does not yet have a report-generation API.
 * This page shows an informational empty state rather than fake/demo report records.
 *
 * When the reports API is implemented, replace this with a real data-driven UI
 * backed by React Query hooks that call the PRMS backend report endpoints.
 */
export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reports</h2>
          <p className="text-sm text-gray-500 mt-0.5">Procurement analytics and reporting</p>
        </div>
      </div>

      {/* Summary cards — all zeros until API exists */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Available Reports", value: 0, bg: "bg-green-500",  icon: FileText  },
          { label: "Pending",           value: 0, bg: "bg-amber-500",  icon: BarChart3 },
          { label: "Total Reports",     value: 0, bg: "bg-blue-500",   icon: FileText  },
        ].map(({ label, value, bg, icon: Icon }) => (
          <Card key={label} className="border border-gray-200 bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
              </div>
              <div className={`h-10 w-10 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon className="h-5 w-5 text-white" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty state */}
      <Card className="border border-gray-200 bg-white">
        <CardContent className="py-20 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
            <BarChart3 className="h-7 w-7 text-gray-400" />
          </div>
          <p className="text-base font-semibold text-gray-600">No report data available.</p>
          <p className="mt-2 max-w-sm mx-auto text-sm text-gray-400">
            Procurement reports will appear here once the reporting API is available.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-2 text-xs text-blue-700">
            <Info className="h-3.5 w-3.5 flex-shrink-0" />
            Reports will be generated from real PostgreSQL data — no demo records will be shown.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
