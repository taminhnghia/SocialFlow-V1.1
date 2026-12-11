import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Cpu,
  Globe,
  Layers,
  LogIn,
  Palette,
  QrCode,
  Repeat,
  Rss,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tv,
  Users,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import brandAvatarImg from "../assets/images/socialflow_brand_avatar_1796985526686.jpg";
import founderRoarImg from "../assets/images/founder_roar_avatar_1796985525363.jpg";
import heroAutomationImg from "../assets/images/hero_automation_suite_1796980953343.jpg";
import bentoStudioImg from "../assets/images/bento_content_studio_1796980955959.jpg";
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
  audienceVi: string;
  audienceEn: string;
  monthlyVnd: number;
  recommended?: boolean;
  limitSummaryVi: string;
  limitSummaryEn: string;
  featuresVi: string[];
  featuresEn: string[];
}

type ModuleCategory =
  | "all"
  | "automation"
  | "publish"
  | "ai"
  | "design"
  | "crm"
  | "finance";

interface EcosystemModule {
  id: string;
  category: Exclude<ModuleCategory, "all">;
  icon: React.ElementType;
  code: string;
  titleVi: string;
  titleEn: string;
  summaryVi: string;
  summaryEn: string;
  toolsVi: string[];
  toolsEn: string[];
}

const ECOSYSTEM_MODULES: EcosystemModule[] = [
  {
    id: "workflow-canvas",
    category: "automation",
    icon: Workflow,
    code: "01",
    titleVi: "Visual Workflow Canvas Đa Nhánh",
    titleEn: "Multi-Branch Visual Workflow Canvas",
    summaryVi:
      "Kéo thả Node tự do tọa độ X/Y, rẽ nhánh IF/Switch/Merge/Delay, chạy thử webhook thật kèm JSON đầu ra từng bước.",
    summaryEn:
      "Freeform X/Y drag-and-drop node graph with IF/Switch/Merge/Delay routing and live JSON payloads.",
    toolsVi: [
      "Canvas X/Y kéo thả + Đường nối Bezier nhánh TRUE / FALSE & Merge",
      "Lịch sử thực thi Server & Hàng đợi Retry tự động 1 chạm",
      "Kho Credential Vault tập trung (Meta, TikTok, Zalo, Telegram, SePay)",
      "Xuất/Nhập file .JSON chia sẻ luồng giữa nhiều Workspace",
    ],
    toolsEn: [
      "Freeform X/Y node canvas with TRUE/FALSE Bezier branches & Merge",
      "Server-side execution history log & 1-click automatic Retry",
      "Centralized Credential Vault for Meta, TikTok, Zalo, Telegram & Webhooks",
      "Portable .JSON workflow export/import across client workspaces",
    ],
  },
  {
    id: "autonomous-ops",
    category: "automation",
    icon: Zap,
    code: "02",
    titleVi: "Autopilot 24/7, Anti-Ban & Webhook Vận Hành",
    titleEn: "24/7 Autonomous Ops, Anti-Ban & Webhooks",
    summaryVi:
      "Chạy nền 24/7 theo đồng hồ sinh học 5 mốc giờ/ngày, đối soát ngân hàng tự động & đồng bộ vận chuyển.",
    summaryEn:
      "Scheduled daily routines, randomized Anti-Ban pacing, bank reconciliation & shipping dispatch.",
    toolsVi: [
      "Full-Funnel Autopilot & Kéo view chéo Fanpage giãn cách 45–165s",
      "Đồng hồ sinh học 5 lịch trình ngày (07:30 · 08:00 · 12:00 · 17:00 · 20:00)",
      "Webhook đối soát chuyển khoản SePay / Casso & Vận đơn GHTK/GHN/VTP",
      "Policy Guard chống vi phạm chính sách & Kho kịch bản Mùa vụ (Tết/Lễ)",
    ],
    toolsEn: [
      "Full-funnel autopilot & 45–165s randomized Anti-Ban cross-sharing",
      "5 daily operational clock routines running automatically on server",
      "Inbound Bank transfer webhooks (SePay/Casso) & GHTK/GHN shipping sync",
      "Platform Policy Guard & Seasonal Campaign blueprints",
    ],
  },
  {
    id: "publish-hub",
    category: "publish",
    icon: Share2,
    code: "03",
    titleVi: "Publish Hub 6 Kênh, Auto-Plug & Evergreen",
    titleEn: "6-Channel Publish Hub, Auto-Plug & Evergreen",
    summaryVi:
      "Soạn 1 bài gốc → biến thể theo 6 nền tảng → gắn Auto-Plug bình luận đầu tiên → tự tái đăng theo chu kỳ.",
    summaryEn:
      "Compose once, adapt across 6 networks, attach delayed first-comment links, and recycle winners.",
    toolsVi: [
      "Xuất bản đồng loạt Facebook, TikTok, Instagram, YT Shorts, Threads, Zalo",
      "Auto-Plug tự thả link đặt hàng / VietQR ở bình luận 1 sau +1/+3/+10 phút",
      "Evergreen Auto-Repost tự nhân bản & tái đăng sau 7 / 14 / 30 ngày",
      "Hàng đợi Giờ Vàng (Auto-Slot GMT+7) tự xếp lịch không cần chọn giờ",
    ],
    toolsEn: [
      "Simultaneous publishing to Facebook, TikTok, Instagram, YT Shorts, Threads & Zalo",
      "Delayed +1/+3/+10m first-comment Auto-Plug protecting organic reach",
      "Automated +7/+14/+30 day Evergreen reposting for high-converting posts",
      "Golden-hour Auto-Slot queues with zero manual scheduling friction",
    ],
  },
  {
    id: "agency-approval",
    category: "publish",
    icon: ShieldCheck,
    code: "04",
    titleVi: "Cổng Duyệt Agency, Lịch Tuần & Bản Đồ Giờ Vàng",
    titleEn: "Agency Approval Portal, Calendar & Best-Time Heatmap",
    summaryVi:
      "Tạo link duyệt bài riêng không cần đăng nhập cho khách hàng/sếp, đo bản đồ nhiệt giờ vàng & tái chế bài Viral.",
    summaryEn:
      "No-login client review links, multi-tier team queues, engagement heatmaps & viral recycling.",
    toolsVi: [
      "Cổng Duyệt Khách Hàng (?approval=) — xem trước từng kênh, duyệt & góp ý",
      "Bản đồ nhiệt Giờ Vàng GMT+7 & Tái chế bài Top Viral (Remix 1 chạm)",
      "Lịch nội dung trực quan Tuần/Tháng & Hàng đợi duyệt đội ngũ 2 cấp",
      "Campaign Launch Hub điều phối đồng bộ các chiến dịch mở bán",
    ],
    toolsEn: [
      "Shareable no-login Client Approval Portal (?approval=) with live feedback",
      "Day × Hour Best-Time Heatmap & 1-click Viral Post Recycler",
      "Visual Content Calendar, Weekly Board & 2-tier Team Approval Queue",
      "Campaign Launch Hub synchronizing multi-channel product launches",
    ],
  },
  {
    id: "ai-content-rss",
    category: "ai",
    icon: Rss,
    code: "05",
    titleVi: "Trạm Thu Thập URL / RSS & AI Content Engine (1→6)",
    titleEn: "URL / RSS Harvester & AI Content Engine (1→6)",
    summaryVi:
      "Dán link bài báo, RSS ngành hàng hoặc YouTube để AI tự bóc ý chính và nhân bản ngay thành 6 tài sản đa kênh.",
    summaryEn:
      "Harvest articles, RSS feeds, or YouTube URLs and atomize 1 brief into 6 channel-ready assets.",
    toolsVi: [
      "Trạm URL / RSS / YouTube Harvester lưu danh sách nguồn tin chạy mỗi sáng",
      "1 Brief → Bài Facebook + Auto-Plug, TikTok 30s, Carousel 5 slide, Thread, Zalo, Email",
      "Lưu Brand Voice & 4 Trụ cột nội dung (40% Giá trị / 25% Proof / 20% Story / 15% Offer)",
      "A/B Headline Lab, Kho Viral Hook Library & Competitor Swipe File",
    ],
    toolsEn: [
      "URL / RSS / YouTube Harvester with saved morning feed subscriptions",
      "1 Brief → Facebook, 30s TikTok script, 5-slide Carousel, Thread, Zalo & Email",
      "Persistent Brand Voice & 4 balanced Content Pillars",
      "A/B Headline Lab, Viral Hook Library & Competitor Swipe File",
    ],
  },
  {
    id: "ai-voice-video",
    category: "ai",
    icon: Cpu,
    code: "06",
    titleVi: "Voice AI Song Ngữ Việt–Anh & Video AI Studio",
    titleEn: "Auto-Lang VN/EN Voice AI & Video Studio",
    summaryVi:
      "Tự nhận diện tiếng Việt và tiếng Anh theo từng câu để đọc chuẩn giọng, lồng tiếng video & nhắc chữ Livestream.",
    summaryEn:
      "Sentence-level VN/EN language detection Cloud TTS, 6-mode internal Video Studio & Teleprompter.",
    toolsVi: [
      "Voice AI tự phát hiện song ngữ Việt/Anh, xuất file .MP3/.WAV siêu nét",
      "Video AI Studio 6 chế độ nội bộ (chữ động, ghép ảnh, lồng tiếng, xuất MP4/WebM)",
      "Voice & Script Remix chuyển đổi nhanh giữa kịch bản ngắn & bài đọc báo",
      "Livestream Teleprompter (máy nhắc chữ cuộn mượt điều chỉnh tốc độ)",
    ],
    toolsEn: [
      "Auto-detecting Vietnamese/English Cloud TTS with MP3/WAV export",
      "6-mode internal Video Studio with narration dubbing & captions",
      "Voice & Script Remix for rapid short-form & editorial narration",
      "Smooth-scrolling Livestream Teleprompter with speed controls",
    ],
  },
  {
    id: "design-studio-1",
    category: "design",
    icon: Palette,
    code: "07",
    titleVi: "Bộ 6 Công Cụ Thiết Kế Social & Ảnh Bán Hàng",
    titleEn: "6-in-1 Social Graphic & Product Photo Suite",
    summaryVi:
      "Thiết kế nhanh ảnh bán hàng mỗi ngày không cần mở phần mềm ngoài: cắt đa tỷ lệ, đóng dấu logo hàng loạt, tạo Carousel & ảnh Feedback.",
    summaryEn:
      "Handle daily visual production in-house: Carousel Builder, Multi-Crop, Batch Watermark & Feedback cards.",
    toolsVi: [
      "Carousel Studio thiết kế bộ ảnh trượt 5–8 slide chuẩn Facebook/Instagram",
      "Multi-Platform Crop cắt 1 ảnh gốc ra 1:1, 4:5, 9:16, 16:9 cùng lúc",
      "Batch Watermark Studio đóng logo & chữ ký hàng loạt ảnh sản phẩm",
      "Before/After Feedback Studio · Brand Card Designer · Event Invite & Khung Avatar",
    ],
    toolsEn: [
      "Carousel Studio for multi-slide Facebook/Instagram educational decks",
      "Multi-Platform Crop exporting 1:1, 4:5, 9:16 & 16:9 simultaneously",
      "Batch Watermark Studio stamping brand marks across product batches",
      "Before/After Feedback Cards, Brand Card Designer & Avatar Frame Builder",
    ],
  },
  {
    id: "design-print-2",
    category: "design",
    icon: Layers,
    code: "08",
    titleVi: "Bộ 5 Tiện Ích Bảng Giá, Lookbook & In Tem K80",
    titleEn: "5 Menu, Lookbook, Gift Card & K80 Print Utilities",
    summaryVi:
      "Xuất bản ấn phẩm bán hàng sỉ/lẻ tức thì: Menu bảng giá, Lookbook sỉ, Thẻ VIP, Danh thiếp VCard & Tem nhiệt.",
    summaryEn:
      "Instant commercial assets: Price Lists, Wholesale Lookbooks, VIP Cards, VCards & Thermal Labels.",
    toolsVi: [
      "Menu & Price List Builder tạo bảng giá sỉ/lẻ kèm QR đặt hàng",
      "Wholesale Lookbook xuất catalogue sỉ chuyên nghiệp gửi đối tác B2B",
      "Gift Card & VIP Pass · VCard Business Card (danh thiếp số QR)",
      "Warranty & Thermal Label K80 (in tem bảo hành, tem lô rang & đơn vận)",
    ],
    toolsEn: [
      "Menu & Price List Builder with embedded ordering QR codes",
      "Wholesale Lookbook generator for B2B distributors & partners",
      "Gift Card / VIP Pass Designer & Digital VCard Business Cards",
      "Warranty & K80 Thermal Label printer for lots and shipments",
    ],
  },
  {
    id: "crm-inbox-orders",
    category: "crm",
    icon: ShoppingBag,
    code: "09",
    titleVi: "CRM Hộp Thư Hợp Nhất, Chốt Đơn VietQR & RFM",
    titleEn: "Omnichannel CRM, VietQR Orders & RFM Retention",
    summaryVi:
      "Bắt bình luận hỏi giá, ẩn SĐT chống cướp khách, sinh mã VietQR động tự điền tiền & chăm sóc khách tái đặt.",
    summaryEn:
      "Capture comments, mask phones, generate dynamic VietQR checkout codes & automate reorders.",
    toolsVi: [
      "Unified Inbox hợp nhất tin nhắn & bình luận · Ẩn SĐT tự động chống đối thủ",
      "Đơn hàng + VietQR động chuẩn Napas + In phiếu K80 + Cảnh báo Telegram",
      "Phân khúc khách hàng RFM (VIP / Tiềm năng / Ngủ đông) & Care Queue dự báo",
      "Sales Playbook kịch bản chốt sale · Daily Sales Tasks · Voucher & Vòng Quay May Mắn",
    ],
    toolsEn: [
      "Unified Inbox with automatic phone masking against comment poaching",
      "Orders ledger with dynamic Napas VietQR, K80 print & Telegram alerts",
      "RFM Customer Segmentation & automated Care Queue reorder forecasting",
      "Sales Playbook, Daily Tasks, Loyalty Vouchers & Lucky Wheel Mini-Game",
    ],
  },
  {
    id: "b2b-operations",
    category: "crm",
    icon: Building2,
    code: "10",
    titleVi: "Quản Lý B2B, Xưởng Sản Xuất, Công Nợ & Nhân Sự",
    titleEn: "B2B Pipeline, Production Lots, Receivables & Shifts",
    summaryVi:
      "Đủ chiều sâu cho doanh nghiệp bán sỉ & chuỗi xưởng: Kanban B2B, báo giá, công nợ, hạn lô & ca trực KPI.",
    summaryEn:
      "Full wholesale & operations stack: B2B Kanban, quotations, receivables, lot expiry & shifts.",
    toolsVi: [
      "B2B Sales Kanban · B2B Quotation Builder (xuất báo giá sỉ PDF/Word)",
      "B2B Receivables quản lý công nợ phải thu & nhắc thanh toán tự động",
      "Batch Expiry Radar cảnh báo hạn lô sản xuất · Supply & Đơn định kỳ",
      "Quick Contract & Receipt (hợp đồng/biên nhận nhanh) · Shift Roster & KPI ca trực",
    ],
    toolsEn: [
      "B2B Sales Kanban & instant B2B Quotation Builder",
      "B2B Receivables tracking with automated payment reminders",
      "Batch Expiry Radar & Recurring Supply order schedules",
      "Quick Contract/Receipt builder & Shift Roster KPI tracker",
    ],
  },
  {
    id: "finance-analytics",
    category: "finance",
    icon: BarChart3,
    code: "11",
    titleVi: "Tài Chính P&L, Tính Giá Vốn COGS, ROAS & UTM",
    titleEn: "Mini P&L, COGS, ROAS Break-Even & UTM Attribution",
    summaryVi:
      "Nắm rõ lãi ròng thực tế trước khi chi tiền Ads: sổ quỹ thu chi, tính giá vốn COGS, hòa vốn ROAS & đo link UTM.",
    summaryEn:
      "Real unit economics before scaling ads: P&L ledger, COGS pricing, ROAS break-even & UTM tracking.",
    toolsVi: [
      "Mini P&L Ledger & Sổ Quỹ Thu Chi (Mini Cashbook) cập nhật tức thì",
      "COGS Pricing Calculator · Ecom Profit Simulator · ROAS Break-Even Calculator",
      "ROI Profit Analytics · UTM Campaign Tracker · Touchpoint QR/UTM điểm chạm",
      "Báo cáo Điều hành CEO xuất Word / Excel / PDF & Đồng bộ Google Sheets",
    ],
    toolsEn: [
      "Mini P&L Ledger & instant Mini Cashbook expense/revenue tracking",
      "COGS Pricing, E-Commerce Profit Simulator & ROAS Break-Even Calculator",
      "ROI Analytics, UTM Campaign Tracker & Offline Touchpoint QR/UTM",
      "Executive CEO Reports (Word/Excel/PDF) & Google Sheets sync",
    ],
  },
  {
    id: "executive-saas",
    category: "finance",
    icon: Tv,
    code: "12",
    titleVi: "War-Room TV, Quản Trị SaaS, White-Label & Bảo Mật",
    titleEn: "War-Room TV, SaaS Admin, White-Label & Security",
    summaryVi:
      "Màn hình điều hành thời gian thực cho xưởng/văn phòng, phân quyền RBAC, quản trị gói/credits & cài đặt PWA.",
    summaryEn:
      "Live TV War-Room, mobile operations view, Dual Auth RBAC, SaaS billing, White-Label & PWA.",
    toolsVi: [
      "War-Room TV Mode · Roaster Mobile View · Morning Action Radar đầu ngày",
      "Dual Auth (Google ID + Thành viên RBAC + 2FA) · SaaS CMS & Credits/Rate-Limit",
      "White-Label Brand Kit (đổi Logo, màu sắc, tên thương hiệu) & Affiliate CTV Portal",
      "Full Vault Backup/Restore · PWA cài App offline · Command Palette (Cmd+K) & Wiki",
    ],
    toolsEn: [
      "Live War-Room TV, Mobile Operations View & Morning Action Radar",
      "Dual Auth (Google ID + Member RBAC + 2FA) & SaaS Credits/CMS Admin",
      "White-Label Brand Kit & Affiliate/Reseller Commission Portal",
      "Full Vault Backup/Restore, Offline PWA, Command Palette (Cmd+K) & Wiki",
    ],
  },
];

const PUBLIC_PORTALS = [
  {
    param: "?approval=",
    nameVi: "Cổng Duyệt Bài Agency",
    nameEn: "Client Approval Portal",
    descVi: "Khách xem trước 6 kênh & bấm Duyệt/Góp ý không cần đăng nhập",
    descEn: "No-login client review & sign-off for multi-channel packs",
  },
  {
    param: "?order=1",
    nameVi: "Cổng Tự Đặt Hàng QR",
    nameEn: "Self-Order QR Portal",
    descVi: "Khách quét QR tại bàn/bao bì tự đặt hàng kèm mã VietQR động",
    descEn: "Instant QR checkout with dynamic VietQR bank transfer",
  },
  {
    param: "?track=1",
    nameVi: "Tra Cứu Đơn & Lô Hàng",
    nameEn: "Order & Lot Tracker",
    descVi: "Khách tự tra tiến độ sản xuất, mã lô & hành trình vận đơn",
    descEn: "Live batch traceability and shipping status lookup",
  },
  {
    param: "?catalog=1",
    nameVi: "Mini-Shop Link Bio",
    nameEn: "Link-Bio Mini Catalog",
    descVi: "Trang catalogue di động gắn TikTok/FB Bio gom trọn sản phẩm & link đặt hàng",
    descEn: "Mobile storefront bio-link page aggregating your full catalog and orders",
  },
  {
    param: "?calc=1",
    nameVi: "Máy Tính Lợi Nhuận B2B",
    nameEn: "B2B Profit Calculator",
    descVi: "Công cụ kéo Lead sỉ tự tính giá vốn & biên lợi nhuận quán",
    descEn: "Lead-magnet COGS & margin calculator for B2B buyers",
  },
  {
    param: "?quiz=1",
    nameVi: "Quiz Trải Nghiệm & Wiki",
    nameEn: "Taste Quiz & Wiki Docs",
    descVi: "Mini-app tư vấn chọn sản phẩm + Tài liệu hướng dẫn ?wiki=1",
    descEn: "Interactive product matcher + public Wiki (?wiki=1)",
  },
];

const PRICING_TIERS: PricingTier[] = [
  {
    id: "starter",
    code: "START",
    name: "Starter",
    audienceVi: "Chủ shop & Thương hiệu mới bắt đầu",
    audienceEn: "Solo founders & growing shops",
    monthlyVnd: 299_000,
    limitSummaryVi: "3 Fanpage · 30.000 Credits · Không Watermark",
    limitSummaryEn: "3 Pages · 30,000 Credits · No Watermark",
    featuresVi: [
      "Visual Workflow Canvas đa nhánh (tối đa 5 luồng + Credential Vault)",
      "Publish Hub 6 kênh + Auto-Plug bình luận 1 + Hàng đợi Giờ Vàng",
      "AI Content Engine (1→6) + URL/RSS Harvester + Voice Việt/Anh",
      "11 Studio Thiết kế & In tem K80 + CRM chốt đơn VietQR + Mini P&L",
    ],
    featuresEn: [
      "Visual Workflow Canvas (up to 5 flows + Credential Vault)",
      "6-Channel Publish Hub + Auto-Plug + Golden-Hour Queue",
      "AI Content Engine (1→6) + URL/RSS Harvester + Auto-Lang Voice",
      "11 Design & Print Studios + VietQR CRM + Mini P&L Ledger",
    ],
  },
  {
    id: "pro",
    code: "PRO",
    name: "Pro Growth",
    audienceVi: "Doanh nghiệp SME, Xưởng & Chuỗi bán lẻ",
    audienceEn: "SMEs, roasteries & multi-branch brands",
    monthlyVnd: 699_000,
    recommended: true,
    limitSummaryVi: "15 Fanpage · 100.000 Credits · Full B2B & White-Label",
    limitSummaryEn: "15 Pages · 100,000 Credits · Full B2B & White-Label",
    featuresVi: [
      "Không giới hạn Workflow Canvas đa nhánh IF/Merge + Execution Retry",
      "Full Publish Hub + Evergreen Auto-Repost + Bản đồ nhiệt Giờ Vàng & Viral",
      "6 Cổng Công Khai (?approval, ?order, ?track, ?catalog, ?calc, ?quiz)",
      "Full B2B Kanban, Công nợ, Hạn lô, War-Room TV, Báo cáo CEO & 5 User",
    ],
    featuresEn: [
      "Unlimited multi-branch Workflow Canvas + Server Execution Retry",
      "Full Publish Hub + Evergreen Repost + Best-Time Heatmap & Viral Recycler",
      "All 6 Public Portals (Approvals, Self-Order, Tracker, Bio Shop, Calc)",
      "Full B2B Kanban, Receivables, War-Room TV, CEO Exports & 5 seats",
    ],
  },
  {
    id: "agency",
    code: "AGENCY",
    name: "Agency & Enterprise",
    audienceVi: "Agency đa khách hàng & Đối tác White-Label",
    audienceEn: "Agencies & White-Label software resellers",
    monthlyVnd: 1_990_000,
    limitSummaryVi: "Không giới hạn Page · 200.000 Credits · Quyền bán lại",
    limitSummaryEn: "Unlimited Pages · 200,000 Credits · Full Reseller Rights",
    featuresVi: [
      "Toàn bộ 12 phân hệ & 70+ tính năng Pro Growth không giới hạn số kênh",
      "Cổng Duyệt Khách Hàng đa thương hiệu mang Logo & Domain riêng",
      "Admin SaaS CMS cấp gói, duyệt dùng thử, cấp Credits & Affiliate 30%",
      "Đào tạo 1-1 đội ngũ, cài đặt Webhook riêng & hỗ trợ kỹ thuật ưu tiên",
    ],
    featuresEn: [
      "All 12 functional suites & 70+ tools with unlimited channels & workflows",
      "Multi-brand Client Approval Portal under your custom Logo & Domain",
      "SaaS Admin CMS for licensing, trial approvals, credits & 30% Affiliate",
      "Dedicated onboarding, custom webhooks & priority engineering support",
    ],
  },
];

const COMPARISON_ROWS = [
  {
    featureVi: "Workflow đa nhánh IF/Merge, Retry Log & Credential Vault",
    featureEn: "Multi-branch IF/Merge Canvas, Retry Log & Credential Vault",
    competitors: "Phần mềm Automation rời (~1,2tr/tháng)",
    socialFlow: "Tích hợp sẵn (Drag & Drop X/Y)",
  },
  {
    featureVi: "Đăng 6 kênh, Auto-Plug, Evergreen, Giờ Vàng & Cổng Duyệt",
    featureEn: "6-Channel Publish, Auto-Plug, Heatmap & Client Approvals",
    competitors: "Công cụ lên lịch đăng đa kênh (~1,5tr/tháng)",
    socialFlow: "Tích hợp sẵn + Link ?approval=",
  },
  {
    featureVi: "URL/RSS Harvester → 1→6 Content, Voice Việt/Anh & Video AI",
    featureEn: "URL/RSS Harvester → 1→6 Assets, VN/EN Voice & Video Studio",
    competitors: "Công cụ AI viết bài, Voice & Video (~1,8tr/tháng)",
    socialFlow: "1 chạm + Song ngữ tự phát hiện",
  },
  {
    featureVi: "11 Studio Thiết kế (Carousel, Watermark, Menu, Tem K80)",
    featureEn: "11 Design & Print Studios (Carousel, Watermark, Menu, K80)",
    competitors: "Phần mềm thiết kế ảnh & in tem (~800k/tháng)",
    socialFlow: "11 studio dựng sẵn nội bộ",
  },
  {
    featureVi: "CRM Inbox Ẩn SĐT, VietQR, B2B Công nợ, Mini P&L & 6 Cổng QR",
    featureEn: "CRM Phone-Mask, VietQR, B2B Receivables, P&L & 6 Public Portals",
    competitors: "Phần mềm Inbox, quản lý đơn & Bio Link (~2,2tr/th)",
    socialFlow: "Đồng bộ 1 dữ liệu + 0đ phí giao dịch",
  },
];

const HERO_ENGINE_PREVIEWS = [
  {
    id: "flow",
    labelVi: "1. Flow Canvas",
    labelEn: "1. Flow Canvas",
    titleVi: "Kéo thả Node X/Y · Rẽ nhánh IF TRUE/FALSE · Credential Vault",
    titleEn: "Freeform X/Y Nodes · IF TRUE/FALSE Branches · Credential Vault",
    metric: "Retry Log + Vault",
    steps: [
      { stage: "Trigger", detail: "Bắt bình luận hỏi giá / Webhook SePay / RSS sáng" },
      { stage: "IF / Merge", detail: "TRUE (có SĐT) → VietQR · FALSE → AI Inbox tư vấn" },
      { stage: "Vault & Log", detail: "Gọi Credential Vault · Ghi lịch sử HTTP + Retry 1 chạm" },
    ],
  },
  {
    id: "publish",
    labelVi: "2. Publish Hub",
    labelEn: "2. Publish Hub",
    titleVi: "6 Kênh + Auto-Plug + Link Duyệt Khách Hàng (?approval=)",
    titleEn: "6 Channels + Auto-Plug + No-Login Client Portal",
    metric: "6 kênh + Heatmap",
    steps: [
      { stage: "6 Kênh", detail: "Soạn 1 lần → biến thể chuẩn Facebook, TikTok, IG, Zalo, Shorts" },
      { stage: "Approval", detail: "Xuất link ?approval= khách xem trước & duyệt không cần login" },
      { stage: "Viral Loop", detail: "Bản đồ nhiệt Giờ Vàng GMT+7 + Tái chế bài Top Viral" },
    ],
  },
  {
    id: "content",
    labelVi: "3. AI & RSS 1→6",
    labelEn: "3. AI & RSS 1→6",
    titleVi: "URL / RSS / YouTube Harvester → 6 Tài sản + Voice Việt/Anh",
    titleEn: "URL/RSS Harvester → 6 Assets + Auto-Lang VN/EN Voice",
    metric: "1 URL → 6 bài",
    steps: [
      { stage: "Harvester", detail: "Dán link báo/RSS/YouTube → AI bóc ý chính trong 3 giây" },
      { stage: "1 → 6 Assets", detail: "Bài FB, TikTok 30s, Carousel 5 slide, Thread, Zalo, Email" },
      { stage: "Voice & Video", detail: "Đọc song ngữ Việt/Anh tự nhận diện + Video Studio 6 chế độ" },
    ],
  },
  {
    id: "toolkit",
    labelVi: "4. CRM & 11 Studio",
    labelEn: "4. CRM & 11 Tools",
    titleVi: "CRM VietQR + 11 Studio Thiết Kế/In K80 + 6 Cổng Công Khai",
    titleEn: "VietQR CRM + 11 Design/Print Studios + 6 Public Portals",
    metric: "70+ tính năng thật",
    steps: [
      { stage: "11 Studio", detail: "Carousel, Watermark, Crop 4 tỷ lệ, Menu, Lookbook, Tem K80" },
      { stage: "CRM & B2B", detail: "Ẩn SĐT, VietQR động, B2B Kanban, Công nợ, Mini P&L, COGS" },
      { stage: "6 Portals", detail: "?order=1 · ?track=1 · ?catalog=1 · ?calc=1 · ?quiz=1 · ?approval=" },
    ],
  },
] as const;

const FAQ_ITEMS = [
  {
    qVi: "SocialFlow có thật sự thay thế được các nhóm phần mềm rời rạc không?",
    aVi: "Có. SocialFlow tích hợp sẵn 12 phân hệ với hơn 70 tính năng thực chiến trong một giao diện duy nhất: Workflow Canvas X/Y đa nhánh IF/Merge + Credential Vault + Server Retry Log, Publish Hub 6 kênh kèm Cổng Duyệt Khách Hàng (?approval=), Trạm URL/RSS → AI Content Engine 1→6, 11 studio thiết kế/in tem K80 và trọn bộ CRM VietQR + B2B + P&L.",
    qEn: "Does SocialFlow genuinely unify automation, publishing, AI content, design & CRM?",
    aEn: "Yes. All 12 suites and 70+ live features run inside one workspace: freeform Workflow Canvas with IF/Merge & Vault, 6-channel Publish Hub with no-login Client Approvals, URL/RSS AI Content Engine, 11 design/print studios, and VietQR CRM + B2B ERP.",
  },
  {
    qVi: "Khách hàng Agency duyệt bài có phải tạo tài khoản hay cài app không?",
    aVi: "Không cần. Từ Publish Hub bạn chỉ cần bấm 'Tạo Link Duyệt Khách Hàng' để nhận đường dẫn công khai (?approval=...). Khách mở trên điện thoại/máy tính xem trước đúng bố cục từng nền tảng, nhập góp ý hoặc bấm Duyệt ngay lập tức.",
    qEn: "Do agency clients need an account to review and approve scheduled posts?",
    aEn: "No. Publish Hub generates a secure no-login ?approval= link where clients preview every channel card and click Approve or Request Changes from any browser.",
  },
  {
    qVi: "Tính năng đọc giọng AI song ngữ Việt–Anh hoạt động thế nào?",
    aVi: "Hệ thống tự động tách từng câu/đoạn tiếng Việt và tiếng Anh trong cùng một kịch bản, tự chọn giọng đọc bản địa chuẩn Việt và chuẩn Anh tương ứng rồi ghép mượt thành audio MP3/WAV tải về hoặc lồng thẳng vào Video AI Studio.",
    qEn: "How does automatic Vietnamese–English voice detection work?",
    aEn: "The engine detects Vietnamese and English segments automatically per sentence and synthesizes native cloud voices seamlessly for article narration or video dubbing.",
  },
  {
    qVi: "Dữ liệu kinh doanh, Credential Vault và danh sách khách hàng có an toàn không?",
    aVi: "Toàn bộ dữ liệu tài khoản được tách biệt theo chủ sở hữu trên hạ tầng đám mây Firebase, hỗ trợ xác thực 2FA, phân quyền RBAC, bảo vệ URL webhook công khai chống truy cập nội bộ và sao lưu toàn bộ Vault Backup 1 chạm.",
    qEn: "How are business records and credentials protected?",
    aEn: "Workspace records are owner-isolated on cloud Firestore with 2FA, RBAC permissions, public-HTTPS webhook validation, and 1-click encrypted Vault backups.",
  },
];

const SAAS_BANK_CONFIG = {
  bankId: "MB",
  bankName: "MB Bank (Quân Đội)",
  accountNo: "0932070363",
  accountName: "SOCIALFLOW OFFICIAL",
};

function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(Math.round(amount))}đ`;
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
  const [activePreviewId, setActivePreviewId] =
    useState<(typeof HERO_ENGINE_PREVIEWS)[number]["id"]>("flow");
  const [moduleFilter, setModuleFilter] = useState<ModuleCategory>("all");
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
        ? ECOSYSTEM_MODULES
        : ECOSYSTEM_MODULES.filter((m) => m.category === moduleFilter),
    [moduleFilter],
  );

  const activePreview =
    HERO_ENGINE_PREVIEWS.find((p) => p.id === activePreviewId) ?? HERO_ENGINE_PREVIEWS[0];

  const roiCalc = useMemo(() => {
    const staffHoursSavedMonthly = calcPages * 14 + calcStaff * 20;
    const laborSavedVnd = staffHoursSavedMonthly * 65_000;
    const adsSavedVnd = Math.round(calcAdsMillion * 1_000_000 * 0.28);
    const saasReplacedVnd = 6_800_000;
    const totalMonthlySavedVnd = laborSavedVnd + adsSavedVnd + saasReplacedVnd;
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
      saasReplacedVnd,
      totalMonthlySavedVnd,
      totalYearlySavedVnd,
      paybackDays,
      roiMultiple,
    };
  }, [calcPages, calcStaff, calcAdsMillion]);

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
          : "Please enter a valid 9–11 digit phone number.",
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
      {/* 1. STRICT 3-ZONE EXECUTIVE TOP BAR WITH BESPOKE LOGO AVATAR (h-14) */}
      <header className="sticky top-0 z-40 h-14 bg-[#090D16]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Logo Avatar + Single-line Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            <img
              src={brandAvatarImg}
              alt="SocialFlow Logo"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-lg object-cover ring-1 ring-white/15 shrink-0"
            />
            <span>SocialFlow</span>
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
            {[
              { href: "#engines", vi: "3 Lõi Công Nghệ", en: "Core Engines" },
              { href: "#ecosystem", vi: "70+ Tính năng", en: "70+ Features" },
              { href: "#portals", vi: "6 Cổng QR", en: "6 Portals" },
              { href: "#roi", vi: "So sánh & ROI", en: "Compare & ROI" },
              { href: "#pricing", vi: "Bảng giá", en: "Pricing" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {lang === "vi" ? item.vi : item.en}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            {isSignedIn && onBackToApp ? (
              <button
                type="button"
                onClick={onBackToApp}
                className="min-h-[36px] px-4 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{lang === "vi" ? "Vào ứng dụng" : "Open App"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="min-h-[36px] px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{lang === "vi" ? "Đăng nhập" : "Sign In"}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. HIGH-DENSITY EXECUTIVE DARK HERO */}
      <section id="top" className="bg-[#090D16] text-white pt-6 pb-8 sm:pt-9 sm:pb-10 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 7 cols */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-xs font-medium text-amber-400 tracking-wide">
                  <img
                    src={brandAvatarImg}
                    alt="SocialFlow Brand Emblem"
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded object-cover ring-1 ring-white/20 shrink-0"
                  />
                  <span>
                    {lang === "vi"
                      ? "Workflow Canvas Đa Nhánh · Publish Hub & Cổng Duyệt · AI 1→6 + RSS · 11 Studio Thiết Kế · CRM VietQR"
                      : "Visual Workflow Canvas · Publish Hub & Client Portal · AI Content + RSS · 11 Design Studios · VietQR CRM"}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.12] text-white [text-wrap:balance]">
                  {lang === "vi"
                    ? "Một hệ điều hành duy nhất thay trọn bộ 6 phần mềm Marketing, Tự động hóa & Bán hàng."
                    : "One unified operating system replacing 6 separate automation, publishing, design & CRM tools."}
                </h1>

                <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-2xl">
                  {lang === "vi"
                    ? "Hợp nhất 12 phân hệ với hơn 70 tính năng vận hành thật: Kéo thả luồng Workflow Canvas (IF/Merge/Vault), đăng đa kênh Publish Hub + Link duyệt bài khách hàng, bóc tin URL/RSS thành 6 định dạng kèm giọng đọc Việt–Anh, 11 studio thiết kế & in tem K80, đến chốt đơn VietQR, công nợ B2B và sổ lãi P&L."
                    : "12 functional suites and 70+ live tools in one workspace: freeform Workflow Canvas, 6-channel Publish Hub with no-login client approvals, URL/RSS AI atomization, 11 graphic/print studios, VietQR CRM, B2B ERP & live P&L."}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onStartFreeTrial("Dùng thử 14 ngày Full 70+ tính năng")}
                    className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <span>
                      {lang === "vi" ? "Dùng thử miễn phí 14 ngày" : "Start 14-Day Free Trial"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#ecosystem"
                    className="min-h-[44px] px-4 py-2.5 text-sm font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <span>{lang === "vi" ? "Xem đủ 12 phân hệ & 70+ tính năng" : "Explore All 70+ Features"}</span>
                  </a>
                  {onOpenWiki && (
                    <button
                      type="button"
                      onClick={onOpenWiki}
                      className="min-h-[44px] px-3 text-xs font-medium text-slate-400 hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap"
                    >
                      {lang === "vi" ? "Tài liệu Wiki" : "Wiki Guide"}
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                  <span>Không cần thẻ tín dụng</span>
                  <span aria-hidden="true">·</span>
                  <span>Tặng 40 Credits dùng thử + 6 Cổng công khai</span>
                  <span aria-hidden="true">·</span>
                  <span>Hỗ trợ cài đặt 1-1 qua Zalo / VietQR</span>
                </div>
              </div>
            </div>

            {/* Right 5 cols: Editorial Photo + Interactive 4-Engine Preview Deck */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-[#111827] border border-white/10 rounded-xl overflow-hidden">
              <div className="relative h-36 sm:h-40 w-full bg-slate-900 overflow-hidden">
                <img
                  src={heroAutomationImg}
                  alt="Không gian điều hành tự động hóa SocialFlow"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-[#111827]/40 to-transparent" />
                <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-white">Bản xem nhanh 4 cụm lõi vận hành</span>
                  <span className="font-mono text-amber-400 tabular-nums">{activePreview.metric}</span>
                </div>
              </div>

              <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-white/5 rounded-lg">
                  {HERO_ENGINE_PREVIEWS.map((tab) => {
                    const active = tab.id === activePreview.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePreviewId(tab.id)}
                        className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap truncate ${
                          active
                            ? "bg-blue-600 text-white"
                            : "text-slate-300 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        {lang === "vi" ? tab.labelVi : tab.labelEn}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-white">
                    {lang === "vi" ? activePreview.titleVi : activePreview.titleEn}
                  </div>
                  <div className="divide-y divide-white/10 border border-white/10 rounded-lg bg-[#090D16]/70">
                    {activePreview.steps.map((s) => (
                      <div key={s.stage} className="px-3 py-1.5 flex items-start gap-2.5 text-xs">
                        <span className="font-mono text-[11px] font-semibold text-blue-400 w-16 shrink-0">
                          {s.stage}
                        </span>
                        <span className="text-slate-300 leading-snug">{s.detail}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Compact 4-Column Quantitative Proof Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-white/10">
            {[
              {
                num: "70+",
                labelVi: "Tính năng & Tiện ích thực chiến",
                labelEn: "Live features & utilities",
              },
              {
                num: "1 → 6",
                labelVi: "URL/RSS → 6 tài sản + Voice AI",
                labelEn: "URL/RSS → 6 assets + Voice AI",
              },
              {
                num: "6 Cổng",
                labelVi: "Link công khai không cần Login",
                labelEn: "No-login public portals",
              },
              {
                num: "-68%",
                labelVi: "Thời gian trực page & lên đơn",
                labelEn: "Less daily operations time",
              },
            ].map((stat) => (
              <div key={stat.num} className="px-3.5 py-2 rounded-lg bg-white/[0.03] border border-white/10">
                <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-white">
                  {stat.num}
                </div>
                <div className="text-xs text-slate-400">
                  {lang === "vi" ? stat.labelVi : stat.labelEn}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ASYMMETRIC 3-ENGINE FLAGSHIP BENTO */}
      <section id="engines" className="py-7 sm:py-10 bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-blue-700">
                {lang === "vi" ? "Kiến trúc 3 lõi tăng trưởng thế hệ mới" : "Three Flagship Growth Engines"}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
                {lang === "vi"
                  ? "Visual Workflow Canvas + Publish Hub 6 Kênh + Trạm AI Content & RSS trong cùng một màn hình."
                  : "Visual Workflow Canvas + 6-Channel Publish Hub + AI Content & RSS inside one workspace."}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md">
              {lang === "vi"
                ? "Không phải ghép nối rời rạc bằng API thủ công — bài sinh từ RSS tự đi qua luồng duyệt khách hàng, đăng đa kênh và kéo thẳng đơn về CRM."
                : "No brittle glue code—content flows from RSS harvest to client sign-off, multi-channel publishing, and VietQR checkout."}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Engine 1: Visual Workflow Canvas */}
            <div className="lg:col-span-7 bg-[#0D1320] text-white rounded-xl border border-slate-800 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-amber-400 inline-flex items-center gap-1.5">
                    <Workflow className="w-4 h-4" />
                    <span>01. Visual Workflow Canvas</span>
                  </span>
                  <span className="font-mono">Drag & Drop X/Y · IF/Merge · Retry · Vault</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold leading-snug">
                  Tự kéo thả luồng đa nhánh IF/Switch/Merge, ghi lịch sử Server & lưu tập trung Credential Vault.
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Phân luồng tức thì: bình luận có SĐT → nhánh TRUE tự ẩn số, tạo đơn VietQR & báo Telegram; bình luận hỏi chung → nhánh FALSE gọi AI tư vấn rồi hội tụ ở nút Merge. Lỗi mạng tự retry 2–3 lần.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10">
                {[
                  { step: "Canvas X/Y", desc: "Kéo thả tự do & Bezier" },
                  { step: "IF / Merge", desc: "Rẽ nhánh TRUE / FALSE" },
                  { step: "Retry Log", desc: "Lịch sử HTTP & chạy lại" },
                  { step: "Cred Vault", desc: "Két Meta, Zalo, Telegram" },
                ].map((node) => (
                  <div key={node.step} className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                    <div className="text-[11px] font-mono font-semibold text-blue-400">{node.step}</div>
                    <div className="text-xs text-slate-200 mt-0.5 leading-snug">{node.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Engine 2: AI Content Engine + URL/RSS Harvester */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between">
              <div className="relative h-32 w-full bg-slate-900">
                <img
                  src={bentoStudioImg}
                  alt="AI Content Engine và Phòng Thu Voice Việt Anh"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                <div className="absolute bottom-2.5 left-4 right-4 text-xs font-semibold text-white">
                  02. Trạm URL / RSS → AI Content Engine (1→6) & Voice Việt–Anh
                </div>
              </div>
              <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Dán link báo, RSS ngành hàng hoặc YouTube → AI bóc ý chính thành 6 tài sản đồng bộ, tự nhận diện tiếng Việt/Anh theo từng câu để đọc lồng tiếng & đẩy vào Video Studio 6 chế độ.
                </p>
                <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-100 text-[11px] font-medium text-slate-700">
                  <div className="p-1.5 rounded bg-slate-50 text-center">URL / RSS Feed</div>
                  <div className="p-1.5 rounded bg-slate-50 text-center">6 Định Dạng</div>
                  <div className="p-1.5 rounded bg-slate-50 text-center">Voice VN / EN</div>
                </div>
              </div>
            </div>

            {/* Engine 3: Publish Hub + Agency Approval Portal + Best-Time Viral Loop */}
            <div className="lg:col-span-12 bg-white rounded-xl border border-slate-200 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-5 space-y-1.5">
                <div className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
                  <Share2 className="w-4 h-4" />
                  <span>03. Publish Hub · Cổng Duyệt Agency · Giờ Vàng & Tái Chế Viral</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-950 leading-snug">
                  Đăng 6 kênh, thả link bình luận đầu tiên, gửi khách duyệt không cần đăng nhập & tái chế bài thắng lớn.
                </h3>
              </div>
              <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span>Link Duyệt ?approval=</span>
                  </div>
                  <p className="text-slate-600 leading-snug">
                    Khách hàng/Sếp mở link xem trước 6 kênh, duyệt hoặc góp ý ngay không cần tạo tài khoản.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Auto-Plug & Heatmap</span>
                  </div>
                  <p className="text-slate-600 leading-snug">
                    Thả link VietQR ở bình luận 1 sau +3m + Bản đồ nhiệt GMT+7 tự chọn 4 khung giờ tốt nhất.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Repeat className="w-3.5 h-3.5 text-amber-600" />
                    <span>Evergreen & Viral Remix</span>
                  </div>
                  <p className="text-slate-600 leading-snug">
                    Tự tái đăng sau 7/14/30 ngày và Remix 1 chạm các bài đạt lượt tiếp cận cao nhất tuần.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. COMPLETE 12-GROUP / 70+ FEATURES ECOSYSTEM & UTILITIES DIRECTORY */}
      <section id="ecosystem" className="py-7 sm:py-10 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-blue-700">
                {lang === "vi"
                  ? "Bản đồ đầy đủ 12 phân hệ & 70+ tính năng vận hành thật"
                  : "Complete 12-Suite Directory · 70+ Live Features"}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                {lang === "vi"
                  ? "Mọi tính năng & tiện ích đã dựng sẵn — sẵn sàng bật chạy ngay"
                  : "Every built-in feature & utility—ready to run on day one"}
              </h2>
            </div>

            {/* Interactive Category Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              {[
                { id: "all", vi: "Tất cả (12)", en: "All (12)" },
                { id: "automation", vi: "Luồng & 24/7", en: "Flows & Ops" },
                { id: "publish", vi: "Publish & Duyệt", en: "Publish" },
                { id: "ai", vi: "AI, RSS & Voice", en: "AI & Voice" },
                { id: "design", vi: "11 Studio Ảnh/In", en: "11 Studios" },
                { id: "crm", vi: "CRM & B2B", en: "CRM & B2B" },
                { id: "finance", vi: "Tài chính & Admin", en: "Finance" },
              ].map((tab) => {
                const active = moduleFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setModuleFilter(tab.id as ModuleCategory)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? "bg-white text-slate-950 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {lang === "vi" ? tab.vi : tab.en}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredModules.map((mod) => {
              const Icon = mod.icon;
              const tools = lang === "vi" ? mod.toolsVi : mod.toolsEn;
              return (
                <div
                  key={mod.id}
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 flex flex-col justify-between gap-2.5 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-blue-700">{mod.code}</span>
                      <Icon className="w-4 h-4 text-slate-700" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-950 leading-snug">
                      {lang === "vi" ? mod.titleVi : mod.titleEn}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {lang === "vi" ? mod.summaryVi : mod.summaryEn}
                    </p>
                    <ul className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-700">
                      {tools.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-snug">
                          <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. COMPACT 6 PUBLIC PORTALS STRIP (Built-in Shareable Client & Buyer Mini-Apps) */}
      <section id="portals" className="py-6 sm:py-8 bg-[#0D1320] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-amber-400">
                6 Cổng Công Khai Tích Hợp Sẵn (Không cần đăng nhập)
              </div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                Gửi thẳng link cho Khách hàng, Đại lý B2B & Sếp — thay thế trang Bio Link, Form đặt hàng & Công cụ duyệt bài rời
              </h2>
            </div>
            <span className="text-xs text-slate-400 font-mono">Zero extra hosting cost</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {PUBLIC_PORTALS.map((portal) => (
              <div
                key={portal.param}
                className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 flex flex-col justify-between gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">
                    {lang === "vi" ? portal.nameVi : portal.nameEn}
                  </span>
                  <span className="font-mono text-[11px] text-blue-400">{portal.param}</span>
                </div>
                <p className="text-xs text-slate-300 leading-snug">
                  {lang === "vi" ? portal.descVi : portal.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. COMBINED STACK COMPARISON + LIVE ROI CALCULATOR */}
      <section id="roi" className="py-7 sm:py-10 bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left 7 cols: Stack Consolidation Comparison */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-blue-700">
                {lang === "vi" ? "Tối ưu chi phí công cụ hàng tháng" : "SaaS Stack Consolidation"}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950">
                {lang === "vi"
                  ? "Thay thế 7,5 triệu/tháng phần mềm rời rạc bằng 1 nền tảng duy nhất"
                  : "Replace $300+/mo of disconnected SaaS subscriptions with 1 platform"}
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Hạng mục vận hành</th>
                    <th className="py-2 px-3 font-semibold">Mua rời các tool</th>
                    <th className="py-2 pl-3 font-semibold text-blue-700">SocialFlow</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COMPARISON_ROWS.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-3 font-medium text-slate-900">
                        {lang === "vi" ? row.featureVi : row.featureEn}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">{row.competitors}</td>
                      <td className="py-2.5 pl-3 font-semibold text-emerald-700">{row.socialFlow}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-600">
                Tổng chi phí mua rời trung bình:{" "}
                <strong className="font-mono text-slate-900">~7.500.000đ/tháng</strong>
              </span>
              <span className="font-semibold text-blue-700 font-mono">
                SocialFlow Pro: chỉ 559.000đ/tháng (khi trả năm)
              </span>
            </div>
          </div>

          {/* Right 5 cols: Live Interactive ROI Calculator */}
          <div className="lg:col-span-5 bg-[#090D16] text-white rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-amber-400">
                Ước tính ROI hoàn vốn theo quy mô của bạn
              </div>
              <h3 className="text-lg font-bold">Kéo thanh trượt để tính tiền tiết kiệm mỗi tháng</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-300">Số Fanpage / Kênh đang quản lý</span>
                  <span className="font-mono font-bold text-white tabular-nums">{calcPages} kênh</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={30}
                  value={calcPages}
                  onChange={(e) => setCalcPages(Number(e.target.value))}
                  aria-label="Số Fanpage đang quản lý"
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-300">Nhân sự Content / Thiết kế / Trực page</span>
                  <span className="font-mono font-bold text-white tabular-nums">{calcStaff} người</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={15}
                  value={calcStaff}
                  onChange={(e) => setCalcStaff(Number(e.target.value))}
                  aria-label="Số nhân sự Marketing"
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-300">Ngân sách Ads & Chi phí tool mỗi tháng</span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    {calcAdsMillion} triệu đ
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={2}
                  value={calcAdsMillion}
                  onChange={(e) => setCalcAdsMillion(Number(e.target.value))}
                  aria-label="Ngân sách quảng cáo tháng"
                  className="w-full accent-blue-500"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-slate-300">Tổng tiết kiệm dự kiến / tháng</span>
                <span className="text-xl font-bold font-mono tabular-nums text-emerald-400">
                  {formatVnd(roiCalc.totalMonthlySavedVnd)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-[11px]">
                <div>
                  <div className="text-slate-400">Giờ công tiết kiệm</div>
                  <div className="font-mono font-bold text-white tabular-nums">
                    {roiCalc.staffHoursSavedMonthly}h/th
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Hoàn vốn sau</div>
                  <div className="font-mono font-bold text-amber-400 tabular-nums">
                    ~{roiCalc.paybackDays} ngày
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Hiệu suất ROI</div>
                  <div className="font-mono font-bold text-emerald-400 tabular-nums">
                    {roiCalc.roiMultiple}x
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. COMPACT 3-TIER PRICING + QUOTA MATRIX */}
      <section id="pricing" className="py-7 sm:py-10 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-blue-700">
                {lang === "vi" ? "Bảng giá minh bạch · Thanh toán VietQR kích hoạt ngay" : "Transparent Pricing"}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                {lang === "vi" ? "Chọn gói phù hợp quy mô doanh nghiệp" : "Plans tailored to your scale"}
              </h2>
            </div>

            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  billingCycle === "monthly" ? "bg-white text-slate-950 shadow-sm" : "text-slate-600"
                }`}
              >
                Trả theo tháng
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  billingCycle === "annual" ? "bg-white text-slate-950 shadow-sm" : "text-slate-600"
                }`}
              >
                Trả theo năm (-20%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
            {PRICING_TIERS.map((tier) => {
              const { monthly, totalDue } = getTierDisplayPrice(tier);
              const features = lang === "vi" ? tier.featuresVi : tier.featuresEn;
              return (
                <div
                  key={tier.id}
                  className={`rounded-xl p-5 flex flex-col justify-between gap-4 border ${
                    tier.recommended
                      ? "bg-[#090D16] text-white border-blue-500/70"
                      : "bg-white text-slate-900 border-slate-200"
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold">{tier.name}</h3>
                        <p className={`text-xs mt-0.5 ${tier.recommended ? "text-slate-400" : "text-slate-500"}`}>
                          {lang === "vi" ? tier.audienceVi : tier.audienceEn}
                        </p>
                      </div>
                      {tier.recommended && (
                        <span className="text-[11px] font-semibold text-amber-400 whitespace-nowrap">
                          Khuyên dùng
                        </span>
                      )}
                    </div>

                    <div className="pb-3 border-b border-current/10">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-bold font-mono tabular-nums">{formatVnd(monthly)}</span>
                        <span className={`text-xs ${tier.recommended ? "text-slate-400" : "text-slate-500"}`}>
                          /tháng
                        </span>
                      </div>
                      <div className={`text-[11px] mt-1 font-mono tabular-nums ${tier.recommended ? "text-slate-400" : "text-slate-500"}`}>
                        {billingCycle === "annual"
                          ? `Thanh toán năm: ${formatVnd(totalDue)}`
                          : "Gia hạn linh hoạt từng tháng"}
                      </div>
                    </div>

                    <ul className="space-y-2 text-xs">
                      {features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-snug">
                          <Check
                            className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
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
                    className={`w-full min-h-[42px] px-4 text-xs sm:text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors ${
                      tier.recommended
                        ? "bg-blue-600 hover:bg-blue-500 text-white"
                        : "bg-slate-900 hover:bg-slate-800 text-white"
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Đăng ký {tier.name} qua VietQR</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Inline Credit & Limit Table */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 text-xs">
              <span className="font-bold text-slate-900">
                Hạn mức Credits & Tác vụ ngày (Tự động reset 00:00 GMT+7)
              </span>
              <span className="font-mono text-slate-500">
                1 Kịch bản/Voice = 1 credit · 1 Ảnh AI = 2 credits · 1 Video = 5 credits
              </span>
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-y border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Hạng mục</th>
                  <th className="py-2 px-3 font-semibold">Dùng thử</th>
                  <th className="py-2 px-3 font-semibold">Starter</th>
                  <th className="py-2 px-3 font-semibold text-blue-700">Pro Growth</th>
                  <th className="py-2 pl-3 font-semibold">Agency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 text-slate-700">
                <tr>
                  <td className="py-2 pr-3 font-medium text-slate-900">Credits khởi tạo</td>
                  <td className="py-2 px-3 font-mono tabular-nums">40</td>
                  <td className="py-2 px-3 font-mono tabular-nums">30.000</td>
                  <td className="py-2 px-3 font-mono tabular-nums font-semibold text-blue-700">100.000</td>
                  <td className="py-2 pl-3 font-mono tabular-nums font-semibold">200.000</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-slate-900">Video AI / Voice AI ngày</td>
                  <td className="py-2 px-3 font-mono tabular-nums">2 video · 3 voice</td>
                  <td className="py-2 px-3 font-mono tabular-nums">60 video · 60 voice</td>
                  <td className="py-2 px-3 font-mono tabular-nums font-semibold text-blue-700">90 video · 80 voice</td>
                  <td className="py-2 pl-3 font-mono tabular-nums font-semibold">120 video · 100 voice</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-slate-900">Workflow Canvas, 6 Cổng & Watermark</td>
                  <td className="py-2 px-3 text-amber-700">Demo + Watermark</td>
                  <td className="py-2 px-3 text-emerald-700">Sạch không Watermark</td>
                  <td className="py-2 px-3 text-emerald-700 font-semibold">Full Flow Canvas + 6 Cổng + White-Label</td>
                  <td className="py-2 pl-3 text-emerald-700 font-semibold">Full + SaaS CMS + Bán lại</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 8. SIDE-BY-SIDE CASE STUDY (WITH BRAND AVATAR) + COMPACT FAQ */}
      <section className="py-7 sm:py-10 bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 5 cols: ROAR COFFEE Case Study */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="text-xs font-semibold text-amber-700">
              Case Study triển khai thực tế · ROAR COFFEE®
            </div>
            <blockquote className="text-sm sm:text-[15px] font-semibold text-slate-950 leading-relaxed">
              “Trước đây đội ngũ mất hơn 3 tiếng mỗi ngày để đăng bài 5 Fanpage, làm bảng giá sỉ, in tem lô rang và chốt đơn rời rạc. Từ khi chuyển trọn bộ lên SocialFlow, lịch Publish Hub, luồng tự động chốt VietQR, 6 cổng QR khách tự đặt và báo cáo CEO đều chạy mượt chỉ trong 1 chạm.”
            </blockquote>
            <div className="flex items-center gap-3 pt-1">
              <img
                src={founderRoarImg}
                alt="Đại diện Ban điều hành ROAR COFFEE"
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-full object-cover ring-2 ring-slate-200 shrink-0"
              />
              <div className="text-xs">
                <div className="font-bold text-slate-900">Ban Điều Hành · ROAR COFFEE®</div>
                <div className="text-slate-500">roarcoffee.vn · Xưởng rang & Phân phối sỉ lẻ toàn quốc</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50">
                <div className="text-base font-bold font-mono tabular-nums text-emerald-700">-68%</div>
                <div className="text-[11px] text-slate-500">Giờ trực page</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50">
                <div className="text-base font-bold font-mono tabular-nums text-blue-700">100%</div>
                <div className="text-[11px] text-slate-500">Đơn VietQR & lô</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50">
                <div className="text-base font-bold font-mono tabular-nums text-amber-700">6 Tool</div>
                <div className="text-[11px] text-slate-500">Gộp về 1 App</div>
              </div>
            </div>
          </div>

          {/* Right 7 cols: Compact FAQ */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 pb-2 border-b border-slate-100">
              {lang === "vi" ? "Câu hỏi thường gặp" : "Frequently Asked Questions"}
            </h2>
            <div className="divide-y divide-slate-100">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx} className="py-2.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full min-h-[36px] flex items-center justify-between gap-3 text-left"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-slate-900">
                        {lang === "vi" ? item.qVi : item.qEn}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed pr-4">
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

      {/* 9. COMPACT DARK PARTNER / WHITE-LABEL CONVERSION BAND */}
      <section id="partner" className="py-7 sm:py-10 bg-[#090D16] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-3">
            <div className="text-xs font-semibold text-amber-400">
              Chương trình Đối tác Agency & White-Label
            </div>
            <h2 className="text-xl sm:text-3xl font-bold tracking-tight leading-snug [text-wrap:balance]">
              Nhận hoa hồng 25–30% trọn đời hoặc triển khai trọn bộ 12 phân hệ & 70+ tính năng dưới thương hiệu riêng.
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Dành cho Agency Marketing, công ty phần mềm, chuyên gia setup F&B/Bán lẻ và cộng tác viên triển khai hệ thống tự động hóa cho doanh nghiệp.
            </p>
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/10 text-xs">
              <div>
                <div className="font-mono text-base font-bold text-amber-400">25–30%</div>
                <div className="text-slate-400">Hoa hồng định kỳ</div>
              </div>
              <div>
                <div className="font-mono text-base font-bold text-white">White-Label</div>
                <div className="text-slate-400">Logo & Domain riêng</div>
              </div>
              <div>
                <div className="font-mono text-base font-bold text-emerald-400">24 giờ</div>
                <div className="text-slate-400">Bàn giao bộ Demo</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white text-slate-900 rounded-xl p-5">
              {partnerSubmitted ? (
                <div className="py-4 text-center space-y-2">
                  <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto" />
                  <h3 className="text-base font-bold text-slate-900">Đã nhận đăng ký Đối tác!</h3>
                  <p className="text-xs text-slate-600">
                    SocialFlow sẽ gửi bảng chiết khấu & tài khoản Demo cho {partnerName} qua Zalo{" "}
                    {partnerPhone} trong vòng 24h.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPartnerSubmitted(false)}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Gửi thêm thông tin khác
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitPartner} className="space-y-3">
                  <div className="text-sm font-bold text-slate-950">
                    Đăng ký nhận chính sách Đại lý / White-Label
                  </div>
                  {partnerError && (
                    <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                      {partnerError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={partnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder="Họ tên / Tên Agency *"
                      className="w-full min-h-[40px] px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <input
                      type="tel"
                      required
                      value={partnerPhone}
                      onChange={(e) => setPartnerPhone(e.target.value)}
                      placeholder="Số điện thoại / Zalo *"
                      className="w-full min-h-[40px] px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <input
                      type="email"
                      required
                      value={partnerEmail}
                      onChange={(e) => setPartnerEmail(e.target.value)}
                      placeholder="Email nhận bảng giá *"
                      className="w-full min-h-[40px] px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <select
                      value={partnerClients}
                      onChange={(e) => setPartnerClients(e.target.value)}
                      aria-label="Quy mô tệp khách hàng"
                      className="w-full min-h-[40px] px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="Cộng tác viên cá nhân (1 - 5 khách)">
                        CTV cá nhân (1 – 5 khách)
                      </option>
                      <option value="5 - 15 khách hàng">Agency nhỏ (5 – 15 khách)</option>
                      <option value="Trên 15 khách hàng / White-Label">
                        Agency lớn (15+ khách · White-Label)
                      </option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[42px] px-4 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Users className="w-4 h-4" />
                    <span>Gửi đăng ký nhận chính sách 25–30%</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 10. QUIET 1-ROW EXECUTIVE FOOTER WITH BRAND LOGO AVATAR */}
      <footer className="py-5 bg-[#060911] text-slate-400 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <img
              src={brandAvatarImg}
              alt="SocialFlow"
              referrerPolicy="no-referrer"
              className="w-6 h-6 rounded-md object-cover ring-1 ring-white/15 shrink-0"
            />
            <span className="font-semibold text-white">SocialFlow</span>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()} All-in-One Automation, Multi-Channel Publishing, AI Content & CRM Suite</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {onOpenWiki && (
              <button type="button" onClick={onOpenWiki} className="hover:text-white transition-colors">
                Wiki Hướng dẫn
              </button>
            )}
            <a href="?privacy=1" className="hover:text-white transition-colors">
              Bảo mật
            </a>
            <a href="?terms=1" className="hover:text-white transition-colors">
              Điều khoản
            </a>
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1 hover:text-white transition-colors font-medium"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === "vi" ? "Tiếng Việt" : "English"}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* VIETQR CHECKOUT MODAL */}
      {checkoutPlan && checkoutPricing && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
            <div className="px-5 py-3.5 bg-[#090D16] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={brandAvatarImg}
                  alt="SocialFlow Checkout"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-lg object-cover ring-1 ring-white/15 shrink-0"
                />
                <div>
                  <div className="text-xs text-amber-400 font-semibold">
                    Kích hoạt gói {checkoutPlan.name} qua VietQR
                  </div>
                  <div className="text-sm font-bold font-mono tabular-nums">
                    {formatVnd(checkoutPricing.totalDue)}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      ({billingCycle === "annual" ? "Chu kỳ 12 tháng · Giảm 20%" : "Chu kỳ 1 tháng"})
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                aria-label="Đóng"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {checkoutSubmitted ? (
              <div className="p-6 text-center space-y-3">
                <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
                <h3 className="text-lg font-bold text-slate-950">
                  Đã ghi nhận đơn đăng ký gói {checkoutPlan.name}!
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  Mã nội dung chuyển khoản <strong className="font-mono">{transferMemo}</strong> đã
                  được gửi tới hệ thống duyệt gói. Bạn có thể đăng nhập vào ứng dụng ngay để trải
                  nghiệm trong lúc hệ thống đối soát.
                </p>
                <div className="flex justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutPlan(null);
                      onOpenLogin();
                    }}
                    className="min-h-[40px] px-5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                  >
                    Đăng nhập vào SocialFlow ngay
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutPlan(null)}
                    className="min-h-[40px] px-4 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center space-y-2.5">
                  <img
                    src={vietQrUrl}
                    alt={`Mã VietQR thanh toán gói ${checkoutPlan.name}`}
                    referrerPolicy="no-referrer"
                    className="w-full max-w-[200px] mx-auto rounded-lg border border-slate-200 bg-white"
                  />
                  <div className="text-left space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-slate-500">Ngân hàng:</span>
                      <span className="font-semibold text-slate-900">{SAAS_BANK_CONFIG.bankName}</span>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-slate-500">Số TK:</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText("stk", SAAS_BANK_CONFIG.accountNo)}
                        className="font-mono font-bold text-blue-700 inline-flex items-center gap-1"
                      >
                        <span>{SAAS_BANK_CONFIG.accountNo}</span>
                        <Copy className="w-3 h-3" />
                        {copiedField === "stk" && <span className="text-emerald-600">OK</span>}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-slate-500">Nội dung CK:</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText("memo", transferMemo)}
                        className="font-mono font-bold text-amber-700 inline-flex items-center gap-1"
                      >
                        <span>{transferMemo}</span>
                        <Copy className="w-3 h-3" />
                        {copiedField === "memo" && <span className="text-emerald-600">OK</span>}
                      </button>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleConfirmCheckout} className="md:col-span-7 space-y-3">
                  <div className="text-sm font-bold text-slate-950">
                    Thông tin nhận tài khoản & kích hoạt
                  </div>
                  {checkoutError && (
                    <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                      {checkoutError}
                    </div>
                  )}
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Họ và tên người đăng ký *"
                    className="w-full min-h-[40px] px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <input
                    type="tel"
                    required
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="Số điện thoại / Zalo nhận kích hoạt *"
                    className="w-full min-h-[40px] px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <input
                    type="text"
                    value={buyerBrand}
                    onChange={(e) => setBuyerBrand(e.target.value)}
                    placeholder="Tên thương hiệu / Doanh nghiệp"
                    className="w-full min-h-[40px] px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <div className="text-[11px] text-slate-500 leading-relaxed">
                    Quét VietQR bên trái hoặc bấm xác nhận bên dưới để đội ngũ SocialFlow hỗ trợ kích
                    hoạt gói {checkoutPlan.name} trong 5 phút.
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[42px] px-4 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Xác nhận đã chuyển khoản / Đăng ký gói</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
