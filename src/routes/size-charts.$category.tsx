import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Maximize2, Ruler } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getCurrentRole } from "@/lib/auth.functions";
import { findSizeChart, SIZE_CHARTS } from "@/lib/size-charts";

export const Route = createFileRoute("/size-charts/$category")({
  beforeLoad: ({ params }) => {
    if (!findSizeChart(params.category)) throw notFound();
  },
  loader: async () => {
    const { user } = await getCurrentRole();
    if (!user) throw redirect({ to: "/" });
    return { user };
  },
  head: ({ params }) => {
    const chart = findSizeChart(params.category);
    const title = chart
      ? `${chart.name} Size Chart — DSX Printing Services`
      : "Size Chart Unavailable — DSX Printing Services";
    const description = chart
      ? `View ${chart.name.toLowerCase()} client-supplied size chart from DSX Printing Services.`
      : "The requested size chart is unavailable.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(chart
          ? [
              { property: "og:image", content: chart.photo },
              { name: "twitter:image", content: chart.photo },
            ]
          : []),
      ],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { user } = Route.useLoaderData();
  const { category } = Route.useParams();
  const chart = findSizeChart(category);
  if (!chart) return null;
  const currentIndex = SIZE_CHARTS.findIndex((item) => item.slug === category);
  const next = SIZE_CHARTS[(currentIndex + 1) % SIZE_CHARTS.length];
  return (
    <div className="min-h-screen">
      <AppHeader user={user} />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Button asChild variant="link" className="mb-5 h-auto p-0">
          <Link to="/size-charts">
            <ArrowLeft />
            Size Charts
          </Link>
        </Button>
        <p className="mb-2 font-mono text-xs uppercase text-primary">{chart.group}</p>
        <h1 className="text-3xl font-semibold tracking-normal">{chart.name}</h1>
        <section
          className="mt-8 border-y border-border py-6"
          aria-labelledby="measurements-heading"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2
              id="measurements-heading"
              className="flex items-center gap-2 text-xl font-semibold tracking-normal"
            >
              <Ruler className="size-5 text-primary" />
              Size chart
            </h2>
          </div>
          <p className="mb-4 text-sm text-muted-foreground">
            Client-supplied size chart · Measurements and units are shown exactly as provided.
          </p>
          <Dialog>
            <div className="overflow-hidden rounded-lg border border-border bg-card">
              <img
                src={chart.photo}
                alt={chart.photoAlt}
                width={chart.width}
                height={chart.height}
                fetchPriority="high"
                className="mx-auto h-auto w-full max-w-4xl object-contain"
              />
            </div>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="mt-4"
                aria-label={`Enlarge ${chart.name} size chart`}
              >
                <Maximize2 />
                Enlarge size chart
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] max-w-6xl overflow-y-auto">
              <DialogTitle>{chart.name} — Size chart</DialogTitle>
              <DialogDescription>
                Original client-supplied chart. Scroll to view the full image.
              </DialogDescription>
              <div className="overflow-x-auto">
                <img
                  src={chart.photo}
                  alt={chart.photoAlt}
                  width={chart.width}
                  height={chart.height}
                  className="mx-auto h-auto max-w-none"
                />
              </div>
            </DialogContent>
          </Dialog>
        </section>
        <section className="py-8" aria-labelledby="portfolio-heading">
          <h2 id="portfolio-heading" className="text-xl font-semibold tracking-normal">
            Portfolio
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Client work photos will be added when supplied.
          </p>
        </section>
        {next && (
          <div className="flex justify-end border-t border-border pt-5">
            <Button asChild variant="outline">
              <Link to="/size-charts/$category" params={{ category: next.slug }}>
                {next.name}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
