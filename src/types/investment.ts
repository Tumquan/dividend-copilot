export type MarketType = "US" | "ETF" | "TH";
export type AssetBucket = "GROWTH" | "DIVIDEND_GROWTH" | "HIGH_YIELD";

export interface SourceLink {
  title: string;
  url: string;
}

export interface RetirementPlanConfig {
  targetMonthlyDividendThb: number;
  currentCapitalThb: number;
  monthlyDcaThb: number;
  yearsToRetire: number;
  usdToThb: number;
  // Phase 1: Accumulation (Growth + Dividend Growth)
  phase1CagrPct: number;
  phase1DividendYieldPct: number;
  // Phase 2: Harvest (Dividend Core at Retirement)
  phase2GrossYieldPct: number;
  // Tax assumptions
  usWeightAtRetirementPct: number; // % of dividend portfolio in US/Global (15% WHT) vs Thai (10% WHT)
  usWithholdingTaxPct: number;
  thWithholdingTaxPct: number;
}

export interface PortfolioHolding {
  id: string;
  ticker: string;
  name: string;
  market: MarketType;
  bucket: AssetBucket;
  shares: number;
  avgCost: number;
  currency: "USD" | "THB";
  currentPrice: number;
  dividendYieldPct: number;
  peRatio?: number | null;
  debtToEquity?: number | null;
  freeCashFlowDisplay?: string;
  revenueGrowthDisplay?: string;
  notes?: string;
  lastUpdated?: string;
}

export interface ScreenerStockResult {
  ticker: string;
  name: string;
  market: MarketType;
  sector: string;
  priceDisplay: string;
  revenueGrowth3y: string;
  debtToEquity: string;
  freeCashFlow: string;
  dividendYield: string;
  peRatio: string;
  bullCase: string[];
  bearCase: string[];
  judgeVerdict: string;
  fitBucket: AssetBucket;
  score: number; // 1 - 100
  sources: SourceLink[];
  verifiedByYahoo?: boolean;
}

export interface ScreenerRun {
  id: string;
  createdAt: string;
  prompt: string;
  marketFilter: "ALL" | MarketType;
  usedLiveAi: boolean;
  executiveSummary: string;
  bullOverview: string;
  bearOverview: string;
  judgeOverview: string;
  stocks: ScreenerStockResult[];
  globalSources: SourceLink[];
}

export interface WeeklyActionItem {
  action: "BUY" | "TRIM" | "HOLD" | "WATCH";
  ticker: string;
  title: string;
  rationale: string;
  allocationHint: string;
}

export interface WeeklyBriefReport {
  id: string;
  weekLabel: string;
  createdAt: string;
  usedLiveAi: boolean;
  headline: string;
  macroHighlights: string[];
  portfolioActions: WeeklyActionItem[];
  futureOutlook: string;
  retirementGoalCheck: string;
  sources: SourceLink[];
}

export interface CopilotState {
  plan: RetirementPlanConfig;
  holdings: PortfolioHolding[];
  watchlist: string[];
  screenerHistory: ScreenerRun[];
  weeklyReports: WeeklyBriefReport[];
}
