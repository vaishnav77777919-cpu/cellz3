import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Download, ArrowRight, Phone, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSellSession, downloadReceipt } from "@/components/sellmyphone/session";
import { money } from "@/data/devices";
import { Reveal } from "@/components/sellmyphone/motion";

export const Route = createFileRoute("/pickup-success")({
  validateSearch: (search: Record<string, unknown>): { reference?: string } =>
    typeof search["reference"] === "string" && /^CZ-[A-F0-9-]{36}$/.test(search["reference"])
      ? { reference: search["reference"] }
      : {},
  head: () => ({
    meta: [
      { title: "Pickup Request Received — CellZ" },
      {
        name: "description",
        content: "Your CellZ pickup request confirmation and preferred pickup details.",
      },
      { property: "og:title", content: "Pickup Request Confirmation — CellZ" },
      { property: "og:description", content: "CellZ device pickup request confirmation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PickupSuccess,
});
function PickupSuccess() {
  const { reference } = Route.useSearch();
  const { bookings } = useSellSession();
  const booking = bookings.find((item) => item.id === reference);
  return (
    <div className="container-smp section-smp public-editorial-page">
      <Reveal className="mx-auto max-w-2xl py-6 sm:py-12">
        <CheckCircle2 size={56} strokeWidth={1.5} className="text-primary mb-6" />
        <p className="section-kicker">CellZ pickup</p>
        <h1 className="public-page-title mt-3">
          {booking ? "Pickup request received." : "Your pickup request."}
        </h1>
        <p className="text-muted-foreground mt-4 leading-relaxed">
          {booking
            ? `Thank you, ${booking.name}. Your request has been saved. Your preferred pickup time is subject to confirmation by our team.`
            : "For help with a submitted request, call our team with your request reference."}
        </p>
        {reference && (
          <p className="mt-5 text-sm break-all">
            <span className="text-muted-foreground">Request reference</span>
            <br />
            <strong>{reference}</strong>
          </p>
        )}
        {booking && (
          <>
            <div className="mt-8 border-y border-border py-3">
              {[
                ["Device", booking.device],
                ["Estimated value", money(booking.total)],
                ["Preferred pickup", `${booking.date} · ${booking.slot}`],
                ["Pickup address", `${booking.address}, ${booking.pincode}`],
                ["Payment preference", booking.payment],
              ].map(([label, value]) => (
                <div
                  className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-6 py-3 text-sm"
                  key={label}
                >
                  <span className="text-muted-foreground shrink-0">{label}</span>
                  <strong className="sm:text-right break-words min-w-0">{value}</strong>
                </div>
              ))}
            </div>
            <p className="flex items-start gap-3 mt-6 text-sm text-muted-foreground leading-relaxed">
              <CalendarDays className="text-primary shrink-0" size={20} />
              This is a request, not a confirmed appointment. The final price depends on device
              inspection; no payment has been made.
            </p>
          </>
        )}
        <div className="flex flex-wrap gap-3 mt-8">
          {booking && (
            <Button variant="outline" onClick={() => downloadReceipt(booking)}>
              <Download />
              Download confirmation
            </Button>
          )}
          <Button asChild>
            <Link to="/">
              Back to home
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <a href="tel:+917065727170">
              <Phone />
              Call CellZ
            </a>
          </Button>
        </div>
      </Reveal>
    </div>
  );
}
