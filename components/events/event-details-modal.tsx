"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Event } from "@/lib/events/schema";
import { EventsSearchParams, buildEventsUrl } from "@/lib/events/search-params";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface EventDetailsModalProps {
  event: Event | undefined;
  searchParams: EventsSearchParams;
}

export function EventDetailsModal({
  event,
  searchParams,
}: EventDetailsModalProps) {
  const router = useRouter();
  const isOpen = !!searchParams.eventId;
  const openedInSession = useRef(false);

  useEffect(() => {
    if (isOpen) {
      openedInSession.current = true;
    }
  }, [isOpen]);

  const handleClose = useCallback(() => {
    const newParams = { ...searchParams, eventId: undefined };
    router.push(buildEventsUrl(newParams), { scroll: false });
  }, [router, searchParams]);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        handleClose();
      }
    },
    [handleClose]
  );

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {event ? (
              <span className="capitalize">{event.type} Event</span>
            ) : (
              "Event Details"
            )}
          </DialogTitle>
          <DialogDescription>
            {event
              ? `${event.zone.city.name}, ${event.zone.city.country.name}`
              : "Loading event details..."}
          </DialogDescription>
        </DialogHeader>

        {event ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Status:</span>
              <Badge
                variant={
                  event.status === "live"
                    ? "default"
                    : event.status === "upcoming"
                      ? "secondary"
                      : "outline"
                }
                className={
                  event.status === "live"
                    ? "bg-green-600"
                    : event.status === "upcoming"
                      ? "bg-blue-100 text-blue-800"
                      : ""
                }
              >
                {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
              </Badge>
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-muted-foreground">Event ID</dt>
                <dd className="font-mono text-xs mt-1">{event.id}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Type</dt>
                <dd className="capitalize mt-1">{event.type}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Date</dt>
                <dd className="mt-1">
                  {new Intl.DateTimeFormat("en-US", {
                    dateStyle: "full",
                    timeStyle: "short",
                  }).format(new Date(event.date))}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Capacity</dt>
                <dd className="mt-1">
                  {event.booked} / {event.capacity} booked
                  <span className="text-muted-foreground ml-1">
                    ({Math.round((event.booked / event.capacity) * 100)}%)
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Zone</dt>
                <dd className="mt-1">{event.zone.name}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">City</dt>
                <dd className="mt-1">
                  {event.zone.city.name}, {event.zone.city.country.name}
                </dd>
              </div>
            </dl>
          </div>
        ) : searchParams.eventId ? (
          <div className="py-8 text-center text-muted-foreground">
            Event not found
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
