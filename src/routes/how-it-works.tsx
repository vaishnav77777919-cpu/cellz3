import { createFileRoute, Link } from "@tanstack/react-router";
import { HowSteps, faqs } from "@/components/sellmyphone/home";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { EditorialMarquee, Reveal } from "@/components/sellmyphone/motion";
export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How Selling Works — CellZ" },
      {
        name: "description",
        content:
          "Get a price, schedule free pickup and receive payment after inspection. Learn how to prepare your device.",
      },
      { property: "og:title", content: "Three Simple Steps — CellZ" },
      {
        property: "og:description",
        content: "A transparent device quote, convenient doorstep pickup and on-the-spot payment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HowPage,
});
function HowPage() {
  return (
    <div className="public-editorial-page">
      <div className="container-smp section-smp how-page">
        <Reveal>
          <div className="section-kicker">Simple from start to sold</div>
          <h1 className="public-page-title">Three steps.<br /><span>Zero hassle.</span></h1>
        </Reveal>
        <HowSteps />
        <div className="info-page">
          <Reveal>
            <h2>Before your pickup</h2>
            <p>
              Back up your photos and files. Sign out of iCloud or Google, disable Find My Device,
              remove your SIM and memory card, and keep your device charged. Our executive checks the
              condition with you before you approve the final price.
            </p>
          </Reveal>
          <Reveal>
            <h2>You’re always in control</h2>
            <p>
              If the inspection changes your quote, every adjustment will be explained. You can decline
              the revised offer without a pickup charge. Only hand over your device after you have
              confirmed receipt of payment.
            </p>
          </Reveal>
          <Reveal className="faq-smp mt-8">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>
                  {f.q}
                  <span>+</span>
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </Reveal>
          <Reveal>
            <Button asChild className="mt-7">
              <Link to="/sell/$category" params={{ category: "phone" }}>
                Get my free quote
                <ArrowRight />
              </Link>
            </Button>
          </Reveal>
        </div>
      </div>
      <EditorialMarquee
        compact
        eyebrow="FROM YOUR DRAWER TO WHAT’S NEXT"
        phrases={["Tell us about it.", "Request your pickup.", "Choose your payment."]}
        secondLine={["Simple steps.", "Clear answers.", "Your decision."]}
      />
    </div>
  );
}
