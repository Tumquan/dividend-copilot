import type { Metadata } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import "./globals.css";

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-thai",
});

export const metadata: Metadata = {
  title: "Dividend Copilot — ผู้ช่วยลงทุนสู่ปันผลเดือนละ 100,000 บาท",
  description:
    "ผู้ช่วยลงทุนส่วนตัว คัดหุ้นด้วย AI 3 ฝั่ง (Bull/Bear/Judge) อ่านงบการเงินจริง สรุปข่าวโลกและปรับพอร์ตรายสัปดาห์ เพื่อเป้าหมายเกษียณปันผลเดือนละแสน",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={notoSansThai.variable}>
      <body className="font-sans antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
