import { NextResponse } from "next/server";
import { fetchYahooStockData } from "@/lib/yahooFinance";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const tickers: string[] = Array.isArray(body?.tickers)
      ? body.tickers.slice(0, 20).map((t: unknown) => String(t).trim())
      : [];

    if (tickers.length === 0) {
      return NextResponse.json({ quotes: {} });
    }

    const results = await Promise.all(
      tickers.map(async (ticker) => {
        const data = await fetchYahooStockData(ticker);
        return [ticker.toUpperCase(), data] as const;
      })
    );

    const quotes: Record<string, unknown> = {};
    for (const [ticker, data] of results) {
      if (data) quotes[ticker] = data;
    }

    return NextResponse.json({ quotes });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch quotes" },
      { status: 500 }
    );
  }
}
