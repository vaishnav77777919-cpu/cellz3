import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/sellmyphone/home";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CellZ — Sell Your Old Phone for Instant Payment" },
      {
        name: "description",
        content:
          "Get an instant quote for your phone, laptop, tablet or smartwatch. Free doorstep pickup across Delhi NCR and Aligarh.",
      },
      { property: "og:title", content: "CellZ — Your Old Tech. Your Next Payday." },
      {
        property: "og:description",
        content: "Transparent device quotes, free doorstep pickup and instant payment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});
