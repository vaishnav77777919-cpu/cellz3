import { Link } from "@tanstack/react-router";
import { ArrowRight, Zap, Truck, Leaf, IndianRupee, LockKeyhole, Check } from "lucide-react";
import { useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useHomeMotion } from "./home-motion";
import { EditorialMarquee, Reveal } from "./motion";
import { cities, serviceable } from "@/data/devices";
import { HomeHero } from "./home-hero";
import { CategoryShortcuts, PopularDevices, BrandDiscovery, OfferBand } from "./discovery";
export const steps = [
  {
    title: "Get your best price",
    text: "Tell us about your device. Get an instant, transparent quote in 60 seconds.",
  },
  {
    title: "We come to you",
    text: "Pick a time that works for you. Our expert picks up your device, absolutely free.",
  },
  {
    title: "Get paid. Instantly.",
    text: "A quick device check, and the money is yours. UPI, bank transfer or cash.",
  },
];
export const faqs = [
  {
    q: "How is my phone’s value estimated?",
    a: "Your model, storage, age and condition determine the estimated value. The quote shows every adjustment, including any accessories and promotional bonus. Final payment is subject to the doorstep inspection.",
  },
  {
    q: "Is my personal data safe?",
    a: "Back up your files, sign out of your accounts and remove your SIM before pickup. Our executive will guide you through a factory reset. Never share your passwords, UPI PIN or banking OTP.",
  },
  {
    q: "Can I sell a faulty or cracked phone?",
    a: "Yes. Select the actual screen, body and functional issues in the questionnaire. Even devices that do not switch on can receive an estimate.",
  },
  {
    q: "How fast is the payment?",
    a: "Payment is made after the device inspection and your approval of the final price. Choose instant UPI, IMPS bank transfer or cash at pickup.",
  },
  {
    q: "Is doorstep pickup really free?",
    a: "There is no pickup fee in our supported Delhi NCR and Aligarh areas. Availability depends on your pincode and selected time slot.",
  },
];
export function HowSteps() {
  const { reduced, reveal, stagger } = useHomeMotion();
  return (
    <motion.div
      className="steps-grid"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={stagger}
    >
      {steps.map((s, i) => (
        <motion.div className="step-item" key={s.title} variants={reveal} whileHover={{ y: reduced ? 0 : -6 }} whileTap={{ scale: reduced ? 1 : 0.99 }}>
          <span className="step-number">0{i + 1}</span>
          <div>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
export function PincodeChecker() {
  const [pin, setPin] = useState("");
  const [checked, setChecked] = useState(false);
  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setChecked(true);
        }}
        className="flex gap-2 max-w-md"
      >
        <input
          aria-label="Check pickup pincode"
          placeholder="Enter your 6-digit pincode"
          pattern="[0-9]{6}"
          required
          value={pin}
          onChange={(e) => {
            setPin(e.target.value);
            setChecked(false);
          }}
          maxLength={6}
          inputMode="numeric"
          autoComplete="postal-code"
        />
        <Button type="submit" size="lg">
          Check <ArrowRight />
        </Button>
      </form>
      {checked && (
        <p
          className={
            serviceable(pin) ? "text-primary mt-3 text-xs" : "text-destructive mt-3 text-xs"
          }
        >
          {serviceable(pin)
            ? "Great news! Free doorstep pickup is available in your area."
            : "We’re not in this area yet. Call us to check alternatives."}
        </p>
      )}
    </div>
  );
}
function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const { reduced } = useHomeMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const x = useTransform(progress, [0, 1], [30, -160]);
  return <div ref={ref} className="editorial-scroll-story" aria-label="Old tech. New energy."><motion.span className="editorial-scroll-story-word" aria-hidden="true" style={{ x: reduced ? 0 : x }}>Old tech. <span>New energy.</span> Old tech. <span>New energy.</span></motion.span></div>;
}
export function Home() {
  const { reduced } = useHomeMotion();
  return (
    <div className="cellz-editorial-home">
      <HomeHero />
      <CategoryShortcuts />
      <EditorialMarquee />
      <Reveal className="container-smp editorial-mission">
        <div className="editorial-section-label">
          <span>01 / THE NEXT CHAPTER</span>
          <Leaf size={18} aria-hidden="true" />
        </div>
        <div className="editorial-mission-copy">
          <h2>
            Good devices deserve
            <br />
            <span>another go.</span>
          </h2>
          <div>
            <p>
              That phone in your drawer still has a story to tell. We make moving on simple — with a
              clear estimate, a doorstep inspection and a pickup request that fits your day.
            </p>
            <Link to="/how-it-works" className="editorial-text-link">
              Meet your next move <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </Reveal>
      <BrandDiscovery />
      <PopularDevices />
      <ScrollStory />
      <section className="section-smp editorial-process-band">
        <div className="container-smp">
          <Reveal>
            <div className="section-head">
              <div>
                <div className="section-kicker">02 / FROM DRAWER TO DOORSTEP</div>
                <h2>
                  Less effort.
                  <br />
                  More possibility.
                </h2>
                <p>A clear path from your first answer to your final decision.</p>
              </div>
              <Button variant="outline" asChild>
                <Link to="/how-it-works">
                  See how it works <ArrowRight />
                </Link>
              </Button>
            </div>
          </Reveal>
          <HowSteps />
          <div className="editorial-process-note">
            <ShieldNote />
            Your estimate is a starting point. The final price is agreed after inspection.
          </div>
        </div>
      </section>
      <section className="section-smp container-smp">
        <Reveal>
          <div className="section-head">
            <div>
              <div className="section-kicker">03 / THE CELLZ DIFFERENCE</div>
              <h2>
                Thought through.
                <br />
                From start to finish.
              </h2>
            </div>
          </div>
        </Reveal>
        <div className="editorial-benefit-grid">
          {[
            {
              Icon: IndianRupee,
              title: "Clarity comes first.",
              text: "See how your model and condition shape the estimate. No price guessing.",
              label: "TRANSPARENT ESTIMATES",
            },
            {
              Icon: Truck,
              title: "Your place. Your pace.",
              text: "Request free doorstep pickup in supported Delhi NCR and Aligarh areas.",
              label: "DOORSTEP PICKUP",
            },
            {
              Icon: LockKeyhole,
              title: "Your data stays yours.",
              text: "Back up, sign out and reset your device. Never share passwords or payment PINs.",
              label: "PERSONAL DATA",
            },
          ].map(({ Icon, title, text, label }, i) => (
            <Reveal key={title} delay={i * 0.06} className="editorial-benefit-card">
              <motion.div whileHover={{ rotate: reduced ? 0 : -10, scale: reduced ? 1 : 1.08 }}><Icon size={28} aria-hidden="true" /></motion.div>
              <span>{label}</span>
              <h3>{title}</h3>
              <p>{text}</p>
              <ArrowRight size={20} aria-hidden="true" />
            </Reveal>
          ))}
        </div>
      </section>
      <OfferBand />
      <section className="section-smp container-smp editorial-coverage">
        <Reveal>
          <div className="section-head">
            <div>
              <div className="section-kicker">CLOSER THAN YOU THINK</div>
              <h2>Let’s check your doorstep.</h2>
              <p>Pickup across Delhi NCR and Aligarh. Check your area before you start.</p>
            </div>
          </div>
        </Reveal>
        <div className="choices mb-6">
          {cities.map((city) => (
            <motion.span className="editorial-city" key={city} initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              {city}
              <Check size={12} aria-hidden="true" />
            </motion.span>
          ))}
        </div>
        <PincodeChecker />
      </section>
      <section className="section-smp container-smp editorial-faq">
        <Reveal>
          <div className="section-kicker">A FEW GOOD QUESTIONS</div>
          <h2>
            Before you
            <br />
            say goodbye.
          </h2>
          <p>Everything you need to feel ready.</p>
          <Link to="/info/$page" params={{ page: "contact-us" }} className="editorial-text-link">
            Talk to CellZ <ArrowRight size={17} />
          </Link>
        </Reveal>
        <Reveal className="faq-smp" delay={0.08}>
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <span aria-hidden="true">+</span>
              </summary>
              <p className="mt-3">{f.a}</p>
            </details>
          ))}
        </Reveal>
      </section>
      <Reveal className="container-smp editorial-final-cta">
        <span className="section-kicker">YOUR NEXT CHAPTER STARTS HERE</span>
        <h2>
          Make room
          <br />
          for what’s next.
        </h2>
        <Button size="lg" asChild>
          <Link to="/sell/$category" params={{ category: "phone" }}>
            Find my device <ArrowRight />
          </Link>
        </Button>
        <span className="editorial-end-word" aria-hidden="true">
          CellZ
        </span>
      </Reveal>
    </div>
  );
}
function ShieldNote() {
  return <Zap size={15} aria-hidden="true" />;
}
