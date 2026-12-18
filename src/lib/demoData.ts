import type { CopilotState } from "@/types/investment";

export const PRESET_SCREENER_PROMPTS = [
  {
    label: "AI Infrastructure โตแกร่ง + หนี้ต่ำ",
    marketFilter: "US" as const,
    prompt:
      "ลิสต์หุ้นกลุ่ม AI infrastructure ที่รายได้โตเกิน 15% ติดกัน 3 ปี หนี้ต่อทุนต่ำกว่า 1 และกระแสเงินสดอิสระเป็นบวก พร้อมบอกแหล่งข้อมูลทุกตัว",
  },
  {
    label: "Dividend Growth สหรัฐฯ เพื่อเกษียณ",
    marketFilter: "US" as const,
    prompt:
      "คัดหุ้นสหรัฐฯ กลุ่ม Dividend Growth ที่จ่ายปันผลเพิ่มต่อเนื่องเกิน 10 ปี มี Dividend Yield 2.5-4.5% กระแสเงินสดอิสระโตดี และ Payout Ratio ปลอดภัย พร้อมแหล่งอ้างอิง",
  },
  {
    label: "ETF ปันผลโลก + โตสมดุล",
    marketFilter: "ETF" as const,
    prompt:
      "เปรียบเทียบ ETF ปันผลและเติบโตระดับโลก 5-7 กอง (เช่น SCHD, VIG, DGRO, JEPI, VOO, VYM) ที่เหมาะสร้างพอร์ต Hybrid สู่ปันผลเดือนละ 100,000 บาท พร้อมค่าธรรมเนียมและแหล่งข้อมูล",
  },
  {
    label: "หุ้นปันผลไทย (SET) งบแกร่งไม่ติดกับดัก",
    marketFilter: "TH" as const,
    prompt:
      "คัดหุ้นไทยในตลาด SET ที่ปันผลเกิน 5% ต่อปี กำไรและกระแสเงินสดสม่ำเสมอ 3 ปีล่าสุด หนี้ต่ำ และไม่เสี่ยงกับดักปันผล (Dividend Trap) พร้อมแหล่งข้อมูล",
  },
];

export const INITIAL_DEMO_STATE: CopilotState = {
  plan: {
    targetMonthlyDividendThb: 100000,
    currentCapitalThb: 2500000,
    monthlyDcaThb: 40000,
    yearsToRetire: 12,
    usdToThb: 34.5,
    phase1CagrPct: 8.5,
    phase1DividendYieldPct: 2.8,
    phase2GrossYieldPct: 6.2,
    usWeightAtRetirementPct: 60,
    usWithholdingTaxPct: 15,
    thWithholdingTaxPct: 10,
  },
  holdings: [
    {
      id: "h-avgo",
      ticker: "AVGO",
      name: "Broadcom Inc.",
      market: "US",
      bucket: "GROWTH",
      shares: 65,
      avgCost: 165,
      currency: "USD",
      currentPrice: 218,
      dividendYieldPct: 1.15,
      peRatio: 38.4,
      debtToEquity: 0.92,
      freeCashFlowDisplay: "$19.4B (+)",
      revenueGrowthDisplay: "+24% (3Y avg)",
      notes: "AI networking & custom ASIC + ปันผลโตเฉลี่ย >10%/ปี",
    },
    {
      id: "h-msft",
      ticker: "MSFT",
      name: "Microsoft Corporation",
      market: "US",
      bucket: "GROWTH",
      shares: 35,
      avgCost: 390,
      currency: "USD",
      currentPrice: 442,
      dividendYieldPct: 0.75,
      peRatio: 33.2,
      debtToEquity: 0.35,
      freeCashFlowDisplay: "$74.1B (+)",
      revenueGrowthDisplay: "+15.6% (3Y avg)",
      notes: "แกนกลาง Cloud & AI Enterprise งบแข็งแกร่งมาก",
    },
    {
      id: "h-schd",
      ticker: "SCHD",
      name: "Schwab U.S. Dividend Equity ETF",
      market: "ETF",
      bucket: "DIVIDEND_GROWTH",
      shares: 720,
      avgCost: 26.8,
      currency: "USD",
      currentPrice: 28.9,
      dividendYieldPct: 3.55,
      peRatio: 16.5,
      debtToEquity: null,
      freeCashFlowDisplay: "ETF 100 หุ้นคุณภาพ",
      revenueGrowthDisplay: "Div CAGR ~10%",
      notes: "แกนกลางพอร์ต Dividend Growth สหรัฐฯ",
    },
    {
      id: "h-advanc",
      ticker: "ADVANC.BK",
      name: "Advanced Info Service PCL",
      market: "TH",
      bucket: "DIVIDEND_GROWTH",
      shares: 1800,
      avgCost: 228,
      currency: "THB",
      currentPrice: 282,
      dividendYieldPct: 3.9,
      peRatio: 23.1,
      debtToEquity: 0.88,
      freeCashFlowDisplay: "฿48B (+)",
      revenueGrowthDisplay: "+8.5% (3Y avg)",
      notes: "โครงสร้างพื้นฐานสื่อสารไทย กระแสเงินสดเสถียร",
    },
    {
      id: "h-tisco",
      ticker: "TISCO.BK",
      name: "TISCO Financial Group PCL",
      market: "TH",
      bucket: "HIGH_YIELD",
      shares: 5200,
      avgCost: 96.5,
      currency: "THB",
      currentPrice: 99.5,
      dividendYieldPct: 7.75,
      peRatio: 11.4,
      debtToEquity: null,
      freeCashFlowDisplay: "ROE ~16.5%",
      revenueGrowthDisplay: "สม่ำเสมอ",
      notes: "พอร์ตปันผลสูงในไทย ช่วยเสริมกระแสเงินสดรายปี",
    },
  ],
  watchlist: ["NVDA", "ANET", "VRT", "VIG", "TTB.BK"],
  screenerHistory: [
    {
      id: "demo-ai-infra-1",
      createdAt: "2026-12-18T09:00:00.000Z",
      prompt:
        "ลิสต์หุ้นกลุ่ม AI infrastructure ที่รายได้โตเกิน 15% ติดกัน 3 ปี หนี้ต่อทุนต่ำกว่า 1 และกระแสเงินสดอิสระเป็นบวก พร้อมบอกแหล่งข้อมูลทุกตัว",
      marketFilter: "US",
      usedLiveAi: false,
      executiveSummary:
        "ตัวอย่างผลคัดกรองรอบแรก (Demo Mode) — คัดหุ้นโครงสร้างพื้นฐาน AI ที่งบการเงินแข็งแกร่ง เติบโตสูง หนี้ต่ำ และมีกระแสเงินสดอิสระเป็นบวก เหมาะใช้เป็นส่วน 'เร่งพอร์ต (Phase 1 Growth)' ก่อนหมุนกำไรเข้าพอร์ตปันผลในอนาคต (ใส่ GEMINI_API_KEY ใน .env.local เพื่อเปิดค้นเว็บจริง + ดึงงบสดจาก Yahoo Finance)",
      bullOverview:
        "ฝั่งเชียร์มองว่าเงินลงทุน CapEx ของ Hyperscalers (Microsoft, Meta, Google, Amazon) ใน Data Center, Networking และระบบระบายความร้อนยังอยู่ในช่วงขาขึ้นยาว 3-5 ปี ทำให้ผู้ผลิตชิปและอุปกรณ์โครงสร้างพื้นฐานมีอำนาจต่อรองราคาและกระแสเงินสดสูงมาก",
      bearOverview:
        "ฝ่ายค้านเตือนแรงว่า Valuation หุ้นกลุ่มนี้รับรู้ข่าวดีไปมากแล้ว หาก Hyperscalers ชะลอ CapEx หรือ ROI ของ AI ฝั่งซอฟต์แวร์มาช้ากว่าคาด ราคาหุ้นมีสิทธิ์ปรับฐานแรง 25-40% และบางตัวพึ่งพาลูกค้ารายใหญ่เพียง 3-4 ราย",
      judgeOverview:
        "ฝ่ายสรุปแนะนำให้จัดน้ำหนักกลุ่ม AI Infrastructure ไม่เกิน 25-35% ของพอร์ตช่วงสะสม โดยเน้นตัวที่งบดุลสะอาด (D/E ต่ำกว่า 0.5) และมี FCF แข็งแรงอย่าง NVDA, ANET, TSM และ AVGO (ตัวหลังได้ปันผลโตช่วยสะพานสู่เกษียณด้วย)",
      stocks: [
        {
          ticker: "NVDA",
          name: "NVIDIA Corporation",
          market: "US",
          sector: "AI Semiconductors & Compute",
          priceDisplay: "$138.50",
          revenueGrowth3y: "+65% / +126% / +78%",
          debtToEquity: "0.17x",
          freeCashFlow: "$60.8B (+)",
          dividendYield: "0.03%",
          peRatio: "46.2x",
          bullCase: [
            "ครองส่วนแบ่งตลาด GPU สำหรับ AI Training/Inference กว่า 80% พร้อมคูเมืองซอฟต์แวร์ CUDA ที่คู่แข่งตามยาก",
            "งบดุลแกร่งสุดในกลุ่ม (D/E ต่ำมาก) และเปลี่ยนกำไรเป็นกระแสเงินสดอิสระได้มหาศาล",
          ],
          bearCase: [
            "ลูกค้าหลัก 4 รายคิดเป็นสัดส่วนรายได้สูงมาก เสี่ยงหาก Hyperscalers หันไปใช้ชิป ASIC ของตัวเองมากขึ้น",
            "Valuation สูงและอัตรากำไรขั้นต้นเริ่มเข้าสู่จุดพีค หากโตชะลอเพียงเล็กน้อยราคาอาจผันผวนแรง",
          ],
          judgeVerdict:
            "เหมาะเป็นแกนหลักฝั่ง Growth ช่วงสะสมพอร์ต แต่ควรทยอย DCA และตั้งเพดานน้ำหนักไม่ให้เกิน 12% ของพอร์ตทั้งหมด",
          fitBucket: "GROWTH",
          score: 91,
          sources: [
            {
              title: "NVIDIA Investor Relations - Annual & Quarterly Filings",
              url: "https://investor.nvidia.com/financial-info/financial-reports/default.aspx",
            },
            {
              title: "Yahoo Finance - NVDA Financials",
              url: "https://finance.yahoo.com/quote/NVDA/financials/",
            },
          ],
        },
        {
          ticker: "ANET",
          name: "Arista Networks Inc.",
          market: "US",
          sector: "AI Data Center Networking",
          priceDisplay: "$112.40",
          revenueGrowth3y: "+48% / +34% / +19%",
          debtToEquity: "0.00x (แทบไม่มีหนี้)",
          freeCashFlow: "$3.4B (+)",
          dividendYield: "0.00%",
          peRatio: "48.5x",
          bullCase: [
            "ผู้นำ Ethernet Switching ความเร็วสูงสำหรับ AI Cluster ที่ได้ประโยชน์โดยตรงจากการขยาย Data Center",
            "งบดุลปลอดหนี้ (Zero Debt) เงินสดล้นมือ และมี Operating Margin สูงกว่า 40%",
          ],
          bearCase: [
            "รายได้กระจุกตัวสูงที่ Microsoft และ Meta (รวมกันเกือบ 40% ของรายได้)",
            "ต้องแข่งโดยตรงกับโซลูชัน InfiniBand และ Spectrum-X ของ NVIDIA",
          ],
          judgeVerdict:
            "งบสะอาดที่สุดตัวหนึ่งในกลุ่ม AI Infrastructure ผ่านทุกเงื่อนไขแบบขาดลอย เหมาะซื้อสะสมตอนตลาดย่อตัว",
          fitBucket: "GROWTH",
          score: 88,
          sources: [
            {
              title: "Arista Networks Investor Relations",
              url: "https://investors.arista.com/",
            },
            {
              title: "Yahoo Finance - ANET Financials",
              url: "https://finance.yahoo.com/quote/ANET/financials/",
            },
          ],
        },
        {
          ticker: "TSM",
          name: "Taiwan Semiconductor Mfg. (ADR)",
          market: "US",
          sector: "AI Foundry / Semiconductor Mfg",
          priceDisplay: "$198.00",
          revenueGrowth3y: "+33% / +16% / +28%",
          debtToEquity: "0.26x",
          freeCashFlow: "$24.5B (+)",
          dividendYield: "1.35%",
          peRatio: "27.8x",
          bullCase: [
            "เป็นผู้ผลิตชิปขั้นสูง (3nm/2nm) ให้ทั้ง NVIDIA, Apple, AMD และชิป Custom AI แทบทุกราย — ชนะไม่ว่าใครจะชนะสงครามชิป",
            "Valuation ถูกกว่ากลุ่ม AI สหรัฐฯ ชัดเจน และจ่ายปันผลเพิ่มขึ้นต่อเนื่อง",
          ],
          bearCase: [
            "ความเสี่ยงด้านภูมิรัฐศาสตร์ (ช่องแคบไต้หวัน) เป็นปัจจัยกดดัน P/E ระยะยาว",
            "ต้องใช้เงินลงทุน CapEx สร้างโรงงานใหม่ในสหรัฐฯ/ญี่ปุ่นสูงมาก ซึ่งอาจกดดัน Margin ระยะสั้น",
          ],
          judgeVerdict:
            "คุ้มค่าทั้งราคาและการเติบโต เป็นตัวเชื่อมที่ดีระหว่าง Growth และ Dividend Growth",
          fitBucket: "GROWTH",
          score: 89,
          sources: [
            {
              title: "TSMC Investor Relations - Financial Statements",
              url: "https://investor.tsmc.com/english",
            },
            {
              title: "Yahoo Finance - TSM Financials",
              url: "https://finance.yahoo.com/quote/TSM/financials/",
            },
          ],
        },
        {
          ticker: "AVGO",
          name: "Broadcom Inc.",
          market: "US",
          sector: "Custom AI Chips & Infrastructure Software",
          priceDisplay: "$218.00",
          revenueGrowth3y: "+21% / +18% / +44%",
          debtToEquity: "0.92x",
          freeCashFlow: "$19.4B (+)",
          dividendYield: "1.15%",
          peRatio: "38.4x",
          bullCase: [
            "ผู้นำชิป AI Custom (XPU/ASIC) ให้ Google, Meta และ ByteDance พร้อมรายได้ซอฟต์แวร์ VMware ที่สม่ำเสมอ",
            "เป็นหุ้น AI ไม่กี่ตัวที่ขึ้นเงินปันผลเกิน 10% ต่อปีติดต่อกันกว่าทศวรรษ",
          ],
          bearCase: [
            "หนี้ต่อทุนใกล้ 1.0x จากดีลซื้อกิจการ VMware ต้องติดตามการลดหนี้ต่อเนื่อง",
            "ราคาหุ้นปรับขึ้นมารับความคาดหวัง AI ค่อนข้างเร็ว",
          ],
          judgeVerdict:
            "ตอบโจทย์พอร์ต Hybrid สู่เกษียณมากที่สุดตัวหนึ่ง เพราะได้ทั้งการเติบโตของ AI และปันผลที่โตเร็ว",
          fitBucket: "DIVIDEND_GROWTH",
          score: 87,
          sources: [
            {
              title: "Broadcom Investor Relations",
              url: "https://investors.broadcom.com/",
            },
            {
              title: "Yahoo Finance - AVGO Financials",
              url: "https://finance.yahoo.com/quote/AVGO/financials/",
            },
          ],
        },
        {
          ticker: "MPWR",
          name: "Monolithic Power Systems",
          market: "US",
          sector: "AI Power Management Semiconductors",
          priceDisplay: "$615.00",
          revenueGrowth3y: "+48% / +16% / +21%",
          debtToEquity: "0.01x",
          freeCashFlow: "$680M (+)",
          dividendYield: "0.82%",
          peRatio: "41.0x",
          bullCase: [
            "ชิปจัดการพลังงานสำหรับเซิร์ฟเวอร์ AI ที่กินไฟสูงขึ้นเรื่อยๆ ความต้องการโตตามกำลังไฟ Data Center",
            "งบดุลแทบไม่มีหนี้ เติบโตสม่ำเสมอ และมีปันผลเพิ่มขึ้นทุกปี",
          ],
          bearCase: [
            "มีคู่แข่งรายใหญ่ในตลาด Power Management และอาจถูกกดราคาจากผู้ผลิตเซิร์ฟเวอร์",
            "ขนาดบริษัทเล็กกว่า NVDA/AVGO ทำให้ราคาผันผวนสูงกว่าเมื่อประกาศงบ",
          ],
          judgeVerdict:
            "หุ้น AI Power Infrastructure คุณภาพสูง งบสะอาด เหมาะเป็นตำแหน่งเสริมขนาด 3-5% ของพอร์ต",
          fitBucket: "GROWTH",
          score: 83,
          sources: [
            {
              title: "Monolithic Power Systems Investor Relations",
              url: "https://ir.monolithicpower.com/",
            },
            {
              title: "Yahoo Finance - MPWR Financials",
              url: "https://finance.yahoo.com/quote/MPWR/financials/",
            },
          ],
        },
      ],
      globalSources: [
        {
          title: "Yahoo Finance Screener & Financials",
          url: "https://finance.yahoo.com/",
        },
        {
          title: "SEC EDGAR Company Filings",
          url: "https://www.sec.gov/edgar/searchedgar/companysearch",
        },
      ],
    },
  ],
  weeklyReports: [
    {
      id: "demo-week-1",
      weekLabel: "สัปดาห์ที่ 51 / 2026 (Demo Report)",
      createdAt: "2026-12-18T08:30:00.000Z",
      usedLiveAi: false,
      headline:
        "ทิศทางดอกเบี้ยโลกชะลอตัว + งบลงทุน AI Data Center ยังแกร่ง: โอกาสสะสม Dividend Growth ควบคู่หุ้นโครงสร้างพื้นฐาน",
      macroHighlights: [
        "ธนาคารกลางสหรัฐฯ ส่งสัญญาณคงท่าทีระมัดระวังเรื่องเงินเฟ้อ ทำให้หุ้นปันผลคุณภาพสูง (Dividend Growth) กลับมาได้รับความสนใจจากเงินทุนสถาบัน",
        "กลุ่ม Cloud & AI Infrastructure ยังคงรายงาน Backlog แข็งแกร่ง แต่ตลาดเริ่มแยกแยะระหว่างหุ้นที่มีกระแสเงินสดจริงกับหุ้นที่โตแค่กระแส",
        "ตลาดหุ้นไทย (SET) ยังซื้อขายที่ Valuation ต่ำ หุ้นสื่อสารและธนาคารที่ปันผล 4-7% ยังเป็นแหล่งสร้างกระแสเงินสดที่ดีสำหรับพอร์ตผสม",
      ],
      portfolioActions: [
        {
          action: "BUY",
          ticker: "SCHD",
          title: "ทยอยเติม DCA ฝั่ง Dividend Growth สหรัฐฯ",
          rationale:
            "สัดส่วน Dividend Growth ในพอร์ตปัจจุบันยังต่ำกว่าเป้าหมาย Phase 1 เล็กน้อย การเติม SCHD ช่วยล็อกอัตราปันผลโตเฉลี่ย ~10%/ปี และลดความผันผวนจากหุ้นเทค",
          allocationHint: "จัดสรร 40% ของงบ DCA สัปดาห์นี้",
        },
        {
          action: "HOLD",
          ticker: "AVGO",
          title: "ถือต่อตามเทรนด์ AI Custom Silicon",
          rationale:
            "ราคาปรับขึ้นมามากกว่าต้นทุนพอสมควรแล้ว ยังไม่ต้องไล่ซื้อเพิ่ม รอดูงบไตรมาสถัดไปและสัดส่วนหนี้ต่อทุนหลังควบรวม VMware",
          allocationHint: "คงน้ำหนักเดิม ไม่เกิน 18% ของพอร์ต",
        },
        {
          action: "WATCH",
          ticker: "TSM",
          title: "เฝ้ารอจังหวะสะสมเพิ่มฝั่ง Growth",
          rationale:
            "P/E ยังสมเหตุสมผลเทียบกับการเติบโตของรายได้ชิป AI และมีปันผลเสริม เหมาะเพิ่มเป็นตัวกระจายความเสี่ยงในกลุ่มเซมิคอนดักเตอร์",
          allocationHint: "ตั้งแจ้งเตือนราคาย่อ 5-8% จากจุดสูงสุด",
        },
        {
          action: "HOLD",
          ticker: "TISCO.BK",
          title: "รับปันผลสูงฝั่งไทยเพื่อ Reinvest",
          rationale:
            "ปันผล ~7.7% ช่วยสร้างกระแสเงินสดจริงเข้าพอร์ต แนะนำนำเงินปันผลที่ได้ไปเติมฝั่ง Dividend Growth หรือ ETF โลกเพื่อเร่งทบต้น",
          allocationHint: "คุมน้ำหนัก High Yield ไทยไม่เกิน 20% ช่วงสะสม",
        },
      ],
      futureOutlook:
        "ช่วง 1-3 เดือนข้างหน้า ตลาดจะจับตาตัวเลขผลประกอบการไตรมาส 4 และแผนงบลงทุนปี 2027 ของบริษัทเทคโนโลยีรายใหญ่ รวมถึงแนวโน้มค่าเงินบาทเทียบดอลลาร์ กลยุทธ์ที่เหมาะสมคือรักษาวินัย DCA รายเดือนแบบ 2 เฟส ไม่เทหมดหน้าตักในกลุ่มเดียว",
      retirementGoalCheck:
        "จากพอร์ตตัวอย่างปัจจุบันและแผน DCA 40,000 บาท/เดือน ยังอยู่ในเส้นทางที่ดี หากรักษาผลตอบแทนรวมช่วงสะสมได้ ~10-11% ต่อปี และทยอยหมุนเข้าพอร์ตปันผลสุทธิ ~5.4% ในปีที่ 12 จะเข้าใกล้เป้าหมายปันผลสุทธิ 100,000 บาท/เดือนได้ตามแผน",
      sources: [
        {
          title: "Federal Reserve - Monetary Policy Releases",
          url: "https://www.federalreserve.gov/monetarypolicy.htm",
        },
        {
          title: "Yahoo Finance Global Markets",
          url: "https://finance.yahoo.com/markets/",
        },
        {
          title: "SET Thailand Market Overview",
          url: "https://www.set.or.th/en/home",
        },
      ],
    },
  ],
};
