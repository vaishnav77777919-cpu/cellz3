import { Link } from "@tanstack/react-router";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import coast from "@/assets/cellz-coastal-scene.webp.asset.json";
import livingCoast from "@/assets/cellz-living-coast.mp4.asset.json";
import { DeviceSearch } from "./search";
import { useHomeMotion } from "./home-motion";
import { HeroVideo } from "./hero-video";

const ease = [0.25, 0.1, 0.25, 1] as const;

export function HomeHero() {
  const { reduced } = useHomeMotion();
  const sceneRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sceneRef, offset: ["start start", "start -300px"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });
  const phoneScale = useTransform(progress, [0, 1], [0.84, 1.08]);
  const phoneRotate = useTransform(progress, [0, 1], [-7, 0]);
  const wordX = useTransform(progress, [0, 1], [35, -35]);
  const logoY = useTransform(progress, [0, 1], [12, -12]);
  const logoRotate = useTransform(progress, [0, 1], [-12, 8]);
  const fade = (delay: number) => ({
    initial: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.7, delay: reduced ? 0 : delay, ease },
  });
  return (
    <section ref={sceneRef} className="hero-smp apple-hero cellz-editorial-hero scenic-search-hero" id="home-hero">
      <div className="scenic-living-backdrop">
        <HeroVideo src={livingCoast.url} poster={coast.url} reduced={Boolean(reduced)} subject="nature" />
      </div>
      <div className="scenic-search-sticky">
        <div className="container-smp apple-hero-copy scenic-search-copy">
          <motion.p className="apple-hero-kicker" {...fade(0)}>LESS IN YOUR DRAWER. MORE IN YOUR LIFE.</motion.p>
          <motion.h1 {...fade(0.08)}>Your old phone.<br /><span>A whole new story.</span></motion.h1>
          <motion.p className="apple-hero-sub" {...fade(0.16)}>Find your device. Discover what comes next.</motion.p>
          <motion.div className="apple-hero-search" {...fade(0.24)}><DeviceSearch hero /></motion.div>
          <motion.div className="apple-hero-links" {...fade(0.32)}>
            <Link to="/sell/$category" params={{ category: "phone" }}>Sell my phone <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <Link to="/how-it-works">How it works <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </motion.div>
        </div>
        <div className="scenic-phone-composition">
          <motion.span className="scenic-back-word" aria-hidden="true" style={{ x: reduced ? 0 : wordX }}>SECOND LIFE</motion.span>
          <motion.div className="scenic-phone" data-testid="scroll-device-frame" style={{ scale: reduced ? 1 : phoneScale, rotate: reduced ? 0 : phoneRotate }}>
            <div className="scenic-phone-screen">
              <div className="scenic-phone-island" aria-hidden="true" />
              <div className="scenic-phone-heading"><span>OLD TECH. NEW ENERGY.</span><strong>Make your next move.</strong></div>
              <motion.div className="phone-cellz-lockup" role="img" aria-label="CellZ — a second life for tech" style={{ y: reduced ? 0 : logoY }}>
                <span className="phone-cellz-orbit" aria-hidden="true" />
                <span className="phone-cellz-word" aria-hidden="true">Cell<motion.span style={{ rotate: reduced ? 0 : logoRotate }}>Z</motion.span></span>
                <span className="phone-cellz-tag">LESS WASTE. MORE WHAT’S NEXT.</span>
                <span className="phone-cellz-sticker" aria-hidden="true">NEXT CHAPTER ↗</span>
              </motion.div>
              <div className="scenic-phone-footer"><span>CELLZ / A SECOND LIFE FOR TECH</span><div aria-hidden="true" /></div>
            </div>
          </motion.div>
          <div className="scenic-scroll-note" aria-hidden="true"><ArrowDown size={14} /> SCROLL. SEE THE POSSIBILITIES.</div>
        </div>
      </div>
    </section>
  );
}
