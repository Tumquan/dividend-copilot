"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  calculateRetirementPlan,
  formatCompactThb,
  formatThb,
} from "@/lib/retirementMath";
import type { RetirementPlanConfig } from "@/types/investment";

interface Props {
  plan: RetirementPlanConfig;
  livePortfolioThb: number;
  currentMonthlyNetDividendThb: number;
  onChangePlan: (next: RetirementPlanConfig) => void;
  onNavigate: (tab: "plan" | "screener" | "portfolio" | "weekly") => void;
}

export function RetirementPlanView({
  plan,
  livePortfolioThb,
  currentMonthlyNetDividendThb,
  onChangePlan,
  onNavigate,
}: Props) {
  const summary = calculateRetirementPlan(plan, livePortfolioThb);

  const updateField = <K extends keyof RetirementPlanConfig>(
    key: K,
    value: RetirementPlanConfig[K]
  ) => {
    onChangePlan({ ...plan, [key]: value });
  };

  const hitsGoal = summary.gapMonthlyThb === 0;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-6 text-white shadow-lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-300 border border-emerald-500/30">
              <Target className="h-3.5 w-3.5" />
              กลยุทธ์ 2 เฟสอัตโนมัติ (สะสมพอร์ตโต → หมุนเข้าพอร์ตปันผล)
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              แผนเกษียณปันผลสุทธิ {formatThb(plan.targetMonthlyDividendThb)} / เดือน
            </h1>
            <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">
              คำนวณหลังหักภาษีเงินปันผลจริง (สหรัฐฯ {plan.usWithholdingTaxPct}% / ไทย{" "}
              {plan.thWithholdingTaxPct}% — เฉลี่ย{" "}
              {summary.blendedTaxRatePct.toFixed(1)}%) ต้องมีพอร์ตเป้าหมายประมาณ{" "}
              <span className="font-semibold text-emerald-300">
                {formatThb(summary.requiredPortfolioThb)}
              </span>{" "}
              ณ อัตราปันผลสุทธิ {summary.phase2NetYieldPct.toFixed(2)}%/ปี
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate("screener")}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
            >
              คัดหุ้น 3 ฝั่งรอบแรก
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="https://wealthguard-peach.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/20 transition"
            >
              เปิด WealthGuard
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-5">
          <div className="flex justify-between text-xs text-slate-300 mb-1.5">
            <span>
              ความคืบหน้าพอร์ตปัจจุบัน ({formatThb(livePortfolioThb > 0 ? livePortfolioThb : plan.currentCapitalThb)})
            </span>
            <span className="font-semibold text-emerald-300">
              {summary.progressPct.toFixed(1)}% ของพอร์ตเกษียณ
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-700/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-500"
              style={{ width: `${Math.max(2, summary.progressPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">ปันผลสุทธิปัจจุบัน (จากพอร์ตจริง)</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatThb(currentMonthlyNetDividendThb)}
            <span className="text-xs font-normal text-slate-500"> / เดือน</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            ปีละ {formatThb(currentMonthlyNetDividendThb * 12)} หลังหักภาษี
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">
            คาดการณ์พอร์ตในอีก {plan.yearsToRetire} ปี
          </div>
          <div className="mt-2 text-2xl font-bold text-indigo-700">
            {formatCompactThb(summary.projectedPortfolioAtRetireThb)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            เป้าหมายพอร์ต: {formatCompactThb(summary.requiredPortfolioThb)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">
            คาดการณ์ปันผลสุทธิเมื่อเกษียณ
          </div>
          <div
            className={`mt-2 text-2xl font-bold ${
              hitsGoal ? "text-emerald-600" : "text-amber-600"
            }`}
          >
            {formatThb(summary.projectedMonthlyNetDividendAtRetireThb)}
            <span className="text-xs font-normal text-slate-500"> / เดือน</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {hitsGoal
              ? "ถึงเป้าหมาย 100K/เดือน ตามแผน!"
              : `ยังขาดอีก ${formatThb(summary.gapMonthlyThb)}/เดือน`}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">เวลาคาดการณ์ถึงเป้า 100K/เดือน</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {summary.yearsToGoalEstimate !== null
              ? `${summary.yearsToGoalEstimate} ปี`
              : "มากกว่า 25 ปี"}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            อิงจาก DCA {formatThb(plan.monthlyDcaThb)}/เดือน + DRIP
          </div>
        </div>
      </div>

      {/* Interactive Controls + Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <Calculator className="h-4 w-4 text-emerald-600" />
            ปรับสมมติฐานแผนเกษียณ 2 เฟส
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                เป้าหมายปันผลสุทธิ (บาท/เดือน)
              </span>
              <input
                type="number"
                step={5000}
                value={plan.targetMonthlyDividendThb}
                onChange={(e) =>
                  updateField("targetMonthlyDividendThb", Math.max(10000, Number(e.target.value) || 0))
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold focus:border-emerald-500 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                DCA เพิ่มต่อเดือน (บาท)
              </span>
              <input
                type="number"
                step={5000}
                value={plan.monthlyDcaThb}
                onChange={(e) =>
                  updateField("monthlyDcaThb", Math.max(0, Number(e.target.value) || 0))
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold focus:border-emerald-500 focus:outline-none"
              />
            </label>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600">ระยะเวลาสะสม (Phase 1)</span>
              <span className="font-semibold text-slate-900">{plan.yearsToRetire} ปี</span>
            </div>
            <input
              type="range"
              min={3}
              max={25}
              value={plan.yearsToRetire}
              onChange={(e) => updateField("yearsToRetire", Number(e.target.value))}
              className="mt-1 w-full accent-emerald-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                เฟส 1: ราคาโตเฉลี่ย (%/ปี)
              </span>
              <input
                type="number"
                step={0.5}
                value={plan.phase1CagrPct}
                onChange={(e) =>
                  updateField("phase1CagrPct", Math.max(0, Number(e.target.value) || 0))
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                เฟส 1: ปันผลระหว่างทาง (%)
              </span>
              <input
                type="number"
                step={0.2}
                value={plan.phase1DividendYieldPct}
                onChange={(e) =>
                  updateField(
                    "phase1DividendYieldPct",
                    Math.max(0, Number(e.target.value) || 0)
                  )
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                เฟส 2: Yield ปันผลก่อนภาษี (%)
              </span>
              <input
                type="number"
                step={0.2}
                value={plan.phase2GrossYieldPct}
                onChange={(e) =>
                  updateField(
                    "phase2GrossYieldPct",
                    Math.max(1, Number(e.target.value) || 1)
                  )
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-600">
                สัดส่วนหุ้นสหรัฐฯ ตอนเกษียณ (%)
              </span>
              <input
                type="number"
                min={0}
                max={100}
                step={5}
                value={plan.usWeightAtRetirementPct}
                onChange={(e) =>
                  updateField(
                    "usWeightAtRetirementPct",
                    Math.min(100, Math.max(0, Number(e.target.value) || 0))
                  )
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 space-y-1 border border-slate-100">
            <div className="flex justify-between">
              <span>ภาษีปันผลผสม (US {plan.usWithholdingTaxPct}% / TH {plan.thWithholdingTaxPct}%):</span>
              <span className="font-semibold text-slate-800">
                {summary.blendedTaxRatePct.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span>Yield สุทธิหลังหักภาษีตอนเกษียณ:</span>
              <span className="font-semibold text-emerald-700">
                {summary.phase2NetYieldPct.toFixed(2)}% / ปี
              </span>
            </div>
          </div>
        </div>

        {/* Projection Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-slate-900">
                เส้นทางการเติบโตของพอร์ตสู่เกษียณ (บาท)
              </h2>
              <p className="text-xs text-slate-500">
                เทียบมูลค่าพอร์ตทบต้น (เขียว) กับเงินต้นที่ DCA สะสม (เทา)
              </p>
            </div>
            <TrendingUp className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={summary.timeline}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="portVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis
                  tickFormatter={(v) => formatCompactThb(Number(v))}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  width={68}
                />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    formatThb(Number(value)),
                    name === "portfolioValueThb" ? "มูลค่าพอร์ตคาดการณ์" : "เงินต้นสะสม",
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="portfolioValueThb"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#portVal)"
                />
                <Area
                  type="monotone"
                  dataKey="totalContributedThb"
                  stroke="#94a3b8"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 2-Phase Strategy Playbook */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-indigo-900">
            <TrendingUp className="h-4 w-4 text-indigo-600" />
            Phase 1: ช่วงสะสมและเร่งขนาดพอร์ต (ปีที่ 1 – {Math.max(1, plan.yearsToRetire - 2)})
          </div>
          <ul className="mt-3 space-y-2 text-xs text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
              <span>
                <strong>Growth 40–50%:</strong> หุ้นโครงสร้างพื้นฐาน AI / Tech งบแกร่ง (D/E &lt; 1, FCF บวก) เพื่อเร่งเงินต้นให้โตเร็วกว่าเงินเฟ้อ
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
              <span>
                <strong>Dividend Growth 35–40%:</strong> ETF อย่าง SCHD / VIG และหุ้นปันผลโต (AVGO, MSFT, ADVANC.BK) ที่ขึ้นปันผลทุกปี
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
              <span>
                <strong>High Yield 10–20%:</strong> หุ้นปันผลไทย/ETF ปันผลสูง เพื่อเอาเงินปันผลมา Reinvest (DRIP) ทบต้นทุกไตรมาส
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Phase 2: ช่วงหมุนเข้าพอร์ตปันผลเกษียณ (2 ปีก่อนเกษียณขึ้นไป)
          </div>
          <ul className="mt-3 space-y-2 text-xs text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <span>
                ทยอยลดน้ำหนักหุ้น Growth ผันผวนสูง แล้วหมุนกำไรเข้า <strong>Dividend Core & Income ETFs</strong> (Yield เฉลี่ย {plan.phase2GrossYieldPct}% ก่อนภาษี)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <span>
                กระจายสกุลเงิน <strong>USD {plan.usWeightAtRetirementPct}% / THB {100 - plan.usWeightAtRetirementPct}%</strong> ป้องกันความเสี่ยงค่าเงินบาทและใช้สิทธิเครดิตภาษีปันผลไทย
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <span>
                กันเงินสดสำรอง 12 เดือนไว้ใน <strong>WealthGuard</strong> เพื่อไม่ต้องขายหุ้นตอนตลาดตกหนัก
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
