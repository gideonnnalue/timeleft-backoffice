import { z } from "zod";

export const SORTABLE_COLUMNS = ["date", "type", "status", "booked"] as const;
export type SortableColumn = (typeof SORTABLE_COLUMNS)[number];

export const EventsSearchParamsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(10),
  sortBy: z.enum(SORTABLE_COLUMNS).default("date"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
  status: z.enum(["past", "live", "upcoming"]).optional(),
  type: z.enum(["dinner", "drink", "run"]).optional(),
  city: z.string().optional(),
  eventId: z.string().optional(),
});

export type EventsSearchParams = z.infer<typeof EventsSearchParamsSchema>;
export type RawSearchParams = Record<string, string | string[] | undefined>;

export function parseEventsSearchParams(
  rawParams: RawSearchParams
): EventsSearchParams {
  const normalized: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(rawParams)) {
    normalized[key] = Array.isArray(value) ? value[0] : value;
  }

  const result = EventsSearchParamsSchema.safeParse(normalized);

  if (result.success) {
    return result.data;
  }

  return EventsSearchParamsSchema.parse({});
}

const DEFAULTS: EventsSearchParams = EventsSearchParamsSchema.parse({});

export function buildSearchParams(
  params: Partial<EventsSearchParams>
): string {
  const searchParams = new URLSearchParams();
  const merged = { ...DEFAULTS, ...params };

  if (merged.page !== DEFAULTS.page) {
    searchParams.set("page", String(merged.page));
  }
  if (merged.pageSize !== DEFAULTS.pageSize) {
    searchParams.set("pageSize", String(merged.pageSize));
  }
  if (merged.sortBy !== DEFAULTS.sortBy) {
    searchParams.set("sortBy", merged.sortBy);
  }
  if (merged.sortDir !== DEFAULTS.sortDir) {
    searchParams.set("sortDir", merged.sortDir);
  }

  if (merged.status) {
    searchParams.set("status", merged.status);
  }
  if (merged.type) {
    searchParams.set("type", merged.type);
  }
  if (merged.city) {
    searchParams.set("city", merged.city);
  }
  if (merged.eventId) {
    searchParams.set("eventId", merged.eventId);
  }

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
}

export function buildEventsUrl(
  params: Partial<EventsSearchParams> = {}
): string {
  return `/events${buildSearchParams(params)}`;
}

export function updateSearchParams(
  current: EventsSearchParams,
  updates: Partial<EventsSearchParams>
): EventsSearchParams {
  const shouldResetPage =
    updates.status !== undefined ||
    updates.type !== undefined ||
    updates.city !== undefined ||
    updates.sortBy !== undefined ||
    updates.sortDir !== undefined ||
    updates.pageSize !== undefined;

  return {
    ...current,
    ...updates,
    page: updates.page ?? (shouldResetPage ? 1 : current.page),
  };
}

export function toggleSort(
  current: EventsSearchParams,
  column: SortableColumn
): EventsSearchParams {
  const isSameColumn = current.sortBy === column;

  return updateSearchParams(current, {
    sortBy: column,
    sortDir: isSameColumn && current.sortDir === "desc" ? "asc" : "desc",
  });
}

export function clearFilter(
  current: EventsSearchParams,
  filter: "status" | "type" | "city"
): EventsSearchParams {
  return updateSearchParams(current, { [filter]: undefined });
}

export function clearAllFilters(
  current: EventsSearchParams
): EventsSearchParams {
  return {
    ...current,
    status: undefined,
    type: undefined,
    city: undefined,
    page: 1,
  };
}
