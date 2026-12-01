import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  LAST_POLLS_UPDATE,
  POLLS,
  parsePollDataset,
  pollSchema,
  type Poll,
} from "@/lib/poll-average";

export interface MergedPollsPayload {
  polls: Poll[];
  lastPollsUpdate: string;
  repoLastUpdate: string;
  customIds: string[];
  deletedIds: string[];
}

function sortPollsNewestFirst(polls: Poll[]): Poll[] {
  return [...polls].sort((a, b) => {
    const pubCmp = (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");
    if (pubCmp !== 0) return pubCmp;
    const fwCmp = (b.fieldworkTo ?? b.fieldworkFrom ?? "").localeCompare(
      a.fieldworkTo ?? a.fieldworkFrom ?? "",
    );
    if (fwCmp !== 0) return fwCmp;
    return a.id.localeCompare(b.id);
  });
}

async function buildMergedPollsState(): Promise<MergedPollsPayload> {
  const { getSiteSetting, listPollOverrides } = await import("./server-db.server");
  const overrides = listPollOverrides();
  const byId = new Map<string, Poll>();
  for (const p of POLLS) {
    byId.set(p.id, p);
  }

  const customIds: string[] = [];
  const deletedIds: string[] = [];

  for (const row of overrides) {
    if (row.deleted) {
      byId.delete(row.id);
      deletedIds.push(row.id);
      continue;
    }
    try {
      const parsed = pollSchema.parse(JSON.parse(row.data));
      byId.set(parsed.id, {
        ...parsed,
        commissioner: parsed.commissioner ?? parsed.client ?? null,
      });
      customIds.push(parsed.id);
    } catch {
      // Pomijamy uszkodzony wpis w bazie
    }
  }

  const storedDate = getSiteSetting("last_polls_update");
  const lastPollsUpdate =
    storedDate && /^\d{4}-\d{2}-\d{2}$/.test(storedDate) && storedDate >= LAST_POLLS_UPDATE
      ? storedDate
      : LAST_POLLS_UPDATE;

  return {
    polls: sortPollsNewestFirst([...byId.values()]),
    lastPollsUpdate,
    repoLastUpdate: LAST_POLLS_UPDATE,
    customIds,
    deletedIds,
  };
}

export const getRuntimePollsFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await buildMergedPollsState();
  } catch {
    return {
      polls: POLLS,
      lastPollsUpdate: LAST_POLLS_UPDATE,
      repoLastUpdate: LAST_POLLS_UPDATE,
      customIds: [],
      deletedIds: [],
    } satisfies MergedPollsPayload;
  }
});

const authSchema = z.object({
  login: z.string().max(50),
  key: z.string().min(1).max(200),
  securityKey: z.string().max(100).optional(),
});

export const getAdminPollsFn = createServerFn({ method: "POST" })
  .inputValidator((data) => authSchema.parse(data))
  .handler(async ({ data }) => {
    const { verifyOwnerAccess } = await import("./owner-auth.server");
    const auth = await verifyOwnerAccess(data);
    if (!auth.ok) {
      return { ok: false as const, error: auth.error ?? "Brak dostępu." };
    }
    const state = await buildMergedPollsState();
    return { ok: true as const, ...state };
  });

const upsertPollsSchema = authSchema.extend({
  polls: z.array(pollSchema).min(1).max(500),
  lastPollsUpdate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});

export const upsertPollsFn = createServerFn({ method: "POST" })
  .inputValidator((data) => upsertPollsSchema.parse(data))
  .handler(async ({ data }) => {
    const { verifyOwnerAccess } = await import("./owner-auth.server");
    const auth = await verifyOwnerAccess(data);
    if (!auth.ok) {
      return { ok: false as const, error: auth.error ?? "Brak dostępu." };
    }
    const validated = parsePollDataset(data.polls);
    const { upsertPollOverrides, setSiteSetting } = await import("./server-db.server");
    upsertPollOverrides(
      validated.map((p) => ({
        id: p.id,
        data: JSON.stringify(p),
      })),
    );
    if (data.lastPollsUpdate) {
      setSiteSetting("last_polls_update", data.lastPollsUpdate);
    }
    const state = await buildMergedPollsState();
    return { ok: true as const, count: validated.length, ...state };
  });

const updateCheckDateSchema = authSchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const updateLastPollsUpdateFn = createServerFn({ method: "POST" })
  .inputValidator((data) => updateCheckDateSchema.parse(data))
  .handler(async ({ data }) => {
    const { verifyOwnerAccess } = await import("./owner-auth.server");
    const auth = await verifyOwnerAccess(data);
    if (!auth.ok) {
      return { ok: false as const, error: auth.error ?? "Brak dostępu." };
    }
    const { setSiteSetting } = await import("./server-db.server");
    setSiteSetting("last_polls_update", data.date);
    const state = await buildMergedPollsState();
    return { ok: true as const, ...state };
  });

const deletePollSchema = authSchema.extend({
  id: z.string().min(1).max(120),
});

export const deleteManagedPollFn = createServerFn({ method: "POST" })
  .inputValidator((data) => deletePollSchema.parse(data))
  .handler(async ({ data }) => {
    const { verifyOwnerAccess } = await import("./owner-auth.server");
    const auth = await verifyOwnerAccess(data);
    if (!auth.ok) {
      return { ok: false as const, error: auth.error ?? "Brak dostępu." };
    }
    const { markPollDeleted } = await import("./server-db.server");
    markPollDeleted(data.id);
    const state = await buildMergedPollsState();
    return { ok: true as const, ...state };
  });

export const resetManagedPollsFn = createServerFn({ method: "POST" })
  .inputValidator((data) => authSchema.parse(data))
  .handler(async ({ data }) => {
    const { verifyOwnerAccess } = await import("./owner-auth.server");
    const auth = await verifyOwnerAccess(data);
    if (!auth.ok) {
      return { ok: false as const, error: auth.error ?? "Brak dostępu." };
    }
    const { clearPollOverrides } = await import("./server-db.server");
    clearPollOverrides();
    const state = await buildMergedPollsState();
    return { ok: true as const, ...state };
  });
