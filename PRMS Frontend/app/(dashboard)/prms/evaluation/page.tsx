"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  TrendingUp, FileText, DollarSign, Package,
  Clock, Award, Save, Send, Eye, ChevronDown, ChevronUp,
  Search, Trophy, Loader2, AlertCircle, RefreshCw,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import { useRFQs } from "@/features/prms/hooks/use-rfq";
import { useQuotations } from "@/features/prms/hooks/use-quotations";
import type { RFQResponse, QuotationResponse } from "@/lib/prms-api";

// ─── Evaluation criteria (static configuration, not business data) ────────────

const CRITERIA = [
  { id: "price",    name: "Price Competitiveness",    weight: 40, description: "Comparative analysis against market rates" },
  { id: "tech",     name: "Technical Specifications", weight: 25, description: "Compliance with technical requirements" },
  { id: "delivery", name: "Delivery Time",            weight: 20, description: "Timeliness and reliability of delivery" },
  { id: "warranty", name: "Warranty & Support",       weight: 15, description: "Warranty and after-sales support" },
] as const;

type CriterionId = (typeof CRITERIA)[number]["id"];
type ScoreMap = Record<CriterionId, number>;

interface QuotationEval {
  scores: ScoreMap;
  comments: string;
  recommendation: string;
}

function defaultEval(): QuotationEval {
  return {
    scores: { price: 0, tech: 0, delivery: 0, warranty: 0 },
    comments: "",
    recommendation: "",
  };
}

function calcOverall(ev: QuotationEval): number {
  return Math.round(
    CRITERIA.reduce((sum, c) => sum + (ev.scores[c.id] * c.weight) / 100, 0)
  );
}

const scoreColor = (s: number) =>
  s >= 85 ? "text-green-600 font-bold" : s >= 70 ? "text-amber-600 font-bold" : "text-red-600 font-bold";
const barColor = (s: number) =>
  s >= 85 ? "bg-green-500" : s >= 70 ? "bg-amber-400" : "bg-red-500";
const recBadge = (r: string) =>
  r === "ACCEPT"    ? "bg-green-100 text-green-700"  :
  r === "NEGOTIATE" ? "bg-amber-100 text-amber-700"  :
  r === "REJECT"    ? "bg-red-100 text-red-700"      : "bg-gray-100 text-gray-500";

// ─── Component ────────────────────────────────────────────────────────────────

export default function EvaluationPage() {
  const router    = useRouter();
  const { toast } = useToast();

  // Real RFQ list from the backend
  const { data: rfqs, isLoading: rfqsLoading, isError: rfqsError, refetch: refetchRFQs } = useRFQs();

  const [selectedRfqId, setSelectedRfqId] = useState<number | null>(null);
  const [search, setSearch]               = useState("");
  const [expandedId, setExpandedId]       = useState<number | null>(null);
  const [evalData, setEvalData]           = useState<Record<number, QuotationEval>>({});
  const [finalRec, setFinalRec]           = useState("AWARD_TO_LEADING");
  const [finalComments, setFinalComments] = useState("");

  // Real quotation list for the selected RFQ
  const {
    data: quotations,
    isLoading: quotsLoading,
    isError: quotsError,
    refetch: refetchQuots,
  } = useQuotations(selectedRfqId ?? undefined);

  const handleScoreChange = (qId: number, cId: CriterionId, val: number) => {
    setEvalData((prev) => ({
      ...prev,
      [qId]: {
        ...(prev[qId] ?? defaultEval()),
        scores: { ...(prev[qId]?.scores ?? defaultEval().scores), [cId]: val },
      },
    }));
  };

  const getEval = (qId: number): QuotationEval => evalData[qId] ?? defaultEval();

  const filteredQuotations = (quotations ?? []).filter((q: QuotationResponse) => {
    const s = search.toLowerCase();
    return !search || q.quotationNumber.toLowerCase().includes(s) || q.vendorName.toLowerCase().includes(s);
  });

  const sorted = [...filteredQuotations].sort(
    (a, b) => calcOverall(getEval(b.id)) - calcOverall(getEval(a.id))
  );

  const recalc = () => {
    setEvalData((prev) => ({ ...prev })); // triggers re-render; calcOverall is pure
    toast({ title: "Scores updated" });
  };

  // ─── Loading / error states for RFQs ───────────────────────────────────────

  if (rfqsLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-gray-500">
        <Loader2 className="h-5 w-5 animate-spin text-[#c1121f]" />
        Loading RFQs…
      </div>
    );
  }

  if (rfqsError) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16">
        <AlertCircle className="h-10 w-10 text-red-400" />
        <p className="text-gray-600">Unable to load RFQs.</p>
        <Button variant="outline" onClick={() => refetchRFQs()}>
          <RefreshCw className="mr-2 h-4 w-4" />Retry
        </Button>
      </div>
    );
  }

  if (!rfqs || rfqs.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Quotation Evaluation</h2>
          <p className="text-sm text-gray-500 mt-0.5">Compare and evaluate supplier quotations</p>
        </div>
        <Card className="border border-gray-200 bg-white">
          <CardContent className="py-16 text-center">
            <FileText className="h-14 w-14 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 font-medium">No supplier evaluations available.</p>
            <p className="text-sm text-gray-400 mt-1">
              Create an RFQ and collect quotations before evaluating.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Quotation Evaluation</h2>
          <p className="text-sm text-gray-500 mt-0.5">Compare and evaluate supplier quotations side by side</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" className="border-gray-300 text-gray-700 h-9 text-xs" onClick={recalc}>
            <TrendingUp className="h-4 w-4 mr-1.5" />Recalculate Scores
          </Button>
          <Button
            className="bg-[#c1121f] hover:bg-[#a00f1a] text-white h-9 text-xs"
            onClick={() => toast({ title: "Evaluation submitted" })}
          >
            <Send className="h-4 w-4 mr-1.5" />Submit Evaluation
          </Button>
        </div>
      </div>

      {/* RFQ selector + search */}
      <Card className="border border-gray-200 bg-white">
        <CardContent className="p-4 flex flex-col gap-3 md:flex-row md:items-end">
          <div>
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Select RFQ</Label>
            <Select
              value={selectedRfqId !== null ? String(selectedRfqId) : ""}
              onValueChange={(v) => {
                setSelectedRfqId(Number(v));
                setExpandedId(null);
                setSearch("");
              }}
            >
              <SelectTrigger className="mt-1.5 w-72 border-gray-300 text-gray-800">
                <SelectValue placeholder="Choose an RFQ to evaluate" />
              </SelectTrigger>
              <SelectContent className="bg-white border-gray-200">
                {rfqs.map((r: RFQResponse) => (
                  <SelectItem key={r.id} value={String(r.id)}>
                    {r.rfqNumber} — {r.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedRfqId !== null && (
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
              <Input
                placeholder="Search quotations…"
                className="pl-9 border-gray-300 text-gray-900 placeholder:text-gray-400"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* No RFQ selected yet */}
      {selectedRfqId === null && (
        <Card className="border border-gray-200 bg-white">
          <CardContent className="py-12 text-center text-gray-400">
            Select an RFQ above to begin evaluation.
          </CardContent>
        </Card>
      )}

      {/* Quotation loading / error */}
      {selectedRfqId !== null && quotsLoading && (
        <div className="flex items-center gap-2 text-sm text-blue-600">
          <Loader2 className="h-4 w-4 animate-spin" />Loading quotations…
        </div>
      )}
      {selectedRfqId !== null && quotsError && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />Unable to load quotations.
          </div>
          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => refetchQuots()}>
            <RefreshCw className="h-3.5 w-3.5 mr-1" />Retry
          </Button>
        </div>
      )}

      {/* Empty quotations state */}
      {selectedRfqId !== null && !quotsLoading && !quotsError && sorted.length === 0 && (
        <Card className="border border-gray-200 bg-white">
          <CardContent className="py-16 text-center">
            <FileText className="h-14 w-14 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400">
              {(quotations?.length ?? 0) === 0
                ? "No supplier evaluations available."
                : "No quotations match your search."}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Evaluation criteria (static configuration) */}
      {selectedRfqId !== null && sorted.length > 0 && (
        <>
          <Card className="border border-gray-200 bg-white">
            <CardHeader className="pb-2 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-gray-900">Evaluation Criteria</CardTitle>
                <span className="text-xs text-gray-400">
                  Total weight: {CRITERIA.reduce((s, c) => s + c.weight, 0)}%
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {CRITERIA.map((c) => (
                <div key={c.id} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-semibold text-gray-800">{c.name}</p>
                    <Badge className="bg-blue-100 text-blue-700 border-0 text-[11px]">{c.weight}%</Badge>
                  </div>
                  <p className="text-xs text-gray-500">{c.description}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quotation comparison */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">
                Quotation Comparison ({sorted.length})
              </h3>
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-green-500 inline-block" />Leading</span>
                <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-400 inline-block" />Average</span>
                <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-red-500 inline-block" />Poor</span>
              </div>
            </div>

            {sorted.map((q: QuotationResponse, idx) => {
              const ev      = getEval(q.id);
              const overall = calcOverall(ev);
              const isLeading = idx === 0 && overall >= 80;
              const isOpen    = expandedId === q.id;

              return (
                <Card
                  key={q.id}
                  className={`border bg-white transition-shadow hover:shadow-md ${
                    isLeading ? "border-l-4 border-l-green-500 border-gray-200" : "border-gray-200"
                  }`}
                >
                  <CardContent className="p-0">
                    {/* Summary row */}
                    <div className="flex items-center justify-between p-4 border-b border-gray-100">
                      <div className="flex items-center gap-4">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isLeading ? "bg-green-100" : "bg-gray-100"}`}>
                          {isLeading
                            ? <Trophy className="h-5 w-5 text-green-600" />
                            : <span className="text-lg font-bold text-gray-400">{idx + 1}</span>}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap mb-0.5">
                            <span className="font-bold text-gray-900 text-sm">{q.quotationNumber}</span>
                            {isLeading && (
                              <Badge className="bg-green-100 text-green-700 border-0 text-[11px]">
                                <Award className="h-2.5 w-2.5 mr-1" />Leading
                              </Badge>
                            )}
                            {ev.recommendation && (
                              <Badge className={`${recBadge(ev.recommendation)} border-0 text-[11px]`}>
                                {ev.recommendation}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-500">
                            {q.vendorName} · {formatCurrency(q.totalAmount)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-5">
                        <div className="text-right">
                          <p className="text-xs text-gray-400">Overall Score</p>
                          <p className={`text-2xl ${scoreColor(overall)}`}>{overall}/100</p>
                        </div>
                        {/* Score ring */}
                        <div className="relative h-12 w-12 flex-shrink-0">
                          <svg className="h-12 w-12 -rotate-90" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="15" fill="none" stroke="#f3f4f6" strokeWidth="3" />
                            <circle
                              cx="18" cy="18" r="15" fill="none"
                              stroke={overall >= 85 ? "#22c55e" : overall >= 70 ? "#f59e0b" : "#ef4444"}
                              strokeWidth="3"
                              strokeDasharray={`${(overall / 100) * 94.2} 94.2`}
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-gray-700">
                            {overall}
                          </span>
                        </div>
                        <button
                          onClick={() => setExpandedId(isOpen ? null : q.id)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 transition-colors"
                        >
                          {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>

                    {/* Expanded detail */}
                    {isOpen && (
                      <div className="p-5 space-y-5">
                        {/* Score bars */}
                        <div>
                          <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">Score Breakdown</p>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                            {CRITERIA.map((c) => {
                              const cs = ev.scores[c.id] ?? 0;
                              return (
                                <div key={c.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3 space-y-2">
                                  <div className="flex items-center justify-between">
                                    <p className="text-xs font-medium text-gray-700">{c.name}</p>
                                    <Badge className="bg-blue-50 text-blue-600 border-0 text-[11px]">{c.weight}%</Badge>
                                  </div>
                                  <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all ${barColor(cs)}`}
                                      style={{ width: `${cs}%` }}
                                    />
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Input
                                      type="number" min={0} max={100}
                                      className="h-7 w-16 border-gray-300 text-center text-xs text-gray-900"
                                      value={cs}
                                      onChange={(e) =>
                                        handleScoreChange(q.id, c.id as CriterionId, parseInt(e.target.value) || 0)
                                      }
                                    />
                                    <span className="text-xs text-gray-400">/ 100</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Financial summary */}
                        <div>
                          <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-3">Financial Summary</p>
                          <div className="grid grid-cols-3 gap-3">
                            {[
                              { icon: DollarSign, label: "Total Amount",  value: formatCurrency(q.totalAmount) },
                              { icon: Package,    label: "Valid Until",   value: q.validUntil },
                              { icon: Clock,      label: "RFQ Number",    value: q.rfqNumber },
                            ].map(({ icon: Icon, label, value }) => (
                              <div key={label} className="rounded-lg border border-gray-200 p-3 flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                                  <Icon className="h-4 w-4 text-gray-500" />
                                </div>
                                <div>
                                  <p className="text-xs text-gray-400">{label}</p>
                                  <p className="text-sm font-bold text-gray-900">{value}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Comments */}
                        <div>
                          <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Evaluation Comments</p>
                          <Textarea
                            className="border-gray-300 text-gray-900 placeholder:text-gray-400 min-h-[80px] text-sm"
                            placeholder="Enter evaluation comments…"
                            value={ev.comments}
                            onChange={(e) =>
                              setEvalData((prev) => ({
                                ...prev,
                                [q.id]: { ...(prev[q.id] ?? defaultEval()), comments: e.target.value },
                              }))
                            }
                          />
                        </div>

                        {/* Recommendation + actions */}
                        <div className="flex items-center justify-between gap-4 pt-3 border-t border-gray-100 flex-wrap">
                          <div className="flex items-center gap-3">
                            <div>
                              <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Recommendation</Label>
                              <Select
                                value={ev.recommendation}
                                onValueChange={(v) =>
                                  setEvalData((prev) => ({
                                    ...prev,
                                    [q.id]: { ...(prev[q.id] ?? defaultEval()), recommendation: v },
                                  }))
                                }
                              >
                                <SelectTrigger className="mt-1.5 w-40 border-gray-300 text-gray-800">
                                  <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent className="bg-white border-gray-200">
                                  <SelectItem value="ACCEPT">Accept</SelectItem>
                                  <SelectItem value="NEGOTIATE">Negotiate</SelectItem>
                                  <SelectItem value="REJECT">Reject</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <Button variant="outline" size="sm" className="h-9 border-gray-300 text-gray-700 self-end" asChild>
                              <a href={`/prms/quotations/${q.id}`}><Eye className="h-3.5 w-3.5 mr-1.5" />View Details</a>
                            </Button>
                          </div>
                          <div className="flex items-center gap-2 self-end">
                            <Button
                              variant="outline" size="sm"
                              className="h-9 border-gray-300 text-gray-700"
                              onClick={() => toast({ title: "Evaluation saved" })}
                            >
                              <Save className="h-3.5 w-3.5 mr-1.5" />Save
                            </Button>
                            {isLeading && (
                              <Button
                                size="sm"
                                className="h-9 bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => toast({ title: "Quotation awarded", description: "Creating purchase order…" })}
                              >
                                <Award className="h-3.5 w-3.5 mr-1.5" />Award Quotation
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Final decision */}
          <Card className="border border-gray-200 bg-white">
            <CardHeader className="pb-3 border-b border-gray-100">
              <CardTitle className="text-sm font-semibold text-gray-900">Final Decision &amp; Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Final Recommendation</Label>
                  <Select value={finalRec} onValueChange={setFinalRec}>
                    <SelectTrigger className="mt-1.5 border-gray-300 text-gray-800"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-white border-gray-200">
                      <SelectItem value="AWARD_TO_LEADING">Award to Leading Quotation</SelectItem>
                      <SelectItem value="NEGOTIATE_WITH_TOP_TWO">Negotiate with Top Two</SelectItem>
                      <SelectItem value="REJECT_ALL">Reject All &amp; Re-issue RFQ</SelectItem>
                      <SelectItem value="SPLIT_AWARD">Split Award Among Suppliers</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Justification</Label>
                  <Textarea
                    className="mt-1.5 border-gray-300 text-gray-900 placeholder:text-gray-400 min-h-[100px] text-sm"
                    placeholder="Provide justification for the final decision…"
                    value={finalComments}
                    onChange={(e) => setFinalComments(e.target.value)}
                  />
                </div>
              </div>

              {/* Summary stats */}
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-4">Evaluation Summary</p>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {Math.round(
                        sorted.reduce((s, q) => s + calcOverall(getEval(q.id)), 0) /
                        Math.max(1, sorted.length)
                      )}/100
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">Average Score</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(
                        sorted.reduce((s, q) => s + q.totalAmount, 0) / Math.max(1, sorted.length)
                      )}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">Average Price</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {sorted.filter((q) => getEval(q.id).recommendation === "ACCEPT").length}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">Recommended for Award</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between flex-wrap gap-3 pt-4 border-t border-gray-100">
                <Button variant="outline" className="border-gray-300 text-gray-700 h-9 text-xs" onClick={() => router.back()}>
                  Back
                </Button>
                <Button
                  className="bg-[#c1121f] hover:bg-[#a00f1a] text-white h-9 text-xs"
                  onClick={() => toast({ title: "Submitted for approval" })}
                >
                  <Send className="h-4 w-4 mr-1.5" />Submit for Approval
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
