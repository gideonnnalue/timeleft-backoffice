import { Event } from "./schema";
import { EventsSearchParams } from "./search-params";

export function filterEvents(
  events: Event[],
  params: Pick<EventsSearchParams, "status" | "type" | "city">
): Event[] {
  return events.filter((event) => {
    if (params.status && event.status !== params.status) return false;
    if (params.type && event.type !== params.type) return false;
    if (
      params.city &&
      !event.zone.city.name.toLowerCase().includes(params.city.toLowerCase())
    ) {
      return false;
    }
    return true;
  });
}

export function hasActiveFilters(
  params: Pick<EventsSearchParams, "status" | "type" | "city">
): boolean {
  return !!(params.status || params.type || params.city);
}
