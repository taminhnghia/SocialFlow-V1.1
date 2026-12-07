import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";
import type { ContactLead, FanpageAccount, ScheduledPost } from "../types/app";

function removeVietnameseDiacriticsForPdf(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export function exportPerformancePdf(params: {
  timeframe: string;
  fanpages: FanpageAccount[];
  posts: ScheduledPost[];
  contactsCount: number;
  aiSummary?: string;
}) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const totalFollowers = params.fanpages.reduce((sum, p) => sum + p.followers, 0);
  const totalDailyViews = params.fanpages.reduce((sum, p) => sum + p.dailyViews, 0);
  const avgSafety =
    params.fanpages.length > 0
      ? Math.round(params.fanpages.reduce((sum, p) => sum + p.safetyScore, 0) / params.fanpages.length)
      : 100;

  let y = 52;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("SOCIALFLOW - MULTI-PLATFORM GROWTH REPORT", 44, y);
  y += 22;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(80, 90, 105);
  doc.text(
    `Generated: ${new Date().toLocaleString("en-GB")}  |  Timeframe: ${params.timeframe.toUpperCase()}`,
    44,
    y,
  );
  y += 26;

  doc.setDrawColor(220, 226, 234);
  doc.line(44, y, 550, y);
  y += 24;

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("1. Executive KPI Summary", 44, y);
  y += 20;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Total Managed Fanpages & Channels: ${params.fanpages.length}`, 56, y);
  y += 16;
  doc.text(`Combined Followers: ${totalFollowers.toLocaleString("en-US")}`, 56, y);
  y += 16;
  doc.text(`Daily Cross-Platform Views: ${totalDailyViews.toLocaleString("en-US")}`, 56, y);
  y += 16;
  doc.text(`Scheduled / Published Content Items: ${params.posts.length}`, 56, y);
  y += 16;
  doc.text(`CRM Friend Network Contacts: ${params.contactsCount}`, 56, y);
  y += 16;
  doc.text(`Average Account Protection Score: ${avgSafety}/100`, 56, y);
  y += 28;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("2. Managed Fanpages & Cross-View Channels", 44, y);
  y += 20;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  params.fanpages.forEach((page, index) => {
    const line = `${index + 1}. ${removeVietnameseDiacriticsForPdf(page.name)} (${page.platform.toUpperCase()}) - Followers: ${page.followers.toLocaleString("en-US")} | Daily Views: ${page.dailyViews.toLocaleString("en-US")} | ER: ${page.engagementRate}% | Safety: ${page.safetyScore}%`;
    const wrapped = doc.splitTextToSize(line, 495);
    doc.text(wrapped, 52, y);
    y += wrapped.length * 14 + 4;
    if (y > 740) {
      doc.addPage();
      y = 52;
    }
  });

  if (params.aiSummary) {
    y += 16;
    if (y > 700) {
      doc.addPage();
      y = 52;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("3. AI Growth Strategy Insight", 44, y);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    const wrappedAi = doc.splitTextToSize(removeVietnameseDiacriticsForPdf(params.aiSummary), 495);
    doc.text(wrappedAi, 52, y);
  }

  doc.save(`SocialFlow-Report-${params.timeframe}-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportPerformanceExcel(params: {
  fanpages: FanpageAccount[];
  posts: ScheduledPost[];
  contacts: ContactLead[];
}) {
  const wb = XLSX.utils.book_new();

  const pagesSheet = XLSX.utils.json_to_sheet(
    params.fanpages.map((p) => ({
      "Tên Fanpage / Kênh": p.name,
      "Nền tảng": p.platform,
      Handle: p.handle,
      "Người theo dõi": p.followers,
      "Lượt xem / ngày": p.dailyViews,
      "Tỷ lệ tương tác (%)": p.engagementRate,
      "Điểm an toàn": p.safetyScore,
      "Kéo view chéo": p.crossShareEnabled ? "Bật" : "Tắt",
      "Trạng thái": p.status,
    })),
  );
  XLSX.utils.book_append_sheet(wb, pagesSheet, "Fanpages");

  const postsSheet = XLSX.utils.json_to_sheet(
    params.posts.map((post) => ({
      "Tiêu đề": post.title,
      "Loại nội dung": post.contentType,
      "Nền tảng": post.platform,
      "Kênh đích": post.targetPage,
      "Khung giờ đăng": post.scheduledAt,
      "Kéo chéo tới": post.crossSharePages.join(", "),
      "Trạng thái": post.status,
      "Dự kiến tiếp cận": post.estimatedReach,
    })),
  );
  XLSX.utils.book_append_sheet(wb, postsSheet, "LichDangBai");

  const contactsSheet = XLSX.utils.json_to_sheet(
    params.contacts.map((c) => ({
      "Họ và tên": c.fullName,
      "Số điện thoại": c.phone,
      "Tỉnh / Thành": c.city,
      "Sở thích / Ngành": c.interest,
      "Nguồn hội nhóm": c.sourceGroup,
      "Trạng thái kết bạn": c.friendStatus,
      "Ghi nhớ tương tác AI": c.lastInteractionSummary,
    })),
  );
  XLSX.utils.book_append_sheet(wb, contactsSheet, "DanhBaKetBan");

  XLSX.writeFile(wb, `SocialFlow-Analytics-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function downloadPhoneImportTemplate() {
  const wb = XLSX.utils.book_new();
  const sampleRows = [
    {
      fullName: "Nguyễn Minh Tuấn",
      phone: "0909123456",
      city: "TP. Hồ Chí Minh",
      interest: "Kinh doanh thời trang",
      sourceGroup: "Tệp SĐT Khách hàng VIP",
    },
    {
      fullName: "Hoàng Thị Ngọc Anh",
      phone: "0912876543",
      city: "Hà Nội",
      interest: "Cà phê đặc sản & Decor",
      sourceGroup: "Tệp SĐT Sự kiện Q4",
    },
  ];
  const sheet = XLSX.utils.json_to_sheet(sampleRows);
  XLSX.utils.book_append_sheet(wb, sheet, "MauNhapSDT");
  XLSX.writeFile(wb, "SocialFlow-Mau-Danh-Sach-SDT.xlsx");
}

export async function parsePhoneContactsFile(file: File, ownerId: string): Promise<ContactLead[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet);

  return rows
    .map((row, idx): ContactLead | null => {
      const fullName = String(
        row.fullName ?? row["Họ và tên"] ?? row["Ho ten"] ?? row.name ?? row.Name ?? "",
      ).trim();
      const phone = String(
        row.phone ?? row["Số điện thoại"] ?? row["SDT"] ?? row.Phone ?? "",
      ).trim();

      if (!fullName && !phone) return null;

      return {
        id: `import-${Date.now()}-${idx}`,
        ownerId,
        fullName: fullName || `Liên hệ ${phone}`,
        phone: phone || "Chưa có SĐT",
        city: String(row.city ?? row["Tỉnh / Thành"] ?? row["Thanh pho"] ?? "Việt Nam").trim(),
        interest: String(
          row.interest ?? row["Sở thích / Ngành"] ?? row["Nganh"] ?? "Khách hàng tiềm năng",
        ).trim(),
        sourceGroup: String(row.sourceGroup ?? row["Nguồn"] ?? file.name).trim(),
        friendStatus: "discovered",
        lastInteractionSummary: "Vừa nhập từ tệp dữ liệu SĐT; sẵn sàng quét hồ sơ & kết bạn tự động.",
      };
    })
    .filter((item): item is ContactLead => item !== null)
    .slice(0, 100);
}
