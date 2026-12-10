import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  Zap,
  Star,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { devices, categories } from "@/data/devices";
import { DeviceImage } from "./device-image";
import { BrandMark } from "./brand-mark";
import { useHomeMotion } from "./home-motion";
import { Reveal } from "./motion";
import phone from "@/assets/phone.png.asset.json";
import laptop from "@/assets/laptop.png.asset.json";
import tablet from "@/assets/tablet.png.asset.json";
import watch from "@/assets/watch.png.asset.json";
const pictures = { phone, laptop, tablet, watch };
export function CategoryShortcuts() {
  const { reduced, reveal, stagger } = useHomeMotion();
  return (
    <section className="container-smp category-shortcuts premium-categories">
      <div className="category-shortcut-heading">
        <h2>Sell your old device</h2>
        <p>Pick a category. Get your price.</p>
      </div>
      <motion.div className="shortcut-grid" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15 }} variants={stagger}>
        {categories.map((c) => {
          return (
            <motion.div key={c.id} variants={reveal} whileHover={{ y: reduced ? 0 : -6 }} whileTap={{ scale: reduced ? 1 : 0.985 }}>
            <Button asChild variant="ghost" className="shortcut-item">
            <Link
              to="/sell/$category"
              params={{ category: c.id }}
            >
              <img src={pictures[c.id].url} alt="" className="shortcut-photo" loading="lazy" width={320} height={240} />
              <span className="shortcut-card-bottom"><span>{c.label}</span><ArrowRight size={16} /></span>
            </Link>
            </Button>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
export function PopularDevices() {
  const { reduced, reveal, stagger } = useHomeMotion();
  const picks = ["iphone15pro", "iphone14", "s24ultra", "oneplus12", "pixel8", "iphone13"]
    .map((id) => devices.find((d) => d.id === id))
    .filter((d) => d !== undefined);
  return (
    <section className="section-smp container-smp popular-section">
      <div className="section-head">
        <div>
          <h2>Top selling phones</h2>
          <p>Your model. Your price. No guesswork.</p>
        </div>
        <Button variant="link" asChild>
          <Link to="/sell/$category" params={{ category: "phone" }}>
            View all
            <ArrowRight />
          </Link>
        </Button>
      </div>
      <motion.div className="popular-device-grid" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} variants={stagger}>
        {picks.map((d) => (
          <motion.div key={d.id} variants={reveal} whileHover={{ y: reduced ? 0 : -5 }} transition={{ duration: 0.3 }}>
            <Link
              to="/sell/$category"
              params={{ category: d.category }}
              search={{ device: d.id }}
              className="popular-device"
            >
              <DeviceImage device={d} />
              <span className="device-brand-name">{d.brand}</span>
              <h3>{d.name}</h3>
              <span className="device-sell-link">
                Sell now
                <ArrowRight size={13} />
              </span>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
export function BrandDiscovery() {
  const { reduced, reveal, stagger } = useHomeMotion();
  return (
    <section className="section-smp container-smp">
      <div className="section-head">
        <div>
          <h2>Sell by brand</h2>
          <p>Find your phone in a few clicks.</p>
        </div>
        <Button variant="link" asChild>
          <Link to="/sell/$category" params={{ category: "phone" }}>
            All brands
            <ArrowRight />
          </Link>
        </Button>
      </div>
      <motion.div className="brand-discovery-grid" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15 }} variants={stagger}>
        {["Apple", "Samsung", "OnePlus", "Google", "Vivo", "Xiaomi", "Oppo", "Nothing"].map((b) => (
          <motion.div key={b} variants={reveal} whileHover={{ y: reduced ? 0 : -4 }}>
            <Link
              to="/sell/$category"
              params={{ category: "phone" }}
              search={{ brand: b }}
              className="brand-discovery-item"
              aria-label={`Sell ${b} phone`}
            >
              <span className="brand-discovery-symbol" aria-hidden="true"><BrandMark brand={b} compact /></span>
              <span>{b}</span>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
export function OfferBand() {
  return (
    <Reveal>
    <section className="offer-band">
      <div className="container-smp offer-inner">
        <div>
          <span className="section-kicker">A little extra for your upgrade</span>
          <h2>Your old phone. A little extra.</h2>
          <p>
            Apply <strong>BONUS500</strong> to your device quote.
          </p>
        </div>
        <Button asChild>
          <Link to="/sell/$category" params={{ category: "phone" }}>
            Check my price
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
    </Reveal>
  );
}
export function ServicePromises() {
  const { reveal, stagger } = useHomeMotion();
  return (
    <section className="premium-trust-band" aria-label="Seller benefits">
      <motion.div className="container-smp premium-trust" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={stagger}>
        {[
          { Icon: Truck, tone: "pickup", title: "Free doorstep pickup", text: "At home or at work" },
          { Icon: Zap, tone: "payment", title: "Instant payment", text: "UPI, bank transfer or cash" },
          { Icon: ShieldCheck, tone: "privacy", title: "Safe data removal", text: "Your privacy comes first" },
          { Icon: Star, tone: "rating", title: "4.8/5 seller rating*", text: "From 12,000+ sellers*" },
        ].map(({ Icon, tone, title, text }) => (
          <motion.div className={`premium-trust-item trust-${tone}`} key={title} variants={stagger}>
            <motion.span className="trust-icon-badge" variants={reveal}><Icon aria-hidden="true" /></motion.span>
            <motion.div variants={stagger}>
              <motion.strong variants={reveal}>{title}</motion.strong>
              <motion.small variants={reveal}>{text}</motion.small>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
