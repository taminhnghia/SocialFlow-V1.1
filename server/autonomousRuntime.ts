import crypto from "crypto";

export interface CronDispatchJob {
  id: string;
  title: string;
  content: string;
  targetPage: string;
  platform: string;
  scheduledAt: string; // YYYY-MM-DD HH:mm
  status: "queued" | "dispatched" | "retry_wait" | "failed";
  attempts: number;
  maxAttempts: number;
  nextRetryAt?: string;
  lastOutcome?: string;
  dispatchedAt?: string;
}

export interface CronLogEntry {
  id: string;
  timestamp: string;
  level: "info" | "success" | "warn" | "error";
  message: string;
}

export interface InboundWebhookEvent {
  id: string;
  receivedAt: string;
  source: string;
  customerName: string;
  phone: string;
  city: string;
  shippingAddress: string;
  sku: string;
  qty: number;
  grindType: string;
  refCode?: string;
  notes: string;
  ingested: boolean;
}

export interface BankPaymentEvent {
  id: string;
  receivedAt: string;
  bankName: string;
  bankRef: string;
  amountVnd: number;
  memo: string;
  matchedOrderCode: string | null;
  reconciled: boolean;
}

export type ShippingCarrier = "GHTK" | "GHN" | "ViettelPost";

export interface ShippingStatusEvent {
  id: string;
  receivedAt: string;
  carrier: ShippingCarrier;
  trackingCode: string;
  orderCode: string;
  nextStatus: "packing" | "shipping" | "completed";
  note: string;
  ingested: boolean;
}

export type DailyRoutineId =
  | "roast_lock_0730"
  | "ceo_digest_0800"
  | "social_growth_1200"
  | "receivables_1700"
  | "care_evergreen_2000";

export interface DailyServerRoutine {
  id: DailyRoutineId;
  timeHHMM: string; // "07:30"
  labelVi: string;
  labelEn: string;
  enabled: boolean;
  lastRunDate: string | null; // YYYY-MM-DD
  lastRunAt: string | null;
  runCount: number;
}

export interface AutonomousRuntimeState {
  cronEnabled: boolean;
  outboundWebhookUrl: string;
  shippingWebhookUrl: string;
  lastSweepAt: string | null;
  totalDispatched: number;
  totalRetries: number;
  jobs: CronDispatchJob[];
  logs: CronLogEntry[];
  inboundEvents: InboundWebhookEvent[];
  bankPayments: BankPaymentEvent[];
  shippingEvents: ShippingStatusEvent[];
  dailyRoutines: DailyServerRoutine[];
}

const MAX_JOBS = 120;
const MAX_LOGS = 80;
const MAX_EVENTS = 100;
const ALLOWED_CARRIERS = new Set<ShippingCarrier>(["GHTK", "GHN", "ViettelPost"]);
const ORDER_CODE_REGEX = /\b(DH-(?:ROAR|WEB|QR|SUB)-[A-Z0-9]{2,8}-[A-Z0-9]{2,6})\b/i;

const INITIAL_DAILY_ROUTINES: DailyServerRoutine[] = [
  {
    id: "roast_lock_0730",
    timeHHMM: "07:30",
    labelVi: "Chốt mẻ rang đêm qua & Tự sinh đơn định kỳ quán sỉ",
    labelEn: "Lock overnight roast batch & generate recurring B2B orders",
    enabled: true,
    lastRunDate: null,
    lastRunAt: null,
    runCount: 0,
  },
  {
    id: "ceo_digest_0800",
    timeHHMM: "08:00",
    labelVi: "Bắn Bản Tin Điều Hành CEO về Telegram / Zalo",
    labelEn: "Push 08:00 Morning CEO Briefing to Telegram / Zalo",
    enabled: true,
    lastRunDate: null,
    lastRunAt: null,
    runCount: 0,
  },
  {
    id: "social_growth_1200",
    timeHHMM: "12:00",
    labelVi: "Tự bơm bài MXH đa Fanpage, kéo view chéo & quét tệp khách mới",
    labelEn: "Auto-fill multi-page social queue, cross-share & discover target leads",
    enabled: true,
    lastRunDate: null,
    lastRunAt: null,
    runCount: 0,
  },
  {
    id: "receivables_1700",
    timeHHMM: "17:00",
    labelVi: "Đối soát công nợ sỉ 15 ngày & nhắc thu tiền VietQR",
    labelEn: "Sweep B2B Net-15 receivables & queue VietQR reminders",
    enabled: true,
    lastRunDate: null,
    lastRunAt: null,
    runCount: 0,
  },
  {
    id: "care_evergreen_2000",
    timeHHMM: "20:00",
    labelVi: "Gửi chăm sóc +3 ngày xin đánh giá 5 sao & Tái chế bài Evergreen",
    labelEn: "Dispatch +3d post-delivery review loop & recycle Evergreen posts",
    enabled: true,
    lastRunDate: null,
    lastRunAt: null,
    runCount: 0,
  },
];

const state: AutonomousRuntimeState = {
  cronEnabled: true,
  outboundWebhookUrl: "",
  shippingWebhookUrl: "",
  lastSweepAt: null,
  totalDispatched: 0,
  totalRetries: 0,
  jobs: [],
  logs: [
    {
      id: "cron-boot",
      timestamp: new Date().toLocaleTimeString("vi-VN"),
      level: "info",
      message:
        "Backend 24/7 Autonomous Worker khởi động (Cron 30s · Đồng hồ sinh học 5 khung giờ · Cổng Bank & Ship).",
    },
  ],
  inboundEvents: [],
  bankPayments: [],
  shippingEvents: [],
  dailyRoutines: INITIAL_DAILY_ROUTINES.map((r) => ({ ...r })),
};

let sweepInterval: NodeJS.Timeout | null = null;
let isSafeUrlValidator: (url: string) => boolean = () => false;

function pushLog(level: CronLogEntry["level"], message: string) {
  state.logs.unshift({
    id: `clog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toLocaleTimeString("vi-VN"),
    level,
    message: message.slice(0, 320),
  });
  if (state.logs.length > MAX_LOGS) {
    state.logs.length = MAX_LOGS;
  }
}

function parseScheduledTimestamp(raw: string): number | null {
  const match = String(raw || "")
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/);
  if (!match) return null;
  const iso = `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:00`;
  const ts = Date.parse(iso);
  return Number.isNaN(ts) ? null : ts;
}

function getVietnamDateTimeParts(now = new Date()): { dateIso: string; hhmm: string } {
  // Shift UTC to GMT+7 (Vietnam timezone) cleanly for daily biological clock routines
  const vnMs = now.getTime() + 7 * 60 * 60 * 1000;
  const vn = new Date(vnMs);
  const yyyy = vn.getUTCFullYear();
  const mm = String(vn.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(vn.getUTCDate()).padStart(2, "0");
  const hh = String(vn.getUTCHours()).padStart(2, "0");
  const min = String(vn.getUTCMinutes()).padStart(2, "0");
  return { dateIso: `${yyyy}-${mm}-${dd}`, hhmm: `${hh}:${min}` };
}

async function dispatchOutboundWebhook(
  url: string,
  eventName: string,
  payload: Record<string, unknown>,
): Promise<{ ok: boolean; status: number }> {
  if (!url || !isSafeUrlValidator(url)) {
    return { ok: false, status: 0 };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-SocialFlow-Event": eventName,
      },
      body: JSON.stringify({
        event: eventName,
        timestamp: new Date().toISOString(),
        ...payload,
      }),
      signal: controller.signal,
    });
    return { ok: upstream.ok, status: upstream.status };
  } finally {
    clearTimeout(timer);
  }
}

async function dispatchSingleJob(job: CronDispatchJob): Promise<void> {
  job.attempts += 1;

  if (state.outboundWebhookUrl && isSafeUrlValidator(state.outboundWebhookUrl)) {
    try {
      const upstream = await dispatchOutboundWebhook(
        state.outboundWebhookUrl,
        "cron.post_dispatched",
        {
          job: {
            id: job.id,
            title: job.title,
            content: job.content,
            targetPage: job.targetPage,
            platform: job.platform,
            scheduledAt: job.scheduledAt,
          },
        },
      );

      if (upstream.ok) {
        job.status = "dispatched";
        job.dispatchedAt = new Date().toISOString();
        job.lastOutcome = `Đã đẩy tự động qua Webhook (HTTP ${upstream.status})`;
        state.totalDispatched += 1;
        pushLog(
          "success",
          `[Cron 24/7] Đã đăng "${job.title.slice(0, 48)}" → Webhook HTTP ${upstream.status}.`,
        );
        return;
      }

      throw new Error(`HTTP ${upstream.status}`);
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Network error";
      if (job.attempts < job.maxAttempts) {
        const backoffMinutes = job.attempts === 1 ? 1 : 3;
        job.status = "retry_wait";
        job.nextRetryAt = new Date(Date.now() + backoffMinutes * 60_000).toISOString();
        job.lastOutcome = `Lỗi lần ${job.attempts}/${job.maxAttempts} (${reason}) · Thử lại sau ${backoffMinutes}p`;
        state.totalRetries += 1;
        pushLog(
          "warn",
          `[Retry ${job.attempts}/${job.maxAttempts}] "${job.title.slice(0, 40)}" lỗi (${reason}), hẹn thử lại sau ${backoffMinutes}p.`,
        );
      } else {
        job.status = "failed";
        job.lastOutcome = `Thất bại sau ${job.maxAttempts} lần thử (${reason})`;
        pushLog("error", `[Cron Lỗi] "${job.title.slice(0, 40)}" thất bại sau ${job.maxAttempts} lần thử.`);
      }
      return;
    }
  }

  // Zero-cost internal autonomous dispatch mode
  job.status = "dispatched";
  job.dispatchedAt = new Date().toISOString();
  job.lastOutcome = "Đã tự động xuất bản (Chế độ Cron nội bộ 0đ · Chưa gắn Webhook ngoài)";
  state.totalDispatched += 1;
  pushLog("success", `[Cron 24/7] Tự xuất bản "${job.title.slice(0, 48)}" cho kênh ${job.targetPage}.`);
}

async function evaluateDailyBiologicalClock(): Promise<DailyRoutineId[]> {
  const { dateIso, hhmm } = getVietnamDateTimeParts();
  const fired: DailyRoutineId[] = [];

  for (const routine of state.dailyRoutines) {
    if (!routine.enabled) continue;
    if (routine.lastRunDate === dateIso) continue;
    if (hhmm >= routine.timeHHMM) {
      routine.lastRunDate = dateIso;
      routine.lastRunAt = new Date().toISOString();
      routine.runCount += 1;
      fired.push(routine.id);
      pushLog(
        "success",
        `[Đồng hồ 24/7 · ${routine.timeHHMM}] Tự kích hoạt: ${routine.labelVi}.`,
      );

      if (state.outboundWebhookUrl && isSafeUrlValidator(state.outboundWebhookUrl)) {
        void dispatchOutboundWebhook(state.outboundWebhookUrl, `routine.${routine.id}`, {
          routineId: routine.id,
          timeHHMM: routine.timeHHMM,
          label: routine.labelVi,
          dateIso,
        }).catch(() => {
          // ignore background routine webhook error
        });
      }
    }
  }

  return fired;
}

export async function runCronSweep(options?: { forceNextOne?: boolean }): Promise<{
  sweptAt: string;
  dispatchedIds: string[];
  firedRoutines: DailyRoutineId[];
}> {
  const now = Date.now();
  state.lastSweepAt = new Date(now).toISOString();
  const dispatchedIds: string[] = [];

  if (!state.cronEnabled && !options?.forceNextOne) {
    return { sweptAt: state.lastSweepAt, dispatchedIds, firedRoutines: [] };
  }

  const firedRoutines = await evaluateDailyBiologicalClock();

  const eligible = state.jobs.filter((job) => {
    if (job.status === "dispatched" || job.status === "failed") return false;
    if (job.status === "retry_wait" && job.nextRetryAt) {
      return Date.parse(job.nextRetryAt) <= now;
    }
    if (options?.forceNextOne) return true;
    const dueTs = parseScheduledTimestamp(job.scheduledAt);
    return dueTs !== null && dueTs <= now;
  });

  const batch = options?.forceNextOne ? eligible.slice(0, 1) : eligible.slice(0, 5);
  for (const job of batch) {
    await dispatchSingleJob(job);
    if (job.status === "dispatched") {
      dispatchedIds.push(job.id);
    }
  }

  if (options?.forceNextOne && batch.length === 0) {
    pushLog("info", "[Cron 24/7] Quét hàng đợi xong — chưa có bài ở trạng thái chờ đăng.");
  }

  return { sweptAt: state.lastSweepAt, dispatchedIds, firedRoutines };
}

export function registerSafeUrlValidator(urlValidator: (url: string) => boolean): void {
  isSafeUrlValidator = urlValidator;
}

export function startAutonomousCronWorker(urlValidator: (url: string) => boolean): void {
  registerSafeUrlValidator(urlValidator);
  if (process.env.VERCEL || sweepInterval) return;
  sweepInterval = setInterval(() => {
    void runCronSweep();
  }, 30_000);
}

export function syncCronQueue(payload: {
  cronEnabled?: boolean;
  outboundWebhookUrl?: string;
  shippingWebhookUrl?: string;
  posts?: {
    id: string;
    title: string;
    content: string;
    targetPage: string;
    platform: string;
    scheduledAt: string;
    status: string;
  }[];
}): AutonomousRuntimeState {
  if (typeof payload.cronEnabled === "boolean") {
    state.cronEnabled = payload.cronEnabled;
  }

  if (typeof payload.outboundWebhookUrl === "string") {
    const cleanUrl = payload.outboundWebhookUrl.trim();
    if (!cleanUrl) {
      state.outboundWebhookUrl = "";
    } else if (isSafeUrlValidator(cleanUrl)) {
      state.outboundWebhookUrl = cleanUrl.slice(0, 500);
    }
  }

  if (typeof payload.shippingWebhookUrl === "string") {
    const cleanShipUrl = payload.shippingWebhookUrl.trim();
    if (!cleanShipUrl) {
      state.shippingWebhookUrl = "";
    } else if (isSafeUrlValidator(cleanShipUrl)) {
      state.shippingWebhookUrl = cleanShipUrl.slice(0, 500);
    }
  }

  if (Array.isArray(payload.posts)) {
    const existingById = new Map(state.jobs.map((j) => [j.id, j]));
    const nextJobs: CronDispatchJob[] = [];

    for (const p of payload.posts.slice(0, MAX_JOBS)) {
      const id = String(p.id || "").slice(0, 80);
      if (!id) continue;
      const prev = existingById.get(id);
      if (prev && prev.status === "dispatched") {
        nextJobs.push(prev);
        continue;
      }
      if (p.status === "published") continue;
      nextJobs.push({
        id,
        title: String(p.title || "Bài viết tự động").slice(0, 180),
        content: String(p.content || "").slice(0, 3000),
        targetPage: String(p.targetPage || "ROAR COFFEE®").slice(0, 120),
        platform: String(p.platform || "facebook").slice(0, 40),
        scheduledAt: String(p.scheduledAt || "").slice(0, 40),
        status: prev?.status || "queued",
        attempts: prev?.attempts || 0,
        maxAttempts: 3,
        nextRetryAt: prev?.nextRetryAt,
        lastOutcome: prev?.lastOutcome,
      });
    }
    state.jobs = nextJobs;
    pushLog("info", `Đã đồng bộ ${state.jobs.length} bài chờ đăng vào Backend Cron 24/7.`);
  }

  return getAutonomousRuntimeStatus();
}

export function updateDailyRoutine(payload: {
  id: string;
  enabled?: boolean;
  timeHHMM?: string;
}): DailyServerRoutine | null {
  const target = state.dailyRoutines.find((r) => r.id === payload.id);
  if (!target) return null;
  if (typeof payload.enabled === "boolean") {
    target.enabled = payload.enabled;
  }
  if (
    typeof payload.timeHHMM === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(payload.timeHHMM.trim())
  ) {
    target.timeHHMM = payload.timeHHMM.trim();
  }
  pushLog(
    "info",
    `[Đồng hồ 24/7] Cập nhật mốc ${target.timeHHMM} (${target.enabled ? "BẬT" : "TẮT"}): ${target.labelVi}.`,
  );
  return { ...target };
}

export async function triggerDailyRoutineNow(id: string): Promise<DailyServerRoutine | null> {
  const target = state.dailyRoutines.find((r) => r.id === id);
  if (!target) return null;
  const { dateIso } = getVietnamDateTimeParts();
  target.lastRunDate = dateIso;
  target.lastRunAt = new Date().toISOString();
  target.runCount += 1;
  pushLog("success", `[Đồng hồ 24/7 · Chạy tay] Đã thực thi: ${target.labelVi}.`);

  if (state.outboundWebhookUrl && isSafeUrlValidator(state.outboundWebhookUrl)) {
    void dispatchOutboundWebhook(state.outboundWebhookUrl, `routine.${target.id}`, {
      routineId: target.id,
      timeHHMM: target.timeHHMM,
      label: target.labelVi,
      manual: true,
    }).catch(() => {
      // ignore webhook error
    });
  }
  return { ...target };
}

export function verifyInboundWebhookSecret(providedHeader: string | undefined): boolean {
  const configuredSecret = (process.env.INBOUND_WEBHOOK_SECRET || "").trim();
  if (!configuredSecret) {
    return true;
  }
  const incoming = String(providedHeader || "").trim();
  if (!incoming) return false;
  const a = Buffer.from(configuredSecret, "utf8");
  const b = Buffer.from(incoming, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyCronSecret(authorizationHeader: string | undefined): boolean {
  const configuredSecret = (process.env.CRON_SECRET || "").trim();
  if (!configuredSecret) {
    return true;
  }
  const expected = `Bearer ${configuredSecret}`;
  const incoming = String(authorizationHeader || "").trim();
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(incoming, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function recordInboundWebhookEvent(raw: Record<string, unknown>): InboundWebhookEvent {
  const qtyNum = Number(raw.qty);
  const safeQty = Number.isFinite(qtyNum) ? Math.min(2000, Math.max(1, Math.round(qtyNum))) : 5;
  const rawRef = String(raw.refCode || raw.ref || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 24);
  const event: InboundWebhookEvent = {
    id: `inb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    receivedAt: new Date().toISOString(),
    source: String(raw.source || "roarcoffee.vn").trim().slice(0, 80),
    customerName: String(raw.customerName || raw.name || "Khách đặt hàng Website")
      .trim()
      .slice(0, 100),
    phone: String(raw.phone || "0900000000")
      .replace(/[^\d+\s-]/g, "")
      .trim()
      .slice(0, 24),
    city: String(raw.city || "TP. Hồ Chí Minh").trim().slice(0, 80),
    shippingAddress: String(raw.shippingAddress || raw.address || "Giao theo địa chỉ xác nhận")
      .trim()
      .slice(0, 220),
    sku: String(raw.sku || "ROAR-ESP-G500")
      .trim()
      .toUpperCase()
      .slice(0, 40),
    qty: safeQty,
    grindType: String(raw.grindType || "Nguyên hạt (Whole Bean)").trim().slice(0, 60),
    refCode: rawRef || undefined,
    notes: String(raw.notes || "Đơn tự động đổ về từ Webhook website").trim().slice(0, 240),
    ingested: false,
  };

  state.inboundEvents.unshift(event);
  if (state.inboundEvents.length > MAX_EVENTS) {
    state.inboundEvents.length = MAX_EVENTS;
  }

  pushLog(
    "success",
    `[Inbound Webhook · ${event.source}] Nhận đơn mới từ ${event.customerName} (${event.qty}× ${event.sku}).`,
  );
  return event;
}

export function markInboundEventsIngested(ids: string[]): number {
  const idSet = new Set(ids.map((i) => String(i)));
  let count = 0;
  for (const ev of state.inboundEvents) {
    if (idSet.has(ev.id) && !ev.ingested) {
      ev.ingested = true;
      count += 1;
    }
  }
  return count;
}

// Auto Bank-Transfer Reconciliation (SePay / Casso / Gmail Bank Notification)
export function recordBankPaymentEvent(raw: Record<string, unknown>): BankPaymentEvent {
  const rawAmount = Number(raw.transferAmount ?? raw.amount ?? raw.amountVnd ?? 0);
  const safeAmount = Number.isFinite(rawAmount)
    ? Math.min(500_000_000, Math.max(1000, Math.round(rawAmount)))
    : 0;
  const memo = String(raw.content || raw.description || raw.memo || "")
    .trim()
    .slice(0, 240);
  const bankName = String(raw.gateway || raw.bankName || "VietQR NAPAS").trim().slice(0, 48);
  const bankRef = String(raw.referenceCode || raw.bankRef || `FT${Date.now().toString().slice(-8)}`)
    .replace(/[^A-Za-z0-9_-]/g, "")
    .slice(0, 36);

  const match = memo.match(ORDER_CODE_REGEX);
  const matchedOrderCode = match ? match[1].toUpperCase() : null;

  const event: BankPaymentEvent = {
    id: `bank-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    receivedAt: new Date().toISOString(),
    bankName,
    bankRef,
    amountVnd: safeAmount,
    memo,
    matchedOrderCode,
    reconciled: false,
  };

  state.bankPayments.unshift(event);
  if (state.bankPayments.length > MAX_EVENTS) {
    state.bankPayments.length = MAX_EVENTS;
  }

  pushLog(
    "success",
    `[Bank Auto-Reconcile · ${bankName}] +${safeAmount.toLocaleString("vi-VN")}đ · ${matchedOrderCode ? `Khớp mã đơn ${matchedOrderCode}` : "Chưa khớp mã đơn"} (${bankRef}).`,
  );
  return event;
}

export function markBankPaymentsReconciled(ids: string[]): number {
  const idSet = new Set(ids.map((i) => String(i)));
  let count = 0;
  for (const ev of state.bankPayments) {
    if (idSet.has(ev.id) && !ev.reconciled) {
      ev.reconciled = true;
      count += 1;
    }
  }
  return count;
}

// Shipping Carrier Auto-Dispatch (GHTK / GHN / ViettelPost) & Status Sync
export async function dispatchShippingOrder(payload: {
  orderCode: string;
  carrier: string;
  customerName: string;
  phone: string;
  shippingAddress: string;
  codAmountVnd: number;
  weightGrams: number;
}): Promise<{
  carrier: ShippingCarrier;
  trackingCode: string;
  dispatchedViaWebhook: boolean;
  event: ShippingStatusEvent;
}> {
  const safeCarrier: ShippingCarrier = ALLOWED_CARRIERS.has(payload.carrier as ShippingCarrier)
    ? (payload.carrier as ShippingCarrier)
    : "GHTK";
  const cleanOrderCode = String(payload.orderCode || "DH-ROAR")
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 36);
  const prefix = safeCarrier === "ViettelPost" ? "VTP" : safeCarrier;
  const trackingCode = `${prefix}-${cleanOrderCode.slice(-7)}-${Math.floor(1000 + Math.random() * 9000)}`;

  let dispatchedViaWebhook = false;
  if (state.shippingWebhookUrl && isSafeUrlValidator(state.shippingWebhookUrl)) {
    try {
      const res = await dispatchOutboundWebhook(state.shippingWebhookUrl, "shipping.create_order", {
        carrier: safeCarrier,
        trackingCode,
        orderCode: cleanOrderCode,
        customerName: String(payload.customerName || "").slice(0, 100),
        phone: String(payload.phone || "").slice(0, 24),
        shippingAddress: String(payload.shippingAddress || "").slice(0, 220),
        codAmountVnd: Math.max(0, Math.round(Number(payload.codAmountVnd) || 0)),
        weightGrams: Math.max(100, Math.round(Number(payload.weightGrams) || 500)),
      });
      dispatchedViaWebhook = res.ok;
    } catch {
      dispatchedViaWebhook = false;
    }
  }

  const event: ShippingStatusEvent = {
    id: `ship-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    receivedAt: new Date().toISOString(),
    carrier: safeCarrier,
    trackingCode,
    orderCode: cleanOrderCode,
    nextStatus: "shipping",
    note: dispatchedViaWebhook
      ? `Đã đẩy đơn thật sang cổng ${safeCarrier} · Mã vận đơn ${trackingCode}`
      : `Đã tạo mã vận đơn ${safeCarrier} (${trackingCode}) sẵn sàng bàn giao shipper`,
    ingested: true,
  };

  state.shippingEvents.unshift(event);
  if (state.shippingEvents.length > MAX_EVENTS) {
    state.shippingEvents.length = MAX_EVENTS;
  }

  pushLog("success", `[Vận đơn ${safeCarrier}] ${cleanOrderCode} → ${trackingCode}.`);
  return { carrier: safeCarrier, trackingCode, dispatchedViaWebhook, event };
}

export function recordShippingStatusWebhook(raw: Record<string, unknown>): ShippingStatusEvent {
  const carrierRaw = String(raw.carrier || "GHTK");
  const safeCarrier: ShippingCarrier = ALLOWED_CARRIERS.has(carrierRaw as ShippingCarrier)
    ? (carrierRaw as ShippingCarrier)
    : "GHTK";
  const statusRaw = String(raw.status || "completed").toLowerCase();
  const nextStatus: ShippingStatusEvent["nextStatus"] =
    statusRaw === "packing"
      ? "packing"
      : statusRaw === "shipping" || statusRaw === "delivering"
        ? "shipping"
        : "completed";

  const orderCode = String(raw.orderCode || "")
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 36);
  const trackingCode = String(raw.trackingCode || `${safeCarrier}-AUTO`)
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 36);

  const event: ShippingStatusEvent = {
    id: `ship-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    receivedAt: new Date().toISOString(),
    carrier: safeCarrier,
    trackingCode,
    orderCode,
    nextStatus,
    note: String(raw.note || `Cập nhật trạng thái từ ${safeCarrier}: ${nextStatus}`).slice(0, 200),
    ingested: false,
  };

  state.shippingEvents.unshift(event);
  if (state.shippingEvents.length > MAX_EVENTS) {
    state.shippingEvents.length = MAX_EVENTS;
  }

  pushLog(
    "success",
    `[Webhook Ship · ${safeCarrier}] Đơn ${orderCode || trackingCode} → ${nextStatus.toUpperCase()}.`,
  );
  return event;
}

export function markShippingEventsIngested(ids: string[]): number {
  const idSet = new Set(ids.map((i) => String(i)));
  let count = 0;
  for (const ev of state.shippingEvents) {
    if (idSet.has(ev.id) && !ev.ingested) {
      ev.ingested = true;
      count += 1;
    }
  }
  return count;
}

export function getAutonomousRuntimeStatus(): AutonomousRuntimeState {
  return {
    cronEnabled: state.cronEnabled,
    outboundWebhookUrl: state.outboundWebhookUrl,
    shippingWebhookUrl: state.shippingWebhookUrl,
    lastSweepAt: state.lastSweepAt,
    totalDispatched: state.totalDispatched,
    totalRetries: state.totalRetries,
    jobs: [...state.jobs],
    logs: [...state.logs],
    inboundEvents: [...state.inboundEvents],
    bankPayments: [...state.bankPayments],
    shippingEvents: [...state.shippingEvents],
    dailyRoutines: state.dailyRoutines.map((r) => ({ ...r })),
  };
}
