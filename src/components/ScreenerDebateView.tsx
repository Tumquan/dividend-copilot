"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  Copy,
  ExternalLink,
  Gavel,
  Loader2,
  Search,
  ShieldAlert,
  Sparkles,
  ThumbsUp,
} from "lucide-react";
import { PRESET_SCREENER_PROMPTS } from "@/lib/demoData";
import type {
  MarketType,
  ScreenerRun,
  ScreenerStockResult,
} from "@/types/investment";

interface Props {
  history: ScreenerRun[];
  watchlist: string[];
  onAddRun: (run: ScreenerRun) => void;
  onAddWatchlist: (ticker: string) => void;
  onQuickAddHolding: (stock: ScreenerStockResult) => void;
}

export function ScreenerDebateView({
  history,
  watchlist,
  onAddRun,
  onAddWatchlist,
  onQuickAddHolding,
}: Props) {
  const [prompt, setPrompt] = useState(PRESET_SCREENER_PROMPTS[0].prompt);
  const [marketFilter, setMarketFilter] = useState<"ALL" | MarketType>("US");
  const [selectedRunId, setSelectedRunId] = useState<string>(history[0]?.id ?? "");
  const [selectedTicker, setSelectedTicker] = useState<string>(
    history[0]?.stocks[0]?.ticker ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const activeRun =
    history.find((r) => r.id === selectedRunId) ?? history[0] ?? null;
  const activeStock =
    activeRun?.stocks.find((s) => s.ticker === selectedTicker) ??
    activeRun?.stocks[0] ??
    null;

  const handleRunScreener = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setNotice(null);
    try {
      const res = await fetch("/api/screener", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, marketFilter }),
      });
      const data = await res.json();
      if (data.missingApiKey) {
        setNotice(data.error);
        return;
      }
      if (!res.ok || !data.run) {
        setNotice(data.error || "ไม่สามารถคัดกรองหุ้นได้ในขณะนี้");
        return;
      }
      const newRun = data.run as ScreenerRun;
      onAddRun(newRun);
      setSelectedRunId(newRun.id);
      setSelectedTicker(newRun.stocks[0]?.ticker ?? "");
    } catch {
      setNotice("เกิดข้อผิดพลาดในการเชื่อมต่อ API");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPromptForGeminiWeb = async () => {
    const fullPrompt = `เปิดโหมดค้นเว็บแล้วช่วยคัดหุ้นรอบแรกตามเงื่อนไขนี้:
"${prompt}"

ขอให้แยกตัวเองเป็น 3 ฝั่งชัดเจน:
1) ฝั่งเชียร์ซื้อ (Bull Case): พรีเซนต์ว่าทำไมควรซื้อ จุดแข็ง Moat และโอกาสเติบโต
2) ฝ่ายค้านสายดุ (Bear Case): ขุดความเสี่ยง จับผิดงบ การกระจุกตัวของลูกค้า และ Valuation แพงไหม
3) ฝ่ายสรุป (Judge): คัดออกมาเป็นตาราง 5-10 ตัว พร้อมตัวเลขงบจริง (รายได้โต 3 ปี, D/E, Free Cash Flow, Dividend Yield, P/E) และแนบลิงก์แหล่งข้อมูลอ้างอิงทุกตัว เพื่อให้เข้ากับเป้าหมายเกษียณปันผลเดือนละ 100,000 บาท`;

    await navigator.clipboard.writeText(fullPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Prompt & Controls Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-600" />
              คัดหุ้นรอบแรก + ดีเบต 3 ฝั่ง (Bull / Bear / สรุป)
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              ค้นเว็บด้วย Gemini Google Search Grounding + ตรวจสอบตัวเลขงบจริงจาก Yahoo Finance พร้อมแหล่งอ้างอิงทุกตัว
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 self-start">
            {(["ALL", "US", "ETF", "TH"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMarketFilter(m)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  marketFilter === m
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {m === "ALL" ? "ทุกตลาด" : m === "TH" ? "หุ้นไทย" : m}
              </button>
            ))}
          </div>
        </div>

        {/* Preset chips */}
        <div className="flex flex-wrap gap-2">
          {PRESET_SCREENER_PROMPTS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                setPrompt(preset.prompt);
                setMarketFilter(preset.marketFilter);
              }}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 transition cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="พิมพ์เงื่อนไขคัดหุ้น เช่น ลิสต์หุ้นกลุ่ม AI infrastructure ที่รายได้โตเกิน 15% ติดกัน 3 ปี หนี้ต่อทุนต่ำกว่า 1..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleRunScreener}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  กำลังค้นเว็บ + ตรวจงบ + ดีเบต 3 ฝั่ง...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  เริ่มคัดหุ้น & ดีเบต 3 ฝั่ง
                </>
              )}
            </button>

            <button
              onClick={handleCopyPromptForGeminiWeb}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              {copiedPrompt ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  คัดลอกแล้ว! นำไปวางใน Gemini Web ได้เลย
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  คัดลอก Prompt ไปใช้ใน Gemini Web (ฟรีไม่ต้องใช้ Key)
                </>
              )}
            </button>
          </div>

          {history.length > 1 && (
            <select
              value={activeRun?.id ?? ""}
              onChange={(e) => {
                setSelectedRunId(e.target.value);
                const found = history.find((h) => h.id === e.target.value);
                setSelectedTicker(found?.stocks[0]?.ticker ?? "");
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
            >
              {history.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.usedLiveAi ? "Live AI" : "Demo"} — {h.prompt.slice(0, 42)}...
                </option>
              ))}
            </select>
          )}
        </div>

        {notice && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}
      </div>

      {/* Results Area */}
      {activeRun && (
        <>
          {/* Executive Summary + 3 Sides Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    activeRun.usedLiveAi
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {activeRun.usedLiveAi
                    ? "Live Web Search + Yahoo Finance"
                    : "ตัวอย่างผลวิเคราะห์ (Demo Mode)"}
                </span>
                <span className="text-xs text-slate-500">
                  คัดได้ {activeRun.stocks.length} หุ้น
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {activeRun.executiveSummary}
            </p>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <ThumbsUp className="h-4 w-4" />
                  ฝั่งเชียร์ซื้อ (Bull Case)
                </div>
                <p className="mt-2 text-xs text-slate-700 leading-relaxed">
                  {activeRun.bullOverview}
                </p>
              </div>

              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
                  <ShieldAlert className="h-4 w-4" />
                  ฝ่ายค้านสายดุ (Bear Case)
                </div>
                <p className="mt-2 text-xs text-slate-700 leading-relaxed">
                  {activeRun.bearOverview}
                </p>
              </div>

              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-800">
                  <Gavel className="h-4 w-4" />
                  ฝ่ายสรุป (Judge Verdict)
                </div>
                <p className="mt-2 text-xs text-slate-700 leading-relaxed">
                  {activeRun.judgeOverview}
                </p>
              </div>
            </div>
          </div>

          {/* Screened Stocks Table */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                รายชื่อหุ้นที่ผ่านเกณฑ์ ({activeRun.stocks.length} ตัว) — คลิกแต่ละแถวเพื่อดูดีเบต 3 ฝั่ง & แหล่งข้อมูล
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-3 font-semibold">หุ้น</th>
                    <th className="px-3 py-3 font-semibold">ราคา</th>
                    <th className="px-3 py-3 font-semibold">รายได้โต 3 ปี</th>
                    <th className="px-3 py-3 font-semibold">D/E</th>
                    <th className="px-3 py-3 font-semibold">FCF</th>
                    <th className="px-3 py-3 font-semibold">ปันผล</th>
                    <th className="px-3 py-3 font-semibold">P/E</th>
                    <th className="px-3 py-3 font-semibold text-center">คะแนน</th>
                    <th className="px-4 py-3 font-semibold text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeRun.stocks.map((stock) => {
                    const isSelected = activeStock?.ticker === stock.ticker;
                    const inWatchlist = watchlist.includes(stock.ticker);
                    return (
                      <tr
                        key={stock.ticker}
                        onClick={() => setSelectedTicker(stock.ticker)}
                        className={`cursor-pointer transition ${
                          isSelected ? "bg-emerald-50/70" : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">
                              {stock.ticker}
                            </span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              {stock.market}
                            </span>
                            {stock.verifiedByYahoo && (
                              <span
                                title="ตรวจสอบตัวเลขล่าสุดจาก Yahoo Finance แล้ว"
                                className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700"
                              >
                                Yahoo ✓
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                            {stock.name}
                          </div>
                        </td>
                        <td className="px-3 py-3 font-semibold text-slate-800">
                          {stock.priceDisplay}
                        </td>
                        <td className="px-3 py-3 text-emerald-700 font-medium">
                          {stock.revenueGrowth3y}
                        </td>
                        <td className="px-3 py-3 text-slate-700">
                          {stock.debtToEquity}
                        </td>
                        <td className="px-3 py-3 text-slate-700">
                          {stock.freeCashFlow}
                        </td>
                        <td className="px-3 py-3 font-medium text-indigo-700">
                          {stock.dividendYield}
                        </td>
                        <td className="px-3 py-3 text-slate-700">
                          {stock.peRatio}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className="inline-flex items-center justify-center rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">
                            {stock.score}
                          </span>
                        </td>
                        <td
                          className="px-4 py-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() => onAddWatchlist(stock.ticker)}
                              disabled={inWatchlist}
                              className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                            >
                              {inWatchlist ? "อยู่ใน Watchlist" : "+ Watchlist"}
                            </button>
                            <button
                              onClick={() => onQuickAddHolding(stock)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-700 cursor-pointer"
                            >
                              <BookmarkPlus className="h-3 w-3" />
                              เข้าพอร์ต
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Deep 3-Side Debate Drawer for Selected Stock */}
          {activeStock && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      เจาะลึกดีเบต 3 ฝั่ง: {activeStock.ticker} — {activeStock.name}
                    </h3>
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">
                      เหมาะกับถัง: {activeStock.fitBucket}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    กลุ่มอุตสาหกรรม: {activeStock.sector}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">คะแนนฝ่ายสรุป</div>
                  <div className="text-xl font-bold text-emerald-600">
                    {activeStock.score} / 100
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                  <div className="font-bold text-xs text-emerald-800 flex items-center gap-1.5 mb-2">
                    <ThumbsUp className="h-4 w-4" />
                    ฝั่งเชียร์ซื้อ (Bull Case)
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                    {activeStock.bullCase.map((pt, idx) => (
                      <li key={idx}>{pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4">
                  <div className="font-bold text-xs text-rose-800 flex items-center gap-1.5 mb-2">
                    <ShieldAlert className="h-4 w-4" />
                    ฝ่ายค้านสายดุ (Bear Case)
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                    {activeStock.bearCase.map((pt, idx) => (
                      <li key={idx}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
                <div className="font-bold text-xs text-indigo-900 flex items-center gap-1.5 mb-1">
                  <Gavel className="h-4 w-4" />
                  คำตัดสินฝ่ายสรุป (Judge Verdict)
                </div>
                <p className="text-xs text-slate-800 leading-relaxed">
                  {activeStock.judgeVerdict}
                </p>
              </div>

              {/* Sources */}
              <div className="pt-1">
                <div className="text-xs font-semibold text-slate-600 mb-2">
                  แหล่งข้อมูลอ้างอิงของ {activeStock.ticker}:
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeStock.sources.map((src, i) => (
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
            </div>
          )}
        </>
      )}
    </div>
  );
}
