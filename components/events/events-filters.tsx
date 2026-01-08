"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import {
  EventsSearchParams,
  updateSearchParams,
  buildEventsUrl,
  clearFilter,
  clearAllFilters,
} from "@/lib/events/search-params";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface EventsFiltersProps {
  searchParams: EventsSearchParams;
}

export function EventsFilters({ searchParams }: EventsFiltersProps) {
  const router = useRouter();

  const hasActiveFilters = !!(
    searchParams.status ||
    searchParams.type ||
    searchParams.city
  );

  const handleFilterChange = useCallback(
    (key: "status" | "type", value: string) => {
      const newParams = updateSearchParams(searchParams, {
        [key]: value === "all" ? undefined : value,
      });
      router.push(buildEventsUrl(newParams), { scroll: false });
    },
    [router, searchParams]
  );

  const handleClearFilter = useCallback(
    (filter: "status" | "type" | "city") => {
      const newParams = clearFilter(searchParams, filter);
      router.push(buildEventsUrl(newParams), { scroll: false });
    },
    [router, searchParams]
  );

  const handleClearAll = useCallback(() => {
    const newParams = clearAllFilters(searchParams);
    router.push(buildEventsUrl(newParams), { scroll: false });
  }, [router, searchParams]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label
            htmlFor="status-filter"
            className="text-sm font-medium text-muted-foreground"
          >
            Status
          </label>
          <Select
            value={searchParams.status ?? "all"}
            onValueChange={(value) => handleFilterChange("status", value)}
          >
            <SelectTrigger id="status-filter" className="w-[140px]">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="live">Live</SelectItem>
              <SelectItem value="past">Past</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="type-filter"
            className="text-sm font-medium text-muted-foreground"
          >
            Type
          </label>
          <Select
            value={searchParams.type ?? "all"}
            onValueChange={(value) => handleFilterChange("type", value)}
          >
            <SelectTrigger id="type-filter" className="w-[140px]">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="dinner">Dinner</SelectItem>
              <SelectItem value="drink">Drink</SelectItem>
              <SelectItem value="run">Run</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            className="text-muted-foreground"
          >
            Clear all
            <X className="ml-1 h-4 w-4" />
          </Button>
        )}
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {searchParams.status && (
            <FilterChip
              label={`Status: ${searchParams.status}`}
              onClear={() => handleClearFilter("status")}
            />
          )}
          {searchParams.type && (
            <FilterChip
              label={`Type: ${searchParams.type}`}
              onClear={() => handleClearFilter("type")}
            />
          )}
          {searchParams.city && (
            <FilterChip
              label={`City: ${searchParams.city}`}
              onClear={() => handleClearFilter("city")}
            />
          )}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  label,
  onClear,
}: {
  label: string;
  onClear: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm">
      {label}
      <button
        onClick={onClear}
        className="ml-1 rounded-full p-0.5 hover:bg-secondary-foreground/10"
        aria-label={`Remove ${label} filter`}
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
