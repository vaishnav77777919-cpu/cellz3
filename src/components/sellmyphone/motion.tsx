import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useCellZReducedMotion } from "./home-motion";
import { useRef, type ReactNode } from "react";

export const appleEase = [0.25, 0.1, 0.25, 1] as const;

export function PageTransition({ children, routeKey }: { children: ReactNode; routeKey: string }) {
  const reduced = useCellZReducedMotion();
  return (
    <motion.div
      key={routeKey}
      className="page-transition"
      initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.45, ease: appleEase }}
    >
      {children}
    </motion.div>
  );
}

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useCellZReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 28, scale: reduced ? 1 : 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reduced ? 0 : 0.65, delay: reduced ? 0 : delay, ease: appleEase }}
    >
      {children}
    </motion.div>
  );
}

export function ScrollProgress() {
  const reduced = useCellZReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.25 });
  return (
    <motion.div
      className="site-scroll-progress"
      aria-hidden="true"
      style={{ scaleX: reduced ? 0 : scaleX }}
    />
  );
}

const defaultPhrases = ["Sell your phone.", "Sell your laptop.", "Sell your tablet.", "Sell your watch."];
const defaultSecondLine = ["Less clutter.", "More possibilities.", "Goodbye old.", "Hello next."];

export function EditorialMarquee({
  phrases = defaultPhrases,
  secondLine = defaultSecondLine,
  eyebrow = "ONE DEVICE AT A TIME",
  compact = false,
}: {
  phrases?: string[];
  secondLine?: string[];
  eyebrow?: string;
  compact?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useCellZReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, mass: 0.35 });
  const firstX = useTransform(progress, [0, 1], ["3%", "-18%"]);
  const secondX = useTransform(progress, [0, 1], ["-16%", "2%"]);
  const renderLane = (items: string[], lane: "first" | "second") => (
    <motion.div
      className={`editorial-marquee-lane editorial-marquee-${lane}`}
      aria-hidden="true"
      style={{ x: reduced ? 0 : lane === "first" ? firstX : secondX }}
    >
      {[...items, ...items].map((phrase, index) => (
        <span key={`${phrase}-${index}`}>
          {phrase}
          <i>↗</i>
        </span>
      ))}
    </motion.div>
  );
  return (
    <section
      ref={ref}
      className={`editorial-marquee ${compact ? "editorial-marquee-compact" : ""}`}
      aria-label={[...phrases, ...secondLine].join(" ")}
    >
      <div className="container-smp editorial-marquee-label">{eyebrow}</div>
      {renderLane(phrases, "first")}
      {renderLane(secondLine, "second")}
    </section>
  );
}
