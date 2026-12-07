import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileSpreadsheet,
  FileText,
  Globe,
  Handshake,
  LogIn,
  QrCode,
  ShieldCheck,
  Sparkles,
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
}

interface PricingTier {
  id: "starter" | "pro" | "agency";
  code: string;
  name: string;
  taglineVi: string;
  taglineEn: string;
  monthlyVnd: number;
  recommended?: boolean;
  featuresVi: string[];
  featuresEn: string[];
}

const PRICING_TIERS: PricingTier[] = [
  {
    id: "starter",
    code: "STARTER",
    name: "Starter",
    taglineVi: "Cho chủ shop & thương hiệu cá nhân bắt đầu tự động hóa.",
    taglineEn: "For solo brands starting multi-channel automation.",
    monthlyVnd: 299_000,
    featuresVi: [
      "Quản lý tối đa 3 Fanpage / Kênh mạng xã hội",
      "Lịch đăng bài tự động 7 ngày & giãn cách Anti-Ban",
      "Động cơ AI Studio nội bộ 0đ (không tốn phí API)",
      "Xuất báo cáo hiệu suất Word (.doc), Excel (.xlsx), PDF",
      "Chạy mượt trên trình duyệt, Mobile & cài App PWA",
    ],
    featuresEn: [
      "Up to 3 Fanpages / Social Channels",
      "7-day automated publishing & Anti-Ban spacing",
      "Zero-cost local AI Studio engine",
      "Export Word (.doc), Excel (.xlsx) & PDF reports",
      "Full Mobile & installable PWA experience",
    ],
  },
  {
    id: "pro",
    code: "PRO",
    name: "Pro Growth",
    taglineVi: "Gói tối ưu nhất cho doanh nghiệp F&B, bán lẻ & đội nhóm 2–10 người.",
    taglineEn: "Built for growing retail, F&B brands & 2–10 person teams.",
    monthlyVnd: 699_000,
    recommended: true,
    featuresVi: [
      "Không giới hạn Fanpage & tự động kéo view chéo đa kênh",
      "CRM tự ẩn SĐT chống cướp khách & cảnh báo khách nóng Telegram/Zalo",
      "Cổng khách tự đặt QR, tạo phiếu thu VietQR & tra cứu vận đơn",
      "Xuất trọn bộ Báo cáo CEO, ROI & Kế toán chuẩn Word · Excel · PDF",
      "Phân quyền 5 vai trò RBAC (Admin · Quản lý · Editor · Xưởng · Xem)",
    ],
    featuresEn: [
      "Unlimited Fanpages & automated cross-view distribution",
      "CRM auto-hide phone leads & live Telegram/Zalo alerts",
      "Self-order QR portal, VietQR invoices & live order tracker",
      "Complete CEO, ROI & Ledger exports in Word · Excel · PDF",
      "5-role RBAC permissions across marketing & operations",
    ],
  },
  {
    id: "agency",
    code: "AGENCY",
    name: "Agency White-Label",
    taglineVi: "Cho Agency Marketing & đối tác triển khai bán lại mang thương hiệu riêng.",
    taglineEn: "For agencies reselling under their own domain & brand.",
    monthlyVnd: 1_990_000,
    featuresVi: [
      "Tùy biến Logo, Tên miền riêng (White-Label) & màu thương hiệu",
      "Quản lý đa Workspace tách biệt cho từng khách hàng doanh nghiệp",
      "Triển khai độc lập trên Vercel + Firebase Cloud của khách hàng",
      "Đầy đủ Webhook API, Google Sheets Sync & mẫu kịch bản theo ngành",
      "Hỗ trợ kỹ thuật ưu tiên 1-1 & hoa hồng đối tác 25–30% trọn đời",
    ],
    featuresEn: [
      "Full White-Label logo, custom domain & brand palette",
      "Isolated multi-workspace client environments",
      "Dedicated Vercel + Firebase Cloud deployment",
      "Webhook APIs, Google Sheets Sync & industry blueprints",
      "Priority 1-on-1 onboarding & 25–30% lifetime partner commission",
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
      "Thay vì ngồi canh từng khung giờ trên từng trang, bạn chỉ cần 1 lệnh để lên lịch đồng loạt cho Facebook, TikTok, Instagram và Zalo với độ trễ giãn cách tự nhiên.",
    descEn:
      "Schedule across Facebook, TikTok, Instagram, and Zalo in one run with randomized human delays that protect page reach.",
    pointsVi: [
      "Tự giãn cách 45–165 giây giữa mỗi tác vụ, hạn chế tối đa khóa tương tác.",
      "Bộ kịch bản chạy tự động 24/7 ghi log chi tiết từng bước thực thi.",
      "Nạp nhanh cấu hình mẫu theo ngành chỉ trong 3 giây.",
    ],
    pointsEn: [
      "45–165s randomized spacing between tasks to safeguard reach.",
      "24/7 scenario runner with step-by-step execution logs.",
      "Instant industry presets ready in 3 seconds.",
    ],
    image: STUDIO_ASSETS.creatorDesk,
    captionVi: "Bảng điều phối kịch bản & lịch đăng tập trung đa nền tảng",
    captionEn: "Centralized multi-channel campaign and schedule deck",
  },
  {
    id: "studio",
    num: "02",
    tabVi: "AI Studio & Kéo View",
    tabEn: "AI Studio & Cross-Views",
    titleVi: "Sáng tạo nội dung giữ đúng giọng thương hiệu, chạy 0đ không lo phí API.",
    titleEn: "Write on-brand posts and cross-promote reach with $0 local AI.",
    descVi:
      "Kết hợp Động cơ AI nội bộ 0đ hoạt động cả khi ngoại tuyến và tùy chọn Gemini Cloud khi cần phân tích sâu. Tự xoay vòng kéo view chéo giữa các Fanpage vệ tinh.",
    descEn:
      "Combine the offline-capable $0 local content engine with optional Gemini Cloud strategy, routing views across satellite pages.",
    pointsVi: [
      "Lưu hồ sơ nhân vật (Persona) để mọi bài đăng giữ nhất quán 1 giọng văn.",
      "Nhân bản nhanh bài bán hàng, kịch bản Reels/TikTok và bộ ảnh sản phẩm.",
      "Tự đề xuất khung giờ vàng và tỷ lệ kéo view chéo hiệu quả nhất.",
    ],
    pointsEn: [
      "Brand persona memory ensures every post sounds authentically yours.",
      "Generate posts, short-video scripts, and product series in seconds.",
      "Smart cross-share scheduling across satellite fanpages.",
    ],
    image: STUDIO_ASSETS.saigonCoffee,
    captionVi: "Kéo view tự nhiên giữa các kênh thương hiệu & cộng đồng",
    captionEn: "Organic cross-view distribution across brand communities",
  },
  {
    id: "crm",
    num: "03",
    tabVi: "CRM & Đơn VietQR",
    tabEn: "CRM & VietQR Orders",
    titleVi: "Chốt đơn khép kín từ bình luận khách nóng đến chuyển khoản VietQR.",
    titleEn: "Close the loop from hot comment leads to VietQR checkout.",
    descVi:
      "Không bỏ sót khách hỏi giá hay bị đối thủ lấy mất số điện thoại. Hệ thống tự nhận diện khách nóng, gửi cảnh báo Telegram/Zalo và tạo mã thanh toán VietQR tức thì.",
    descEn:
      "Capture high-intent comments, mask customer phone numbers, alert sales via Telegram/Zalo, and generate instant VietQR codes.",
    pointsVi: [
      "Cổng QR tự đặt hàng & Mini-Catalog Bio Link không cần khách tải app.",
      "Tự động tạo hàng đợi chăm sóc sau bán (+3 ngày hỏi trải nghiệm, +14 ngày tái đặt).",
      "Theo dõi công nợ, giá vốn COGS và lãi ròng trên từng đơn lẻ/sỉ.",
    ],
    pointsEn: [
      "Public QR self-order portal and Mini-Catalog bio link.",
      "Automated +3d check-in and +14d reorder customer care queue.",
      "Per-order COGS, receivables, and net margin visibility.",
    ],
    image: STUDIO_ASSETS.hanoiAlley,
    captionVi: "Quy trình chuyển đổi khách mạng xã hội thành đơn hàng thực tế",
    captionEn: "Turn social engagement directly into tracked VietQR revenue",
  },
  {
    id: "reports",
    num: "04",
    tabVi: "RBAC & Báo Cáo",
    tabEn: "RBAC & Reports",
    titleVi: "Phân quyền 5 vai trò rõ ràng và xuất báo cáo Word · Excel · PDF trong 1 chạm.",
    titleEn: "5-role RBAC permissions with 1-click Word, Excel & PDF reports.",
    descVi:
      "Ban giám đốc cần file Word để trình ký, kế toán cần Excel nhiều sheet, còn khách hàng cần PDF gọn gàng — SocialFlow xuất đủ cả 3 định dạng hoàn toàn offline.",
    descEn:
      "Executives get formatted Word briefings, finance gets multi-sheet Excel ledgers, and stakeholders get clean PDFs—all generated locally.",
    pointsVi: [
      "Xuất báo cáo Hiệu suất, ROI Tiết kiệm Ads và Báo cáo Điều hành CEO.",
      "File Word (.doc) giữ nguyên dấu tiếng Việt và bảng biểu chuẩn in A4.",
      "Phân quyền tách biệt Admin, Quản lý, Editor, Xưởng sản xuất và Xem báo cáo.",
    ],
    pointsEn: [
      "Export Growth Analytics, Ad-Spend ROI, and CEO Monthly Reports.",
      "Native UTF-8 Word (.doc) tables formatted cleanly for A4 print.",
      "Strict separation across Admin, Manager, Editor, Ops, and Viewer roles.",
    ],
    image: STUDIO_ASSETS.creatorDesk,
    captionVi: "Báo cáo chuẩn quản trị xuất trực tiếp ra Word, Excel & PDF",
    captionEn: "Board-ready Word, Excel, and PDF exports in one click",
  },
] as const;

const FAQ_ITEMS = [
  {
    qVi: "SocialFlow có phát sinh phí AI hàng tháng không?",
    aVi: "Không. Hệ thống tích hợp sẵn Động cơ AI nội bộ chạy 0đ hoàn toàn miễn phí ngay trên thiết bị của bạn. Bạn chỉ bật Gemini Cloud khi muốn phân tích chiến lược nâng cao.",
    qEn: "Are there recurring AI API costs?",
    aEn: "No. SocialFlow ships with a $0 local automation and content engine out of the box, with optional Gemini Cloud for deeper strategy analysis.",
  },
  {
    qVi: "Báo cáo xuất ra có hỗ trợ tiếng Việt có dấu trên Word, Excel, PDF không?",
    aVi: "Có. Toàn bộ khu vực Báo cáo Hiệu suất, Tính toán ROI và Báo cáo Điều hành CEO đều hỗ trợ xuất đồng thời 3 định dạng: Word (.doc chuẩn UTF-8 in A4), Excel (.xlsx nhiều sheet) và PDF (.pdf).",
    qEn: "Are Word, Excel, and PDF exports supported across all reports?",
    aEn: "Yes. Analytics, ROI Profit, and CEO Executive reports all export directly to formatted Word (.doc), multi-sheet Excel (.xlsx), and PDF (.pdf).",
  },
  {
    qVi: "Có thể cài lên điện thoại hoặc gắn tên miền riêng của công ty không?",
    aVi: "Hoàn toàn được. SocialFlow hỗ trợ cài trực tiếp như ứng dụng PWA trên iOS/Android, và gói Agency White-Label cho phép chạy trên tên miền riêng (ví dụ app.tencongty.vn) với logo của chính bạn.",
    qEn: "Can we install it on mobile or use our own custom domain?",
    aEn: "Yes. SocialFlow is an installable PWA for iOS/Android, and the Agency White-Label plan supports your own logo and custom domain.",
  },
  {
    qVi: "Tôi muốn dùng thử trước khi thanh toán gói tháng/năm thì làm sao?",
    aVi: "Bạn chỉ cần bấm 'Dùng thử miễn phí 7 ngày' ngay trên trang này để vào thẳng không gian làm việc đầy đủ tính năng mà không cần thẻ tín dụng.",
    qEn: "How does the 7-day free trial work?",
    aEn: "Click 'Start 7-Day Free Trial' to open the complete workspace immediately—no credit card required.",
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
}: SaaSLandingViewProps) {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");
  const [activePillarId, setActivePillarId] = useState<string>(PILLARS[0].id);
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

  const roiCalc = useMemo(() => {
    const staffHoursSavedMonthly = calcPages * 12 + calcStaff * 18;
    const laborSavedVnd = staffHoursSavedMonthly * 65_000;
    const adsSavedVnd = Math.round(calcAdsMillion * 1_000_000 * 0.28);
    const totalMonthlySavedVnd = laborSavedVnd + adsSavedVnd;
    const totalYearlySavedVnd = totalMonthlySavedVnd * 12;
    const proPlanMonthly = 699_000;
    const paybackDays = Math.max(1, Math.ceil((proPlanMonthly / Math.max(1, totalMonthlySavedVnd)) * 30));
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
      setCheckoutError(lang === "vi" ? "Vui lòng nhập họ tên người đăng ký." : "Please enter your name.");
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
      window.localStorage.setItem("socialflow_saas_orders_v1", JSON.stringify([record, ...prev.slice(0, 49)]));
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
      setPartnerError(lang === "vi" ? "Vui lòng nhập họ tên hoặc tên Agency." : "Please enter your name or agency.");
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
      setPartnerError(lang === "vi" ? "Vui lòng nhập địa chỉ email hợp lệ." : "Please enter a valid email address.");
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
      window.localStorage.setItem("socialflow_partner_leads_v1", JSON.stringify([lead, ...prev.slice(0, 49)]));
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
      {/* 1. CLEAN 3-ZONE TOP BAR (Zero subtitles, zero pill clutter) */}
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

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
            {[
              { href: "#features", vi: "Tính năng", en: "Features" },
              { href: "#roi", vi: "Tính ROI", en: "ROI Calculator" },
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
                ? "Phần mềm vận hành đa kênh · CRM · VietQR · Báo cáo Word/Excel/PDF"
                : "Multi-Channel Automation · CRM · VietQR · Word/Excel/PDF Suite"}
            </p>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-950 leading-[1.12] [text-wrap:balance]">
              {lang === "vi"
                ? "Quản trị 10 Fanpage, tự tạo bài và chốt đơn VietQR trên một màn hình."
                : "Run 10 fanpages, automate content, and close VietQR orders in one calm workspace."}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {lang === "vi"
                ? "Cắt giảm 70% thao tác đăng bài thủ công, kéo view chéo tự nhiên và xuất báo cáo điều hành Word · Excel · PDF trong 1 chạm — vận hành bằng động cơ AI nội bộ 0đ."
                : "Cut manual posting work by 70%, route cross-fanpage reach organically, and export executive Word, Excel, and PDF reports in one click."}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartFreeTrial("Free Trial 7 Ngày")}
                className="min-h-[48px] px-6 text-sm sm:text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl inline-flex items-center gap-2 transition-colors active:scale-[0.99]"
              >
                <span>{lang === "vi" ? "Dùng thử miễn phí 7 ngày" : "Start 7-Day Free Trial"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#pricing"
                className="min-h-[48px] px-5 text-sm sm:text-base font-semibold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200/80 rounded-xl inline-flex items-center justify-center transition-colors"
              >
                {lang === "vi" ? "Xem bảng giá" : "View Pricing"}
              </a>
            </div>

            <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-4 sm:gap-6">
              <div>
                <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-950">
                  0đ
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lang === "vi" ? "Phí AI nội bộ hàng tháng" : "Monthly local AI cost"}
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-950">
                  3 định dạng
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lang === "vi" ? "Xuất Word · Excel · PDF" : "Word · Excel · PDF exports"}
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-950">
                  5 vai trò
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lang === "vi" ? "Phân quyền đội ngũ RBAC" : "Role-based team access"}
                </div>
              </div>
            </div>
          </div>

          {/* Right Product Showcase Frame */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-sm">
              <div className="relative overflow-hidden rounded-xl aspect-[4/3] bg-slate-900">
                <img
                  src={STUDIO_ASSETS.creatorDesk}
                  alt="SocialFlow multi-channel command workspace"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent p-4 text-white">
                  <div className="text-xs font-medium text-blue-300">
                    {lang === "vi" ? "Đang vận hành thực tế tại ROAR COFFEE®" : "Live in production at ROAR COFFEE®"}
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2 text-sm font-semibold">
                    <span>{lang === "vi" ? "5 Kênh · Kéo View Chéo · CRM VietQR" : "5 Channels · Cross-View · VietQR CRM"}</span>
                    <span className="font-mono tabular-nums text-emerald-400">+128%</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 px-2 py-1 flex items-center justify-between text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>{lang === "vi" ? "Sẵn sàng Mobile & PWA Offline" : "Mobile & PWA Offline Ready"}</span>
                </span>
                <span className="font-mono tabular-nums text-slate-500">roarcoffee.vn</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE ROI COST-SAVING CALCULATOR */}
      <section id="roi" className="py-16 sm:py-24 bg-slate-50/70 border-b border-slate-200/80">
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
            {/* Sliders Panel */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-7">
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <label htmlFor="roi-pages" className="font-semibold text-slate-900">
                      {lang === "vi" ? "Số lượng Fanpage / Kênh đang vận hành" : "Active Fanpages / Social Channels"}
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
                      {lang === "vi" ? "Số nhân sự Content · Trực page · Chốt đơn" : "Content & Sales Team Members"}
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
                      {lang === "vi" ? "Chi phí quảng cáo Facebook / TikTok mỗi tháng" : "Current Monthly Paid Ad Budget"}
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

            {/* Financial Result Panel */}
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
                      {lang === "vi" ? "Tối ưu Ads nhờ kéo view chéo (~28%)" : "Ad-spend offset (~28%)"}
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
                <span>{lang === "vi" ? "Dùng thử ngay để kiểm chứng" : "Start Free Trial Now"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 4-PILLAR INTERACTIVE PRODUCT SHOWCASE */}
      <section id="features" className="py-16 sm:py-24 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              {lang === "vi" ? "Hệ sinh thái tính năng khép kín" : "End-to-End Platform"}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
              {lang === "vi"
                ? "Bốn trụ cột thay thế 5 công cụ rời rạc."
                : "Four pillars replacing five disconnected tools."}
            </h2>
          </div>

          {/* Clean Horizontal Pillar Tabs */}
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

          {/* Active Pillar Content */}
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

      {/* 5. 3-TIER PRICING MATRIX + VIETQR CHECKOUT */}
      <section id="pricing" className="py-16 sm:py-24 bg-slate-50/70 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                {lang === "vi" ? "Bảng giá minh bạch · Thanh toán VietQR" : "Transparent Pricing"}
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
                {lang === "vi"
                  ? "Chọn gói phù hợp, kích hoạt ngay trong 60 giây."
                  : "Pick the right plan and activate in 60 seconds."}
              </h2>
            </div>

            {/* Monthly / Annual Segmented Switch */}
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
                      <h3 className="text-lg font-bold tracking-tight">{tier.name}</h3>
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
                            ? "Linh hoạt gia hạn từng tháng · Hủy bất cứ lúc nào"
                            : "Billed monthly · Cancel anytime"}
                      </div>
                    </div>

                    <ul className="space-y-3 text-sm">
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
                      {lang === "vi" ? `Đăng ký ${tier.name} qua VietQR` : `Subscribe to ${tier.name}`}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CASE STUDY (ROAR COFFEE®), FAQ & AGENCY PARTNER FORM */}
      <section className="py-16 sm:py-24 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
          {/* Case Study Editorial Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                {lang === "vi" ? "Case Study thực chiến · ROAR COFFEE®" : "Customer Story · ROAR COFFEE®"}
              </div>
              <blockquote className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 leading-snug">
                {lang === "vi"
                  ? "“Trước đây đội ngũ mất 3 tiếng mỗi ngày để xoay vòng bài đăng cho 5 Fanpage và chốt đơn sỉ lẻ rời rạc. Từ khi chuyển sang SocialFlow, mọi thứ từ lịch đăng, mã VietQR đến báo cáo CEO Word/Excel/PDF đều tự động 1 chạm.”"
                  : "“Our team used to spend 3 hours daily managing 5 pages and manual B2B orders. With SocialFlow, schedules, VietQR checkout, and Word/Excel/PDF CEO reports run in one click.”"}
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
                  <div className="text-xs text-slate-500">roarcoffee.vn · Xưởng rang &amp; Phân phối sỉ lẻ</div>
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

          {/* FAQ Accordion */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">FAQ</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                {lang === "vi" ? "Câu hỏi thường gặp" : "Frequently Asked Questions"}
              </h2>
              <p className="text-sm text-slate-600">
                {lang === "vi"
                  ? "Giải đáp nhanh về chi phí vận hành, xuất báo cáo và triển khai thương hiệu riêng."
                  : "Quick answers on pricing, report exports, and white-label deployments."}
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

      {/* 7. AGENCY & CTV 25–30% PARTNER REGISTRATION */}
      <section id="partner" className="py-16 sm:py-24 bg-slate-950 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <Handshake className="w-4 h-4" />
              <span>{lang === "vi" ? "Chương trình Đối tác & Agency" : "Agency & Partner Program"}</span>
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
                      {lang === "vi" ? "Đăng ký nhận chính sách Đại lý / CTV" : "Apply for Partner Program"}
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
                      {lang === "vi" ? "Đăng ký Đối tác SocialFlow" : "Apply as SocialFlow Partner"}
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
            <a href="#features" className="hover:text-slate-900">
              {lang === "vi" ? "Tính năng" : "Features"}
            </a>
            <a href="#pricing" className="hover:text-slate-900">
              {lang === "vi" ? "Bảng giá" : "Pricing"}
            </a>
            <a href="?privacy=1" className="hover:text-slate-900">
              {lang === "vi" ? "Bảo mật" : "Privacy"}
            </a>
            <a href="?terms=1" className="hover:text-slate-900">
              {lang === "vi" ? "Điều khoản" : "Terms"}
            </a>
            <button type="button" onClick={onOpenLogin} className="font-semibold text-blue-600 hover:text-blue-700">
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
                  <span>{lang === "vi" ? "Vào không gian SocialFlow ngay" : "Enter Workspace Now"}</span>
                </button>
              </div>
            ) : (
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Left: Customer Info Form */}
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
                      <span className="text-slate-500">{lang === "vi" ? "Nội dung CK:" : "Memo:"}</span>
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

                {/* Right: Live VietQR Image */}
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
