import yahooFinance from "yahoo-finance2";

yahooFinance.suppressNotices(["yahooSurvey"]);

export interface LiveStockQuote {
  ticker: string;
  name: string;
  currency: "USD" | "THB";
  price: number;
  dividendYieldPct: number;
  peRatio: number | null;
  debtToEquity: number | null;
  freeCashFlowDisplay: string;
  revenueGrowthDisplay: string;
  market: "US" | "ETF" | "TH";
  yahooUrl: string;
}

function formatLargeNumber(num: number | undefined | null, currency: string): string {
  if (typeof num !== "number" || !Number.isFinite(num)) return "N/A";
  const prefix = currency === "THB" ? "฿" : "$";
  const sign = num >= 0 ? "+" : "-";
  const abs = Math.abs(num);
  if (abs >= 1e9) return `${prefix}${(abs / 1e9).toFixed(1)}B (${sign})`;
  if (abs >= 1e6) return `${prefix}${(abs / 1e6).toFixed(0)}M (${sign})`;
  return `${prefix}${abs.toFixed(0)} (${sign})`;
}

export async function fetchYahooStockData(rawTicker: string): Promise<LiveStockQuote | null> {
  const ticker = rawTicker.trim().toUpperCase();
  if (!ticker) return null;

  try {
    const [quote, summary] = await Promise.all([
      yahooFinance.quote(ticker).catch(() => null),
      yahooFinance
        .quoteSummary(ticker, {
          modules: ["financialData", "summaryDetail", "defaultKeyStatistics"],
        })
        .catch(() => null),
    ]);

    if (!quote || typeof quote.regularMarketPrice !== "number") {
      return null;
    }

    const currency: "USD" | "THB" =
      quote.currency === "THB" || ticker.endsWith(".BK") ? "THB" : "USD";

    const quoteType = (quote.quoteType ?? "").toUpperCase();
    const market: "US" | "ETF" | "TH" =
      currency === "THB" ? "TH" : quoteType === "ETF" ? "ETF" : "US";

    const summaryDetail = summary?.summaryDetail;
    const financialData = summary?.financialData;

    let dividendYieldPct = 0;
    if (typeof summaryDetail?.dividendYield === "number") {
      dividendYieldPct = summaryDetail.dividendYield * 100;
    } else if (typeof summaryDetail?.yield === "number") {
      dividendYieldPct = summaryDetail.yield * 100;
    } else if (typeof quote.trailingAnnualDividendYield === "number") {
      dividendYieldPct = quote.trailingAnnualDividendYield * 100;
    }

    const peRatio =
      typeof quote.trailingPE === "number"
        ? Number(quote.trailingPE.toFixed(1))
        : typeof summaryDetail?.trailingPE === "number"
        ? Number(summaryDetail.trailingPE.toFixed(1))
        : null;

    const debtToEquity =
      typeof financialData?.debtToEquity === "number"
        ? Number((financialData.debtToEquity / 100).toFixed(2))
        : null;

    const freeCashFlowDisplay = formatLargeNumber(
      financialData?.freeCashflow,
      currency
    );

    const revGrowth = financialData?.revenueGrowth;
    const revenueGrowthDisplay =
      typeof revGrowth === "number"
        ? `${revGrowth >= 0 ? "+" : ""}${(revGrowth * 100).toFixed(1)}% YoY`
        : "N/A";

    return {
      ticker,
      name: quote.longName || quote.shortName || ticker,
      currency,
      price: Number(quote.regularMarketPrice.toFixed(2)),
      dividendYieldPct: Number(dividendYieldPct.toFixed(2)),
      peRatio,
      debtToEquity,
      freeCashFlowDisplay,
      revenueGrowthDisplay,
      market,
      yahooUrl: `https://finance.yahoo.com/quote/${encodeURIComponent(ticker)}/financials/`,
    };
  } catch {
    return null;
  }
}
