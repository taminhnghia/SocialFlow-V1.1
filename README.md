# SocialFlow V1.2

Nền tảng quản trị nội dung AI, tự động hóa đa kênh, CRM, đơn hàng, vận chuyển, đối soát thanh toán và báo cáo điều hành.

## Kiến trúc hiện tại
- **Frontend**: React 19, TypeScript 7, Vite 8, Tailwind CSS 4, PWA (`vite-plugin-pwa`).
- **Backend**: Node.js 22 + Express 4 (`server.ts`) & Vercel Serverless entry (`api/index.ts`).
- **Database / Auth**: Firebase Authentication & Cloud Firestore (`ai-studio-71000a06-0271-4576-b40e-285fb49b3f03`), cùng bộ lưu trữ hàng đợi `data/socialflow-runtime.json` (`file-atomic` trên Node server, tự chuyển sang `memory-ephemeral` trên serverless).
- **AI Engine**: Hỗ trợ `auto | gemini | local` với `@google/genai` và engine nội bộ.

## Cài đặt & Chạy local
```bash
npm ci
cp .env.example .env
npm run dev
```

## Kiểm thử & Build
```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Tài liệu vận hành
- `docs/PROJECT_AUDIT.md` — Kiểm toán baseline V1.1.
- `docs/UPGRADE_PLAN.md` — Kế hoạch nâng cấp V1.2.
- `docs/IMPLEMENTATION_STATUS.md` — Tiến độ từng phase.
- `docs/FINAL_ACCEPTANCE_REPORT.md` — Báo cáo nghiệm thu độc lập QA / Release Manager.
- `docs/ARCHITECTURE.md` — Kiến trúc chi tiết.
- `docs/SETUP.md` — Hướng dẫn biến môi trường, cron ngoài và triển khai.
- `docs/KNOWN_LIMITATIONS.md` — Giới hạn hiện tại và các cấu hình còn thiếu.
- `docs/TEST_REPORT.md` — Kết quả test tự động.
- `docs/PRODUCTION_CHECKLIST.md` — Checklist trước khi mở LIVE production.
