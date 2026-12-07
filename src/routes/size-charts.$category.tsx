import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useState } from "react";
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
import { displayMeasurement, findSizeChart, SIZE_CHARTS } from "@/lib/size-charts";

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
      ? `View ${chart.name.toLowerCase()} measurements and a sample portfolio collection from DSX Printing Services.`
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
  const [unit, setUnit] = useState<"cm" | "in">("cm");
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
            <div
              className="flex rounded-md border border-border bg-card p-1"
              aria-label="Measurement units"
            >
              <Button
                size="sm"
                variant={unit === "cm" ? "default" : "ghost"}
                aria-pressed={unit === "cm"}
                onClick={() => setUnit("cm")}
              >
                cm
              </Button>
              <Button
                size="sm"
                variant={unit === "in" ? "default" : "ghost"}
                aria-pressed={unit === "in"}
                onClick={() => setUnit("in")}
              >
                inches
              </Button>
            </div>
          </div>
          <p className="mb-4 text-sm text-muted-foreground">
            Men’s reference sizing · Body measurements in {unit === "cm" ? "centimetres" : "inches"}
            . Brand-specific reference; DSX charts coming soon.
          </p>
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full min-w-[420px] border-collapse text-left text-sm">
              <caption className="sr-only">
                {chart.name} reference size chart in {unit}
              </caption>
              <thead className="bg-ink text-ink-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Size
                  </th>
                  {chart.columns.map((column) => (
                    <th key={column} scope="col" className="px-5 py-3 font-semibold">
                      {column} ({unit})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chart.rows.map((row) => (
                  <tr key={row.size} className="border-t border-border odd:bg-card even:bg-muted">
                    <th scope="row" className="px-5 py-3 font-mono font-medium">
                      {row.size}
                    </th>
                    {row.measurements.map((value, index) => (
                      <td key={index} className="px-5 py-3 font-mono">
                        {displayMeasurement(value, unit)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5 max-w-3xl">
            <h3 className="text-sm font-semibold tracking-normal">Measurement reference</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{chart.measuring}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Sizing varies by supplier, garment and fit. These online references are not a DSX
              production specification.
            </p>
            <Button asChild variant="link" className="mt-2 h-auto p-0 text-left whitespace-normal">
              <a href={chart.source.url} target="_blank" rel="noopener noreferrer">
                Source: {chart.source.name}
              </a>
            </Button>
          </div>
        </section>
        <section className="py-8" aria-labelledby="portfolio-heading">
          <div className="mb-5">
            <h2 id="portfolio-heading" className="text-xl font-semibold tracking-normal">
              Portfolio
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Temporary reference photos · Client work coming soon.
            </p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                className="group relative h-auto w-full max-w-md flex-col items-stretch gap-0 overflow-hidden rounded-lg border border-border bg-card p-0 text-left whitespace-normal"
                aria-label={`Enlarge ${chart.name} sample photo`}
              >
                <img
                  src={chart.photo}
                  alt={chart.photoAlt}
                  className={`aspect-[4/3] w-full ${chart.photoFit === "contain" ? "object-contain" : "object-cover"}`}
                  loading="lazy"
                />
                <span className="absolute right-3 top-3 rounded-md bg-card p-2 text-foreground">
                  <Maximize2 />
                </span>
                <span className="flex items-center justify-between gap-3 p-4">
                  <span className="font-medium">{chart.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    Sample · Reference
                  </span>
                </span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogTitle>{chart.name} — Sample photo</DialogTitle>
              <img
                src={chart.photo}
                alt={chart.photoAlt}
                className="max-h-[70vh] w-full object-contain"
              />
              <DialogDescription>
                Internet reference photo, not a DSX client project.
              </DialogDescription>
            </DialogContent>
          </Dialog>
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
