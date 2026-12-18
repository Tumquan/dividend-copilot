# Dividend Copilot — ผู้ช่วยลงทุนส่วนตัวสู่ปันผลเดือนละ 100,000 บาท

เว็บแอปผู้ช่วยการลงทุนแบบ Local-First (`localStorage`) สร้างด้วย Next.js + TypeScript + Tailwind CSS + Recharts + Yahoo Finance + Google Gemini Search Grounding

## ฟีเจอร์หลัก (4 โมดูล)
1. **แผนเกษียณ 100K/เดือน (2-Phase Strategy):** คำนวณเส้นทางสู่เงินปันผลสุทธิ 100,000 บาท/เดือน (หักภาษีปันผลสหรัฐฯ 15% และไทย 10% อัตโนมัติ) พร้อมกราฟการเติบโตและสมมติฐานที่ปรับได้ทันที
2. **คัดหุ้น & ดีเบต 3 ฝั่ง (Bull / Bear / Judge):** ค้นเว็บด้วย Gemini Google Search Grounding + ตรวจสอบงบการเงินจริง (ราคา, D/E, FCF, Dividend Yield, P/E) จาก Yahoo Finance พร้อมลิงก์แหล่งข้อมูลอ้างอิงทุกตัว
3. **พอร์ต & เช็กงบจริง:** จัดการพอร์ต Hybrid (หุ้นสหรัฐฯ + ETF โลก + หุ้นไทย `.BK`) อัปเดตราคาและงบจริงจาก Yahoo Finance ได้ในคลิกเดียว พร้อม Watchlist
4. **ข่าวโลก & ปรับพอร์ตรายสัปดาห์:** กดสร้างรายงานประจำสัปดาห์แบบ On-demand เพื่อสรุปข่าวเศรษฐกิจโลก แนวโน้ม 1–3 เดือน และคำแนะนำปรับพอร์ต (`BUY / TRIM / HOLD / WATCH`) พร้อมเก็บประวัติย้อนหลัง

## วิธีเริ่มต้นใช้งาน
```bash
cd dividend-copilot
npm install
npm run dev
```
เปิดเบราว์เซอร์ไปที่ `http://localhost:3000` (ใช้งานได้ทันทีด้วยข้อมูลตัวอย่างและปุ่มคัดลอก Prompt ไปใช้ใน Gemini Web โดยไม่ต้อง Login)

### เปิดใช้งาน AI ค้นเว็บสดในแอป (Optional)
คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ `GEMINI_API_KEY` (รับฟรีที่ [Google AI Studio](https://aistudio.google.com/apikey)) แล้วรีสตาร์ทเซิร์ฟเวอร์
