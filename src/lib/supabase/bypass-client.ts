import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Minimal thenable query builder for PLAYWRIGHT_TEST_BYPASS.
 * Pages that call repositories with the auth context client must not crash.
 */
function createEmptyQueryBuilder() {
  const emptyResult = {
    data: [] as unknown[],
    error: null,
    count: 0,
    status: 200,
    statusText: "OK",
  };

  const builder: Record<string, unknown> = {};
  const chain = () => builder;

  for (const method of [
    "select",
    "insert",
    "update",
    "upsert",
    "delete",
    "eq",
    "neq",
    "gt",
    "gte",
    "lt",
    "lte",
    "like",
    "ilike",
    "is",
    "in",
    "contains",
    "order",
    "limit",
    "range",
    "match",
    "not",
    "or",
    "filter",
  ]) {
    builder[method] = chain;
  }

  builder.single = async () => ({ data: null, error: null });
  builder.maybeSingle = async () => ({ data: null, error: null });
  builder.then = (
    onfulfilled?: ((value: typeof emptyResult) => unknown) | null,
    onrejected?: ((reason: unknown) => unknown) | null,
  ) => Promise.resolve(emptyResult).then(onfulfilled, onrejected);

  return builder;
}

export function createPlaywrightBypassSupabaseClient(): SupabaseClient {
  return {
    from: () => createEmptyQueryBuilder(),
    rpc: async () => ({ data: null, error: null }),
    auth: {
      getUser: async () => ({ data: { user: null }, error: null }),
      getSession: async () => ({ data: { session: null }, error: null }),
    },
    storage: {
      from: () => ({
        upload: async () => ({ data: null, error: null }),
        getPublicUrl: () => ({ data: { publicUrl: "" } }),
      }),
    },
  } as unknown as SupabaseClient;
}
