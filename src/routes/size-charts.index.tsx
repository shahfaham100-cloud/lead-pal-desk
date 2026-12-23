import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { getCurrentRole } from "@/lib/auth.functions";
import { SIZE_CHARTS } from "@/lib/size-charts";

export const Route = createFileRoute("/size-charts/")({
  head: () => ({
    meta: [
      { title: "Size Charts — DSX Printing Services" },
      {
        name: "description",
        content:
          "Client-supplied size charts for DSX Printing Services polo shirts, dress shirts, shorts, trousers, hoodies, kids and children.",
      },
      { property: "og:title", content: "Size Charts — DSX Printing Services" },
      {
        property: "og:description",
        content: "Browse the eight client-supplied garment size charts by category.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async () => {
    const { user } = await getCurrentRole();
    if (!user) throw redirect({ to: "/" });
    return { user };
  },
  component: SizeChartsPage,
});

function SizeChartsPage() {
  const { user } = Route.useLoaderData();
  return (
    <div className="min-h-screen">
      <AppHeader user={user} />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Button asChild variant="link" className="mb-5 h-auto p-0">
          <Link to="/orders">
            <ArrowLeft />
            All orders
          </Link>
        </Button>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-6">
          <div>
            <p className="mb-2 font-mono text-xs uppercase text-primary">Client size charts</p>
            <h1 className="text-3xl font-semibold tracking-normal">Size Charts</h1>
          </div>
          <span className="font-mono text-sm text-muted-foreground">
            {SIZE_CHARTS.length} categories
          </span>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SIZE_CHARTS.map((chart, index) => (
            <Button
              key={chart.slug}
              asChild
              variant="ghost"
              className="group h-auto min-w-0 flex-col items-stretch gap-0 overflow-hidden rounded-lg border border-border bg-card p-0 text-left whitespace-normal"
            >
              <Link to="/size-charts/$category" params={{ category: chart.slug }}>
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  <img
                    src={chart.categoryPhoto}
                    alt={chart.categoryPhotoAlt}
                    width={1200}
                    height={900}
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                  />
                </div>
                <div className="flex min-h-24 items-center justify-between gap-3 p-5">
                  <div className="min-w-0">
                    <p className="mb-1 font-mono text-xs text-muted-foreground">{chart.group}</p>
                    <h2 className="text-lg font-semibold tracking-normal">{chart.name}</h2>
                  </div>
                  <ArrowUpRight className="shrink-0 text-primary" />
                </div>
              </Link>
            </Button>
          ))}
        </div>
      </main>
    </div>
  );
}
