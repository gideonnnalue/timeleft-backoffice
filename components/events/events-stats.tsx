"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Radio, Clock, History } from "lucide-react";
import { Event, EventStatus } from "@/lib/events/schema";
import { EventsSearchParams, buildEventsUrl } from "@/lib/events/search-params";
import { Card, CardContent } from "@/components/ui/card";

interface EventsStatsProps {
  events: Event[];
  searchParams: EventsSearchParams;
}

interface StatConfig {
  key: "total" | EventStatus;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  filterValue: EventStatus | undefined;
}

const STAT_CONFIG: StatConfig[] = [
  {
    key: "total",
    label: "Total Events",
    icon: Calendar,
    colorClass: "text-gray-600",
    filterValue: undefined,
  },
  {
    key: "upcoming",
    label: "Upcoming",
    icon: Clock,
    colorClass: "text-blue-600",
    filterValue: "upcoming",
  },
  {
    key: "live",
    label: "Live Now",
    icon: Radio,
    colorClass: "text-green-600",
    filterValue: "live",
  },
  {
    key: "past",
    label: "Past",
    icon: History,
    colorClass: "text-gray-400",
    filterValue: "past",
  },
];

function calculateStats(events: Event[]): Record<string, number> {
  const stats: Record<string, number> = {
    total: events.length,
    upcoming: 0,
    live: 0,
    past: 0,
  };

  for (const event of events) {
    stats[event.status]++;
  }

  return stats;
}

export function EventsStats({ events, searchParams }: EventsStatsProps) {
  const router = useRouter();
  const stats = useMemo(() => calculateStats(events), [events]);

  const handleStatClick = (filterValue: EventStatus | undefined) => {
    const newStatus =
      searchParams.status === filterValue ? undefined : filterValue;

    router.push(
      buildEventsUrl({
        ...searchParams,
        status: newStatus,
      }),
      { scroll: false }
    );
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {STAT_CONFIG.map(({ key, label, icon: Icon, colorClass, filterValue }) => {
        const isActive = searchParams.status === filterValue;
        const isClickable = filterValue !== undefined;

        return (
          <Card
            key={key}
            className={`
              transition-all
              ${isClickable ? "cursor-pointer hover:border-gray-400" : ""}
              ${isActive ? "ring-2 ring-primary ring-offset-2" : ""}
            `}
            onClick={() => isClickable && handleStatClick(filterValue)}
            role={isClickable ? "button" : undefined}
            tabIndex={isClickable ? 0 : undefined}
            onKeyDown={(e) => {
              if (isClickable && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                handleStatClick(filterValue);
              }
            }}
            aria-pressed={isClickable ? isActive : undefined}
            aria-label={isClickable ? `Filter by ${label}` : undefined}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {label}
                  </p>
                  <p className={`text-2xl font-bold ${colorClass}`}>
                    {stats[key]}
                  </p>
                </div>
                <Icon className={`h-8 w-8 ${colorClass} opacity-50`} />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
