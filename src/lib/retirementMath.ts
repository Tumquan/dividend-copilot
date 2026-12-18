import type { PortfolioHolding, RetirementPlanConfig } from "@/types/investment";

export interface ProjectionPoint {
  year: number;
  label: string;
  portfolioValueThb: number;
  totalContributedThb: number;
  phase1AnnualNetDividendThb: number;
  projectedRetirementMonthlyNetThb: number;
  targetMonthlyThb: number;
}

export interface RetirementSummary {
  blendedTaxRatePct: number;
  phase2NetYieldPct: number;
  requiredPortfolioThb: number;
  projectedPortfolioAtRetireThb: number;
  projectedMonthlyNetDividendAtRetireThb: number;
  gapMonthlyThb: number;
  gapPortfolioThb: number;
  yearsToGoalEstimate: number | null;
  progressPct: number;
  timeline: ProjectionPoint[];
}

export interface PortfolioMetrics {
  totalValueThb: number;
  totalCostThb: number;
  unrealizedGainThb: number;
  unrealizedGainPct: number;
  annualGrossDividendThb: number;
  annualNetDividendThb: number;
  monthlyNetDividendThb: number;
  blendedNetYieldPct: number;
  bucketBreakdown: {
    GROWTH: { valueThb: number; pct: number };
    DIVIDEND_GROWTH: { valueThb: number; pct: number };
    HIGH_YIELD: { valueThb: number; pct: number };
  };
  marketBreakdown: {
    US: { valueThb: number; pct: number };
    ETF: { valueThb: number; pct: number };
    TH: { valueThb: number; pct: number };
  };
}

export function calculateRetirementPlan(
  config: RetirementPlanConfig,
  livePortfolioThb?: number
): RetirementSummary {
  const startCapital =
    typeof livePortfolioThb === "number" && livePortfolioThb > 0
      ? livePortfolioThb
      : config.currentCapitalThb;

  const usWeight = Math.min(100, Math.max(0, config.usWeightAtRetirementPct)) / 100;
  const thWeight = 1 - usWeight;

  const blendedTaxRatePct =
    usWeight * config.usWithholdingTaxPct + thWeight * config.thWithholdingTaxPct;

  const phase2NetYieldPct = config.phase2GrossYieldPct * (1 - blendedTaxRatePct / 100);
  const phase1NetYieldPct = config.phase1DividendYieldPct * (1 - blendedTaxRatePct / 100);

  const requiredAnnualNetThb = config.targetMonthlyDividendThb * 12;
  const requiredPortfolioThb =
    phase2NetYieldPct > 0 ? requiredAnnualNetThb / (phase2NetYieldPct / 100) : 0;

  // Monthly compounding during Phase 1 (Accumulation with DRIP)
  const totalGrowthRatePct = config.phase1CagrPct + phase1NetYieldPct;
  const monthlyRate = totalGrowthRatePct / 100 / 12;

  const timeline: ProjectionPoint[] = [];
  let balance = startCapital;
  let contributed = startCapital;
  let yearsToGoalEstimate: number | null = null;

  const maxYearsToSimulate = Math.max(config.yearsToRetire, 25);

  for (let year = 0; year <= maxYearsToSimulate; year++) {
    const projectedRetirementMonthlyNetThb =
      (balance * (phase2NetYieldPct / 100)) / 12;

    if (
      yearsToGoalEstimate === null &&
      projectedRetirementMonthlyNetThb >= config.targetMonthlyDividendThb
    ) {
      yearsToGoalEstimate = year;
    }

    if (year <= config.yearsToRetire) {
      timeline.push({
        year,
        label: year === 0 ? "วันนี้" : `ปีที่ ${year}`,
        portfolioValueThb: Math.round(balance),
        totalContributedThb: Math.round(contributed),
        phase1AnnualNetDividendThb: Math.round(balance * (phase1NetYieldPct / 100)),
        projectedRetirementMonthlyNetThb: Math.round(projectedRetirementMonthlyNetThb),
        targetMonthlyThb: config.targetMonthlyDividendThb,
      });
    }

    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyRate) + config.monthlyDcaThb;
      contributed += config.monthlyDcaThb;
    }
  }

  const finalPoint = timeline[timeline.length - 1] ?? {
    portfolioValueThb: startCapital,
    projectedRetirementMonthlyNetThb: 0,
  };

  const gapMonthlyThb = Math.max(
    0,
    config.targetMonthlyDividendThb - finalPoint.projectedRetirementMonthlyNetThb
  );
  const gapPortfolioThb = Math.max(
    0,
    requiredPortfolioThb - finalPoint.portfolioValueThb
  );
  const progressPct =
    requiredPortfolioThb > 0
      ? Math.min(100, (startCapital / requiredPortfolioThb) * 100)
      : 0;

  return {
    blendedTaxRatePct,
    phase2NetYieldPct,
    requiredPortfolioThb: Math.round(requiredPortfolioThb),
    projectedPortfolioAtRetireThb: finalPoint.portfolioValueThb,
    projectedMonthlyNetDividendAtRetireThb:
      finalPoint.projectedRetirementMonthlyNetThb,
    gapMonthlyThb: Math.round(gapMonthlyThb),
    gapPortfolioThb: Math.round(gapPortfolioThb),
    yearsToGoalEstimate,
    progressPct,
    timeline,
  };
}

export function calculatePortfolioMetrics(
  holdings: PortfolioHolding[],
  config: RetirementPlanConfig
): PortfolioMetrics {
  let totalValueThb = 0;
  let totalCostThb = 0;
  let annualGrossDividendThb = 0;
  let annualNetDividendThb = 0;

  const bucketValues = {
    GROWTH: 0,
    DIVIDEND_GROWTH: 0,
    HIGH_YIELD: 0,
  };

  const marketValues = {
    US: 0,
    ETF: 0,
    TH: 0,
  };

  for (const h of holdings) {
    const fx = h.currency === "USD" ? config.usdToThb : 1;
    const valThb = h.shares * h.currentPrice * fx;
    const costThb = h.shares * h.avgCost * fx;
    const grossDivThb = valThb * (h.dividendYieldPct / 100);
    const taxRate =
      h.market === "TH"
        ? config.thWithholdingTaxPct / 100
        : config.usWithholdingTaxPct / 100;
    const netDivThb = grossDivThb * (1 - taxRate);

    totalValueThb += valThb;
    totalCostThb += costThb;
    annualGrossDividendThb += grossDivThb;
    annualNetDividendThb += netDivThb;

    bucketValues[h.bucket] += valThb;
    marketValues[h.market] += valThb;
  }

  const unrealizedGainThb = totalValueThb - totalCostThb;
  const unrealizedGainPct =
    totalCostThb > 0 ? (unrealizedGainThb / totalCostThb) * 100 : 0;

  const pctOf = (v: number) => (totalValueThb > 0 ? (v / totalValueThb) * 100 : 0);

  return {
    totalValueThb: Math.round(totalValueThb),
    totalCostThb: Math.round(totalCostThb),
    unrealizedGainThb: Math.round(unrealizedGainThb),
    unrealizedGainPct,
    annualGrossDividendThb: Math.round(annualGrossDividendThb),
    annualNetDividendThb: Math.round(annualNetDividendThb),
    monthlyNetDividendThb: Math.round(annualNetDividendThb / 12),
    blendedNetYieldPct:
      totalValueThb > 0 ? (annualNetDividendThb / totalValueThb) * 100 : 0,
    bucketBreakdown: {
      GROWTH: { valueThb: Math.round(bucketValues.GROWTH), pct: pctOf(bucketValues.GROWTH) },
      DIVIDEND_GROWTH: {
        valueThb: Math.round(bucketValues.DIVIDEND_GROWTH),
        pct: pctOf(bucketValues.DIVIDEND_GROWTH),
      },
      HIGH_YIELD: {
        valueThb: Math.round(bucketValues.HIGH_YIELD),
        pct: pctOf(bucketValues.HIGH_YIELD),
      },
    },
    marketBreakdown: {
      US: { valueThb: Math.round(marketValues.US), pct: pctOf(marketValues.US) },
      ETF: { valueThb: Math.round(marketValues.ETF), pct: pctOf(marketValues.ETF) },
      TH: { valueThb: Math.round(marketValues.TH), pct: pctOf(marketValues.TH) },
    },
  };
}

export function formatThb(value: number): string {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCompactThb(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `฿${(value / 1_000_000).toFixed(2)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `฿${(value / 1_000).toFixed(0)}K`;
  }
  return `฿${Math.round(value)}`;
}
