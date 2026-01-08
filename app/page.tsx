import Link from "next/link";
import { Calendar, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-white">
      <main className="text-center px-6 py-16 max-w-2xl">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
          <Calendar className="w-8 h-8 text-primary" />
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-gray-900 mb-4">
          Events Back-Office
        </h1>

        <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
          Internal admin interface for managing events. View, filter, and monitor all your events in one place.
        </p>

        <Button asChild size="lg">
          <Link href="/events">
            Go to Events
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </main>
    </div>
  );
}
