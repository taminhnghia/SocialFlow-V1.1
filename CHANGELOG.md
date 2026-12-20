# Changelog

## V1.2.0 — Production Hardening & Architecture Upgrade (2026-12-19)

### Fixed (P0 False-Positive & Reliability Bugs)
- Removed fake `"published"` / `"dispatched"` / fake shipping tracking code behavior across `server/autonomousRuntime.ts`, `src/utils/publishBridge.ts`, `src/utils/localApiRouter.ts`, `src/components/SchedulerView.tsx`, `src/components/OrdersAndLabelsTab.tsx`, and `src/components/RoasterMobileView.tsx`.
- Static browser fallback router now returns honest `503 STATIC_BACKEND_UNAVAILABLE` for proxy-only endpoints (`/api/webhooks/test`, `/api/alerts/telegram`, `/api/social/publish-facebook`, `/api/webhooks/shipping-dispatch`).
- Classified outbound HTTP timeouts as `unknown_delivery` so jobs pause at `confirmation_pending` instead of blindly retrying into duplicate posts.

### Added
- Canonical 12-state automation job machine (`src/types/automation.ts`) with `Asia/Ho_Chi_Minh` timezone parsing, jittered exponential backoff (`1m/3m/10m/30m`), and `Retry-After` handling.
- Atomic worker lease claiming & expired-lease recovery plus durable JSON persistence (`server/persistence/jobQueueStore.ts`) with honest `memory-ephemeral` serverless fallback.
- Structured JSON logger with secret redaction (`server/utils/structuredLogger.ts`).
- New backend endpoints in `server.ts`: `GET /api/system/health`, `GET /api/system/logs`, `GET /api/social/capabilities`, `POST /api/automation/mode`, `GET /api/automation/jobs`, `POST /api/automation/jobs/:id/retry`, `POST /api/automation/jobs/:id/cancel`, `POST /api/automation/jobs/:id/confirm`.
- `src/components/SystemHealthPanel.tsx` mounted in `AutonomousOpsTab.tsx` for real backend diagnostics, `DEMO`/`LIVE` mode toggle, job filtering/retry/cancel, and structured log inspection.
- Multi-tenant `workspaces/{workspaceId}` rules (`automationJobs`, `automationLogs`, `automationSettings`) in `firestore.rules`.
- Order/payment/shipping reliability helpers (`server/utils/orderReliability.ts`), bank/shipping webhook idempotency deduplication, AI provider abstraction (`src/utils/aiProvider.ts`, `auto | gemini | local` mode, request deduplication, `X-AI-Engine-Used` / `X-AI-Fallback` headers).
- Automated test suite (`tests/v12.test.ts`, 14 tests via `node:test`) and GitHub Actions CI workflow (`.github/workflows/ci.yml`).
