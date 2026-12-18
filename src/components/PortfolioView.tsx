"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { calculatePortfolioMetrics, formatThb } from "@/lib/retirementMath";
import type {
  AssetBucket,
  MarketType,
  PortfolioHolding,
  RetirementPlanConfig,
} from "@/types/investment";

interface Props {
  holdings: PortfolioHolding[];
  watchlist: string[];
  plan: RetirementPlanConfig;
  onChangeHoldings: (next: PortfolioHolding[]) => void;
  onChangeWatchlist: (next: string[]) => void;
}

const BUCKET_LABELS: Record<AssetBucket, string> = {
  GROWTH: "Growth (เร่งพอร์ต)",
  DIVIDEND_GROWTH: "Dividend Growth",
  HIGH_YIELD: "High Yield (ปันผลสูง)",
};

export function PortfolioView({
  holdings,
  watchlist,
  plan,
  onChangeHoldings,
  onChangeWatchlist,
}: Props) {
  const [refreshing, setRefreshing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Add holding form state
  const [ticker, setTicker] = useState("");
  const [shares, setShares] = useState("10");
  const [avgCost, setAvgCost] = useState("100");
  const [bucket, setBucket] = useState<AssetBucket>("DIVIDEND_GROWTH");
  const [adding, setAdding] = useState(false);

  const metrics = calculatePortfolioMetrics(holdings, plan);

  const handleRefreshAllYahoo = async () => {
    if (holdings.length === 0 || refreshing) return;
    setRefreshing(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tickers: holdings.map((h) => h.ticker) }),
      });
      const data = await res.json();
      const quotes = data?.quotes ?? {};
      let updatedCount = 0;

      const updated = holdings.map((h) => {
        const q = quotes[h.ticker.toUpperCase()];
        if (!q) return h;
        updatedCount += 1;
        return {
          ...h,
          name: q.name || h.name,
          currentPrice: q.price ?? h.currentPrice,
          dividendYieldPct:
            typeof q.dividendYieldPct === "number"
              ? q.dividendYieldPct
              : h.dividendYieldPct,
          peRatio: q.peRatio ?? h.peRatio,
          debtToEquity: q.debtToEquity ?? h.debtToEquity,
          freeCashFlowDisplay:
            q.freeCashFlowDisplay && q.freeCashFlowDisplay !== "N/A"
              ? q.freeCashFlowDisplay
              : h.freeCashFlowDisplay,
          revenueGrowthDisplay:
            q.revenueGrowthDisplay && q.revenueGrowthDisplay !== "N/A"
              ? q.revenueGrowthDisplay
              : h.revenueGrowthDisplay,
          lastUpdated: new Date().toISOString(),
        };
      });

      onChangeHoldings(updated);
      setStatusMsg(`อัปเดตราคาและงบจริงจาก Yahoo Finance แล้ว ${updatedCount}/${holdings.length} ตัว`);
    } catch {
      setStatusMsg("ไม่สามารถเชื่อมต่อ Yahoo Finance ได้ในขณะนี้");
    } finally {
      setRefreshing(false);
    }
  };

  const handleAddHolding = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTicker = ticker.trim().toUpperCase();
    if (!cleanTicker || adding) return;
    setAdding(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tickers: [cleanTicker] }),
      });
      const data = await res.json();
      const q = data?.quotes?.[cleanTicker];

      const isThai = cleanTicker.endsWith(".BK");
      const market: MarketType = q?.market ?? (isThai ? "TH" : "US");
      const currency: "USD" | "THB" = q?.currency ?? (isThai ? "THB" : "USD");
      const parsedShares = Math.max(0.01, Number(shares) || 1);
      const parsedAvgCost = Math.max(0.01, Number(avgCost) || q?.price || 100);

      const newHolding: PortfolioHolding = {
        id: `h-${Date.now()}`,
        ticker: cleanTicker,
        name: q?.name || cleanTicker,
        market,
        bucket,
        shares: parsedShares,
        avgCost: parsedAvgCost,
        currency,
        currentPrice: q?.price ?? parsedAvgCost,
        dividendYieldPct: q?.dividendYieldPct ?? 2.0,
        peRatio: q?.peRatio ?? null,
        debtToEquity: q?.debtToEquity ?? null,
        freeCashFlowDisplay: q?.freeCashFlowDisplay ?? "N/A",
        revenueGrowthDisplay: q?.revenueGrowthDisplay ?? "N/A",
        lastUpdated: q ? new Date().toISOString() : undefined,
      };

      onChangeHoldings([newHolding, ...holdings]);
      setTicker("");
      setStatusMsg(
        q
          ? `เพิ่ม ${cleanTicker} พร้อมดึงราคาและงบจริงจาก Yahoo Finance แล้ว`
          : `เพิ่ม ${cleanTicker} เรียบร้อย (ไม่พบข้อมูลสดใน Yahoo ใช้ราคาทุนเริ่มต้น)`
      );
    } catch {
      setStatusMsg("เกิดข้อผิดพลาดระหว่างเพิ่มหุ้น");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = (id: string) => {
    onChangeHoldings(holdings.filter((h) => h.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Portfolio KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">มูลค่าพอร์ตรวม (THB)</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatThb(metrics.totalValueThb)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            ต้นทุนรวม {formatThb(metrics.totalCostThb)} (1 USD = {plan.usdToThb} ฿)
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">กำไร/ขาดทุนยังไม่รับรู้</div>
          <div
            className={`mt-2 text-2xl font-bold ${
              metrics.unrealizedGainThb >= 0 ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {metrics.unrealizedGainThb >= 0 ? "+" : ""}
            {formatThb(metrics.unrealizedGainThb)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {metrics.unrealizedGainPct >= 0 ? "+" : ""}
            {metrics.unrealizedGainPct.toFixed(1)}% จากต้นทุน
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">
            ปันผลสุทธิเฉลี่ยต่อเดือน
          </div>
          <div className="mt-2 text-2xl font-bold text-indigo-700">
            {formatThb(metrics.monthlyNetDividendThb)}
            <span className="text-xs font-normal text-slate-500"> / เดือน</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            ปีละ {formatThb(metrics.annualNetDividendThb)} (Yield สุทธิ{" "}
            {metrics.blendedNetYieldPct.toFixed(2)}%)
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">สัดส่วนถังกลยุทธ์ 2 เฟส</div>
          <div className="mt-2 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Growth</span>
              <span className="font-semibold text-indigo-700">
                {metrics.bucketBreakdown.GROWTH.pct.toFixed(0)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Dividend Growth</span>
              <span className="font-semibold text-emerald-700">
                {metrics.bucketBreakdown.DIVIDEND_GROWTH.pct.toFixed(0)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">High Yield</span>
              <span className="font-semibold text-amber-700">
                {metrics.bucketBreakdown.HIGH_YIELD.pct.toFixed(0)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Add Holding + Refresh Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-emerald-600" />
            เพิ่มหุ้น / ETF เข้าพอร์ต (ดึงราคา & งบจริงจาก Yahoo Finance อัตโนมัติ)
          </h2>
          <button
            onClick={handleRefreshAllYahoo}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
          >
            {refreshing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            อัปเดตราคา & งบจริงทั้งพอร์ต
          </button>
        </div>

        <form
          onSubmit={handleAddHolding}
          className="grid grid-cols-1 gap-3 sm:grid-cols-12"
        >
          <input
            type="text"
            value={ticker}
            onChange={(e) => setTicker(e.target.value)}
            placeholder="Ticker เช่น NVDA, SCHD, PTT.BK"
            className="sm:col-span-3 rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="number"
            step="any"
            value={shares}
            onChange={(e) => setShares(e.target.value)}
            placeholder="จำนวนหุ้น"
            className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="number"
            step="any"
            value={avgCost}
            onChange={(e) => setAvgCost(e.target.value)}
            placeholder="ทุนเฉลี่ย (USD/THB)"
            className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <select
            value={bucket}
            onChange={(e) => setBucket(e.target.value as AssetBucket)}
            className="sm:col-span-3 rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="GROWTH">Growth (เร่งพอร์ต)</option>
            <option value="DIVIDEND_GROWTH">Dividend Growth</option>
            <option value="HIGH_YIELD">High Yield (ปันผลสูง)</option>
          </select>
          <button
            type="submit"
            disabled={adding}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer"
          >
            {adding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            เพิ่มหุ้น
          </button>
        </form>

        {statusMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
            {statusMsg}
          </div>
        )}
      </div>

      {/* Holdings Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 font-semibold">สินทรัพย์</th>
                <th className="px-3 py-3 font-semibold">ถังกลยุทธ์</th>
                <th className="px-3 py-3 font-semibold text-right">จำนวน</th>
                <th className="px-3 py-3 font-semibold text-right">ทุน / ล่าสุด</th>
                <th className="px-3 py-3 font-semibold text-right">มูลค่า (บาท)</th>
                <th className="px-3 py-3 font-semibold text-right">Yield</th>
                <th className="px-3 py-3 font-semibold">P/E · D/E · FCF</th>
                <th className="px-4 py-3 font-semibold text-right">ลบ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {holdings.map((h) => {
                const fx = h.currency === "USD" ? plan.usdToThb : 1;
                const valThb = h.shares * h.currentPrice * fx;
                const gainPct =
                  h.avgCost > 0
                    ? ((h.currentPrice - h.avgCost) / h.avgCost) * 100
                    : 0;
                const sym = h.currency === "USD" ? "$" : "฿";

                return (
                  <tr key={h.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900">
                          {h.ticker}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                          {h.market}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                        {h.name}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {BUCKET_LABELS[h.bucket]}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right font-medium text-slate-800">
                      {h.shares.toLocaleString()}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="font-semibold text-slate-900">
                        {sym}
                        {h.currentPrice.toLocaleString()}
                      </div>
                      <div
                        className={`text-[11px] ${
                          gainPct >= 0 ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        ทุน {sym}
                        {h.avgCost} ({gainPct >= 0 ? "+" : ""}
                        {gainPct.toFixed(1)}%)
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-bold text-slate-900">
                      {formatThb(valThb)}
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-indigo-700">
                      {h.dividendYieldPct.toFixed(2)}%
                    </td>
                    <td className="px-3 py-3 text-[11px] text-slate-600">
                      P/E {h.peRatio ?? "-"} · D/E{" "}
                      {h.debtToEquity !== null && h.debtToEquity !== undefined
                        ? `${h.debtToEquity}x`
                        : "-"}{" "}
                      · {h.freeCashFlowDisplay ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(h.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                        title="ลบรายการ"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Watchlist */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
          <TrendingUp className="h-4 w-4 text-indigo-600" />
          Watchlist ที่กำลังจับตา ({watchlist.length} ตัว)
        </div>
        <div className="flex flex-wrap gap-2">
          {watchlist.map((t) => (
            <div
              key={t}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
            >
              <span>{t}</span>
              <button
                onClick={() => {
                  setTicker(t);
                }}
                className="text-emerald-700 hover:underline cursor-pointer"
              >
                + ซื้อ
              </button>
              <button
                onClick={() =>
                  onChangeWatchlist(watchlist.filter((item) => item !== t))
                }
                className="text-slate-400 hover:text-rose-600 cursor-pointer"
              >
                ×
              </button>
            </div>
          ))}
          {watchlist.length === 0 && (
            <p className="text-xs text-slate-500">
              ยังไม่มีหุ้นใน Watchlist — กดเพิ่มได้จากหน้าคัดหุ้น 3 ฝั่ง
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
