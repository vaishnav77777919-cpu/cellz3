import { createFileRoute } from "@tanstack/react-router";
import { PincodeChecker } from "@/components/sellmyphone/home";
import { ContactLinks } from "@/components/sellmyphone/contact-links";
import { Reveal } from "@/components/sellmyphone/motion";
const pages: Record<
  string,
  { title: string; description: string; sections: { title: string; text: string }[] }
> = {
  "about-us": {
    title: "A second life for your tech.",
    description: "Meet CellZ, a simpler way to sell used devices in India.",
    sections: [
      {
        title: "Built around you",
        text: "CellZ makes selling phones, laptops, tablets and smartwatches straightforward. Get a condition-based estimate, choose a pickup window and receive payment after inspection.",
      },
      {
        title: "Better for the planet",
        text: "Reusing a device keeps useful technology in circulation and reduces avoidable e-waste. We believe good technology deserves another chapter.",
      },
    ],
  },
  "our-story": {
    title: "Old tech. New beginnings.",
    description: "The idea behind CellZ.",
    sections: [
      {
        title: "A simpler idea",
        text: "Selling a device should not mean endless negotiations, uncertain prices or travelling across the city. CellZ brings a transparent evaluation and doorstep pickup into one experience.",
      },
    ],
  },
  "contact-us": {
    title: "Let’s talk.",
    description: "Contact the CellZ support team.",
    sections: [
      {
        title: "Call our team",
        text: "Reach us at +91 7065727170 for device enquiries, pickup assistance and questions about your quote.",
      },
      {
        title: "Where we pick up",
        text: "We serve Delhi, Noida, Gurugram, Faridabad, Ghaziabad and Aligarh. Check your pincode below. Registered office details are awaiting confirmation.",
      },
    ],
  },
  cancellation: {
    title: "Refund & cancellation",
    description: "Draft pickup cancellation and payment information.",
    sections: [
      {
        title: "Cancel before handover",
        text: "You may decline the quote before handing over your device. Contact +91 7065727170 with your booking ID to request a pickup cancellation or reschedule.",
      },
      {
        title: "Payment concerns",
        text: "This website does not process payments online. For a real sale, confirm the payment amount and receipt before handing over the device. Refund and dispute terms require business approval before launch.",
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    description: "Draft privacy information for CellZ.",
    sections: [
      {
        title: "Information used for pickup",
        text: "Pickup requests include your name, phone number, address, device details and preferred pickup time. CellZ securely stores these requests so the team can review and arrange pickup. No SMS is sent automatically; submitting a request does not confirm an appointment.",
      },
      {
        title: "Protect your personal data",
        text: "Back up your device, sign out of linked accounts, remove SIM cards and reset your device before transfer. Never disclose a UPI PIN, account password or banking OTP.",
      },
      {
        title: "Before launch",
        text: "Data retention periods, the responsible legal entity, privacy contact and rights-request process must be confirmed before this draft policy can be used for live transactions.",
      },
    ],
  },
  terms: {
    title: "Terms & conditions",
    description: "Draft terms for device valuation and pickup.",
    sections: [
      {
        title: "Quotes and inspection",
        text: "Prices are estimates based on the model, variant and condition you provide. The final offer is confirmed only after physical inspection and your acceptance.",
      },
      {
        title: "Device ownership",
        text: "Only sell a device you own and have the right to transfer. Remove account locks and provide proof of purchase where available.",
      },
      {
        title: "Pickup requests and payment",
        text: "No account or sign-in is required to submit a pickup request. Preferred dates and times are subject to confirmation; dispatch and payments are not automated. Business-approved terms, registered entity details and transaction policies are required before launch.",
      },
    ],
  },
  cookies: {
    title: "Cookies policy",
    description: "Draft cookie and browser information.",
    sections: [
      {
        title: "Current services",
        text: "Pickup requests are stored securely. Confirmation details stay visible during the current visit; refreshing may clear the on-screen details, but does not delete your request. No advertising tracking has been added.",
      },
      {
        title: "Future services",
        text: "Any analytics, authentication or payment services added before launch must be documented here with their cookie purposes and consent requirements.",
      },
    ],
  },
};
export const Route = createFileRoute("/info/$page")({
  head: ({ params }) => {
    const page = pages[params.page];
    return {
      meta: [
        { title: `${page?.title ?? "Information"} — CellZ` },
        { name: "description", content: page?.description ?? "CellZ customer information." },
        { property: "og:title", content: `${page?.title ?? "Information"} — CellZ` },
        {
          property: "og:description",
          content: page?.description ?? "CellZ customer information.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Info,
});
function Info() {
  const { page } = Route.useParams();
  const content = pages[page];
  return (
    <div className="container-smp public-editorial-page">
      <article className="info-page">
        <Reveal>
          <div className="section-kicker">CellZ</div>
          <h1 className="public-page-title">{content?.title ?? "Page not found"}</h1>
          {["privacy", "terms", "cookies", "cancellation"].includes(page) && (
            <span className="eyebrow mt-4">Draft — pending business review</span>
          )}
        </Reveal>
        {content?.sections.map((s, index) => (
          <Reveal key={s.title} delay={Math.min(index * 0.025, 0.1)}>
            <section>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </section>
          </Reveal>
        ))}
        {page === "contact-us" && (
          <div className="mt-6">
            <a className="text-primary font-semibold" href="tel:+917065727170">
              Call +91 70657 27170
            </a>
            <div className="mt-4">
              <ContactLinks />
            </div>
            <div className="mt-7">
              <PincodeChecker />
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
