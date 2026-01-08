"use client";

import { useCallback, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  SortingState,
} from "@tanstack/react-table";
import { Event } from "@/lib/events/schema";
import {
  EventsSearchParams,
  updateSearchParams,
  buildEventsUrl,
  SortableColumn,
  SORTABLE_COLUMNS,
} from "@/lib/events/search-params";
import { columns } from "./columns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
} from "lucide-react";

interface EventsTableProps {
  events: Event[];
  searchParams: EventsSearchParams;
}

export function EventsTable({ events, searchParams }: EventsTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const page = searchParams.page;
  const pageSize = searchParams.pageSize;
  const pageIndex = page - 1;

  const totalRows = events.length;
  const totalPages = Math.ceil(totalRows / pageSize);
  const startIndex = pageIndex * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalRows);

  const canPreviousPage = pageIndex > 0;
  const canNextPage = page < totalPages;

  const sorting: SortingState = useMemo(
    () => [
      {
        id: mapSortByToColumnId(searchParams.sortBy),
        desc: searchParams.sortDir === "desc",
      },
    ],
    [searchParams.sortBy, searchParams.sortDir]
  );

  const goToPage = useCallback(
    (newPage: number) => {
      const clampedPage = Math.max(1, Math.min(newPage, totalPages));
      if (clampedPage === page) return;

      startTransition(() => {
        router.push(
          buildEventsUrl({ ...searchParams, page: clampedPage }),
          { scroll: false }
        );
      });
    },
    [router, searchParams, page, totalPages]
  );

  const handleSortingChange = useCallback(
    (updater: SortingState | ((old: SortingState) => SortingState)) => {
      const newSorting =
        typeof updater === "function" ? updater(sorting) : updater;
      if (newSorting.length === 0) return;

      const { id, desc } = newSorting[0];
      const sortBy = mapColumnIdToSortBy(id);

      startTransition(() => {
        router.push(
          buildEventsUrl(
            updateSearchParams(searchParams, {
              sortBy,
              sortDir: desc ? "desc" : "asc",
            })
          ),
          { scroll: false }
        );
      });
    },
    [router, searchParams, sorting]
  );

  const handleRowClick = useCallback(
    (eventId: string) => {
      startTransition(() => {
        router.push(
          buildEventsUrl(updateSearchParams(searchParams, { eventId })),
          { scroll: false }
        );
      });
    },
    [router, searchParams]
  );

  const handleRowKeyDown = useCallback(
    (event: React.KeyboardEvent, eventId: string) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleRowClick(eventId);
      }
    },
    [handleRowClick]
  );

  const table = useReactTable({
    data: events,
    columns,
    state: {
      sorting,
    },
    onSortingChange: handleSortingChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
  });

  const sortedRows = table.getRowModel().rows;
  const paginatedRows = sortedRows.slice(startIndex, endIndex);

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={
                    row.original.id === searchParams.eventId
                      ? "selected"
                      : undefined
                  }
                  className="cursor-pointer"
                  onClick={() => handleRowClick(row.original.id)}
                  onKeyDown={(e) => handleRowKeyDown(e, row.original.id)}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${row.original.type} event in ${row.original.zone.city.name}`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No events found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <p className="text-sm text-muted-foreground">
            Showing {paginatedRows.length} of {totalRows} events
          </p>
          {isPending && (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(1)}
            disabled={!canPreviousPage || isPending}
            aria-label="Go to first page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(page - 1)}
            disabled={!canPreviousPage || isPending}
            aria-label="Go to previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <span className="text-sm text-muted-foreground px-2 min-w-[100px] text-center">
            Page {page} of {totalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(page + 1)}
            disabled={!canNextPage || isPending}
            aria-label="Go to next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(totalPages)}
            disabled={!canNextPage || isPending}
            aria-label="Go to last page"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function mapSortByToColumnId(sortBy: SortableColumn): string {
  switch (sortBy) {
    case "booked":
      return "capacity";
    default:
      return sortBy;
  }
}

function mapColumnIdToSortBy(columnId: string): SortableColumn {
  switch (columnId) {
    case "capacity":
      return "booked";
    default:
      return SORTABLE_COLUMNS.includes(columnId as SortableColumn)
        ? (columnId as SortableColumn)
        : "date";
  }
}
