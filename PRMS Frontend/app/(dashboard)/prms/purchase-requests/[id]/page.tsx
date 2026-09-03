"use client";

import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, User, Calendar, FileText,
  CheckCircle, Clock, XCircle, AlertCircle, ArrowUpRight,
  ShoppingCart, Loader2, RefreshCw,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useRequisition, useSubmitRequisition } from "@/features/prms/hooks/use-requisitions";
import { prStatusBadge, prStatusLabel, type BackendPRStatus } from "@/lib/prms-api";

export default function PurchaseRequestDetailsPage() {
  const params = useParams();
  const { toast } = useToast();
  const requisitionId = params?.id as string | undefined;
  const { data: req, isLoading, isError, refetch } = useRequisition(requisitionId);
  const submitRequisition = useSubmitRequisition();

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-gray-500">
        <Loader2 className="h-5 w-5 animate-spin text-[#c1121f]" />
        Loading purchase request…
      </div>
    );
  }

  if (isError || !req) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" className="text-gray-600" asChild>
          <a href="/prms/purchase-requests">
            <ArrowLeft className="h-4 w-4 mr-1" />Back to Purchase Requests
          </a>
        </Button>
        <div className="flex flex-col items-center justify-center gap-4 py-16">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="text-gray-600">Unable to load purchase request.</p>
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />Retry
          </Button>
        </div>
      </div>
    );
  }

  const canSubmit = req.status === "DRAFT";
  const canCreatePO = req.status === "APPROVED";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
              <a href="/prms/purchase-requests"><ArrowLeft className="h-4 w-4" /></a>
            </Button>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{req.purpose}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-mono text-xs text-[#1e50c8]">{req.requisitionNumber}</span>
                <Badge className={`${prStatusBadge(req.status)} border-0 text-xs font-semibold`}>
                  {prStatusLabel(req.status)}
                </Badge>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canSubmit && (
            <Button
              className="bg-[#c1121f] hover:bg-[#a00f1a] text-white h-9 text-xs"
              disabled={submitRequisition.isPending}
              onClick={() =>
                submitRequisition.mutate(req.id, {
                  onSuccess: () => toast({ title: "Submitted for approval" }),
                })
              }
            >
              <ArrowUpRight className="h-4 w-4 mr-1.5" />
              {submitRequisition.isPending ? "Submitting…" : "Submit for Approval"}
            </Button>
          )}
          {canCreatePO && (
            <Button className="bg-green-600 hover:bg-green-700 text-white h-9 text-xs" asChild>
              <a href={`/prms/purchase-orders/new?pr=${req.id}`}>
                <ShoppingCart className="h-4 w-4 mr-1.5" />Create Purchase Order
              </a>
            </Button>
          )}
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Estimated Amount",
            value: formatCurrency(req.estimatedAmount ?? 0),
            icon: FileText,
            bg: "bg-blue-500",
          },
          {
            label: "Department",
            value: req.departmentCode,
            icon: User,
            bg: "bg-purple-500",
          },
          {
            label: "Required By",
            value: req.requiredByDate ? formatDate(req.requiredByDate) : "—",
            icon: Calendar,
            bg: "bg-amber-500",
          },
          {
            label: "Status",
            value: prStatusLabel(req.status),
            icon:
              req.status === "APPROVED"
                ? CheckCircle
                : req.status === "REJECTED"
                ? XCircle
                : Clock,
            bg:
              req.status === "APPROVED"
                ? "bg-green-500"
                : req.status === "REJECTED"
                ? "bg-red-500"
                : "bg-gray-500",
          },
        ].map(({ label, value, icon: Icon, bg }) => (
          <Card key={label} className="border border-gray-200 bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5">{value}</p>
              </div>
              <div className={`h-10 w-10 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon className="h-5 w-5 text-white" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detail cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request Details */}
        <Card className="border border-gray-200 bg-white">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-gray-900">Request Details</CardTitle>
            <CardDescription className="text-gray-400">Requisition information from the database</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400">PR Number</p>
                <p className="text-sm font-mono font-semibold text-[#1e50c8]">{req.requisitionNumber}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Status</p>
                <Badge className={`${prStatusBadge(req.status)} border-0 text-xs font-semibold`}>
                  {prStatusLabel(req.status)}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-400">Requester ID</p>
                <p className="text-sm text-gray-800">{req.requesterEmployeeId}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Department Code</p>
                <p className="text-sm text-gray-800">{req.departmentCode}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Required By</p>
                <p className="text-sm text-gray-800">
                  {req.requiredByDate ? formatDate(req.requiredByDate) : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Created</p>
                <p className="text-sm text-gray-800">{formatDate(req.createdAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Financial */}
        <Card className="border border-gray-200 bg-white">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-gray-900">Financial Details</CardTitle>
            <CardDescription className="text-gray-400">Estimated procurement cost</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Estimated Amount</span>
                <span className="text-lg font-bold text-gray-900">
                  {formatCurrency(req.estimatedAmount ?? 0)}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Currency</span>
                <span className="text-sm font-semibold text-gray-800">ETB</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-gray-500">Cost Center / Budget Line</span>
                <span className="text-xs text-gray-400 italic">FMS integration pending</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Item Details */}
        <Card className="border border-gray-200 bg-white lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-gray-900">Item Details</CardTitle>
            <CardDescription className="text-gray-400">Description of items requested</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg bg-gray-50 border border-gray-200 p-4">
              <p className="text-sm text-gray-800 whitespace-pre-wrap">{req.itemDetails}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
