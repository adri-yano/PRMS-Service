"use client";

import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Edit, Download, Printer, Mail, Phone, MapPin,
  Building, User, FileText, ShoppingCart, CreditCard,
  Star, CheckCircle, AlertCircle, Loader2, RefreshCw,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useVendor } from "@/features/prms/hooks/use-vendors";
import type { VendorResponse } from "@/lib/prms-api";

function statusBadge(v: VendorResponse) {
  if (v.blacklisted) return "bg-red-100 text-red-700";
  if (v.performanceScore != null && v.performanceScore >= 4.5) return "bg-blue-100 text-blue-700";
  return "bg-green-100 text-green-700";
}

function statusLabel(v: VendorResponse) {
  if (v.blacklisted) return "Blacklisted";
  if (v.performanceScore != null && v.performanceScore >= 4.5) return "Preferred";
  return "Active";
}

export default function SupplierDetailsPage() {
  const params = useParams();
  const vendorId = params?.id as string | undefined;
  const { data: vendor, isLoading, isError, refetch } = useVendor(vendorId);

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-gray-500">
        <Loader2 className="h-5 w-5 animate-spin text-[#c1121f]" />
        Loading supplier…
      </div>
    );
  }

  if (isError || !vendor) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" className="text-gray-600" asChild>
          <a href="/prms/suppliers"><ArrowLeft className="h-4 w-4 mr-1" />Back to Suppliers</a>
        </Button>
        <div className="flex flex-col items-center justify-center gap-4 py-16">
          <AlertCircle className="h-10 w-10 text-red-400" />
          <p className="text-gray-600">Unable to load supplier data.</p>
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />Retry
          </Button>
        </div>
      </div>
    );
  }

  const score = vendor.performanceScore ?? null;
  const paymentLabel = { NET_15: "Net 15", NET_30: "Net 30", NET_60: "Net 60", COD: "COD" }[vendor.paymentTerms] ?? vendor.paymentTerms;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
              <a href="/prms/suppliers"><ArrowLeft className="h-4 w-4" /></a>
            </Button>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{vendor.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-mono text-xs text-[#1e50c8]">{vendor.vendorCode}</span>
                <Badge className={`${statusBadge(vendor)} border-0 text-xs font-semibold`}>
                  {statusLabel(vendor)}
                </Badge>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="border-gray-300 text-gray-700 h-9 text-xs">
            <Printer className="h-4 w-4 mr-1.5" />Print
          </Button>
          <Button variant="outline" className="border-gray-300 text-gray-700 h-9 text-xs">
            <Download className="h-4 w-4 mr-1.5" />Export
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="border border-gray-200 bg-white">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Performance Score</p>
              <p className="text-2xl font-bold text-gray-900 mt-0.5">
                {score != null ? score.toFixed(1) : "—"}
                {score != null && <span className="text-sm font-normal text-gray-400">/5.0</span>}
              </p>
            </div>
            <Star className="h-9 w-9 text-amber-400" fill="currentColor" />
          </CardContent>
        </Card>
        <Card className="border border-gray-200 bg-white">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Vendor Type</p>
              <p className="text-sm font-bold text-gray-900 mt-0.5 capitalize">
                {vendor.vendorType.toLowerCase().replace("_", " ")}
              </p>
            </div>
            <Building className="h-9 w-9 text-blue-500" />
          </CardContent>
        </Card>
        <Card className="border border-gray-200 bg-white">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Payment Terms</p>
              <p className="text-sm font-bold text-gray-900 mt-0.5">{paymentLabel}</p>
            </div>
            <CreditCard className="h-9 w-9 text-green-500" />
          </CardContent>
        </Card>
        <Card className="border border-gray-200 bg-white">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Status</p>
              <p className="text-sm font-bold text-gray-900 mt-0.5">{statusLabel(vendor)}</p>
            </div>
            {vendor.blacklisted
              ? <AlertCircle className="h-9 w-9 text-red-400" />
              : <CheckCircle className="h-9 w-9 text-green-500" />}
          </CardContent>
        </Card>
      </div>

      {/* Detail cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company Info */}
        <Card className="border border-gray-200 bg-white">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-gray-900">Company Information</CardTitle>
            <CardDescription className="text-gray-400">Registration and identification details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <Building className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-900">{vendor.name}</p>
                <p className="text-xs text-gray-400 capitalize">{vendor.vendorType.toLowerCase().replace("_", " ")}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
              <div>
                <p className="text-xs text-gray-400">Vendor Code</p>
                <p className="text-sm font-mono font-medium text-[#1e50c8]">{vendor.vendorCode}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Tax ID (TIN)</p>
                <p className="text-sm text-gray-800">{vendor.taxIdentificationNumber || "—"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card className="border border-gray-200 bg-white">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-gray-900">Contact Information</CardTitle>
            <CardDescription className="text-gray-400">Primary contact details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <a href={`mailto:${vendor.email}`} className="text-sm text-[#1e50c8] hover:underline">
                {vendor.email}
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <p className="text-sm text-gray-800">{vendor.phone}</p>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-800">{vendor.address}</p>
            </div>
          </CardContent>
        </Card>

        {/* Performance */}
        <Card className="border border-gray-200 bg-white">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-gray-900">Performance</CardTitle>
            <CardDescription className="text-gray-400">Evaluated by PRMS procurement data</CardDescription>
          </CardHeader>
          <CardContent>
            {score != null ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">Overall Score</p>
                  <p className="text-2xl font-bold text-gray-900">{score.toFixed(1)}<span className="text-sm text-gray-400">/5.0</span></p>
                </div>
                <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${score >= 4 ? "bg-green-500" : score >= 3 ? "bg-amber-400" : "bg-red-500"}`}
                    style={{ width: `${(score / 5) * 100}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-400">No performance score recorded yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Financial */}
        <Card className="border border-gray-200 bg-white">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-gray-900">Financial Details</CardTitle>
            <CardDescription className="text-gray-400">Payment and currency information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400">Payment Terms</p>
                <p className="text-sm font-semibold text-gray-900">{paymentLabel}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Currency</p>
                <p className="text-sm font-semibold text-gray-900">ETB</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Blacklisted</p>
                <p className={`text-sm font-semibold ${vendor.blacklisted ? "text-red-600" : "text-green-600"}`}>
                  {vendor.blacklisted ? "Yes" : "No"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
