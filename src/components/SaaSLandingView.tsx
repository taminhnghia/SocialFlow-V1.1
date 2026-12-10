import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Cpu,
  FileSpreadsheet,
  FileText,
  Globe,
  Handshake,
  Layers,
  LayoutDashboard,
  Lock,
  LogIn,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import { STUDIO_ASSETS } from "../data/seedData";
import type { Language } from "../types/app";
import { sendHotLeadAlert } from "../utils/hotLeadAlerts";

interface SaaSLandingViewProps {
  lang: Language;
  isSignedIn: boolean;
  onToggleLang: () => void;
  onOpenLogin: () => void;
  onStartFreeTrial: (planName?: string) => void;
  onBackToApp?: () => void;
  onOpenWiki?: () => void;
}

interface PricingTier {
  id: "starter" | "pro" | "agency";
  code: string;
  name: string;
  taglineVi: string;
  taglineEn: string;
  monthlyVnd: number;
  recommended?: boolean;
  modulesVi: string;
  modulesEn: string;
  featuresVi: string[];
  featuresEn: string[];
}

interface DetailedModule {
  id: string;
  category: "ai" | "automation" | "sales" | "analytics" | "admin";
  icon: React.ElementType;
  code: string;
  titleVi: string;
  titleEn: string;
  subtitleVi: string;
  subtitleEn: string;
  highlightsVi: string[];
  highlightsEn: string[];
}

const DETAILED_MODULES: DetailedModule[] = [
  {
    id: "overview-warroom",
    category: "analytics",
    icon: LayoutDashboard,
    code: "01",
    titleVi: "Tổng quan Điều hành & War Room TV",
    titleEn: "Executive Overview & War Room TV",
    subtitleVi: "Kiểm soát toàn bộ sức khỏe thương hiệu, đơn hàng và tương tác đa kênh trên 1 màn hình.",
    subtitleEn: "Monitor brand reach, orders, and multi-channel velocity from one command deck.",
    highlightsVi: [
      "Bảng KPI thời gian thực: lượt tiếp cận, đơn hàng, tỷ lệ tương tác & sức khỏe Fanpage.",
      "Chế độ Màn hình TV War Room hiển thị trực tiếp tại văn phòng hoặc phòng họp điều hành.",
      "Thanh lệnh nhanh Command Palette (Ctrl+K) nhảy tới mọi phân hệ trong 1 giây.",
      "Chuông Thông báo thời gian thực cho Admin & User từ lúc đăng ký đến duyệt gói & gia hạn.",
      "Tách biệt hoàn toàn giữa Không gian riêng tư (Google ID) và Bản Demo trải nghiệm tức thì.",
    ],
    highlightsEn: [
      "Real-time KPIs across reach, orders, engagement rate, and page safety score.",
      "Dedicated War Room TV display mode for offices and daily standups.",
      "Instant Command Palette (Ctrl+K) keyboard navigation across all modules.",
      "Live notification center for Admin approvals, renewals, and account milestones.",
      "Strict isolation between personal Google workspaces and instant Demo sandboxes.",
    ],
  },
  {
    id: "automation-autopilot",
    category: "automation",
    icon: Zap,
    code: "02",
    titleVi: "Tự động hóa Toàn trình & Anti-Ban 24/7",
    titleEn: "Full-Funnel Automation & 24/7 Anti-Ban",
    subtitleVi: "Điều phối chiến dịch đa kênh hoàn toàn tự động mà vẫn giữ độ an toàn tự nhiên cho tài khoản.",
    subtitleEn: "Run hands-free multi-channel scenarios while safeguarding social account health.",
    highlightsVi: [
      "Bộ điều phối Full-Funnel Orchestrator chạy chuỗi kéo view → tương tác → chốt đơn 1 chạm.",
      "Social Growth Autopilot tự động kéo view chéo giữa các Fanpage vệ tinh hoàn toàn tự nhiên.",
      "Lá chắn Anti-Ban thông minh: tự giãn cách 45–165 giây, giới hạn thao tác theo khung giờ.",
      "Kho kịch bản Chiến dịch Mùa vụ (Tết, Trung Thu, 8/3, Flash Sale...) kích hoạt trong 3 giây.",
      "Nhật ký thực thi (Execution Log) ghi rõ từng bước chạy, kênh đích và kết quả đạt được.",
    ],
    highlightsEn: [
      "1-click Full-Funnel Orchestrator chaining reach, engagement, and conversion tasks.",
      "Organic cross-view distribution across satellite fanpages.",
      "Human-paced Anti-Ban shield with 45–165s randomized task spacing.",
      "Ready-to-launch Seasonal Campaign blueprints (holidays, flash sales, launches).",
      "Detailed step-by-step execution logs with timestamps and channel outcomes.",
    ],
  },
  {
    id: "ai-studio-zero",
    category: "ai",
    icon: Cpu,
    code: "03",
    titleVi: "AI Studio Nội bộ 0đ & Sáng tạo Đa phương tiện",
    titleEn: "$0 Local AI Studio & Multimedia Lab",
    subtitleVi: "Sáng tạo hàng loạt bài đăng, tiêu đề hút khách, kịch bản livestream và banner không tốn phí API.",
    subtitleEn: "Create posts, A/B headlines, live scripts, and brand cards with zero monthly AI bills.",
    highlightsVi: [
      "Động cơ AI nội bộ chạy 0đ cả khi ngoại tuyến (offline) + tùy chọn kết nối Gemini Cloud.",
      "Lưu hồ sơ Brand Persona DNA (giọng văn, tệp khách, từ khóa cấm) để mọi bài đúng chất thương hiệu.",
      "Phòng thí nghiệm tiêu đề A/B Headline Lab chấm điểm độ thu hút trước khi đăng.",
      "Trình soạn kịch bản Livestream & Máy nhắc chữ Teleprompter chạy trực tiếp trên điện thoại/máy tính.",
      "Trình thiết kế Thẻ Thương hiệu & Banner (Brand Card Designer) xuất ảnh sắc nét ngay lập tức.",
    ],
    highlightsEn: [
      "Zero-cost offline-capable local AI engine plus optional Gemini Cloud boost.",
      "Persistent Brand Persona DNA keeping tone and messaging consistent everywhere.",
      "A/B Headline Lab scoring hook strength before publishing.",
      "Built-in Livestream Script Builder & smooth scrolling Teleprompter.",
      "Brand Card & promo banner designer ready for instant download.",
    ],
  },
  {
    id: "scheduler-connections",
    category: "automation",
    icon: CalendarClock,
    code: "04",
    titleVi: "Lịch đăng Tuần Đa nền tảng & Kết nối MXH",
    titleEn: "Weekly Multi-Channel Scheduler & Connections",
    subtitleVi: "Quản trị tập trung Facebook, TikTok, Instagram, Zalo và YouTube với quy trình duyệt bài chặt chẽ.",
    subtitleEn: "Manage Facebook, TikTok, Instagram, Zalo, and YouTube with structured approvals.",
    highlightsVi: [
      "Bảng Lịch tuần trực quan (Weekly Calendar Board) dễ theo dõi mật độ bài theo từng khung giờ vàng.",
      "Kết nối & theo dõi tình trạng Token, lượt xem ngày và điểm an toàn (Safety Score) của từng kênh.",
      "Quy trình duyệt bài 2 cấp: Editor soạn nháp → Quản lý/Admin phê duyệt → Tự động lên lịch đăng.",
      "Đồng bộ 2 chiều với Google Sheets giúp kế hoạch nội dung luôn thống nhất với cả đội ngũ.",
      "Hỗ trợ nhân bản nhanh bài viết sang nhiều Fanpage vệ tinh kèm biến thể nội dung chống trùng lặp.",
    ],
    highlightsEn: [
      "Visual Weekly Calendar Board mapped to peak engagement slots.",
      "Multi-platform connection hub tracking reach, token health, and Safety Scores.",
      "2-tier editorial approval workflow (Editor draft -> Manager/Admin approval -> Auto-post).",
      "Two-way Google Sheets sync for external content calendars.",
      "Fast multi-page duplication with anti-duplicate content variations.",
    ],
  },
  {
    id: "crm-vietqr-portal",
    category: "sales",
    icon: ShoppingBag,
    code: "05",
    titleVi: "CRM Đa kênh, Hộp thư Hợp nhất & Chốt đơn VietQR",
    titleEn: "Omnichannel CRM, Unified Inbox & VietQR Orders",
    subtitleVi: "Biến mọi bình luận và tin nhắn thành đơn hàng có mã thanh toán VietQR chỉ trong vài giây.",
    subtitleEn: "Turn every social comment and DM into a tracked VietQR order in seconds.",
    highlightsVi: [
      "Hộp thư Hợp nhất (Unified Inbox) gom tin nhắn/bình luận kèm bộ câu trả lời mẫu nhanh (Macros).",
      "Tự động nhận diện khách hỏi giá, ẩn SĐT chống đối thủ cướp khách & bắn cảnh báo Telegram/Zalo.",
      "Sổ Đơn hàng tích hợp sinh mã thanh toán VietQR động tự điền đúng số tiền & nội dung chuyển khoản.",
      "In Tem nhãn QR đóng gói & theo dõi lô sản xuất trực tiếp ra máy in tem hoặc giấy A4.",
      "Tặng kèm 3 cổng công khai không cần tải app: Cổng tự đặt hàng QR, Mini-Catalog Bio Link & Tra cứu vận đơn.",
    ],
    highlightsEn: [
      "Unified Inbox consolidating comments and messages with 1-click reply macros.",
      "Automatic phone masking against competitors plus live Telegram/Zalo hot-lead alerts.",
      "Order ledger generating dynamic VietQR codes with pre-filled amounts and memos.",
      "Built-in QR shipping & batch label printing.",
      "Includes 3 public customer portals: QR Self-Order, Mini-Catalog Bio Link, and Live Order Tracker.",
    ],
  },
  {
    id: "b2b-ops-care",
    category: "sales",
    icon: Layers,
    code: "06",
    titleVi: "Bán sỉ B2B, Xưởng sản xuất & Chăm sóc Tái đặt",
    titleEn: "B2B Wholesale Pipeline, Ops Mobile & Retention",
    subtitleVi: "Phục vụ cả bán lẻ lẫn chuỗi phân phối B2B, tính giá vốn COGS và giữ chân khách mua lại định kỳ.",
    subtitleEn: "Run wholesale pipelines, calculate COGS margins, and automate repeat purchases.",
    highlightsVi: [
      "Bảng Kanban B2B quản lý phễu đại lý/khách sỉ từ tiếp cận → gửi mẫu → báo giá → ký hợp đồng.",
      "Trình tạo Báo giá B2B chuyên nghiệp (Quotation Builder) & Máy tính giá vốn/biên lãi COGS.",
      "Máy tính lợi nhuận mở quán B2B giúp đội Sales tư vấn trực quan thuyết phục khách sỉ chốt đơn.",
      "Màn hình Xưởng Sản xuất / Đóng gói Mobile tối giản (nhân viên chỉ thấy kg/tem cần làm, ẩn doanh thu).",
      "Hàng đợi chăm sóc sau bán tự động (+3 ngày hỏi trải nghiệm, +14 ngày nhắc tái đặt) & Quản lý Hoa hồng CTV/Affiliate.",
    ],
    highlightsEn: [
      "B2B Sales Kanban tracking wholesale leads from sampling to signed deals.",
      "1-click B2B Quotation Builder and per-SKU COGS margin calculator.",
      "Interactive B2B Store Profit Calculator to close wholesale partners faster.",
      "Minimal Mobile Operations/Packing view hiding sensitive financial figures from staff.",
      "Automated +3d check-in & +14d reorder care queues plus Affiliate commission tracking.",
    ],
  },
  {
    id: "analytics-reports",
    category: "analytics",
    icon: BarChart3,
    code: "07",
    titleVi: "Phân tích ROI & Xuất Báo cáo Word · Excel · PDF",
    titleEn: "ROI Analytics & Word · Excel · PDF Reports",
    subtitleVi: "Đo lường hiệu quả tiền thật, quy đổi lượt xem tự nhiên ra chi phí Ads tiết kiệm và xuất file 1 chạm.",
    subtitleEn: "Measure real financial ROI and export board-ready files in three formats offline.",
    highlightsVi: [
      "Bảng tính ROI thực tế quy đổi lượng tương tác & view tự nhiên thành tiền quảng cáo tiết kiệm được.",
      "Theo dõi doanh thu, giá vốn, công nợ phải thu và lợi nhuận ròng theo từng kênh bán hàng.",
      "Xuất file Word (.doc) chuẩn tiếng Việt UTF-8 đầy đủ bảng biểu, sẵn sàng in A4 trình ký CEO.",
      "Xuất file Excel (.xlsx) nhiều sheet sạch dữ liệu giúp bộ phận kế toán đối soát tức thì.",
      "Xuất báo cáo PDF (.pdf) chuyên nghiệp gửi khách hàng hoặc đối tác chỉ với 1 cú bấm — hoàn toàn offline.",
    ],
    highlightsEn: [
      "Live Ad-Spend ROI calculator translating organic reach into cash saved.",
      "Channel-level revenue, COGS, receivables, and net profit breakdown.",
      "Native UTF-8 Word (.doc) executive briefings formatted cleanly for A4 printing.",
      "Multi-sheet Excel (.xlsx) workbooks ready for finance reconciliation.",
      "Instant client-ready PDF exports generated 100% locally with zero server fees.",
    ],
  },
  {
    id: "admin-rbac-saas",
    category: "admin",
    icon: Users,
    code: "08",
    titleVi: "Quản trị User, Phân quyền 5 Vai trò & Vận hành SaaS",
    titleEn: "User Governance, 5-Role RBAC & SaaS Billing",
    subtitleVi: "Kiểm soát nhân sự chặt chẽ theo từng phân hệ và tự động hóa toàn bộ quy trình bán gói phần mềm.",
    subtitleEn: "Granular team permissions paired with commercial trial approval and auto-billing.",
    highlightsVi: [
      "Phân quyền 5 vai trò chuẩn (Admin · Quản lý · Editor · Xưởng · Chỉ xem) + Tùy chỉnh từng phân hệ riêng cho từng user.",
      "Cấp lại / Đổi mật khẩu User trực tiếp trong Admin, kèm tạo mật khẩu mạnh tự động & sao chép gửi Zalo/Email.",
      "Cơ chế Duyệt Dùng thử 7 ngày cho khách đăng ký Google + Mở gói Starter/Pro/Agency chỉ bằng 1 chạm.",
      "Tự động gia hạn chu kỳ mới khi đã xác nhận thanh toán và tự động cắt quyền nếu quá hạn chưa đóng phí.",
      "Quản trị danh sách Khách hàng SaaS, License Key, Đại lý CTV và Nhật ký kiểm toán (Audit Log) toàn hệ thống.",
    ],
    highlightsEn: [
      "5-role RBAC matrix plus per-user custom module checkboxes.",
      "Admin password reset & issuance with strong-password generator and 1-click credential copy.",
      "1-click 7-day trial approval and Starter/Pro/Agency package activation for Google signups.",
      "Automatic cycle renewal for paid accounts and automatic cutoff for unpaid overdue accounts.",
      "Full SaaS customer directory, license keys, partner ledger, and system audit logs.",
    ],
  },
  {
    id: "security-cloud-pwa",
    category: "admin",
    icon: ShieldCheck,
    code: "09",
    titleVi: "Bảo mật Cloud Vault, PWA Mobile & Không mất dữ liệu",
    titleEn: "Cloud Vault Security, PWA App & Zero-Data-Loss",
    subtitleVi: "Vận hành an tâm dài hạn với cơ chế sao lưu đa tầng, bảo toàn 100% dữ liệu qua mọi bản cập nhật.",
    subtitleEn: "Sleep easy with multi-layer cloud sync, update-safe persistence, and mobile PWA support.",
    highlightsVi: [
      "Kho dữ liệu Cloud Vault (Firebase Firestore) tự đồng bộ bảo mật riêng biệt cho từng chủ tài khoản.",
      "Cơ chế Bảo vệ Dữ liệu Production tự tạo điểm khôi phục trước mỗi lần nâng cấp phiên bản trên Vercel.",
      "Hỗ trợ cài đặt trực tiếp thành App trên điện thoại iOS/Android (PWA) truy cập 1 chạm ngoài màn hình chính.",
      "Hỗ trợ xác thực 2 lớp (2FA), khóa tài khoản nhân sự ngay lập tức khi nghỉ việc & xuất/nhập bản sao lưu JSON.",
      "Hỗ trợ song ngữ Việt / Anh linh hoạt và chế độ Giao diện Sáng / Tối (Dark Mode) bảo vệ mắt.",
    ],
    highlightsEn: [
      "Owner-isolated Firestore Cloud Vault keeping production data synced across devices.",
      "Automatic pre-update safety snapshots ensuring zero data loss across Vercel deployments.",
      "Installable iOS/Android Progressive Web App (PWA) with offline resilience.",
      "2FA security controls, instant staff suspension, and full JSON backup/restore.",
      "Full Vietnamese/English language switching and comfortable Light/Dark themes.",
    ],
  },
];

const COMPARISON_ROWS = [
  {
    needVi: "Lên lịch đăng bài đa nền tảng & kéo view chéo Anti-Ban",
    needEn: "Multi-channel scheduling & Anti-Ban cross-views",
    oldCostVi: "350.000đ / tháng (Tool ngoài)",
    oldCostEn: "350K VND / mo (External tool)",
    sfVi: "Tích hợp sẵn · Không giới hạn kịch bản",
    sfEn: "Built-in · Unlimited scenarios",
  },
  {
    needVi: "Viết bài AI, A/B tiêu đề, kịch bản Livestream & Banner",
    needEn: "AI copywriting, A/B headlines, Live scripts & Banners",
    oldCostVi: "500.000đ / tháng (API / GPT)",
    oldCostEn: "500K VND / mo (Paid AI API)",
    sfVi: "Động cơ AI nội bộ 0đ + tùy chọn Gemini",
    sfEn: "$0 local AI engine + optional Gemini",
  },
  {
    needVi: "CRM hộp thư hợp nhất, ẩn SĐT & chốt đơn tạo mã VietQR",
    needEn: "Unified CRM inbox, phone masking & VietQR checkout",
    oldCostVi: "450.000đ / tháng (Phần mềm chat)",
    oldCostEn: "450K VND / mo (Chat CRM)",
    sfVi: "Tích hợp sẵn + 3 Cổng đặt hàng QR công khai",
    sfEn: "Built-in + 3 public QR portals",
  },
  {
    needVi: "Quản lý sỉ B2B, tính giá vốn COGS, in tem QR & App Xưởng",
    needEn: "B2B Kanban, COGS calculator, QR labels & Ops app",
    oldCostVi: "400.000đ / tháng (ERP mini)",
    oldCostEn: "400K VND / mo (Mini ERP)",
    sfVi: "Đầy đủ Kanban B2B, Báo giá & Màn hình Xưởng",
    sfEn: "Full B2B Kanban, Quotes & Mobile Ops",
  },
  {
    needVi: "Chăm sóc khách tái đặt (+3d/+14d) & Quản lý hoa hồng CTV",
    needEn: "Post-sale retention queues & Affiliate commissions",
    oldCostVi: "300.000đ / tháng (App CSKH)",
    oldCostEn: "300K VND / mo (Retention app)",
    sfVi: "Tự động tạo lịch chăm sóc & tính hoa hồng",
    sfEn: "Automated care queue & affiliate ledger",
  },
  {
    needVi: "Xuất Báo cáo CEO Word (.doc), Kế toán Excel (.xlsx) & PDF",
    needEn: "Word (.doc), multi-sheet Excel (.xlsx) & PDF exports",
    oldCostVi: "400.000đ / tháng (Tool BI)",
    oldCostEn: "400K VND / mo (BI exporter)",
    sfVi: "Xuất 1 chạm đủ 3 định dạng chuẩn tiếng Việt",
    sfEn: "1-click offline export in all 3 formats",
  },
];

const PRICING_TIERS: PricingTier[] = [
  {
    id: "starter",
    code: "STARTER",
    name: "Starter",
    taglineVi: "Cho chủ shop, quán cà phê & thương hiệu cá nhân bắt đầu tự động hóa chuyên nghiệp.",
    taglineEn: "For solo brands & shop owners starting multi-channel automation.",
    monthlyVnd: 299_000,
    modulesVi: "6/9 Phân hệ cốt lõi",
    modulesEn: "6/9 Core Modules",
    featuresVi: [
      "Quản lý tối đa 3 Fanpage / Kênh mạng xã hội đa nền tảng",
      "Lịch đăng tuần trực quan, nhân bản bài & giãn cách Anti-Ban",
      "AI Studio nội bộ 0đ (Persona, A/B Headline, Kịch bản Live, Brand Card)",
      "CRM chốt đơn VietQR, Cổng khách tự đặt QR & Mini-Catalog Bio Link",
      "Xuất báo cáo hiệu suất & ROI chuẩn Word (.doc), Excel (.xlsx), PDF",
      "Cài App Mobile PWA, lưu Cloud Vault không mất dữ liệu khi cập nhật",
    ],
    featuresEn: [
      "Up to 3 Fanpages / Multi-platform social channels",
      "Visual weekly scheduler & Anti-Ban spacing",
      "$0 local AI Studio (Persona, A/B lab, Live scripts, Brand Cards)",
      "VietQR CRM, QR Self-Order portal & Mini-Catalog Bio Link",
      "Export Analytics & ROI in Word (.doc), Excel (.xlsx) & PDF",
      "Installable Mobile PWA & zero-loss Cloud Vault sync",
    ],
  },
  {
    id: "pro",
    code: "PRO",
    name: "Pro Growth",
    taglineVi: "Gói toàn diện nhất cho doanh nghiệp F&B, bán lẻ, phân phối B2B & đội ngũ 2–15 người.",
    taglineEn: "Complete suite for retail, F&B, B2B wholesale & 2–15 person teams.",
    monthlyVnd: 699_000,
    recommended: true,
    modulesVi: "8/9 Phân hệ nâng cao",
    modulesEn: "8/9 Advanced Modules",
    featuresVi: [
      "Không giới hạn Fanpage · Autopilot kéo view chéo & Chiến dịch mùa vụ",
      "Unified Inbox, tự ẩn SĐT chống cướp khách & báo khách nóng Telegram/Zalo",
      "Full B2B Kanban, Báo giá 1 chạm, tính COGS, in Tem QR & App Xưởng Mobile",
      "Hàng đợi chăm sóc sau bán (+3d/+14d), đơn định kỳ & Quản lý CTV/Affiliate",
      "Màn hình War Room TV & xuất trọn bộ Báo cáo CEO Word · Excel · PDF",
      "Phân quyền 5 vai trò RBAC, Bảo mật 2FA, sao lưu Cloud & đồng bộ Google Sheets",
    ],
    featuresEn: [
      "Unlimited Fanpages · Cross-view Autopilot & Seasonal campaigns",
      "Unified Inbox, phone masking & live Telegram/Zalo hot-lead alerts",
      "B2B Kanban, 1-click Quotes, COGS calculator, QR Labels & Mobile Ops",
      "Automated +3d/+14d retention care, recurring orders & Affiliate tracking",
      "War Room TV mode & full CEO Word · Excel · PDF report suite",
      "5-role RBAC, 2FA security, Cloud backups & Google Sheets sync",
    ],
  },
  {
    id: "agency",
    code: "AGENCY",
    name: "Agency White-Label",
    taglineVi: "Cho Agency Marketing, hệ thống chuỗi & đối tác kinh doanh phần mềm mang thương hiệu riêng.",
    taglineEn: "For agencies, chains & partners reselling under their own brand.",
    monthlyVnd: 1_990_000,
    modulesVi: "Toàn quyền 9/9 Phân hệ + Admin SaaS",
    modulesEn: "Full 9/9 Modules + SaaS Admin",
    featuresVi: [
      "Toàn quyền 9/9 phân hệ + Trung tâm Quản trị User, phân quyền tùy biến từng module",
      "Hệ thống Duyệt Dùng thử 7 ngày, Mở gói, Tự động gia hạn & Tự cắt quá hạn",
      "Cấp lại / Đổi mật khẩu User, Trung tâm Thông báo thời gian thực Admin & Khách",
      "Tùy biến Logo, Tên miền riêng (White-Label) & màu sắc thương hiệu độc lập",
      "Quản lý đa Workspace khách hàng, License Key, Webhook API & Audit Log",
      "Triển khai độc lập trên Vercel + Firebase Cloud & hoa hồng đối tác 25–30%",
    ],
    featuresEn: [
      "Full 9/9 modules + Admin User Governance & custom per-module permissions",
      "7-Day trial approval engine, auto-renewal & automatic unpaid cutoff",
      "Admin password issuance/reset & real-time Admin/User notification inbox",
      "Custom White-Label logo, domain & brand identity",
      "Multi-client workspace isolation, License Keys, Webhooks & Audit Logs",
      "Dedicated Vercel + Firebase setup & 25–30% lifetime partner commission",
    ],
  },
];

const PILLARS = [
  {
    id: "autopilot",
    num: "01",
    tabVi: "Toàn trình 1-Chạm",
    tabEn: "1-Click Autopilot",
    titleVi: "Tự động hóa lịch đăng 7 ngày và bảo vệ tài khoản chuẩn Anti-Ban.",
    titleEn: "Automate 7-day publishing with human-paced Anti-Ban protection.",
    descVi:
      "Thay vì ngồi canh từng khung giờ trên từng trang, bạn chỉ cần 1 lệnh để lên lịch đồng loạt cho Facebook, TikTok, Instagram, Zalo và YouTube với độ trễ giãn cách tự nhiên.",
    descEn:
      "Schedule across Facebook, TikTok, Instagram, Zalo, and YouTube in one run with randomized human delays that protect page reach.",
    pointsVi: [
      "Tự giãn cách 45–165 giây giữa mỗi tác vụ, hạn chế tối đa bóp tương tác hay khóa nick.",
      "Bộ điều phối Full-Funnel chạy kịch bản 24/7 kèm nhật ký chi tiết từng bước thực thi.",
      "Kho kịch bản Chiến dịch Mùa vụ nạp cấu hình mẫu theo ngành chỉ trong 3 giây.",
    ],
    pointsEn: [
      "45–165s randomized spacing between tasks to safeguard reach.",
      "24/7 Full-Funnel runner with step-by-step execution logs.",
      "Instant seasonal campaign presets ready in 3 seconds.",
    ],
    image: STUDIO_ASSETS.creatorDesk,
    captionVi: "Bảng điều phối kịch bản & lịch đăng tập trung đa nền tảng",
    captionEn: "Centralized multi-channel campaign and schedule deck",
  },
  {
    id: "studio",
    num: "02",
    tabVi: "AI Studio 0đ & Live",
    tabEn: "$0 AI Studio & Live",
    titleVi: "Sáng tạo nội dung giữ đúng chất thương hiệu, chạy 0đ không lo phí API.",
    titleEn: "Write on-brand posts, live scripts & cards with $0 local AI.",
    descVi:
      "Kết hợp Động cơ AI nội bộ 0đ hoạt động cả khi ngoại tuyến và tùy chọn Gemini Cloud. Đủ bộ từ viết bài, chấm điểm tiêu đề A/B, nhắc chữ Livestream đến thiết kế thẻ thương hiệu.",
    descEn:
      "Combine the offline-capable $0 local content engine with optional Gemini Cloud, A/B headline lab, teleprompter, and brand card designer.",
    pointsVi: [
      "Lưu hồ sơ Brand Persona DNA để mọi bài đăng & nhân viên giữ nhất quán 1 giọng văn.",
      "Phòng A/B Headline Lab, Máy nhắc chữ Livestream Teleprompter & Thiết kế Brand Card.",
      "Tự động đề xuất khung giờ vàng và xoay vòng kéo view chéo giữa các Fanpage vệ tinh.",
    ],
    pointsEn: [
      "Brand persona memory ensures every post sounds authentically yours.",
      "Built-in A/B headline lab, live teleprompter, and brand card studio.",
      "Smart cross-share scheduling across satellite fanpages.",
    ],
    image: STUDIO_ASSETS.saigonCoffee,
    captionVi: "Sáng tạo nội dung 0đ & kéo view tự nhiên giữa các kênh vệ tinh",
    captionEn: "Zero-cost content studio & organic cross-view distribution",
  },
  {
    id: "crm",
    num: "03",
    tabVi: "CRM, B2B & VietQR",
    tabEn: "CRM, B2B & VietQR",
    titleVi: "Chốt đơn khép kín từ bình luận khách nóng đến chuyển khoản VietQR & giao vận.",
    titleEn: "Close the loop from hot comment leads to VietQR checkout and fulfillment.",
    descVi:
      "Không bỏ sót khách hỏi giá hay bị đối thủ lấy mất SĐT. Tự nhận diện khách nóng báo Telegram/Zalo, tạo mã VietQR động, quản lý phễu sỉ B2B, tính giá vốn COGS và chăm sóc tái đặt.",
    descEn:
      "Capture high-intent comments, mask customer phones, alert sales via Telegram/Zalo, generate instant VietQR codes, and manage B2B pipelines.",
    pointsVi: [
      "Tặng 3 cổng công khai: Đặt hàng QR, Mini-Catalog Bio Link & Tra cứu vận đơn trực tuyến.",
      "Kanban B2B, Tạo Báo giá nhanh, Tính giá vốn COGS, In Tem QR & App Xưởng Mobile.",
      "Tự động tạo hàng đợi chăm sóc (+3 ngày hỏi thăm, +14 ngày tái đặt) & tính hoa hồng CTV.",
    ],
    pointsEn: [
      "Public QR self-order portal, Mini-Catalog bio link, and live order tracking.",
      "B2B Kanban, instant quotations, COGS calculator, QR labels & mobile Ops mode.",
      "Automated +3d/+14d retention care queue and affiliate commission ledger.",
    ],
    image: STUDIO_ASSETS.hanoiAlley,
    captionVi: "Quy trình chuyển đổi tương tác mạng xã hội thành doanh thu thực tế",
    captionEn: "Turn social engagement directly into tracked VietQR revenue",
  },
  {
    id: "reports",
    num: "04",
    tabVi: "RBAC, SaaS & Báo Cáo",
    tabEn: "RBAC, SaaS & Reports",
    titleVi: "Phân quyền 5 vai trò chặt chẽ, quản trị SaaS & xuất Word · Excel · PDF trong 1 chạm.",
    titleEn: "5-role RBAC, SaaS approval workflow & 1-click Word, Excel & PDF reports.",
    descVi:
      "Kiểm soát từng nhân sự theo từng phân hệ, cấp lại/đổi mật khẩu ngay trong Admin, duyệt dùng thử 7 ngày & tự gia hạn/cắt gói, đồng thời xuất báo cáo chuẩn A4 offline 100%.",
    descEn:
      "Control per-module access, issue/reset passwords, approve 7-day trials with auto-billing, and export executive Word, Excel, and PDF reports offline.",
    pointsVi: [
      "Xuất báo cáo Hiệu suất, ROI Tiết kiệm Ads & Báo cáo CEO chuẩn Word (.doc), Excel (.xlsx), PDF.",
      "Phân quyền 5 vai trò + Tùy chỉnh phân hệ riêng + Cấp/Đổi mật khẩu user kèm sao chép gửi Zalo.",
      "Cloud Vault bảo toàn 100% dữ liệu qua mọi lần cập nhật & Thông báo thời gian thực Admin/User.",
    ],
    pointsEn: [
      "Export Growth Analytics, Ad-Spend ROI, and CEO Reports in Word, Excel, and PDF.",
      "5 roles + per-user custom modules + instant Admin password reset & credential copy.",
      "Zero-data-loss Cloud Vault and real-time Admin/User notification center.",
    ],
    image: STUDIO_ASSETS.creatorDesk,
    captionVi: "Quản trị đội nhóm RBAC & xuất báo cáo chuẩn quản trị 3 định dạng",
    captionEn: "Enterprise RBAC governance & 3-format executive report suite",
  },
] as const;

const FAQ_ITEMS = [
  {
    qVi: "SocialFlow có phát sinh phí AI hàng tháng không?",
    aVi: "Không. Hệ thống tích hợp sẵn Động cơ AI nội bộ chạy 0đ hoàn toàn miễn phí ngay cả khi ngoại tuyến (offline). Bạn chỉ bật Gemini Cloud khi muốn phân tích chiến lược chuyên sâu.",
    qEn: "Are there recurring AI API costs?",
    aEn: "No. SocialFlow ships with a $0 local automation and content engine out of the box, with optional Gemini Cloud for deeper strategy analysis.",
  },
  {
    qVi: "Khi đăng ký bằng Google tôi có được dùng thử trước khi mua không?",
    aVi: "Có! Ngay khi đăng nhập Google, bạn có 2 lựa chọn rõ ràng: (1) Gửi yêu cầu để Admin duyệt Dùng thử 7 ngày cho không gian dữ liệu riêng tư, hoặc (2) Bấm 'Vào Bản Demo ngay' để trải nghiệm đầy đủ tính năng tức thì mà không cần chờ đợi.",
    qEn: "Can I try SocialFlow before purchasing after signing in with Google?",
    aEn: "Yes! Upon Google sign-in you get 2 immediate choices: request a 7-day private workspace trial from Admin, or jump straight into the full interactive Demo immediately.",
  },
  {
    qVi: "Khi phần mềm nâng cấp phiên bản mới trên web thì dữ liệu cũ có bị mất không?",
    aVi: "Tuyệt đối không. SocialFlow trang bị cơ chế Production Data Guard kết hợp Kho Cloud Vault riêng theo tài khoản, tự động chụp điểm bảo vệ trước mỗi bản cập nhật nên mọi đơn hàng, khách CRM, user và cài đặt đều giữ nguyên vẹn 100%.",
    qEn: "Will future web updates overwrite or delete our production data?",
    aEn: "Never. SocialFlow's Production Data Guard and owner-isolated Cloud Vault preserve all orders, CRM contacts, RBAC users, and settings across every deployment.",
  },
  {
    qVi: "Báo cáo xuất ra có hỗ trợ tiếng Việt có dấu trên Word, Excel, PDF không?",
    aVi: "Có. Toàn bộ khu vực Báo cáo Hiệu suất, Tính toán ROI và Báo cáo Điều hành CEO đều hỗ trợ xuất đồng thời 3 định dạng: Word (.doc chuẩn UTF-8 in A4), Excel (.xlsx nhiều sheet) và PDF (.pdf).",
    qEn: "Are Word, Excel, and PDF exports supported across all reports?",
    aEn: "Yes. Analytics, ROI Profit, and CEO Executive reports all export directly to formatted Word (.doc), multi-sheet Excel (.xlsx), and PDF (.pdf).",
  },
  {
    qVi: "Admin có thể phân quyền nhân viên và cấp lại / đổi mật khẩu cho user không?",
    aVi: "Hoàn toàn được. Admin có thể chia 5 vai trò (Admin, Quản lý, Editor, Xưởng, Chỉ xem), tích chọn từng phân hệ riêng cho từng người, khóa tài khoản ngay lập tức và cấp lại / đổi mật khẩu kèm tạo mật khẩu mạnh & sao chép gửi Zalo trong 1 chạm.",
    qEn: "Can Admins customize module permissions and reset user passwords?",
    aEn: "Yes. Admins manage 5 RBAC roles, custom per-module checkboxes, instant account suspension, and 1-click password issuance/reset with strong-password generation.",
  },
  {
    qVi: "Có thể cài lên điện thoại hoặc gắn tên miền riêng của công ty không?",
    aVi: "Hoàn toàn được. SocialFlow hỗ trợ cài trực tiếp như ứng dụng PWA trên iOS/Android, và gói Agency White-Label cho phép chạy trên tên miền riêng (ví dụ app.tencongty.vn) với logo của chính bạn.",
    qEn: "Can we install it on mobile or use our own custom domain?",
    aEn: "Yes. SocialFlow is an installable PWA for iOS/Android, and the Agency White-Label plan supports your own logo and custom domain.",
  },
  {
    qVi: "Chính sách hoa hồng cho Agency & Cộng tác viên (CTV) như thế nào?",
    aVi: "Đối tác giới thiệu khách hàng đăng ký SocialFlow nhận ngay 25–30% hoa hồng định kỳ theo từng chu kỳ gia hạn (tháng/năm), kèm bộ tài liệu demo và bảng tính ROI bán hàng.",
    qEn: "How does the Agency & Partner commission program work?",
    aEn: "Partners earn 25–30% recurring commission on every monthly or annual renewal, plus ready-to-use sales demos.",
  },
];

const SAAS_BANK_CONFIG = {
  bankId: "MB",
  bankName: "MB Bank (Quân Đội)",
  accountNo: "0988776655",
  accountName: "CONG TY CONG NGHE SOCIALFLOW",
};

function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN")}đ`;
}

export function SaaSLandingView({
  lang,
  isSignedIn,
  onToggleLang,
  onOpenLogin,
  onStartFreeTrial,
  onBackToApp,
  onOpenWiki,
}: SaaSLandingViewProps) {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");
  const [activePillarId, setActivePillarId] = useState<string>(PILLARS[0].id);
  const [moduleFilter, setModuleFilter] = useState<
    "all" | "ai" | "automation" | "sales" | "analytics" | "admin"
  >("all");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Interactive ROI Calculator State
  const [calcPages, setCalcPages] = useState<number>(6);
  const [calcStaff, setCalcStaff] = useState<number>(2);
  const [calcAdsMillion, setCalcAdsMillion] = useState<number>(18);

  // VietQR Checkout Modal State
  const [checkoutPlan, setCheckoutPlan] = useState<PricingTier | null>(null);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerBrand, setBuyerBrand] = useState("");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutSubmitted, setCheckoutSubmitted] = useState(false);
  const [copiedField, setCopiedField] = useState<"stk" | "memo" | null>(null);

  // Agency / CTV Partner Form State
  const [partnerName, setPartnerName] = useState("");
  const [partnerPhone, setPartnerPhone] = useState("");
  const [partnerEmail, setPartnerEmail] = useState("");
  const [partnerClients, setPartnerClients] = useState("5 - 15 khách hàng");
  const [partnerError, setPartnerError] = useState<string | null>(null);
  const [partnerSubmitted, setPartnerSubmitted] = useState(false);

  const filteredModules = useMemo(
    () =>
      moduleFilter === "all"
        ? DETAILED_MODULES
        : DETAILED_MODULES.filter((m) => m.category === moduleFilter),
    [moduleFilter],
  );

  const roiCalc = useMemo(() => {
    const staffHoursSavedMonthly = calcPages * 12 + calcStaff * 18;
    const laborSavedVnd = staffHoursSavedMonthly * 65_000;
    const adsSavedVnd = Math.round(calcAdsMillion * 1_000_000 * 0.28);
    const totalMonthlySavedVnd = laborSavedVnd + adsSavedVnd;
    const totalYearlySavedVnd = totalMonthlySavedVnd * 12;
    const proPlanMonthly = 699_000;
    const paybackDays = Math.max(
      1,
      Math.ceil((proPlanMonthly / Math.max(1, totalMonthlySavedVnd)) * 30),
    );
    const roiMultiple = Math.max(1, Math.round(totalMonthlySavedVnd / proPlanMonthly));
    return {
      staffHoursSavedMonthly,
      laborSavedVnd,
      adsSavedVnd,
      totalMonthlySavedVnd,
      totalYearlySavedVnd,
      paybackDays,
      roiMultiple,
    };
  }, [calcPages, calcStaff, calcAdsMillion]);

  const activePillar = PILLARS.find((p) => p.id === activePillarId) ?? PILLARS[0];

  const getTierDisplayPrice = (tier: PricingTier) => {
    const monthly = billingCycle === "annual" ? Math.round(tier.monthlyVnd * 0.8) : tier.monthlyVnd;
    const totalDue = billingCycle === "annual" ? monthly * 12 : monthly;
    return { monthly, totalDue };
  };

  const checkoutPricing = checkoutPlan ? getTierDisplayPrice(checkoutPlan) : null;
  const cleanBuyerPhone = buyerPhone.replace(/[^0-9]/g, "");
  const transferMemo = checkoutPlan
    ? `SF${checkoutPlan.code}${cleanBuyerPhone ? cleanBuyerPhone.slice(-8) : "TRIAL"}`
    : "";

  const vietQrUrl =
    checkoutPlan && checkoutPricing
      ? `https://img.vietqr.io/image/${SAAS_BANK_CONFIG.bankId}-${SAAS_BANK_CONFIG.accountNo}-compact2.png?amount=${checkoutPricing.totalDue}&addInfo=${encodeURIComponent(transferMemo)}&accountName=${encodeURIComponent(SAAS_BANK_CONFIG.accountName)}`
      : "";

  const handleCopyText = (field: "stk" | "memo", value: string) => {
    void navigator.clipboard?.writeText(value);
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 2000);
  };

  const handleConfirmCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    if (!checkoutPlan || !checkoutPricing) return;

    const trimmedName = buyerName.trim();
    if (trimmedName.length < 2) {
      setCheckoutError(
        lang === "vi" ? "Vui lòng nhập họ tên người đăng ký." : "Please enter your name.",
      );
      return;
    }
    if (cleanBuyerPhone.length < 9 || cleanBuyerPhone.length > 11) {
      setCheckoutError(
        lang === "vi"
          ? "Vui lòng nhập số điện thoại Việt Nam hợp lệ (9–11 chữ số)."
          : "Please enter a valid 9–11 digit phone number.",
      );
      return;
    }

    const record = {
      id: `saas-${Date.now()}`,
      planId: checkoutPlan.id,
      planName: checkoutPlan.name,
      cycle: billingCycle,
      amountVnd: checkoutPricing.totalDue,
      memo: transferMemo,
      buyerName: trimmedName,
      buyerPhone: cleanBuyerPhone,
      buyerBrand: buyerBrand.trim() || "Doanh nghiệp mới",
      createdAt: new Date().toISOString(),
    };

    try {
      const prevRaw = window.localStorage.getItem("socialflow_saas_orders_v1");
      const prev = prevRaw ? (JSON.parse(prevRaw) as unknown[]) : [];
      window.localStorage.setItem(
        "socialflow_saas_orders_v1",
        JSON.stringify([record, ...prev.slice(0, 49)]),
      );
    } catch {
      // ignore storage errors
    }

    void sendHotLeadAlert({
      authorName: `${trimmedName} (${record.buyerBrand})`,
      phone: cleanBuyerPhone,
      intentSummary: `Đăng ký gói SaaS ${checkoutPlan.name} (${billingCycle === "annual" ? "Năm -20%" : "Tháng"}) · ${formatVnd(checkoutPricing.totalDue)} · Nội dung CK: ${transferMemo}`,
      postTitle: "SocialFlow SaaS Landing Checkout",
    });

    setCheckoutSubmitted(true);
  };

  const handleSubmitPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setPartnerError(null);
    const digits = partnerPhone.replace(/[^0-9]/g, "");
    if (partnerName.trim().length < 2) {
      setPartnerError(
        lang === "vi" ? "Vui lòng nhập họ tên hoặc tên Agency." : "Please enter your name or agency.",
      );
      return;
    }
    if (digits.length < 9 || digits.length > 11) {
      setPartnerError(
        lang === "vi"
          ? "Vui lòng nhập số điện thoại / Zalo hợp lệ (9–11 số)."
          : "Please enter a valid phone/Zalo number.",
      );
      return;
    }
    if (!partnerEmail.includes("@")) {
      setPartnerError(
        lang === "vi" ? "Vui lòng nhập địa chỉ email hợp lệ." : "Please enter a valid email address.",
      );
      return;
    }

    const lead = {
      id: `partner-${Date.now()}`,
      name: partnerName.trim(),
      phone: digits,
      email: partnerEmail.trim(),
      portfolioSize: partnerClients,
      createdAt: new Date().toISOString(),
    };

    try {
      const prevRaw = window.localStorage.getItem("socialflow_partner_leads_v1");
      const prev = prevRaw ? (JSON.parse(prevRaw) as unknown[]) : [];
      window.localStorage.setItem(
        "socialflow_partner_leads_v1",
        JSON.stringify([lead, ...prev.slice(0, 49)]),
      );
    } catch {
      // ignore storage errors
    }

    void sendHotLeadAlert({
      authorName: `${lead.name} (Đối tác Agency/CTV)`,
      phone: digits,
      intentSummary: `Đăng ký Đối tác 25–30% hoa hồng · Email: ${lead.email} · Tệp khách: ${lead.portfolioSize}`,
      postTitle: "SocialFlow Partner Program",
    });

    setPartnerSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* 1. CLEAN 3-ZONE TOP BAR */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <img
              src={STUDIO_ASSETS.logo}
              alt="SocialFlow"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover ring-1 ring-blue-600/15"
            />
            <span>SocialFlow</span>
          </a>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
            {[
              { href: "#modules", vi: "9 Phân hệ & Tiện ích", en: "9 Modules" },
              { href: "#features", vi: "4 Trụ cột", en: "Highlights" },
              { href: "#compare", vi: "So sánh chi phí", en: "Compare" },
              { href: "#roi", vi: "Tính ROI", en: "ROI" },
              { href: "#pricing", vi: "Bảng giá", en: "Pricing" },
              { href: "#partner", vi: "Đại lý", en: "Partners" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
              >
                {lang === "vi" ? item.vi : item.en}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Toggle language"
              className="min-h-[40px] px-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === "vi" ? "VI" : "EN"}</span>
            </button>

            {isSignedIn && onBackToApp ? (
              <button
                type="button"
                onClick={onBackToApp}
                className="min-h-[40px] px-4 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{lang === "vi" ? "Vào ứng dụng" : "Open App"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="min-h-[40px] px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4" />
                <span>{lang === "vi" ? "Đăng nhập" : "Sign In"}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. EDITORIAL HERO */}
      <section id="top" className="pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-blue-600">
              {lang === "vi"
                ? "Nền tảng All-in-One · 9 Phân hệ · 45+ Tính năng & Tiện ích thực chiến"
                : "All-in-One Suite · 9 Modules · 45+ Production Features & Utilities"}
            </p>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-950 leading-[1.12] [text-wrap:balance]">
              {lang === "vi"
                ? "Quản trị đa Fanpage, AI Studio 0đ, chốt đơn VietQR & điều hành B2B trên 1 phần mềm."
                : "Run multi-channel marketing, $0 AI Studio, VietQR CRM, and B2B operations in one platform."}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {lang === "vi"
                ? "Thay thế 6 công cụ rời rạc bằng 1 hệ thống hợp nhất: tự động đăng bài Anti-Ban, kéo view chéo, hộp thư ẩn SĐT, cổng đặt QR, báo giá B2B, màn hình Xưởng Mobile, phân quyền 5 vai trò RBAC và xuất báo cáo Word · Excel · PDF trong 1 chạm."
                : "Replace 6 disconnected subscriptions with one unified platform: Anti-Ban scheduling, $0 AI Studio, VietQR CRM, B2B Kanban, mobile Ops, 5-role RBAC, and Word · Excel · PDF exports."}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartFreeTrial("Free Trial 7 Ngày")}
                className="min-h-[48px] px-6 text-sm sm:text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl inline-flex items-center gap-2 transition-colors active:scale-[0.99]"
              >
                <span>
                  {lang === "vi"
                    ? "Dùng thử 7 ngày / Vào Bản Demo ngay"
                    : "Start 7-Day Trial / Instant Demo"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#modules"
                className="min-h-[48px] px-5 text-sm sm:text-base font-semibold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200/80 rounded-xl inline-flex items-center justify-center transition-colors"
              >
                {lang === "vi" ? "Khám phá đủ 9 phân hệ" : "Explore All 9 Modules"}
              </a>
            </div>

            <div className="pt-6 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
              <div>
                <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-950">
                  9 phân hệ
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lang === "vi" ? "45+ tiện ích khép kín" : "45+ integrated tools"}
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-emerald-700">
                  0đ AI
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lang === "vi" ? "Động cơ nội bộ offline" : "Zero-cost local AI"}
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-950">
                  3 định dạng
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lang === "vi" ? "Word · Excel · PDF" : "Word · Excel · PDF"}
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-blue-700">
                  5 vai trò
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lang === "vi" ? "RBAC & Cloud Vault" : "RBAC & Cloud Vault"}
                </div>
              </div>
            </div>
          </div>

          {/* Right Product Showcase Frame */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-sm space-y-3">
              <div className="relative overflow-hidden rounded-xl aspect-[4/3] bg-slate-900">
                <img
                  src={STUDIO_ASSETS.creatorDesk}
                  alt="SocialFlow multi-channel command workspace"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-4 text-white">
                  <div className="text-xs font-medium text-blue-300">
                    {lang === "vi"
                      ? "Đang vận hành thực tế tại ROAR COFFEE®"
                      : "Live in production at ROAR COFFEE®"}
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2 text-sm font-semibold">
                    <span>
                      {lang === "vi"
                        ? "5 Kênh · AI 0đ · CRM VietQR · B2B"
                        : "5 Channels · $0 AI · VietQR CRM"}
                    </span>
                    <span className="font-mono tabular-nums text-emerald-400">+128%</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                  <div className="font-bold text-slate-900 flex items-center gap-1">
                    <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                    <span>App PWA</span>
                  </div>
                  <div className="text-slate-500 mt-0.5">iOS & Android</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                  <div className="font-bold text-slate-900 flex items-center gap-1">
                    <Bell className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Thông báo</span>
                  </div>
                  <div className="text-slate-500 mt-0.5">Admin & User live</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                  <div className="font-bold text-slate-900 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Cloud Vault</span>
                  </div>
                  <div className="text-slate-500 mt-0.5">0% mất dữ liệu</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COMPLETE 9-MODULE & 45+ UTILITIES CATALOG (THE CORE DETAILED SHOWCASE) */}
      <section id="modules" className="py-16 sm:py-24 bg-slate-50/70 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                {lang === "vi"
                  ? "Bản đồ tính năng toàn diện bên trong SocialFlow"
                  : "Complete Software Feature Directory"}
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
                {lang === "vi"
                  ? "Chi tiết 9 phân hệ chuyên sâu & 45+ tiện ích sẵn sàng vận hành ngay."
                  : "All 9 specialized modules & 45+ ready-to-use business utilities."}
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                {lang === "vi"
                  ? "Mọi khâu từ lên ý tưởng nội dung, đăng bài tự động, chốt đơn lẻ/sỉ VietQR, in tem xưởng, chăm sóc tái đặt đến quản trị nhân sự & báo cáo CEO đều có sẵn trong 1 nền tảng duy nhất."
                  : "Every step from AI ideation and scheduling to VietQR sales, B2B fulfillment, retention, RBAC governance, and executive reporting lives inside one workspace."}
              </p>
            </div>

            {/* Clean Category Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {(
                [
                  { id: "all", vi: "Tất cả (9)", en: "All (9)" },
                  { id: "ai", vi: "AI & Nội dung", en: "AI Studio" },
                  { id: "automation", vi: "Tự động hóa & MXH", en: "Automation" },
                  { id: "sales", vi: "CRM · VietQR · B2B", en: "Sales & B2B" },
                  { id: "analytics", vi: "Báo cáo & War Room", en: "Analytics" },
                  { id: "admin", vi: "Admin · RBAC · Cloud", en: "Admin & Cloud" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setModuleFilter(tab.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 transition-colors ${
                    moduleFilter === tab.id
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  {lang === "vi" ? tab.vi : tab.en}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredModules.map((mod) => {
              const Icon = mod.icon;
              const items = lang === "vi" ? mod.highlightsVi : mod.highlightsEn;
              return (
                <article
                  key={mod.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-blue-300 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-400">
                        PHÂN HỆ {mod.code}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-950 leading-snug">
                        {lang === "vi" ? mod.titleVi : mod.titleEn}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {lang === "vi" ? mod.subtitleVi : mod.subtitleEn}
                      </p>
                    </div>

                    <ul className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-700">
                      {items.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. 4-PILLAR INTERACTIVE PRODUCT SHOWCASE */}
      <section id="features" className="py-16 sm:py-24 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              {lang === "vi" ? "4 Trụ cột vận hành thực chiến" : "Four Core Pillars"}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
              {lang === "vi"
                ? "Quy trình khép kín từ tạo nội dung đến chốt tiền & báo cáo."
                : "Closed-loop workflow from content creation to revenue & reporting."}
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-slate-200">
            {PILLARS.map((pillar) => {
              const active = pillar.id === activePillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillarId(pillar.id)}
                  className={`min-h-[44px] px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 ${
                    active
                      ? "border-blue-600 text-blue-700"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <span className="font-mono text-xs opacity-75">{pillar.num}</span>
                  <span>{lang === "vi" ? pillar.tabVi : pillar.tabEn}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h3 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-950 leading-snug [text-wrap:balance]">
                {lang === "vi" ? activePillar.titleVi : activePillar.titleEn}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {lang === "vi" ? activePillar.descVi : activePillar.descEn}
              </p>
              <ul className="space-y-3 pt-2">
                {(lang === "vi" ? activePillar.pointsVi : activePillar.pointsEn).map((pt, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              {activePillar.id === "reports" && (
                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>Word (.doc)</span>
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    <span>Excel (.xlsx)</span>
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-red-600" />
                    <span>PDF (.pdf)</span>
                  </span>
                </div>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                <img
                  src={activePillar.image}
                  alt={lang === "vi" ? activePillar.tabVi : activePillar.tabEn}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[16/10] object-cover"
                />
                <div className="px-5 py-3.5 text-xs font-medium text-slate-600 flex items-center justify-between gap-2 bg-white border-t border-slate-200">
                  <span>{lang === "vi" ? activePillar.captionVi : activePillar.captionEn}</span>
                  <span className="font-mono text-blue-600 font-semibold shrink-0">
                    {activePillar.num}/04
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ALL-IN-ONE COST COMPARISON + 3-STEP ONBOARDING */}
      <section id="compare" className="py-16 sm:py-24 bg-slate-50/70 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
          {/* Replace 6 tools table */}
          <div className="space-y-6">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                {lang === "vi" ? "Tối ưu ngân sách phần mềm" : "Consolidate Your Stack"}
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
                {lang === "vi"
                  ? "1 tài khoản SocialFlow thay thế 6 phần mềm rời rạc (tiết kiệm > 1,7 triệu/tháng)."
                  : "One SocialFlow subscription replaces 6 fragmented monthly tools."}
              </h2>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="py-3.5 px-5 font-semibold">
                        {lang === "vi" ? "Nghiệp vụ cần dùng hàng ngày" : "Daily Business Need"}
                      </th>
                      <th className="py-3.5 px-5 font-semibold text-slate-300">
                        {lang === "vi" ? "Mua rời nhiều phần mềm" : "Separate Subscriptions"}
                      </th>
                      <th className="py-3.5 px-5 font-semibold text-emerald-400">
                        {lang === "vi" ? "Có sẵn trong SocialFlow" : "Included in SocialFlow"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {COMPARISON_ROWS.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5 font-medium text-slate-900">
                          {lang === "vi" ? row.needVi : row.needEn}
                        </td>
                        <td className="py-3.5 px-5 text-slate-500 font-mono">
                          {lang === "vi" ? row.oldCostVi : row.oldCostEn}
                        </td>
                        <td className="py-3.5 px-5 font-semibold text-emerald-700">
                          <span className="inline-flex items-center gap-1.5">
                            <Check className="w-4 h-4 shrink-0" />
                            <span>{lang === "vi" ? row.sfVi : row.sfEn}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-blue-50/70 font-bold">
                      <td className="py-4 px-5 text-slate-950">
                        {lang === "vi" ? "Tổng chi phí ước tính / tháng" : "Estimated Monthly Total"}
                      </td>
                      <td className="py-4 px-5 font-mono text-red-600 line-through">
                        ~2.400.000đ / tháng
                      </td>
                      <td className="py-4 px-5 font-mono text-blue-700 text-base">
                        {lang === "vi" ? "Chỉ từ 299.000đ – 699.000đ / tháng" : "From 299K – 699K VND / mo"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 3-Step Onboarding Strip (Highlighting the 2-Choice Trial vs Demo Flow) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  {lang === "vi" ? "Trải nghiệm không rào cản" : "Frictionless Onboarding"}
                </p>
                <h3 className="mt-1 text-xl sm:text-2xl font-bold text-slate-950">
                  {lang === "vi"
                    ? "Bắt đầu trong 30 giây — 2 lựa chọn linh hoạt ngay khi đăng ký"
                    : "Start in 30 seconds with 2 flexible choices right after sign-up"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onStartFreeTrial("3-Step Onboarding CTA")}
                className="min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl inline-flex items-center gap-1.5 self-start sm:self-auto"
              >
                <span>{lang === "vi" ? "Đăng ký Google ngay" : "Sign in with Google"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  step: "BƯỚC 01",
                  titleVi: "Đăng nhập 1 chạm bằng Google ID",
                  titleEn: "1-Click Google Sign-In",
                  descVi:
                    "Hệ thống tự động khởi tạo không gian Cloud Vault riêng tư và gửi thông báo chào mừng tức thì.",
                  descEn:
                    "Automatically provisions your isolated Cloud Vault and delivers a live welcome alert.",
                },
                {
                  step: "BƯỚC 02",
                  titleVi: "Chọn Dùng thử 7 ngày HOẶC Vào Bản Demo ngay",
                  titleEn: "Pick 7-Day Trial OR Instant Demo",
                  descVi:
                    "Gửi yêu cầu để Admin duyệt 7 ngày không gian riêng, đồng thời vào ngay Bản Demo trải nghiệm đầy đủ tính năng mà không cần chờ.",
                  descEn:
                    "Request Admin 7-day approval while exploring the full interactive Demo immediately with zero wait.",
                },
                {
                  step: "BƯỚC 03",
                  titleVi: "Nhận thông báo chuông & Mở khóa tự động",
                  titleEn: "Real-Time Alert & Instant Unlock",
                  descVi:
                    "Ngay khi Admin duyệt 7 ngày hoặc xác nhận VietQR gói chính thức, chuông thông báo reo và tự chuyển vào không gian riêng của bạn.",
                  descEn:
                    "The moment Admin approves your trial or VietQR plan, live bell alerts unlock your private workspace automatically.",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
                >
                  <div className="text-[11px] font-mono font-bold text-blue-600">{s.step}</div>
                  <div className="text-sm font-bold text-slate-950">
                    {lang === "vi" ? s.titleVi : s.titleEn}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === "vi" ? s.descVi : s.descEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE ROI COST-SAVING CALCULATOR */}
      <section id="roi" className="py-16 sm:py-24 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              {lang === "vi" ? "Bài toán tài chính thực tế" : "Live Financial Calculator"}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
              {lang === "vi"
                ? "Tính thử số tiền doanh nghiệp bạn tiết kiệm được mỗi tháng."
                : "Estimate your monthly operational & ad-spend savings."}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              {lang === "vi"
                ? "Kéo 3 thanh trượt theo quy mô hiện tại để xem thời gian hoàn vốn so với gói Pro Growth (699.000đ/tháng)."
                : "Adjust the sliders to compare your savings against the Pro Growth plan."}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-7">
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <label htmlFor="roi-pages" className="font-semibold text-slate-900">
                      {lang === "vi"
                        ? "Số lượng Fanpage / Kênh đang vận hành"
                        : "Active Fanpages / Social Channels"}
                    </label>
                    <span className="font-mono tabular-nums font-bold text-blue-600">
                      {calcPages} {lang === "vi" ? "kênh" : "channels"}
                    </span>
                  </div>
                  <input
                    id="roi-pages"
                    type="range"
                    min={1}
                    max={30}
                    value={calcPages}
                    onChange={(e) => setCalcPages(Number(e.target.value))}
                    className="w-full h-2 accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>1</span>
                    <span>15</span>
                    <span>30</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <label htmlFor="roi-staff" className="font-semibold text-slate-900">
                      {lang === "vi"
                        ? "Số nhân sự Content · Trực page · Chốt đơn"
                        : "Content & Sales Team Members"}
                    </label>
                    <span className="font-mono tabular-nums font-bold text-blue-600">
                      {calcStaff} {lang === "vi" ? "nhân sự" : "people"}
                    </span>
                  </div>
                  <input
                    id="roi-staff"
                    type="range"
                    min={1}
                    max={10}
                    value={calcStaff}
                    onChange={(e) => setCalcStaff(Number(e.target.value))}
                    className="w-full h-2 accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>1</span>
                    <span>5</span>
                    <span>10</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <label htmlFor="roi-ads" className="font-semibold text-slate-900">
                      {lang === "vi"
                        ? "Chi phí quảng cáo Facebook / TikTok mỗi tháng"
                        : "Current Monthly Paid Ad Budget"}
                    </label>
                    <span className="font-mono tabular-nums font-bold text-blue-600">
                      {calcAdsMillion} {lang === "vi" ? "triệu đ / tháng" : "M VND / mo"}
                    </span>
                  </div>
                  <input
                    id="roi-ads"
                    type="range"
                    min={5}
                    max={100}
                    step={1}
                    value={calcAdsMillion}
                    onChange={(e) => setCalcAdsMillion(Number(e.target.value))}
                    className="w-full h-2 accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>5 tr</span>
                    <span>50 tr</span>
                    <span>100 tr</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                <span>
                  {lang === "vi"
                    ? `Giải phóng ~${roiCalc.staffHoursSavedMonthly} giờ làm thủ công / tháng`
                    : `Frees ~${roiCalc.staffHoursSavedMonthly} manual hours / month`}
                </span>
                <span className="font-mono tabular-nums text-slate-700 font-semibold">
                  {lang === "vi"
                    ? `Hoàn vốn gói Pro sau ~${roiCalc.paybackDays} ngày`
                    : `Pro plan payback in ~${roiCalc.paybackDays} days`}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  {lang === "vi" ? "Tổng tiết kiệm ước tính" : "Estimated Monthly Savings"}
                </div>

                <div>
                  <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-white">
                    {formatVnd(roiCalc.totalMonthlySavedVnd)}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {lang === "vi"
                      ? `Tương đương ${formatVnd(roiCalc.totalYearlySavedVnd)} / năm (Gấp ${roiCalc.roiMultiple}× chi phí gói Pro)`
                      : `Equals ${formatVnd(roiCalc.totalYearlySavedVnd)} / year (${roiCalc.roiMultiple}× Pro plan value)`}
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-white/10 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-300">
                      {lang === "vi" ? "Tiết kiệm giờ công vận hành" : "Operational labor saved"}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-white">
                      {formatVnd(roiCalc.laborSavedVnd)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-300">
                      {lang === "vi"
                        ? "Tối ưu Ads nhờ kéo view chéo (~28%)"
                        : "Ad-spend offset (~28%)"}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-emerald-400">
                      {formatVnd(roiCalc.adsSavedVnd)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-300">
                      {lang === "vi" ? "Chi phí gói Pro Growth" : "Pro Growth subscription"}
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">699.000đ / tháng</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartFreeTrial("ROI Calculator Trial")}
                className="w-full min-h-[48px] px-5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>
                  {lang === "vi" ? "Dùng thử ngay để kiểm chứng" : "Start Free Trial Now"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. 3-TIER PRICING MATRIX + VIETQR CHECKOUT */}
      <section id="pricing" className="py-16 sm:py-24 bg-slate-50/70 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                {lang === "vi"
                  ? "Bảng giá minh bạch · Thanh toán VietQR · Tự gia hạn linh hoạt"
                  : "Transparent Pricing"}
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
                {lang === "vi"
                  ? "Chọn gói phù hợp, kích hoạt ngay trong 60 giây."
                  : "Pick the right plan and activate in 60 seconds."}
              </h2>
            </div>

            <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-xl self-start">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`min-h-[40px] px-4 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  billingCycle === "monthly"
                    ? "bg-white text-slate-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {lang === "vi" ? "Theo tháng" : "Monthly"}
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`min-h-[40px] px-4 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  billingCycle === "annual"
                    ? "bg-white text-slate-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {lang === "vi" ? "Theo năm (Giảm 20%)" : "Annual (Save 20%)"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PRICING_TIERS.map((tier) => {
              const { monthly, totalDue } = getTierDisplayPrice(tier);
              const features = lang === "vi" ? tier.featuresVi : tier.featuresEn;
              return (
                <div
                  key={tier.id}
                  className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-shadow ${
                    tier.recommended
                      ? "bg-slate-950 text-white border-2 border-blue-600 shadow-lg"
                      : "bg-white text-slate-900 border border-slate-200"
                  }`}
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-bold tracking-tight">{tier.name}</h3>
                        <div
                          className={`text-[11px] font-semibold mt-0.5 ${
                            tier.recommended ? "text-blue-300" : "text-blue-600"
                          }`}
                        >
                          {lang === "vi" ? tier.modulesVi : tier.modulesEn}
                        </div>
                      </div>
                      {tier.recommended && (
                        <span className="text-xs font-semibold text-amber-400">
                          {lang === "vi" ? "Phổ biến nhất" : "Most Popular"}
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-sm leading-relaxed ${
                        tier.recommended ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {lang === "vi" ? tier.taglineVi : tier.taglineEn}
                    </p>

                    <div className="pt-2 border-t border-current/10">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-bold font-mono tabular-nums">
                          {formatVnd(monthly)}
                        </span>
                        <span
                          className={`text-xs ${
                            tier.recommended ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          / {lang === "vi" ? "tháng" : "mo"}
                        </span>
                      </div>
                      <div
                        className={`text-xs font-mono mt-1 ${
                          tier.recommended ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        {billingCycle === "annual"
                          ? lang === "vi"
                            ? `Thanh toán năm: ${formatVnd(totalDue)} (Tiết kiệm 20%)`
                            : `Billed annually: ${formatVnd(totalDue)}`
                          : lang === "vi"
                            ? "Linh hoạt gia hạn từng tháng · Không ràng buộc"
                            : "Billed monthly · Cancel anytime"}
                      </div>
                    </div>

                    <ul className="space-y-2.5 text-xs sm:text-sm">
                      {features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <Check
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              tier.recommended ? "text-emerald-400" : "text-blue-600"
                            }`}
                          />
                          <span className={tier.recommended ? "text-slate-200" : "text-slate-700"}>
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutPlan(tier);
                      setCheckoutSubmitted(false);
                      setCheckoutError(null);
                    }}
                    className={`w-full min-h-[48px] px-4 text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition-colors ${
                      tier.recommended
                        ? "bg-blue-600 hover:bg-blue-500 text-white"
                        : "bg-slate-900 hover:bg-slate-800 text-white"
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>
                      {lang === "vi"
                        ? `Đăng ký ${tier.name} qua VietQR`
                        : `Subscribe to ${tier.name}`}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. CASE STUDY (ROAR COFFEE®) & FAQ */}
      <section className="py-16 sm:py-24 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                {lang === "vi"
                  ? "Case Study thực chiến · ROAR COFFEE®"
                  : "Customer Story · ROAR COFFEE®"}
              </div>
              <blockquote className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 leading-snug">
                {lang === "vi"
                  ? "“Trước đây đội ngũ mất 3 tiếng mỗi ngày để xoay vòng bài đăng cho 5 Fanpage và chốt đơn sỉ lẻ rời rạc. Từ khi chuyển sang SocialFlow, mọi thứ từ lịch đăng, mã VietQR, màn hình xưởng rang đến báo cáo CEO Word/Excel/PDF đều tự động 1 chạm.”"
                  : "“Our team used to spend 3 hours daily managing 5 pages and manual B2B orders. With SocialFlow, schedules, VietQR checkout, roastery mobile ops, and Word/Excel/PDF CEO reports run in one click.”"}
              </blockquote>
              <div className="flex items-center gap-3 pt-2">
                <img
                  src={STUDIO_ASSETS.avatar}
                  alt="ROAR COFFEE Founder"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-white"
                />
                <div className="text-sm">
                  <div className="font-bold text-slate-900">Ban điều hành ROAR COFFEE®</div>
                  <div className="text-xs text-slate-500">
                    roarcoffee.vn · Xưởng rang &amp; Phân phối sỉ lẻ
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-950">5 kênh</div>
                <div className="text-xs text-slate-500 mt-1">
                  {lang === "vi" ? "Kéo view chéo tự động" : "Cross-view pages"}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700">-68%</div>
                <div className="text-xs text-slate-500 mt-1">
                  {lang === "vi" ? "Thời gian trực & lên bài" : "Time spent posting"}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-2xl font-bold font-mono tabular-nums text-blue-700">100%</div>
                <div className="text-xs text-slate-500 mt-1">
                  {lang === "vi" ? "Đơn có mã VietQR & Lô rang" : "VietQR & batch tracked"}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-950">0đ</div>
                <div className="text-xs text-slate-500 mt-1">
                  {lang === "vi" ? "Chi phí AI nội bộ/tháng" : "Local AI cost/month"}
                </div>
              </div>
            </div>
          </div>

          {/* Transparent Credits & Daily Rate Limit Matrix (Reset 00:00 GMT+7) */}
          <div className="mb-14 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  {lang === "vi" ? "Minh bạch hạn mức & Credits" : "Transparent Credits & Quotas"}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 mt-1">
                  {lang === "vi"
                    ? "Bảng Quy Đổi Credit & Hạn Mức Ngày (Reset tự động 00:00 GMT+7)"
                    : "Credit Costs & Daily Rate Limits (Auto-reset 00:00 GMT+7)"}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  {lang === "vi"
                    ? "Quy đổi rõ ràng: 1 Kịch bản / 1 Voice AI = 1 credit · 1 Ảnh AI = 2 credits · 1 Video AI (6 chế độ) = 5 credits · 1 Clip AI từ ảnh = 10 credits."
                    : "Clear credit units: 1 Script/Voice = 1 credit · 1 AI Image = 2 credits · 1 AI Video = 5 credits · 1 AI Motion Clip = 10 credits."}
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
                Reset: 00:00 GMT+7
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4 font-semibold">Tiêu chí</th>
                    <th className="py-3 px-4 font-semibold">Dùng thử (0đ)</th>
                    <th className="py-3 px-4 font-semibold">Starter (999K/năm)</th>
                    <th className="py-3 px-4 font-semibold text-blue-700">Pro Growth</th>
                    <th className="py-3 pl-4 font-semibold">Agency White-Label</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-900">Credits khởi tạo</td>
                    <td className="py-3 px-4 font-mono tabular-nums">40 credits</td>
                    <td className="py-3 px-4 font-mono tabular-nums">30.000 credits</td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-blue-700">100.000 credits</td>
                    <td className="py-3 pl-4 font-mono tabular-nums font-semibold">200.000 credits</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-900">Video AI (6 chế độ) / ngày</td>
                    <td className="py-3 px-4 font-mono tabular-nums">Tối đa 2 video tổng</td>
                    <td className="py-3 px-4 font-mono tabular-nums">60 video / ngày</td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-blue-700">90 video / ngày</td>
                    <td className="py-3 pl-4 font-mono tabular-nums font-semibold">120 video / ngày</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-900">Clip AI từ ảnh / ngày</td>
                    <td className="py-3 px-4 font-mono tabular-nums">1 clip tổng</td>
                    <td className="py-3 px-4 font-mono tabular-nums">10 clip / ngày</td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-blue-700">20 clip / ngày</td>
                    <td className="py-3 pl-4 font-mono tabular-nums font-semibold">30 clip / ngày</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-900">Voice AI & Chuẩn dấu câu</td>
                    <td className="py-3 px-4 font-mono tabular-nums">3 audio / ngày</td>
                    <td className="py-3 px-4 font-mono tabular-nums">60 audio / ngày</td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-blue-700">80 audio / ngày</td>
                    <td className="py-3 pl-4 font-mono tabular-nums font-semibold">100 audio / ngày</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-900">Watermark & Thương hiệu</td>
                    <td className="py-3 px-4 text-amber-700">Có Watermark SocialFlow</td>
                    <td className="py-3 px-4 text-emerald-700 font-medium">Không Watermark</td>
                    <td className="py-3 px-4 text-emerald-700 font-semibold">Sạch + White-Label</td>
                    <td className="py-3 pl-4 text-emerald-700 font-semibold">Sạch + Quyền thương mại</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">FAQ</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                {lang === "vi" ? "Câu hỏi thường gặp" : "Frequently Asked Questions"}
              </h2>
              <p className="text-sm text-slate-600">
                {lang === "vi"
                  ? "Giải đáp chi tiết về dùng thử 7 ngày, bảo toàn dữ liệu, phân quyền Admin và triển khai thương hiệu riêng."
                  : "Quick answers on 7-day trials, zero-loss persistence, RBAC governance, and white-label deployments."}
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border-t border-b border-slate-200">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full min-h-[44px] flex items-center justify-between gap-4 text-left"
                    >
                      <span className="text-sm sm:text-base font-semibold text-slate-900">
                        {lang === "vi" ? item.qVi : item.qEn}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed pr-6">
                        {lang === "vi" ? item.aVi : item.aEn}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 9. AGENCY & CTV 25–30% PARTNER REGISTRATION */}
      <section id="partner" className="py-16 sm:py-24 bg-slate-950 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <Handshake className="w-4 h-4" />
              <span>
                {lang === "vi" ? "Chương trình Đối tác & Agency" : "Agency & Partner Program"}
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight [text-wrap:balance]">
              {lang === "vi"
                ? "Nhận hoa hồng 25–30% trọn đời hoặc triển khai White-Label mang tên bạn."
                : "Earn 25–30% recurring commission or launch your own White-Label SaaS."}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {lang === "vi"
                ? "Phù hợp cho Agency Marketing, đơn vị thiết kế web, chuyên gia setup quán cà phê/F&B và cộng tác viên bán phần mềm doanh nghiệp."
                : "Designed for marketing agencies, web studios, F&B consultants, and B2B software resellers."}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
              <div className="border-t border-white/15 pt-3">
                <div className="font-mono text-lg font-bold text-amber-400">25–30%</div>
                <div className="text-slate-400 mt-0.5">
                  {lang === "vi" ? "Hoa hồng gia hạn định kỳ" : "Recurring commission"}
                </div>
              </div>
              <div className="border-t border-white/15 pt-3">
                <div className="font-mono text-lg font-bold text-white">White-Label</div>
                <div className="text-slate-400 mt-0.5">
                  {lang === "vi" ? "Tên miền & logo riêng" : "Custom domain & logo"}
                </div>
              </div>
              <div className="border-t border-white/15 pt-3">
                <div className="font-mono text-lg font-bold text-emerald-400">24h</div>
                <div className="text-slate-400 mt-0.5">
                  {lang === "vi" ? "Bàn giao tài khoản Demo" : "Demo kit handoff"}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white text-slate-900 rounded-2xl p-6 sm:p-8 shadow-xl">
              {partnerSubmitted ? (
                <div className="py-6 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h3 className="text-lg font-bold text-slate-900">
                    {lang === "vi" ? "Đã nhận đăng ký Đối tác!" : "Partner Application Received!"}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {lang === "vi"
                      ? `Đội ngũ SocialFlow sẽ gửi bảng chiết khấu & tài khoản Demo cho ${partnerName} qua Zalo ${partnerPhone} trong vòng 24h.`
                      : `We will reach out to ${partnerName} with the partner kit within 24 hours.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPartnerSubmitted(false)}
                    className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    {lang === "vi" ? "Gửi thêm thông tin khác" : "Submit another inquiry"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitPartner} className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {lang === "vi"
                        ? "Đăng ký nhận chính sách Đại lý / CTV"
                        : "Apply for Partner Program"}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {lang === "vi"
                        ? "Để lại thông tin để nhận bộ Slide bán hàng và tài khoản Demo."
                        : "Receive our reseller deck and sandbox demo account."}
                    </p>
                  </div>

                  {partnerError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                      {partnerError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">
                        {lang === "vi" ? "Họ tên / Tên Agency" : "Name / Agency"}
                      </label>
                      <input
                        type="text"
                        required
                        value={partnerName}
                        onChange={(e) => setPartnerName(e.target.value)}
                        placeholder="Nguyễn Minh Tuấn / MediaPro"
                        className="w-full min-h-[44px] px-3.5 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">
                        {lang === "vi" ? "Số điện thoại / Zalo" : "Phone / Zalo"}
                      </label>
                      <input
                        type="tel"
                        required
                        value={partnerPhone}
                        onChange={(e) => setPartnerPhone(e.target.value)}
                        placeholder="0909 123 456"
                        className="w-full min-h-[44px] px-3.5 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">Email</label>
                      <input
                        type="email"
                        required
                        value={partnerEmail}
                        onChange={(e) => setPartnerEmail(e.target.value)}
                        placeholder="partner@agency.vn"
                        className="w-full min-h-[44px] px-3.5 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">
                        {lang === "vi" ? "Quy mô tệp khách hàng" : "Client Portfolio"}
                      </label>
                      <select
                        value={partnerClients}
                        onChange={(e) => setPartnerClients(e.target.value)}
                        className="w-full min-h-[44px] px-3 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="Cộng tác viên cá nhân (1 - 5 khách)">
                          Cộng tác viên cá nhân (1 – 5 khách)
                        </option>
                        <option value="5 - 15 khách hàng">Agency nhỏ (5 – 15 khách)</option>
                        <option value="Trên 15 khách hàng / White-Label">
                          Agency lớn (15+ khách · White-Label)
                        </option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[48px] px-5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Building2 className="w-4 h-4" />
                    <span>
                      {lang === "vi"
                        ? "Đăng ký Đối tác SocialFlow"
                        : "Apply as SocialFlow Partner"}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* QUIET FOOTER */}
      <footer className="py-8 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img
              src={STUDIO_ASSETS.logo}
              alt="SocialFlow"
              referrerPolicy="no-referrer"
              className="w-6 h-6 rounded-md object-cover"
            />
            <span className="font-semibold text-slate-800">SocialFlow</span>
            <span>·</span>
            <span>© {new Date().getFullYear()} SocialFlow SaaS Suite</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#modules" className="hover:text-slate-900">
              {lang === "vi" ? "9 Phân hệ" : "Modules"}
            </a>
            <a href="#pricing" className="hover:text-slate-900">
              {lang === "vi" ? "Bảng giá" : "Pricing"}
            </a>
            {onOpenWiki && (
              <button
                type="button"
                onClick={onOpenWiki}
                className="font-medium text-slate-700 hover:text-blue-600 transition-colors"
              >
                {lang === "vi" ? "Hướng dẫn Wiki" : "Wiki Guide"}
              </button>
            )}
            <a href="?privacy=1" className="hover:text-slate-900">
              {lang === "vi" ? "Bảo mật" : "Privacy"}
            </a>
            <a href="?terms=1" className="hover:text-slate-900">
              {lang === "vi" ? "Điều khoản" : "Terms"}
            </a>
            <button
              type="button"
              onClick={onOpenLogin}
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              {lang === "vi" ? "Đăng nhập hệ thống" : "Sign In"}
            </button>
          </div>
        </div>
      </footer>

      {/* VIETQR CHECKOUT & AUTO-ACTIVATION MODAL */}
      {checkoutPlan && checkoutPricing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  {lang === "vi"
                    ? `Thanh toán VietQR · Gói ${checkoutPlan.name}`
                    : `VietQR Checkout · ${checkoutPlan.name}`}
                </h3>
                <p className="text-xs text-slate-500">
                  {billingCycle === "annual"
                    ? lang === "vi"
                      ? `Chu kỳ 12 tháng (-20%): ${formatVnd(checkoutPricing.totalDue)}`
                      : `Annual plan (-20%): ${formatVnd(checkoutPricing.totalDue)}`
                    : lang === "vi"
                      ? `Chu kỳ 1 tháng: ${formatVnd(checkoutPricing.totalDue)}`
                      : `Monthly plan: ${formatVnd(checkoutPricing.totalDue)}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                aria-label="Close checkout"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {checkoutSubmitted ? (
              <div className="p-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <div className="space-y-1">
                  <h4 className="text-xl font-bold text-slate-950">
                    {lang === "vi"
                      ? `Đã ghi nhận đơn gói ${checkoutPlan.name}!`
                      : `${checkoutPlan.name} Order Recorded!`}
                  </h4>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {lang === "vi"
                      ? `Mã đối soát ${transferMemo} đã được gửi tới hệ thống kích hoạt. Bạn có thể vào ngay không gian làm việc SocialFlow để sử dụng trong lúc chờ duyệt.`
                      : `Reference ${transferMemo} has been logged. You can enter the workspace immediately.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const name = checkoutPlan.name;
                    setCheckoutPlan(null);
                    onStartFreeTrial(name);
                  }}
                  className="min-h-[48px] px-6 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl inline-flex items-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  <span>
                    {lang === "vi" ? "Vào không gian SocialFlow ngay" : "Enter Workspace Now"}
                  </span>
                </button>
              </div>
            ) : (
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <form onSubmit={handleConfirmCheckout} className="md:col-span-7 space-y-3.5">
                  {checkoutError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                      {checkoutError}
                    </div>
                  )}
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      {lang === "vi" ? "Họ và tên *" : "Full Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Trần Minh Khoa"
                      className="w-full min-h-[44px] px-3.5 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      {lang === "vi" ? "Số điện thoại / Zalo kích hoạt *" : "Phone / Zalo *"}
                    </label>
                    <input
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="0909 888 777"
                      className="w-full min-h-[44px] px-3.5 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      {lang === "vi" ? "Tên thương hiệu / Cửa hàng" : "Brand / Store Name"}
                    </label>
                    <input
                      type="text"
                      value={buyerBrand}
                      onChange={(e) => setBuyerBrand(e.target.value)}
                      placeholder="VD: Mộc Coffee Roasters"
                      className="w-full min-h-[44px] px-3.5 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">STK {SAAS_BANK_CONFIG.bankName}:</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText("stk", SAAS_BANK_CONFIG.accountNo)}
                        className="font-mono font-bold text-slate-900 inline-flex items-center gap-1 hover:text-blue-600"
                      >
                        <span>{SAAS_BANK_CONFIG.accountNo}</span>
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">
                        {lang === "vi" ? "Nội dung CK:" : "Memo:"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyText("memo", transferMemo)}
                        className="font-mono font-bold text-blue-700 inline-flex items-center gap-1 hover:text-blue-800"
                      >
                        <span>{transferMemo}</span>
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                    {copiedField && (
                      <div className="text-[11px] font-medium text-emerald-700">
                        {lang === "vi" ? "Đã sao chép vào bộ nhớ tạm!" : "Copied to clipboard!"}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[48px] px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl inline-flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {lang === "vi"
                        ? "Xác nhận chuyển khoản & Kích hoạt ngay"
                        : "Confirm Transfer & Activate"}
                    </span>
                  </button>
                </form>

                <div className="md:col-span-5 flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="w-full max-w-[210px] aspect-square bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center overflow-hidden">
                    <img
                      src={vietQrUrl}
                      alt={`VietQR ${checkoutPlan.name}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="text-center space-y-0.5">
                    <div className="text-base font-bold font-mono tabular-nums text-slate-950">
                      {formatVnd(checkoutPricing.totalDue)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {lang === "vi"
                        ? "Quét bằng App Ngân hàng bất kỳ · Tự điền số tiền"
                        : "Scan with any Vietnam banking app"}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
