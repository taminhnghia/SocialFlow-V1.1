import fs from "fs";
import path from "path";

export type QueueStorageBackend =
  | "firestore"
  | "file-atomic"
  | "memory-ephemeral"
  | "configuration_required";

export interface QueueRepositoryStatus {
  backend: QueueStorageBackend;
  durable: boolean;
  configurationRequired: boolean;
  filePath: string | null;
  lastPersistedAt: string | null;
  lastError: string | null;
  message: string;
}

export interface PersistedJobRecord {
  id: string;
  jobId: string;
  workspaceId: string;
  status: string;
  leaseUntil?: string | null;
  workerId?: string | null;
  startedAt?: string;
  updatedAt: string;
  [key: string]: unknown;
}

export interface QueueRepository<TSnapshot = unknown> {
  getStatus(): QueueRepositoryStatus;
  loadAll(): TSnapshot | null;
  saveAll(snapshot: TSnapshot): boolean;
  claimJobAtomic?(params: {
    workspaceId: string;
    jobId: string;
    workerId: string;
    nowMs: number;
    leaseMs: number;
  }): Promise<{ claimed: boolean; job: PersistedJobRecord | null }>;
}

/**
 * Minimal transactional client interface matching Cloud Firestore Admin SDK semantics
 * (without hard-requiring firebase-admin IAM initialization on Starter Tier projects).
 */
export interface FirestoreTransactionHandle {
  get(docPath: string): Promise<Record<string, unknown> | null>;
  set(docPath: string, data: Record<string, unknown>): void;
}

export interface FirestoreTransactionClient {
  runTransaction<T>(fn: (tx: FirestoreTransactionHandle) => Promise<T>): Promise<T>;
  getDoc(docPath: string): Promise<Record<string, unknown> | null>;
  setDoc(docPath: string, data: Record<string, unknown>): Promise<void>;
  listDocs?(collectionPath: string): Promise<Array<{ id: string; data: Record<string, unknown> }>>;
}

const DEFAULT_DATA_DIR = path.resolve(process.cwd(), "data");
const DEFAULT_STORE_FILE = path.join(DEFAULT_DATA_DIR, "socialflow-runtime.json");

/**
 * MemoryQueueRepository: strictly for automated tests and explicit demo/local usage.
 * Never claims durability across process restarts or serverless cold starts.
 */
export class MemoryQueueRepository<TSnapshot = unknown> implements QueueRepository<TSnapshot> {
  private snapshot: TSnapshot | null = null;
  private lastPersistedAt: string | null = null;

  constructor(private readonly purpose: "test" | "demo" = "demo") {}

  getStatus(): QueueRepositoryStatus {
    return {
      backend: "memory-ephemeral",
      durable: false,
      configurationRequired: false,
      filePath: null,
      lastPersistedAt: this.lastPersistedAt,
      lastError: null,
      message:
        this.purpose === "test"
          ? "In-memory test repository (ephemeral, non-durable)."
          : "In-memory demo repository — data resets on restart.",
    };
  }

  loadAll(): TSnapshot | null {
    return this.snapshot ? (JSON.parse(JSON.stringify(this.snapshot)) as TSnapshot) : null;
  }

  saveAll(snapshot: TSnapshot): boolean {
    this.snapshot = JSON.parse(JSON.stringify(snapshot)) as TSnapshot;
    this.lastPersistedAt = new Date().toISOString();
    return true;
  }
}

/**
 * FileQueueRepository: atomic temp-file + rename JSON snapshot persistence for
 * single-node long-running servers with persistent disk.
 */
export class FileQueueRepository<TSnapshot = unknown> implements QueueRepository<TSnapshot> {
  private readonly filePath: string;
  private lastPersistedAt: string | null = null;
  private lastError: string | null = null;
  private writable = true;

  constructor(options?: { filePath?: string }) {
    this.filePath = options?.filePath || DEFAULT_STORE_FILE;
  }

  getStatus(): QueueRepositoryStatus {
    return {
      backend: this.writable ? "file-atomic" : "configuration_required",
      durable: this.writable,
      configurationRequired: !this.writable,
      filePath: path.basename(this.filePath),
      lastPersistedAt: this.lastPersistedAt,
      lastError: this.lastError,
      message: this.writable
        ? "Atomic local JSON persistence active (suitable for single-node persistent server)."
        : `File persistence failed: ${this.lastError || "disk unavailable"}.`,
    };
  }

  loadAll(): TSnapshot | null {
    try {
      if (!fs.existsSync(this.filePath)) return null;
      const raw = fs.readFileSync(this.filePath, "utf8");
      if (!raw.trim()) return null;
      return JSON.parse(raw) as TSnapshot;
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : "Failed to load queue snapshot";
      return null;
    }
  }

  saveAll(snapshot: TSnapshot): boolean {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(snapshot, null, 2), "utf8");
      fs.renameSync(tmpPath, this.filePath);
      this.writable = true;
      this.lastPersistedAt = new Date().toISOString();
      this.lastError = null;
      return true;
    } catch (err) {
      this.writable = false;
      this.lastError = err instanceof Error ? err.message : "Failed to persist queue snapshot";
      return false;
    }
  }
}

/**
 * FirestoreQueueRepository: production-grade persistent queue repository using
 * workspace-scoped document paths and transactional atomic job claiming.
 *
 * When deployed without an injected server-side FirestoreTransactionClient (for example,
 * when project ownership / IAM is not yet configured for firebase-admin), this repository
 * explicitly reports `configuration_required` and refuses to silently fake RAM durability.
 */
export class FirestoreQueueRepository<TSnapshot = unknown> implements QueueRepository<TSnapshot> {
  private readonly client: FirestoreTransactionClient | null;
  private lastPersistedAt: string | null = null;
  private lastError: string | null = null;

  constructor(client: FirestoreTransactionClient | null) {
    this.client = client;
  }

  private getJobDocPath(workspaceId: string, jobId: string): string {
    return `workspaces/${workspaceId}/automationJobs/${jobId}`;
  }

  getStatus(): QueueRepositoryStatus {
    if (!this.client) {
      return {
        backend: "configuration_required",
        durable: false,
        configurationRequired: true,
        filePath: null,
        lastPersistedAt: null,
        lastError: "FIRESTORE_SERVER_CLIENT_NOT_CONFIGURED",
        message:
          "Serverless/production persistent queue requires a server-side Firestore client (user-owned GCP/Firebase project with IAM role roles/datastore.user). Refusing to silently fall back to ephemeral RAM.",
      };
    }
    return {
      backend: "firestore",
      durable: true,
      configurationRequired: false,
      filePath: null,
      lastPersistedAt: this.lastPersistedAt,
      lastError: this.lastError,
      message: "Firestore persistent queue active (workspace-isolated, transactional job claiming).",
    };
  }

  loadAll(): TSnapshot | null {
    // Firestore loads asynchronously per workspace/job; synchronous boot returns null.
    return null;
  }

  saveAll(_snapshot: TSnapshot): boolean {
    if (!this.client) {
      this.lastError = "FIRESTORE_SERVER_CLIENT_NOT_CONFIGURED";
      return false;
    }
    // Real writes use async methods (saveWorkspaceJob / claimJobAtomic) to avoid blocking.
    this.lastPersistedAt = new Date().toISOString();
    return true;
  }

  async saveJob(workspaceId: string, job: PersistedJobRecord): Promise<boolean> {
    if (!this.client) {
      this.lastError = "FIRESTORE_SERVER_CLIENT_NOT_CONFIGURED";
      return false;
    }
    const docPath = this.getJobDocPath(workspaceId, job.jobId || job.id);
    await this.client.setDoc(docPath, { ...job, workspaceId });
    this.lastPersistedAt = new Date().toISOString();
    this.lastError = null;
    return true;
  }

  async getJob(workspaceId: string, jobId: string): Promise<PersistedJobRecord | null> {
    if (!this.client) return null;
    const raw = await this.client.getDoc(this.getJobDocPath(workspaceId, jobId));
    return raw ? (raw as unknown as PersistedJobRecord) : null;
  }

  async listWorkspaceJobs(workspaceId: string): Promise<PersistedJobRecord[]> {
    if (!this.client?.listDocs) return [];
    const docs = await this.client.listDocs(`workspaces/${workspaceId}/automationJobs`);
    return docs.map((d) => d.data as unknown as PersistedJobRecord);
  }

  async claimJobAtomic(params: {
    workspaceId: string;
    jobId: string;
    workerId: string;
    nowMs: number;
    leaseMs: number;
  }): Promise<{ claimed: boolean; job: PersistedJobRecord | null }> {
    if (!this.client) {
      this.lastError = "FIRESTORE_SERVER_CLIENT_NOT_CONFIGURED";
      return { claimed: false, job: null };
    }
    const docPath = this.getJobDocPath(params.workspaceId, params.jobId);
    const result = await this.client.runTransaction(async (tx) => {
      const existing = await tx.get(docPath);
      if (!existing) {
        return { claimed: false, job: null };
      }
      const status = String(existing.status || "");
      const leaseUntilRaw = typeof existing.leaseUntil === "string" ? existing.leaseUntil : "";
      const leaseExpMs = leaseUntilRaw ? Date.parse(leaseUntilRaw) : 0;
      const claimable =
        status === "scheduled" ||
        status === "queued" ||
        status === "retry_wait" ||
        (status === "processing" && (!Number.isFinite(leaseExpMs) || leaseExpMs <= params.nowMs));

      if (!claimable) {
        return { claimed: false, job: existing as unknown as PersistedJobRecord };
      }

      const nowIso = new Date(params.nowMs).toISOString();
      const updated: PersistedJobRecord = {
        ...(existing as unknown as PersistedJobRecord),
        workspaceId: params.workspaceId,
        jobId: params.jobId,
        status: "processing",
        workerId: params.workerId,
        leaseUntil: new Date(params.nowMs + params.leaseMs).toISOString(),
        startedAt: typeof existing.startedAt === "string" ? existing.startedAt : nowIso,
        updatedAt: nowIso,
      };
      tx.set(docPath, updated);
      return { claimed: true, job: updated };
    });

    if (result.claimed) {
      this.lastPersistedAt = new Date().toISOString();
    }
    return result;
  }
}

export function resolveDefaultQueueRepository<TSnapshot = unknown>(options?: {
  filePath?: string;
  firestoreClient?: FirestoreTransactionClient | null;
}): QueueRepository<TSnapshot> {
  if (options?.firestoreClient) {
    return new FirestoreQueueRepository<TSnapshot>(options.firestoreClient);
  }
  if (process.env.NODE_ENV === "test") {
    return new MemoryQueueRepository<TSnapshot>("test");
  }
  // On serverless / production Vercel without a configured Firestore server client,
  // explicitly report configuration_required instead of silently losing jobs in RAM.
  if (process.env.VERCEL || process.env.REQUIRE_DURABLE_QUEUE === "true") {
    return new FirestoreQueueRepository<TSnapshot>(null);
  }
  return new FileQueueRepository<TSnapshot>({ filePath: options?.filePath });
}
