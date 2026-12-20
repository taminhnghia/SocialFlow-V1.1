import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyDeliveryError,
  computeBackoffDelayMs,
  isValidJobTransition,
  parseRetryAfterMs,
  parseScheduledAtToUtcMs,
  summarizeJobStatuses,
} from "../src/types/automation";
import {
  claimJobForWorker,
  confirmJobPublished,
  dispatchJobById,
  dispatchShippingOrder,
  dispatchSingleJob,
  getAutonomousRuntimeStatus,
  recordBankPaymentEvent,
  recordShippingStatusWebhook,
  registerSafeUrlValidator,
  resetAutonomousRuntimeForTest,
  runCronSweep,
  syncCronQueue,
  verifyCronSecret,
  verifyInboundWebhookSecret,
} from "../server/autonomousRuntime";
import {
  canAccessWorkspace,
  mapToCanonicalRole,
} from "../server/middleware/authMiddleware";
import {
  calculateServerOrderTotals,
  isOutOfOrderShippingEvent,
  isValidOrderTransition,
  isValidPaymentTransition,
} from "../server/utils/orderReliability";
import {
  attachAiMetadataHeaders,
  buildAiRequestKey,
  runDeduplicatedRequest,
  safeParseAiJson,
} from "../src/utils/aiProvider";
import {
  clearStructuredLogsForTest,
  getRecentStructuredLogs,
  logStructured,
} from "../server/utils/structuredLogger";

const allowHttpsExample = (url: string) => url.startsWith("https://example.com/");

test("timezone parsing parses Asia/Ho_Chi_Minh without 7-hour drift", () => {
  const utcMs = parseScheduledAtToUtcMs("2026-12-20 08:30", "Asia/Ho_Chi_Minh");
  assert.ok(utcMs !== null);
  assert.equal(new Date(utcMs).toISOString(), "2026-12-20T01:30:00.000Z");
});

test("job state machine enforces valid transitions and blocks fake jumps", () => {
  assert.equal(isValidJobTransition("queued", "processing"), true);
  assert.equal(isValidJobTransition("processing", "dispatched"), true);
  assert.equal(isValidJobTransition("dispatched", "published"), true);
  assert.equal(isValidJobTransition("queued", "published"), false);
  assert.equal(isValidJobTransition("published", "failed"), false);
});

test("retry backoff follows 1m/3m/10m/30m schedule and honors Retry-After", () => {
  const d1 = computeBackoffDelayMs({ attempt: 1, jitterRatio: 0 });
  const d2 = computeBackoffDelayMs({ attempt: 2, jitterRatio: 0 });
  const d3 = computeBackoffDelayMs({ attempt: 3, jitterRatio: 0 });
  const d4 = computeBackoffDelayMs({ attempt: 4, jitterRatio: 0 });
  assert.equal(d1, 60_000);
  assert.equal(d2, 180_000);
  assert.equal(d3, 600_000);
  assert.equal(d4, 1_800_000);

  const retryAfter = parseRetryAfterMs("120");
  assert.equal(retryAfter, 120_000);
  assert.equal(computeBackoffDelayMs({ attempt: 1, retryAfterHeader: "120", jitterRatio: 0 }), 120_000);
});

test("error classifier categorizes auth, rate limit, server, and timeout errors", () => {
  assert.equal(classifyDeliveryError({ httpStatus: 401 }), "authentication");
  assert.equal(classifyDeliveryError({ httpStatus: 429 }), "rate_limited");
  assert.equal(classifyDeliveryError({ httpStatus: 503 }), "temporary");
  assert.equal(classifyDeliveryError({ httpStatus: 0, timedOut: true }), "unknown_delivery");
});

test("cron sweep skips future jobs and simulates due jobs in demo mode (never published)", async () => {
  resetAutonomousRuntimeForTest({ executionMode: "demo" });
  registerSafeUrlValidator(allowHttpsExample);

  const pastIso = new Date(Date.now() - 120_000).toISOString();
  const futureIso = new Date(Date.now() + 3_600_000).toISOString();
  syncCronQueue({
    posts: [
      {
        id: "job-due",
        title: "Due Post",
        content: "Body",
        targetPage: "Page A",
        platform: "facebook",
        scheduledAt: pastIso,
        status: "scheduled",
      },
      {
        id: "job-future",
        title: "Future Post",
        content: "Body",
        targetPage: "Page A",
        platform: "facebook",
        scheduledAt: futureIso,
        status: "scheduled",
      },
    ],
  });

  const sweep = await runCronSweep();
  assert.deepEqual(sweep.simulatedIds, ["job-due"]);
  assert.deepEqual(sweep.dispatchedIds, []);

  const status = getAutonomousRuntimeStatus();
  const due = status.jobs.find((j) => j.id === "job-due");
  const future = status.jobs.find((j) => j.id === "job-future");
  assert.equal(due?.status, "simulated");
  assert.equal(future?.status, "queued");
  assert.equal(status.totalPublished, 0);
  assert.equal(status.totalSimulated, 1);
  assert.equal(summarizeJobStatuses(status.jobs).simulated, 1);
});

test("atomic lease prevents duplicate claim and recovers expired lease", () => {
  resetAutonomousRuntimeForTest({ executionMode: "demo" });
  syncCronQueue({
    posts: [
      {
        id: "job-lease",
        title: "Lease Test",
        content: "Body",
        targetPage: "Page A",
        platform: "facebook",
        scheduledAt: new Date().toISOString(),
        status: "scheduled",
      },
    ],
  });
  const job = getAutonomousRuntimeStatus().jobs[0];
  const t0 = Date.now();
  assert.equal(claimJobForWorker(job, "worker-1", t0, 30_000), true);
  assert.equal(claimJobForWorker(job, "worker-2", t0 + 5_000, 30_000), false);
  assert.equal(claimJobForWorker(job, "worker-2", t0 + 35_000, 30_000), true);
  assert.equal(job.workerId, "worker-2");
});

test("live mode returns configuration_required without webhook, never published", async () => {
  resetAutonomousRuntimeForTest({ executionMode: "live" });
  registerSafeUrlValidator(allowHttpsExample);
  syncCronQueue({
    outboundWebhookUrl: "",
    posts: [
      {
        id: "job-live-noconfig",
        title: "No Webhook",
        content: "Body",
        targetPage: "Page A",
        platform: "facebook",
        scheduledAt: new Date(Date.now() - 60_000).toISOString(),
        status: "scheduled",
      },
    ],
  });
  const sweep = await runCronSweep();
  assert.deepEqual(sweep.configRequiredIds, ["job-live-noconfig"]);
  const status = getAutonomousRuntimeStatus();
  assert.equal(status.jobs[0].status, "configuration_required");
  assert.equal(status.totalPublished, 0);
});

test("live webhook HTTP 2xx marks dispatched; explicit confirm transitions to published", async () => {
  resetAutonomousRuntimeForTest({ executionMode: "live" });
  registerSafeUrlValidator(allowHttpsExample);
  syncCronQueue({
    outboundWebhookUrl: "https://example.com/hook",
    posts: [
      {
        id: "job-live-dispatch",
        title: "Dispatch Post",
        content: "Body",
        targetPage: "Page A",
        platform: "facebook",
        scheduledAt: new Date(Date.now() - 60_000).toISOString(),
        status: "scheduled",
      },
    ],
  });

  const dispatched = await dispatchJobById("job-live-dispatch", {
    fetcher: async () => ({
      ok: true,
      status: 202,
      retryAfterHeader: null,
      body: { accepted: true },
      timedOut: false,
    }),
  });
  assert.equal(dispatched?.status, "dispatched");

  // Confirm via explicit provider post ID
  const confirmed = confirmJobPublished("job-live-dispatch", {
    externalPostId: "fb_123456789",
    externalPostUrl: "https://facebook.com/posts/123456789",
  });
  assert.ok(confirmed);
  assert.equal(confirmed.status, "published");
  assert.equal(confirmed.externalPostId, "fb_123456789");
});

test("live timeout marks confirmation_pending instead of blind retry", async () => {
  resetAutonomousRuntimeForTest({ executionMode: "live" });
  registerSafeUrlValidator(allowHttpsExample);
  syncCronQueue({
    outboundWebhookUrl: "https://example.com/hook",
    posts: [
      {
        id: "job-timeout",
        title: "Timeout Post",
        content: "Body",
        targetPage: "Page A",
        platform: "facebook",
        scheduledAt: new Date(Date.now() - 60_000).toISOString(),
        status: "scheduled",
      },
    ],
  });
  const job = getAutonomousRuntimeStatus().jobs[0];
  await dispatchSingleJob(job, {
    fetcher: async () => ({
      ok: false,
      status: 0,
      retryAfterHeader: null,
      body: null,
      timedOut: true,
      networkError: "AbortError",
    }),
  });
  assert.equal(job.status, "confirmation_pending");
});

test("live retryable error enters retry_wait and exhausts into failed", async () => {
  resetAutonomousRuntimeForTest({ executionMode: "live" });
  registerSafeUrlValidator(allowHttpsExample);
  syncCronQueue({
    outboundWebhookUrl: "https://example.com/hook",
    posts: [
      {
        id: "job-retry",
        title: "Retry Post",
        content: "Body",
        targetPage: "Page A",
        platform: "facebook",
        scheduledAt: new Date(Date.now() - 60_000).toISOString(),
        status: "scheduled",
      },
    ],
  });
  const job = getAutonomousRuntimeStatus().jobs[0];
  const failingFetch = async () => ({
    ok: false,
    status: 503,
    retryAfterHeader: "60",
    body: null,
    timedOut: false,
  });
  await dispatchSingleJob(job, { fetcher: failingFetch });
  assert.equal(job.status, "retry_wait");
  job.attempts = job.maxAttempts - 1;
  await dispatchSingleJob(job, { fetcher: failingFetch });
  assert.equal(job.status, "failed");
});

test("RBAC role mapping, workspace isolation, and secret verification", () => {
  const baseProfile = {
    authType: "member" as const,
    status: "active" as const,
    twoFactorEnabled: false,
    assignedPages: 1,
    lastActive: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  const adminMember = {
    ...baseProfile,
    id: "u-admin",
    displayName: "Admin",
    username: "admin",
    email: "taminhnghia.vn@gmail.com",
    role: "admin" as const,
  };
  const ownerMember = {
    ...baseProfile,
    id: "u-owner",
    displayName: "Owner",
    username: "owner",
    email: "owner@example.com",
    role: "admin" as const,
  };
  const viewerMember = {
    ...baseProfile,
    id: "u-viewer",
    displayName: "Viewer",
    username: "viewer",
    email: "viewer@example.com",
    role: "viewer" as const,
  };

  assert.equal(mapToCanonicalRole(adminMember), "super_admin");
  assert.equal(mapToCanonicalRole(ownerMember), "workspace_owner");
  assert.equal(mapToCanonicalRole(viewerMember), "viewer");

  const viewerCtx = {
    member: viewerMember,
    canonicalRole: "viewer" as const,
    workspaceId: "ws-a",
  };
  assert.equal(canAccessWorkspace(viewerCtx, "ws-a"), true);
  assert.equal(canAccessWorkspace(viewerCtx, "ws-b"), false);

  const prevCron = process.env.CRON_SECRET;
  const prevReqCron = process.env.REQUIRE_CRON_SECRET;
  process.env.CRON_SECRET = "";
  process.env.REQUIRE_CRON_SECRET = "true";
  assert.equal(verifyCronSecret(undefined), false);
  process.env.CRON_SECRET = "secret-123";
  assert.equal(verifyCronSecret("Bearer secret-123"), true);
  assert.equal(verifyCronSecret("Bearer wrong"), false);
  process.env.CRON_SECRET = prevCron;
  process.env.REQUIRE_CRON_SECRET = prevReqCron;

  const prevHook = process.env.INBOUND_WEBHOOK_SECRET;
  const prevReqHook = process.env.REQUIRE_WEBHOOK_SECRET;
  process.env.INBOUND_WEBHOOK_SECRET = "";
  process.env.REQUIRE_WEBHOOK_SECRET = "true";
  assert.equal(verifyInboundWebhookSecret(undefined), false);
  process.env.INBOUND_WEBHOOK_SECRET = "hook-xyz";
  assert.equal(verifyInboundWebhookSecret("hook-xyz"), true);
  assert.equal(verifyInboundWebhookSecret("bad"), false);
  process.env.INBOUND_WEBHOOK_SECRET = prevHook;
  process.env.REQUIRE_WEBHOOK_SECRET = prevReqHook;
});

test("order reliability: server integer VNĐ totals, transitions, shipping out-of-order guard, and idempotency", async () => {
  const totals = calculateServerOrderTotals({
    items: [{ sku: "ROAR-ESP-500", unitPriceVnd: 150_000, qty: 2 }],
    discountVnd: 20_000,
    shippingFeeVnd: 30_000,
  });
  assert.equal(totals.subtotalVnd, 300_000);
  assert.equal(totals.discountVnd, 20_000);
  assert.equal(totals.shippingFeeVnd, 30_000);
  assert.equal(totals.totalVnd, 310_000);
  assert.equal(totals.itemCount, 2);

  assert.equal(isValidOrderTransition("pending", "confirmed"), true);
  assert.equal(isValidOrderTransition("delivered", "pending"), false);
  assert.equal(isValidPaymentTransition("unpaid", "paid"), true);
  assert.equal(isValidPaymentTransition("refunded", "paid"), false);
  assert.equal(isOutOfOrderShippingEvent("delivered", "shipping"), true);
  assert.equal(isOutOfOrderShippingEvent("processing", "shipping"), false);

  resetAutonomousRuntimeForTest({ executionMode: "live" });
  const bank1 = recordBankPaymentEvent({
    bankRef: "FT99887766",
    amountVnd: 332_400,
    content: "Thanh toan DH-ROAR-101-AB",
  });
  const bank2 = recordBankPaymentEvent({
    bankRef: "FT99887766",
    amountVnd: 332_400,
    content: "Thanh toan DH-ROAR-101-AB",
  });
  assert.equal(Boolean(bank1.duplicate), false);
  assert.equal(bank2.duplicate, true);
  assert.equal(bank2.id, bank1.id);

  const ship1 = recordShippingStatusWebhook({
    carrier: "GHTK",
    trackingCode: "S123",
    orderCode: "DH-ROAR-101-AB",
    status: "completed",
  });
  const ship2 = recordShippingStatusWebhook({
    carrier: "GHTK",
    trackingCode: "S123",
    orderCode: "DH-ROAR-101-AB",
    status: "completed",
  });
  assert.equal(Boolean(ship1.duplicate), false);
  assert.equal(ship2.duplicate, true);

  const dispatchRes = await dispatchShippingOrder({
    orderCode: "DH-ROAR-101-AB",
    carrier: "GHTK",
    customerName: "Nguyen Van A",
    phone: "0900000000",
    shippingAddress: "HCM",
    codAmountVnd: 0,
    weightGrams: 500,
  });
  assert.equal(dispatchRes.status, "configuration_required");
  assert.equal(dispatchRes.trackingCode, null);
});

test("AI provider helpers: JSON guard, deduplication, and attribution headers", async () => {
  const isObj = (v: unknown): v is { ok: boolean } =>
    Boolean(v && typeof v === "object" && "ok" in v && typeof (v as { ok: unknown }).ok === "boolean");
  const parsed = safeParseAiJson("```json\n{\"ok\":true}\n```", isObj, { ok: false });
  assert.equal(parsed.ok, true);
  assert.equal(parsed.recovered, true);
  assert.equal(parsed.data.ok, true);

  const fallback = safeParseAiJson("not json", isObj, { ok: false });
  assert.equal(fallback.ok, false);
  assert.equal(fallback.data.ok, false);

  let executions = 0;
  const key = buildAiRequestKey("/api/ai/campaign", { topic: "coffee" });
  const run = () =>
    runDeduplicatedRequest(key, async () => {
      executions += 1;
      await new Promise((r) => setTimeout(r, 20));
      return new Response(JSON.stringify({ n: executions }), {
        headers: { "Content-Type": "application/json" },
      });
    });
  const [r1, r2] = await Promise.all([run(), run()]);
  assert.equal(executions, 1);
  assert.deepEqual(await r1.json(), await r2.json());

  const decorated = attachAiMetadataHeaders(new Response("{}", { status: 200 }), {
    requestedMode: "auto",
    actualEngineUsed: "local",
    fellBackToLocal: true,
    durationMs: 12,
  });
  assert.equal(decorated.headers.get("X-AI-Engine-Requested"), "auto");
  assert.equal(decorated.headers.get("X-AI-Engine-Used"), "local");
  assert.equal(decorated.headers.get("X-AI-Fallback"), "true");
});

test("structured logger redacts sensitive secrets", () => {
  clearStructuredLogsForTest();
  logStructured({
    level: "info",
    module: "test",
    action: "redact_check",
    workspaceId: "test-ws",
    result: "ok",
    message: "Bearer abcdefghijklmnop token=secretvalue123 api_key=mykey123456",
  });
  const logs = getRecentStructuredLogs({ limit: 5 });
  assert.equal(logs.length, 1);
  assert.equal(logs[0].message.includes("abcdefghijklmnop"), false);
  assert.equal(logs[0].message.includes("secretvalue123"), false);
  assert.equal(logs[0].message.includes("mykey123456"), false);
});

test("DurableQueueStore persists queue across instance restart and reports memory-ephemeral on Vercel", async () => {
  const fs = await import("node:fs");
  const os = await import("node:os");
  const path = await import("node:path");
  const { DurableQueueStore } = await import("../server/persistence/jobQueueStore");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sf-queue-test-"));
  const filePath = path.join(tmpDir, "runtime.json");
  try {
    const store1 = new DurableQueueStore<{ mode: string; jobs: string[] }>({ filePath });
    assert.equal(store1.getStatus().backend, "file-atomic");
    assert.equal(store1.save({ mode: "live", jobs: ["j1", "j2"] }), true);

    const store2 = new DurableQueueStore<{ mode: string; jobs: string[] }>({ filePath });
    const loaded = store2.load();
    assert.deepEqual(loaded, { mode: "live", jobs: ["j1", "j2"] });

    const prevVercel = process.env.VERCEL;
    process.env.VERCEL = "1";
    const serverlessStore = new DurableQueueStore<{ mode: string }>({ filePath });
    assert.equal(serverlessStore.getStatus().backend, "memory-ephemeral");
    assert.equal(serverlessStore.getStatus().durable, false);
    assert.equal(serverlessStore.save({ mode: "demo" }), false);
    process.env.VERCEL = prevVercel;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
