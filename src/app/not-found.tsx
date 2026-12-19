import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <span className="font-display text-7xl font-black tracking-tighter text-brand/25 sm:text-8xl">
        404
      </span>
      <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The product or route you requested may have moved. Browse our curated collections or jump
        back to the storefront.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button variant="brand" asChild className="rounded-full">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" /> Back Home
          </Link>
        </Button>
        <Button variant="outline" asChild className="rounded-full">
          <Link href="/shop">
            <Search className="h-4 w-4" /> Search Catalog
          </Link>
        </Button>
      </div>
    </div>
  );
}
