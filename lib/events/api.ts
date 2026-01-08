import { Event, EventsResponseSchema } from "./schema";

const EVENTS_API_URL = process.env.EVENTS_API_URL;

export class EventsApiError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown
  ) {
    super(message);
    this.name = "EventsApiError";
  }
}

export async function fetchEvents(): Promise<Event[]> {
  if (!EVENTS_API_URL) {
    throw new EventsApiError("EVENTS_API_URL environment variable is not set");
  }

  let response: Response;

  try {
    response = await fetch(EVENTS_API_URL, {
      next: { revalidate: 300 }, // Cache for 5 minutes
    });
  } catch (error) {
    throw new EventsApiError("Failed to connect to events API", error);
  }

  if (!response.ok) {
    throw new EventsApiError(
      `Events API returned ${response.status}: ${response.statusText}`
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch (error) {
    throw new EventsApiError("Failed to parse events API response", error);
  }

  const result = EventsResponseSchema.safeParse(data);

  if (!result.success) {
    throw new EventsApiError(
      `Invalid events data: ${result.error.message}`,
      result.error
    );
  }

  return result.data;
}
