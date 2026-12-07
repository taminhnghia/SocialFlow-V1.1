// Shared AI Engine Preference (Default: "local" — Standalone 0-cost in-browser engine, no Gemini API or backend required)
import {
  analyzeLocalCommentsToCrm,
  generateLocalAbHook,
  generateLocalAutoScenario,
  generateLocalCampaign,
  generateLocalChatReply,
  generateLocalCompetitorRadar,
  generateLocalDripFunnel,
  generateLocalGroupSpin,
  generateLocalNaturalReply,
  generateLocalSeedingPod,
  generateLocalStrategy,
  generateLocalWeeklyBatch,
} from "../../server/localEngine";

export type AiEngineMode = "local" | "gemini";

const STORAGE_KEY = "socialflow_ai_engine_mode";
const EVENT_NAME = "socialflow-ai-engine-change";

export function getAiEngineMode(): AiEngineMode {
  if (typeof window === "undefined") return "local";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "gemini" ? "gemini" : "local";
  } catch {
    return "local";
  }
}

export function setAiEngineMode(mode: AiEngineMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota / private mode errors
  }
  window.dispatchEvent(new CustomEvent<AiEngineMode>(EVENT_NAME, { detail: mode }));
}

export function subscribeAiEngineMode(listener: (mode: AiEngineMode) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<AiEngineMode>;
    listener(custom.detail === "gemini" ? "gemini" : "local");
  };
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function runInBrowserLocalAi(url: string, body: Record<string, unknown>): Response | null {
  const path = url.split("?")[0];
  const lang = body.language === "en" ? "en" : "vi";

  switch (path) {
    case "/api/ai/campaign":
      return jsonResponse(
        generateLocalCampaign({
          topic: String(body.topic || ""),
          goal: typeof body.goal === "string" ? body.goal : undefined,
          platforms: Array.isArray(body.platforms) ? (body.platforms as string[]) : undefined,
          personaName: typeof body.personaName === "string" ? body.personaName : undefined,
          personaTone: typeof body.personaTone === "string" ? body.personaTone : undefined,
          language: lang,
        }),
      );
    case "/api/ai/natural-reply":
      return jsonResponse(
        generateLocalNaturalReply({
          contactName: typeof body.contactName === "string" ? body.contactName : undefined,
          contextMessage: String(body.contextMessage || ""),
          pastMemory: typeof body.pastMemory === "string" ? body.pastMemory : undefined,
          personaName: typeof body.personaName === "string" ? body.personaName : undefined,
          personaTone: typeof body.personaTone === "string" ? body.personaTone : undefined,
          channel:
            body.channel === "dm" || body.channel === "friend_greeting" ? body.channel : "comment",
          language: lang,
        }),
      );
    case "/api/ai/spin-group-post":
      return jsonResponse(
        generateLocalGroupSpin({
          baseContent: String(body.baseContent || ""),
          groupNames: Array.isArray(body.groupNames) ? (body.groupNames as string[]) : undefined,
          personaTone: typeof body.personaTone === "string" ? body.personaTone : undefined,
          language: lang,
        }),
      );
    case "/api/ai/strategy":
      return jsonResponse(
        generateLocalStrategy({
          metricsSummary:
            body.metricsSummary && typeof body.metricsSummary === "object"
              ? (body.metricsSummary as Record<string, unknown>)
              : undefined,
          timeframe: typeof body.timeframe === "string" ? body.timeframe : undefined,
          language: lang,
        }),
      );
    case "/api/ai/chat":
      return jsonResponse(
        generateLocalChatReply({
          message: String(body.message || ""),
          personaName: typeof body.personaName === "string" ? body.personaName : undefined,
          language: lang,
        }),
      );
    case "/api/ai/auto-scenario":
      return jsonResponse(
        generateLocalAutoScenario({
          topic: String(body.topic || ""),
          goal: typeof body.goal === "string" ? body.goal : undefined,
          personaName: typeof body.personaName === "string" ? body.personaName : undefined,
          personaTone: typeof body.personaTone === "string" ? body.personaTone : undefined,
          targetPages: Array.isArray(body.targetPages) ? (body.targetPages as string[]) : undefined,
          language: lang,
        }),
      );
    case "/api/ai/ab-hook":
      return jsonResponse(
        generateLocalAbHook({
          topic: String(body.topic || ""),
          platform: typeof body.platform === "string" ? body.platform : undefined,
          personaTone: typeof body.personaTone === "string" ? body.personaTone : undefined,
          language: lang,
        }),
      );
    case "/api/ai/comment-to-crm":
      return jsonResponse(
        analyzeLocalCommentsToCrm({
          comments: Array.isArray(body.comments)
            ? (body.comments as { id: string; authorName: string; text: string; postTitle?: string }[])
            : [],
          productContext: typeof body.productContext === "string" ? body.productContext : undefined,
          personaName: typeof body.personaName === "string" ? body.personaName : undefined,
          personaTone: typeof body.personaTone === "string" ? body.personaTone : undefined,
          language: lang,
        }),
      );
    case "/api/ai/competitor-radar":
      return jsonResponse(
        generateLocalCompetitorRadar({
          nicheOrCompetitor: String(body.nicheOrCompetitor || ""),
          platform: typeof body.platform === "string" ? body.platform : undefined,
          personaTone: typeof body.personaTone === "string" ? body.personaTone : undefined,
          language: lang,
        }),
      );
    case "/api/ai/seeding-pod":
      return jsonResponse(
        generateLocalSeedingPod({
          postTitle: String(body.postTitle || ""),
          postContent: typeof body.postContent === "string" ? body.postContent : undefined,
          personaName: typeof body.personaName === "string" ? body.personaName : undefined,
          language: lang,
        }),
      );
    case "/api/ai/drip-funnel":
      return jsonResponse(
        generateLocalDripFunnel({
          contactName: typeof body.contactName === "string" ? body.contactName : undefined,
          interest: typeof body.interest === "string" ? body.interest : undefined,
          city: typeof body.city === "string" ? body.city : undefined,
          memory: typeof body.memory === "string" ? body.memory : undefined,
          valueOffer: typeof body.valueOffer === "string" ? body.valueOffer : undefined,
          personaName: typeof body.personaName === "string" ? body.personaName : undefined,
          personaTone: typeof body.personaTone === "string" ? body.personaTone : undefined,
          language: lang,
        }),
      );
    case "/api/ai/weekly-batch":
      return jsonResponse(
        generateLocalWeeklyBatch({
          brandTopic: String(body.brandTopic || ""),
          websiteUrl: typeof body.websiteUrl === "string" ? body.websiteUrl : undefined,
          personaName: typeof body.personaName === "string" ? body.personaName : undefined,
          targetPages: Array.isArray(body.targetPages) ? (body.targetPages as string[]) : undefined,
          language: lang,
        }),
      );
    case "/api/ai/tts-dub":
      return jsonResponse({
        localBrowserTts: true,
        message:
          lang === "vi"
            ? "Đang phát giọng đọc chuẩn Tiếng Việt / Tiếng Anh trực tiếp trên trình duyệt (0đ, không cần API)."
            : "Playing native Vietnamese / English voiceover directly in your browser (0-cost, no API needed).",
      });
    default:
      return null;
  }
}

export async function aiPost(url: string, body: Record<string, unknown>): Promise<Response> {
  const mode = getAiEngineMode();

  // In default 0-cost "local" mode, execute directly in-browser so pure static deploys (Vercel Free / Netlify) work instantly with zero backend!
  if (mode === "local") {
    const localRes = runInBrowserLocalAi(url, body);
    if (localRes) return localRes;
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-AI-Engine": mode,
      },
      body: JSON.stringify({ ...body, engineMode: mode }),
    });
    const contentType = res.headers.get("content-type") || "";
    if (res.ok && contentType.includes("application/json")) {
      return res;
    }
    // Automatic graceful fallback to 0-cost in-browser engine on static hosting (no backend)
    const fallback = runInBrowserLocalAi(url, body);
    if (fallback) return fallback;
    return res;
  } catch {
    const fallback = runInBrowserLocalAi(url, body);
    if (fallback) return fallback;
    return jsonResponse({ error: "Không thể kết nối máy chủ." }, 503);
  }
}
