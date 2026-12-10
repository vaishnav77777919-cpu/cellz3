import { createFileRoute } from "@tanstack/react-router";
import { Valuation } from "@/components/sellmyphone/valuation";
import { EditorialMarquee } from "@/components/sellmyphone/motion";
export const Route = createFileRoute("/sell/$category")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { device?: string; brand?: string; q?: string } => ({
    ...(typeof search["device"] === "string" ? { device: search["device"] } : {}),
    ...(typeof search["brand"] === "string" ? { brand: search["brand"] } : {}),
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
  }),
  head: ({ params }) => ({
    meta: [
      { title: `Sell Your ${params.category} — CellZ Instant Quote` },
      {
        name: "description",
        content: `Calculate your ${params.category} resale price and schedule free doorstep pickup.`,
      },
      { property: "og:title", content: `Sell Your ${params.category} with CellZ` },
      {
        property: "og:description",
        content:
          "A transparent quote in minutes. Choose your device, describe its condition and book pickup.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SellPage,
});
function SellPage() {
  const { category } = Route.useParams();
  const { device, brand, q } = Route.useSearch();
  return (
    <div className="public-editorial-page">
      <Valuation
        key={`${category}-${device ?? ""}-${brand ?? ""}-${q ?? ""}`}
        category={category}
        deviceId={device}
        brandName={brand}
        query={q}
      />
      <EditorialMarquee
        compact
        eyebrow="READY WHEN YOU ARE"
        phrases={["Sell your phone.", "Sell your laptop.", "Sell your tablet.", "Sell your watch."]}
        secondLine={["Your device.", "Your price.", "Your next chapter."]}
      />
    </div>
  );
}
