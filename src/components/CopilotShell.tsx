"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  Download,
  ExternalLink,
  Globe2,
  RotateCcw,
  Sparkles,
  Target,
  Upload,
} from "lucide-react";
import { INITIAL_DEMO_STATE } from "@/lib/demoData";
import { calculatePortfolioMetrics } from "@/lib/retirementMath";
import { PortfolioView } from "@/components/PortfolioView";
import { RetirementPlanView } from "@/components/RetirementPlanView";
import { ScreenerDebateView } from "@/components/ScreenerDebateView";
import { WeeklyBriefView } from "@/components/WeeklyBriefView";
import type {
  CopilotState,
  PortfolioHolding,
  ScreenerStockResult,
} from "@/types/investment";

const STORAGE_KEY = "dividend_copilot_state_v1";

type TabKey = "plan" | "screener" | "portfolio" | "weekly";

export function CopilotShell() {
  const [state, setState] = useState<CopilotState>(INITIAL_DEMO_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("plan");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CopilotState;
        if (parsed?.plan && Array.isArray(parsed?.holdings)) {
          setState(parsed);
        }
      }
    } catch {
      // Fallback to demo state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  const metrics = calculatePortfolioMetrics(state.holdings, state.plan);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dividend-copilot-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as CopilotState;
        if (parsed?.plan && Array.isArray(parsed?.holdings)) {
          setState(parsed);
        }
      } catch {
        alert("ไฟล์ JSON ไม่ถูกต้อง");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleResetDemo = () => {
    if (confirm("รีเซ็ตกลับเป็นข้อมูลตัวอย่างเริ่มต้นทั้งหมดใช่ไหม?")) {
      setState(INITIAL_DEMO_STATE);
    }
  };

  const handleQuickAddHolding = (stock: ScreenerStockResult) => {
    const numericPrice =
      Number(stock.priceDisplay.replace(/[^0-9.]/g, "")) || 100;
    const numericYield =
      Number(stock.dividendYield.replace(/[^0-9.]/g, "")) || 0;
    const newHolding: PortfolioHolding = {
      id: `h-${Date.now()}`,
      ticker: stock.ticker,
      name: stock.name,
      market: stock.market,
      bucket: stock.fitBucket,
      shares: 10,
      avgCost: numericPrice,
      currency: stock.market === "TH" ? "THB" : "USD",
      currentPrice: numericPrice,
      dividendYieldPct: numericYield,
      freeCashFlowDisplay: stock.freeCashFlow,
      revenueGrowthDisplay: stock.revenueGrowth3y,
      notes: stock.judgeVerdict,
    };
    setState((prev) => ({
      ...prev,
      holdings: [newHolding, ...prev.holdings],
    }));
    setActiveTab("portfolio");
  };

  const navItems: {
    key: TabKey;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      key: "plan",
      label: "แผนเกษียณ 100K/เดือน",
      shortLabel: "แผน 100K",
      icon: Target,
    },
    {
      key: "screener",
      label: "คัดหุ้น & ดีเบต 3 ฝั่ง",
      shortLabel: "คัดหุ้น 3 ฝั่ง",
      icon: Sparkles,
    },
    {
      key: "portfolio",
      label: "พอร์ต & เช็กงบจริง",
      shortLabel: "พอร์ตจริง",
      icon: Briefcase,
    },
    {
      key: "weekly",
      label: "ข่าวโลก & ปรับพอร์ต",
      shortLabel: "รายสัปดาห์",
      icon: Globe2,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 bg-white">
        <div className="p-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 font-bold text-sm">
              DC
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm">
                Dividend Copilot
              </div>
              <div className="text-[11px] text-slate-500">
                สู่ปันผล 100,000 ฿/เดือน
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? "text-emerald-400" : "text-slate-400"
                  }`}
                />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Bottom Utility Actions */}
        <div className="p-3 border-t border-slate-100 space-y-1.5">
          <div className="flex gap-1.5">
            <button
              onClick={handleExportJson}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>

          <button
            onClick={handleResetDemo}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-500 hover:bg-slate-50 hover:text-slate-800 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            รีเซ็ตข้อมูลตัวอย่าง
          </button>

          <a
            href="https://wealthguard-peach.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
          >
            เปิด WealthGuard
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-emerald-400 font-bold text-xs">
            DC
          </div>
          <div>
            <div className="font-bold text-slate-900 text-sm leading-tight">
              Dividend Copilot
            </div>
            <div className="text-[10px] text-slate-500">
              เป้าปันผล 100,000 ฿/เดือน
            </div>
          </div>
        </div>
        <button
          onClick={handleExportJson}
          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700"
        >
          Backup JSON
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-8">
        <div className="mx-auto max-w-6xl p-4 sm:p-6">
          {activeTab === "plan" && (
            <RetirementPlanView
              plan={state.plan}
              livePortfolioThb={metrics.totalValueThb}
              currentMonthlyNetDividendThb={metrics.monthlyNetDividendThb}
              onChangePlan={(nextPlan) =>
                setState((prev) => ({ ...prev, plan: nextPlan }))
              }
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === "screener" && (
            <ScreenerDebateView
              history={state.screenerHistory}
              watchlist={state.watchlist}
              onAddRun={(run) =>
                setState((prev) => ({
                  ...prev,
                  screenerHistory: [run, ...prev.screenerHistory].slice(0, 15),
                }))
              }
              onAddWatchlist={(ticker) =>
                setState((prev) => ({
                  ...prev,
                  watchlist: prev.watchlist.includes(ticker)
                    ? prev.watchlist
                    : [ticker, ...prev.watchlist],
                }))
              }
              onQuickAddHolding={handleQuickAddHolding}
            />
          )}

          {activeTab === "portfolio" && (
            <PortfolioView
              holdings={state.holdings}
              watchlist={state.watchlist}
              plan={state.plan}
              onChangeHoldings={(next) =>
                setState((prev) => ({ ...prev, holdings: next }))
              }
              onChangeWatchlist={(next) =>
                setState((prev) => ({ ...prev, watchlist: next }))
              }
            />
          )}

          {activeTab === "weekly" && (
            <WeeklyBriefView
              reports={state.weeklyReports}
              plan={state.plan}
              holdings={state.holdings}
              watchlist={state.watchlist}
              onAddReport={(report) =>
                setState((prev) => ({
                  ...prev,
                  weeklyReports: [report, ...prev.weeklyReports].slice(0, 20),
                }))
              }
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-20 grid grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`flex flex-col items-center justify-center py-2.5 text-[11px] font-medium ${
                active ? "text-emerald-700" : "text-slate-500"
              }`}
            >
              <Icon className="h-4 w-4 mb-0.5" />
              {item.shortLabel}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
