import { AlertCircle, Calendar, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-8">
      <div className="flex flex-col items-center text-center">
        <div className="rounded-full bg-red-100 p-3 mb-4">
          <AlertCircle className="h-6 w-6 text-red-600" />
        </div>
        <h3 className="text-lg font-semibold text-red-800 mb-1">{title}</h3>
        <p className="text-sm text-red-600 mb-4 max-w-md">{message}</p>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="border-red-200 text-red-700 hover:bg-red-100"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Try again
          </Button>
        )}
      </div>
    </div>
  );
}

interface EmptyStateProps {
  type: "no-data" | "no-results";
  onClearFilters?: () => void;
}

export function EmptyState({ type, onClearFilters }: EmptyStateProps) {
  if (type === "no-data") {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-8">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-full bg-gray-100 p-3 mb-4">
            <Calendar className="h-6 w-6 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            No events yet
          </h3>
          <p className="text-sm text-gray-500 max-w-md">
            Events will appear here once they&apos;re created. Check back later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-8">
      <div className="flex flex-col items-center text-center">
        <div className="rounded-full bg-gray-100 p-3 mb-4">
          <Search className="h-6 w-6 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          No matching events
        </h3>
        <p className="text-sm text-gray-500 mb-4 max-w-md">
          No events match your current filters. Try adjusting your search
          criteria.
        </p>
        {onClearFilters && (
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}

export function InlineLoading({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
      <RefreshCw className="h-4 w-4 animate-spin" />
      <span>{message}</span>
    </div>
  );
}
