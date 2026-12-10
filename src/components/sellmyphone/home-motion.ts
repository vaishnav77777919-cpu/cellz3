import { useReducedMotion, type Variants } from "framer-motion";
import { useHydrated } from "@tanstack/react-router";

export function useCellZReducedMotion() {
  const hydrated = useHydrated();
  const preference = useReducedMotion();
  return hydrated ? Boolean(preference) : true;
}

export function useHomeMotion() {
  const reduced = useCellZReducedMotion();
  const reveal: Variants = {
    hidden: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 20 },
    visible: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.4, ease: "easeOut" } },
  };
  const stagger: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduced ? 0 : 0.08 } },
  };
  return { reduced, reveal, stagger };
}
