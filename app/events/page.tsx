import { fetchEvents, EventsApiError } from "@/lib/events/api";
import { Event } from "@/lib/events/schema";
import {
  parseEventsSearchParams,
  RawSearchParams,
  buildEventsUrl,
  clearAllFilters,
} from "@/lib/events/search-params";
import { filterEvents, hasActiveFilters } from "@/lib/events/filters";
import { EventsStats } from "@/components/events/events-stats";
import { EventsFilters } from "@/components/events/events-filters";
import { EventsTable } from "@/components/events/events-table";
import { EventDetailsModal } from "@/components/events/event-details-modal";
import { ErrorState, EmptyState } from "@/components/events/events-states";
import Link from "next/link";

interface EventsPageProps {
  searchParams: Promise<RawSearchParams>;
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const params = parseEventsSearchParams(await searchParams);

  let events: Event[];
  try {
    events = await fetchEvents();
  } catch (error) {
    const message =
      error instanceof EventsApiError
        ? error.message
        : "We couldn't load the events. This might be a temporary issue with our servers.";

    return (
      <main className="p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Events</h1>
          <p className="text-muted-foreground mt-1">
            Manage and monitor all events
          </p>
        </div>

        <ErrorState
          title="Failed to load events"
          message={message}
        />
      </main>
    );
  }

  if (events.length === 0) {
    return (
      <main className="p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Events</h1>
          <p className="text-muted-foreground mt-1">
            Manage and monitor all events
          </p>
        </div>

        <EmptyState type="no-data" />
      </main>
    );
  }

  const filteredEvents = filterEvents(events, params);
  const isFiltered = hasActiveFilters(params);

  const selectedEvent = params.eventId
    ? events.find((e) => e.id === params.eventId)
    : undefined;

  const clearFiltersUrl = buildEventsUrl(clearAllFilters(params));

  return (
    <main className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Events</h1>
        <p className="text-muted-foreground mt-1">
          Manage and monitor all events
        </p>
      </div>

      <div className="mb-6">
        <EventsStats events={events} searchParams={params} />
      </div>

      <div className="mb-6">
        <EventsFilters searchParams={params} />
      </div>

      {isFiltered && filteredEvents.length > 0 && (
        <p className="text-sm text-muted-foreground mb-4">
          Showing {filteredEvents.length} of {events.length} events
        </p>
      )}

      {filteredEvents.length === 0 ? (
        <EmptyStateWithClear clearFiltersUrl={clearFiltersUrl} />
      ) : (
        <EventsTable events={filteredEvents} searchParams={params} />
      )}

      <EventDetailsModal event={selectedEvent} searchParams={params} />
    </main>
  );
}

function EmptyStateWithClear({ clearFiltersUrl }: { clearFiltersUrl: string }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-8">
      <div className="flex flex-col items-center text-center">
        <div className="rounded-full bg-gray-100 p-3 mb-4">
          <svg
            className="h-6 w-6 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          No matching events
        </h3>
        <p className="text-sm text-gray-500 mb-4 max-w-md">
          No events match your current filters. Try adjusting your search
          criteria.
        </p>
        <Link
          href={clearFiltersUrl}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4"
        >
          Clear filters
        </Link>
      </div>
    </div>
  );
}
