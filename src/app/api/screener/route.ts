import { NextResponse } from "next/server";
import { callGeminiWithSearch, extractJsonObject } from "@/lib/gemini";
import { fetchYahooStockData } from "@/lib/yahooFinance";
import type {
  MarketType,
  ScreenerRun,
  ScreenerStockResult,
  SourceLink,
} from "@/types/investment";

interface AiScreenerPayload {
  executiveSummary: string;
  bullOverview: string;
  bearOverview: string;
  judgeOverview: string;
  stocks: ScreenerStockResult[];
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const prompt = String(body?.prompt ?? "").trim();
    const marketFilter = (body?.marketFilter ?? "ALL") as "ALL" | MarketType;

    if (!prompt) {
      return NextResponse.json(
        { error: "กรุณาระบุเงื่อนไขการคัดหุ้น" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY?.trim()) {
      return NextResponse.json(
        {
          missingApiKey: true,
          error:
            "ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน .env.local (สามารถใช้ปุ่มคัดลอก Prompt ไปวางใน Gemini Web หรือดูข้อมูลตัวอย่างได้ทันที)",
        },
        { status: 200 }
      );
    }

    const marketHint =
      marketFilter === "US"
        ? "โฟกัสหุ้นสหรัฐฯ (NYSE / NASDAQ) ใช้ Ticker มาตรฐาน เช่น NVDA, AVGO, MSFT"
        : marketFilter === "ETF"
        ? "โฟกัส ETF ระดับโลก/สหรัฐฯ เช่น SCHD, VIG, VOO, JEPI"
        : marketFilter === "TH"
        ? "โฟกัสหุ้นไทยในตลาด SET โดยใส่ .BK ต่อท้าย Ticker เสมอ เช่น ADVANC.BK, TISCO.BK, PTT.BK"
        : "ผสมผสานได้ทั้งหุ้นสหรัฐฯ, ETF โลก และหุ้นไทย (หุ้นไทยใส่ .BK ต่อท้าย Ticker)";

    const systemInstruction = `คุณคือระบบผู้ช่วยคัดกรองหุ้นและวิเคราะห์งบการเงินระดับสถาบัน (Institutional Investment Copilot) สำหรับนักลงทุนไทยที่มีเป้าหมายเกษียณด้วยเงินปันผลเดือนละ 100,000 บาท
จงใช้ Google Search ค้นหาข้อมูลล่าสุดและงบการเงินจริง แล้ววิเคราะห์แยกเป็น 3 ฝั่งชัดเจน:
1. ฝั่งเชียร์ซื้อ (Bull Case): จุดแข็ง, Moat, โอกาสเติบโต
2. ฝ่ายค้านสายดุ (Bear Case): จับผิดงบ, ความเสี่ยง, Valuation แพงไหม, กับดักปันผล
3. ฝ่ายสรุป (Judge): คัดออกมา 5-8 ตัวที่ตรงเงื่อนไขที่สุด พร้อมคะแนน 1-100 และลิงก์แหล่งอ้างอิงจริง

${marketHint}

ตอบกลับเป็น JSON object เท่านั้น (ไม่ต้องมีข้อความอื่นนอก JSON) ตามโครงสร้างนี้:
{
  "executiveSummary": "สรุปภาพรวมผลคัดกรอง 2-3 ประโยคภาษาไทย",
  "bullOverview": "มุมมองภาพรวมของฝั่งเชียร์ซื้อ",
  "bearOverview": "มุมมองภาพรวมของฝ่ายค้านสายดุ",
  "judgeOverview": "ข้อสรุปและคำแนะนำการจัดสัดส่วนของฝ่ายสรุป",
  "stocks": [
    {
      "ticker": "NVDA",
      "name": "NVIDIA Corporation",
      "market": "US",
      "sector": "AI Semiconductors",
      "priceDisplay": "$138.50",
      "revenueGrowth3y": "+65% / +126% / +78%",
      "debtToEquity": "0.17x",
      "freeCashFlow": "$60.8B (+)",
      "dividendYield": "0.03%",
      "peRatio": "46.2x",
      "bullCase": ["เหตุผลเชียร์ข้อ 1", "เหตุผลเชียร์ข้อ 2"],
      "bearCase": ["เหตุผลค้านข้อ 1", "เหตุผลค้านข้อ 2"],
      "judgeVerdict": "สรุปสั้นๆ ว่าควรซื้อ/ทยอยสะสม/รอจังหวะอย่างไร",
      "fitBucket": "GROWTH",
      "score": 88,
      "sources": [
        { "title": "ชื่อแหล่งข้อมูล", "url": "https://..." }
      ]
    }
  ]
}
หมายเหตุ: market ต้องเป็น "US" | "ETF" | "TH", fitBucket ต้องเป็น "GROWTH" | "DIVIDEND_GROWTH" | "HIGH_YIELD"`;

    const { text, groundingSources } = await callGeminiWithSearch(
      systemInstruction,
      `คำสั่งคัดหุ้นจากผู้ใช้: ${prompt}`
    );

    const parsed = extractJsonObject<AiScreenerPayload>(text);
    const rawStocks = Array.isArray(parsed.stocks) ? parsed.stocks.slice(0, 10) : [];

    // Cross-verify live numbers with Yahoo Finance in parallel
    const enrichedStocks: ScreenerStockResult[] = await Promise.all(
      rawStocks.map(async (stock) => {
        const yahoo = await fetchYahooStockData(stock.ticker);
        const stockSources: SourceLink[] = Array.isArray(stock.sources)
          ? stock.sources.filter((s) => s?.url?.startsWith("http"))
          : [];

        if (yahoo) {
          const hasYahoo = stockSources.some((s) =>
            s.url.includes("finance.yahoo.com")
          );
          if (!hasYahoo) {
            stockSources.push({
              title: `Yahoo Finance - ${yahoo.ticker} Financials`,
              url: yahoo.yahooUrl,
            });
          }
          const prefix = yahoo.currency === "THB" ? "฿" : "$";
          return {
            ...stock,
            ticker: yahoo.ticker,
            name: stock.name || yahoo.name,
            market: yahoo.market,
            priceDisplay: `${prefix}${yahoo.price.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`,
            debtToEquity:
              yahoo.debtToEquity !== null
                ? `${yahoo.debtToEquity.toFixed(2)}x`
                : stock.debtToEquity || "N/A",
            freeCashFlow:
              yahoo.freeCashFlowDisplay !== "N/A"
                ? yahoo.freeCashFlowDisplay
                : stock.freeCashFlow || "N/A",
            dividendYield:
              yahoo.dividendYieldPct > 0
                ? `${yahoo.dividendYieldPct.toFixed(2)}%`
                : stock.dividendYield || "0.00%",
            peRatio:
              yahoo.peRatio !== null
                ? `${yahoo.peRatio.toFixed(1)}x`
                : stock.peRatio || "N/A",
            sources: stockSources,
            verifiedByYahoo: true,
          };
        }

        return {
          ...stock,
          sources:
            stockSources.length > 0
              ? stockSources
              : [
                  {
                    title: `Yahoo Finance - ${stock.ticker}`,
                    url: `https://finance.yahoo.com/quote/${encodeURIComponent(
                      stock.ticker
                    )}/financials/`,
                  },
                ],
          verifiedByYahoo: false,
        };
      })
    );

    const run: ScreenerRun = {
      id: `run-${Date.now()}`,
      createdAt: new Date().toISOString(),
      prompt,
      marketFilter,
      usedLiveAi: true,
      executiveSummary: parsed.executiveSummary || "คัดกรองเสร็จสิ้น",
      bullOverview: parsed.bullOverview || "",
      bearOverview: parsed.bearOverview || "",
      judgeOverview: parsed.judgeOverview || "",
      stocks: enrichedStocks,
      globalSources: groundingSources.slice(0, 10),
    };

    return NextResponse.json({ run });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "เกิดข้อผิดพลาดระหว่างคัดกรองหุ้น",
      },
      { status: 500 }
    );
  }
}
