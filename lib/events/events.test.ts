import { describe, it, expect } from "vitest";
import { filterEvents, hasActiveFilters } from "./filters";
import {
  parseEventsSearchParams,
  buildEventsUrl,
  updateSearchParams,
  toggleSort,
  clearFilter,
  clearAllFilters,
} from "./search-params";
import { Event } from "./schema";

const mockEvents: Event[] = [
  {
    id: "evt_1",
    type: "dinner",
    date: "2025-12-20T20:00:00Z",
    zone: {
      id: 1,
      name: "Downtown",
      city: { id: 1, name: "Paris", country: { id: 1, name: "France" } },
    },
    booked: 45,
    capacity: 60,
    status: "upcoming",
  },
  {
    id: "evt_2",
    type: "drink",
    date: "2025-12-16T19:00:00Z",
    zone: {
      id: 2,
      name: "Midtown",
      city: { id: 2, name: "London", country: { id: 2, name: "UK" } },
    },
    booked: 30,
    capacity: 40,
    status: "live",
  },
  {
    id: "evt_3",
    type: "run",
    date: "2025-11-01T08:00:00Z",
    zone: {
      id: 3,
      name: "Central",
      city: { id: 3, name: "Berlin", country: { id: 3, name: "Germany" } },
    },
    booked: 100,
    capacity: 100,
    status: "past",
  },
];

describe("filterEvents", () => {
  it("returns all events when no filters applied", () => {
    const result = filterEvents(mockEvents, {});
    expect(result).toHaveLength(3);
  });

  it("filters by status", () => {
    const result = filterEvents(mockEvents, { status: "live" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("evt_2");
  });

  it("filters by type", () => {
    const result = filterEvents(mockEvents, { type: "dinner" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("evt_1");
  });

  it("filters by city (case-insensitive)", () => {
    const result = filterEvents(mockEvents, { city: "PARIS" });
    expect(result).toHaveLength(1);
    expect(result[0].zone.city.name).toBe("Paris");
  });

  it("combines multiple filters with AND logic", () => {
    const result = filterEvents(mockEvents, {
      status: "upcoming",
      type: "dinner",
    });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("evt_1");
  });

  it("returns empty array when no events match", () => {
    const result = filterEvents(mockEvents, {
      status: "live",
      type: "dinner",
    });
    expect(result).toHaveLength(0);
  });
});

describe("hasActiveFilters", () => {
  it("returns false when no filters set", () => {
    expect(hasActiveFilters({})).toBe(false);
  });

  it("returns true when status filter is set", () => {
    expect(hasActiveFilters({ status: "live" })).toBe(true);
  });

  it("returns true when any filter is set", () => {
    expect(hasActiveFilters({ city: "Paris" })).toBe(true);
  });
});

describe("parseEventsSearchParams", () => {
  it("returns defaults for empty params", () => {
    const result = parseEventsSearchParams({});
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(10);
    expect(result.sortBy).toBe("date");
    expect(result.sortDir).toBe("desc");
    expect(result.status).toBeUndefined();
  });

  it("parses valid params correctly", () => {
    const result = parseEventsSearchParams({
      page: "2",
      pageSize: "25",
      sortBy: "status",
      sortDir: "asc",
      status: "live",
    });
    expect(result.page).toBe(2);
    expect(result.pageSize).toBe(25);
    expect(result.sortBy).toBe("status");
    expect(result.sortDir).toBe("asc");
    expect(result.status).toBe("live");
  });

  it("falls back to defaults for invalid values", () => {
    const result = parseEventsSearchParams({
      page: "invalid",
      sortBy: "invalidColumn",
      status: "invalidStatus",
    });
    expect(result.page).toBe(1);
    expect(result.sortBy).toBe("date");
    expect(result.status).toBeUndefined();
  });

  it("handles array values (takes first)", () => {
    const result = parseEventsSearchParams({
      page: ["2", "3"],
      status: ["live", "past"],
    });
    expect(result.page).toBe(2);
    expect(result.status).toBe("live");
  });
});

describe("buildEventsUrl", () => {
  it("returns clean URL for defaults", () => {
    const url = buildEventsUrl({});
    expect(url).toBe("/events");
  });

  it("includes non-default pagination", () => {
    const url = buildEventsUrl({ page: 2 });
    expect(url).toBe("/events?page=2");
  });

  it("includes filters", () => {
    const url = buildEventsUrl({ status: "live", type: "dinner" });
    expect(url).toContain("status=live");
    expect(url).toContain("type=dinner");
  });

  it("omits undefined values", () => {
    const url = buildEventsUrl({ status: undefined, page: 2 });
    expect(url).toBe("/events?page=2");
    expect(url).not.toContain("status");
  });
});

describe("updateSearchParams", () => {
  const baseParams = parseEventsSearchParams({});

  it("resets page to 1 when filter changes", () => {
    const current = { ...baseParams, page: 5 };
    const updated = updateSearchParams(current, { status: "live" });
    expect(updated.page).toBe(1);
    expect(updated.status).toBe("live");
  });

  it("preserves page when explicitly set", () => {
    const current = { ...baseParams, page: 5 };
    const updated = updateSearchParams(current, { page: 3 });
    expect(updated.page).toBe(3);
  });

  it("resets page when sort changes", () => {
    const current = { ...baseParams, page: 5 };
    const updated = updateSearchParams(current, { sortBy: "status" });
    expect(updated.page).toBe(1);
  });
});

describe("toggleSort", () => {
  const baseParams = parseEventsSearchParams({});

  it("toggles direction when same column clicked", () => {
    const result = toggleSort(baseParams, "date");
    expect(result.sortBy).toBe("date");
    expect(result.sortDir).toBe("asc");
  });

  it("sets new column with desc direction", () => {
    const result = toggleSort(baseParams, "status");
    expect(result.sortBy).toBe("status");
    expect(result.sortDir).toBe("desc");
  });
});

describe("clearFilter", () => {
  it("clears specific filter", () => {
    const params = { ...parseEventsSearchParams({}), status: "live" as const };
    const result = clearFilter(params, "status");
    expect(result.status).toBeUndefined();
  });
});

describe("clearAllFilters", () => {
  it("clears all filters and resets page", () => {
    const params = {
      ...parseEventsSearchParams({}),
      status: "live" as const,
      type: "dinner" as const,
      city: "Paris",
      page: 5,
    };
    const result = clearAllFilters(params);
    expect(result.status).toBeUndefined();
    expect(result.type).toBeUndefined();
    expect(result.city).toBeUndefined();
    expect(result.page).toBe(1);
  });

  it("preserves sorting", () => {
    const params = {
      ...parseEventsSearchParams({}),
      sortBy: "status" as const,
      status: "live" as const,
    };
    const result = clearAllFilters(params);
    expect(result.sortBy).toBe("status");
  });
});
