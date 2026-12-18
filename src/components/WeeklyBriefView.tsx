"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  Compass,
  Copy,
  ExternalLink,
  Globe2,
  Loader2,
  Sparkles,
} from "lucide-react";
import type {
  PortfolioHolding,
  RetirementPlanConfig,
  WeeklyActionItem,
  WeeklyBriefReport,
} from "@/types/investment";

interface Props {
  reports: WeeklyBriefReport[];
  plan: RetirementPlanConfig;
  holdings: PortfolioHolding[];
  watchlist: string[];
  onAddReport: (report: WeeklyBriefReport) => void;
}

const ACTION_BADGE: Record<WeeklyActionItem["action"], string> = {
  BUY: "bg-emerald-100 text-emerald-800 border-emerald-200",
  TRIM: "bg-rose-100 text-rose-800 border-rose-200",
  HOLD: "bg-slate-100 text-slate-700 border-slate-200",
  WATCH: "bg-amber-100 text-amber-800 border-amber-200",
};

export function WeeklyBriefView({
  reports,
  plan,
  holdings,
  watchlist,
  onAddReport,
}: Props) {
  const [selectedId, setSelectedId] = useState<string>(reports[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activeReport =
    reports.find((r) => r.id === selectedId) ?? reports[0] ?? null;

  const handleGenerateWeekly = async () => {
    if (loading) return;
    setLoading(true);
    setNotice(null);
    try {
      const res = await fetch("/api/weekly-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, holdings, watchlist }),
      });
      const data = await res.json();
      if (data.missingApiKey) {
        setNotice(data.error);
        return;
      }
      if (!res.ok || !data.report) {
        setNotice(data.error || "ไม่สามารถสร้างรายงานประจำสัปดาห์ได้");
        return;
      }
      const newReport = data.report as WeeklyBriefReport;
      onAddReport(newReport);
      setSelectedId(newReport.id);
    } catch {
      setNotice("เกิดข้อผิดพลาดในการเชื่อมต่อ API");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPrompt = async () => {
    const portText = holdings
      .map(
        (h) =>
          `- ${h.ticker} (${h.bucket}): ${h.shares} หุ้น ทุน ${h.avgCost} ล่าสุด ${h.currentPrice} ${h.currency} (Yield ${h.dividendYieldPct}%)`
      )
      .join("\n");

    const promptText = `เปิดโหมดค้นเว็บแล้วช่วยทำรายงาน "ผู้ช่วยลงทุนประจำสัปดาห์" ให้ผมหน่อยครับ:
เป้าหมาย: เกษียณมีเงินปันผลสุทธิเดือนละ ${plan.targetMonthlyDividendThb.toLocaleString()} บาท (DCA เดือนละ ${plan.monthlyDcaThb.toLocaleString()} บาท, เหลือเวลา ${plan.yearsToRetire} ปี)

พอร์ตปัจจุบัน:
${portText}
Watchlist: ${watchlist.join(", ")}

ขอ 4 หัวข้อพร้อมลิงก์แหล่งอ้างอิงทุกข่าว:
1. สรุปข่าวเศรษฐกิจโลก, Fed, กลุ่ม AI และตลาดหุ้นไทยในสัปดาห์นี้ที่กระทบพอร์ต
2. สัปดาห์นี้ควรปรับพอร์ตอย่างไร (BUY / TRIM / HOLD / WATCH รายตัว) และแบ่งเงิน DCA อย่างไร
3. แนวโน้มอนาคต 1-3 เดือนข้างหน้า
4. ประเมินว่าพอร์ตยังเดินตามแผนปันผล 100,000 บาท/เดือนหรือไม่`;

    await navigator.clipboard.writeText(promptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header & Generate Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Globe2 className="h-5 w-5 text-indigo-600" />
              สรุปข่าวโลก & คำแนะนำปรับพอร์ตรายสัปดาห์
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              กดสร้างรายงานแบบ On-demand เพื่อค้นข่าวเศรษฐกิจโลก งบการเงินล่าสุด และคำแนะนำปรับพอร์ตให้ตรงเป้า 100K/เดือน
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleGenerateWeekly}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  กำลังค้นข่าวโลก + วิเคราะห์พอร์ต...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  สร้างรายงานประจำสัปดาห์
                </>
              )}
            </button>

            <button
              onClick={handleCopyPrompt}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  คัดลอกแล้ว!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  คัดลอก Prompt ไป Gemini Web
                </>
              )}
            </button>
          </div>
        </div>

        {/* History Tabs */}
        {reports.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5" />
              ประวัติรายงาน:
            </span>
            {reports.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  activeReport?.id === r.id
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {r.weekLabel}
              </button>
            ))}
          </div>
        )}

        {notice && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}
      </div>

      {/* Report Content */}
      {activeReport && (
        <div className="space-y-5">
          {/* Headline + Macro */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">
                {activeReport.weekLabel}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                {activeReport.usedLiveAi ? "Live Web Search" : "Demo Report"}
              </span>
            </div>

            <h2 className="text-xl font-bold text-slate-900 leading-snug">
              {activeReport.headline}
            </h2>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                สรุปข่าวสำคัญทั่วโลกที่กระทบพอร์ต
              </div>
              <ul className="space-y-2 text-sm text-slate-700">
                {activeReport.macroHighlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 border border-slate-100"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Weekly Rebalance Actions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              แผนปรับพอร์ต & จัดสรรเงิน DCA ประจำสัปดาห์นี้
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {activeReport.portfolioActions.map((act, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 p-4 space-y-2 hover:border-indigo-300 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold ${
                          ACTION_BADGE[act.action]
                        }`}
                      >
                        {act.action}
                      </span>
                      <span className="font-bold text-sm text-slate-900">
                        {act.ticker}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {act.allocationHint}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-800">
                    {act.title}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {act.rationale}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Future Outlook + Retirement Check */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Compass className="h-4 w-4 text-indigo-600" />
                วิเคราะห์แนวโน้มอนาคต (1–3 เดือนข้างหน้า)
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {activeReport.futureOutlook}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-2">
              <div className="text-sm font-bold text-emerald-900">
                เช็กสถานะเป้าหมายเกษียณ 100,000 บาท/เดือน
              </div>
              <p className="text-xs text-emerald-900/90 leading-relaxed">
                {activeReport.retirementGoalCheck}
              </p>
            </div>
          </div>

          {/* Sources */}
          {activeReport.sources.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-bold text-slate-600 mb-2.5">
                แหล่งข้อมูลข่าวสารและอ้างอิงในรายงานนี้:
              </div>
              <div className="flex flex-wrap gap-2">
                {activeReport.sources.map((src, i) => (
                  <a
                    key={i}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-indigo-700 hover:bg-indigo-50 transition"
                  >
                    <ExternalLink className="h-3 w-3" />
                    {src.title}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
