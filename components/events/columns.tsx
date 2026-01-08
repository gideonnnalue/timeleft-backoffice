"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { Event } from "@/lib/events/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateString));
}

const STATUS_STYLES: Record<
  Event["status"],
  { variant: "default" | "secondary" | "outline"; className: string }
> = {
  live: {
    variant: "default",
    className: "bg-green-600 hover:bg-green-600",
  },
  upcoming: {
    variant: "secondary",
    className: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  },
  past: {
    variant: "outline",
    className: "text-gray-500",
  },
};

const TYPE_LABELS: Record<Event["type"], string> = {
  dinner: "Dinner",
  drink: "Drink",
  run: "Run",
};

function SortableHeader({
  column,
  children,
}: {
  column: { toggleSorting: (desc?: boolean) => void; getIsSorted: () => false | "asc" | "desc" };
  children: React.ReactNode;
}) {
  const sorted = column.getIsSorted();

  return (
    <Button
      variant="ghost"
      className="-ml-4 h-8 hover:bg-transparent"
      onClick={() => column.toggleSorting(sorted === "asc")}
    >
      {children}
      <ArrowUpDown
        className={`ml-2 h-4 w-4 ${sorted ? "opacity-100" : "opacity-40"}`}
      />
      <span className="sr-only">
        {sorted === "asc" ? "Sorted ascending" : sorted === "desc" ? "Sorted descending" : "Not sorted"}
      </span>
    </Button>
  );
}

export const columns: ColumnDef<Event>[] = [
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => (
      <span className="font-medium">{TYPE_LABELS[row.original.type]}</span>
    ),
    enableSorting: false,
  },
  {
    accessorKey: "date",
    header: ({ column }) => (
      <SortableHeader column={column}>Date</SortableHeader>
    ),
    cell: ({ row }) => (
      <span className="text-muted-foreground">{formatDate(row.original.date)}</span>
    ),
    enableSorting: true,
  },
  {
    id: "location",
    accessorFn: (row) => `${row.zone.city.name}, ${row.zone.city.country.name}`,
    header: "Location",
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.zone.city.name}</div>
        <div className="text-xs text-muted-foreground">
          {row.original.zone.name} · {row.original.zone.city.country.name}
        </div>
      </div>
    ),
    enableSorting: false,
  },
  {
    id: "capacity",
    accessorFn: (row) => row.booked / row.capacity,
    header: ({ column }) => (
      <SortableHeader column={column}>Booked</SortableHeader>
    ),
    cell: ({ row }) => {
      const { booked, capacity } = row.original;
      const percentage = Math.round((booked / capacity) * 100);
      const isFull = booked >= capacity;

      return (
        <div className="flex items-center gap-2">
          <span className={isFull ? "text-red-600 font-medium" : ""}>
            {booked}/{capacity}
          </span>
          <span className="text-xs text-muted-foreground">({percentage}%)</span>
        </div>
      );
    },
    enableSorting: true,
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <SortableHeader column={column}>Status</SortableHeader>
    ),
    cell: ({ row }) => {
      const status = row.original.status;
      const style = STATUS_STYLES[status];

      return (
        <Badge variant={style.variant} className={style.className}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
      );
    },
    enableSorting: true,
  },
];
