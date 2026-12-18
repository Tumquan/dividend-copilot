import { NextResponse } from "next/server";
import { callGeminiWithSearch, extractJsonObject } from "@/lib/gemini";
import type {
  PortfolioHolding,
  RetirementPlanConfig,
  WeeklyActionItem,
  WeeklyBriefReport,
} from "@/types/investment";

interface AiWeeklyPayload {
  headline: string;
  macroHighlights: string[];
  portfolioActions: WeeklyActionItem[];
  futureOutlook: string;
  retirementGoalCheck: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const plan = body?.plan as RetirementPlanConfig | undefined;
    const holdings = (body?.holdings ?? []) as PortfolioHolding[];
    const watchlist = (body?.watchlist ?? []) as string[];

    if (!process.env.GEMINI_API_KEY?.trim()) {
      return NextResponse.json(
        {
          missingApiKey: true,
          error:
            "ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน .env.local (สามารถใช้ปุ่มคัดลอก Prompt รายสัปดาห์ไปวางใน Gemini Web ได้ทันที)",
        },
        { status: 200 }
      );
    }

    const portfolioSummary = holdings
      .map(
        (h) =>
          `- ${h.ticker} (${h.market}, ${h.bucket}): ${h.shares} หุ้น, ทุน ${h.avgCost} ${h.currency}, ปัจจุบัน ${h.currentPrice} ${h.currency}, Yield ${h.dividendYieldPct}%`
      )
      .join("\n");

    const systemInstruction = `คุณคือผู้ช่วยจัดการพอร์ตลงทุนส่วนตัว (Personal Investment Copilot) ที่ช่วยนักลงทุนไทยเดินหน้าสู่เป้าหมาย "เกษียณด้วยเงินปันผลสุทธิเดือนละ ${
      plan?.targetMonthlyDividendThb?.toLocaleString() ?? "100,000"
    } บาท" ด้วยกลยุทธ์ 2 เฟส (สะสม Growth + Dividend Growth แล้วหมุนเข้าพอร์ตปันผลตอนเกษียณ)
จงใช้ Google Search ค้นหาข่าวเศรษฐกิจโลก, ข่าว Fed/ดอกเบี้ย, ข่าวหุ้นเทคโนโลยี/AI, ตลาดหุ้นสหรัฐฯ และตลาดหุ้นไทยในสัปดาห์ล่าสุดนี้ แล้วสรุปเป็นรายงานประจำสัปดาห์ที่ชัดเจน ปฏิบัติตามได้จริง

ตอบกลับเป็น JSON object เท่านั้น ตามโครงสร้างนี้:
{
  "headline": "พาดหัวสรุปภาวะตลาดสัปดาห์นี้ 1 ประโยค",
  "macroHighlights": [
    "สรุปข่าวโลก/เศรษฐกิจข้อ 1 ที่กระทบพอร์ต",
    "สรุปข่าวข้อ 2",
    "สรุปข่าวข้อ 3"
  ],
  "portfolioActions": [
    {
      "action": "BUY",
      "ticker": "SCHD",
      "title": "หัวข้อคำแนะนำสั้นๆ",
      "rationale": "เหตุผลเชิงลึกจากข่าว + งบ + สัดส่วนพอร์ตปัจจุบัน",
      "allocationHint": "แนวทางจัดสรรเงิน DCA สัปดาห์นี้"
    }
  ],
  "futureOutlook": "วิเคราะห์แนวโน้ม 1-3 เดือนข้างหน้าและสิ่งที่ต้องจับตา",
  "retirementGoalCheck": "ประเมินความคืบหน้าสู่เป้าปันผล 100,000 บาท/เดือน และข้อแนะนำปรับแผน"
}
หมายเหตุ: action ต้องเป็น "BUY" | "TRIM" | "HOLD" | "WATCH" เท่านั้น และให้มีอย่างน้อย 3-5 รายการ`;

    const userPrompt = `ข้อมูลแผนเกษียณปัจจุบัน:
- เป้าหมายปันผลสุทธิ: ${plan?.targetMonthlyDividendThb ?? 100000} บาท/เดือน
- เงินลงทุนรายเดือน (DCA): ${plan?.monthlyDcaThb ?? 40000} บาท/เดือน
- ระยะเวลาที่เหลือ: ${plan?.yearsToRetire ?? 12} ปี

พอร์ตที่ถืออยู่ปัจจุบัน:
${portfolioSummary || "(ยังไม่มีรายการในพอร์ต)"}

Watchlist ที่สนใจ: ${watchlist.join(", ") || "ยังไม่มี"}

ช่วยสรุปข่าวสำคัญทั่วโลกสัปดาห์นี้ และแนะนำการปรับพอร์ต/การจัดสรรเงิน DCA สัปดาห์นี้ให้หน่อย`;

    const { text, groundingSources } = await callGeminiWithSearch(
      systemInstruction,
      userPrompt
    );

    const parsed = extractJsonObject<AiWeeklyPayload>(text);

    const now = new Date();
    const weekLabel = `รายงานสัปดาห์วันที่ ${now.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })}`;

    const report: WeeklyBriefReport = {
      id: `weekly-${Date.now()}`,
      weekLabel,
      createdAt: now.toISOString(),
      usedLiveAi: true,
      headline: parsed.headline || "สรุปภาพรวมตลาดประจำสัปดาห์",
      macroHighlights: Array.isArray(parsed.macroHighlights)
        ? parsed.macroHighlights
        : [],
      portfolioActions: Array.isArray(parsed.portfolioActions)
        ? parsed.portfolioActions
        : [],
      futureOutlook: parsed.futureOutlook || "",
      retirementGoalCheck: parsed.retirementGoalCheck || "",
      sources: groundingSources.slice(0, 10),
    };

    return NextResponse.json({ report });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "เกิดข้อผิดพลาดในการสร้างรายงานประจำสัปดาห์",
      },
      { status: 500 }
    );
  }
}
