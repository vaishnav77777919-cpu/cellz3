import { Link, useLocation } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Phone,
  MapPin,
  Smartphone,
  Menu,
  ShieldCheck,
  ChevronDown,
  Home as HomeIcon,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { categories, cities, devices } from "@/data/devices";
import { DeviceSearch } from "./search";
import { PincodeChecker } from "./home";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { BrandMark } from "./brand-mark";
import { CellZLogo } from "./cellz-logo";
import { ContactLinks } from "./contact-links";
import { ScrollProgress } from "./motion";
export function Wordmark() {
  return (
    <Link to="/" className="wordmark" aria-label="CellZ home">
      <CellZLogo />
    </Link>
  );
}
export function Header() {
  const [menu, setMenu] = useState(false);
  const [city, setCity] = useState("Delhi");
  const [cityOpen, setCityOpen] = useState(false);
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [heroPassed, setHeroPassed] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const showSearch = pathname !== "/" || heroPassed;
  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 12);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    const heroElement = document.getElementById("home-hero");
    let observer: IntersectionObserver | undefined;
    if (pathname === "/" && heroElement) {
      const headerHeight = headerRef.current?.offsetHeight ?? 0;
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry)
            setHeroPassed(!entry.isIntersecting && entry.boundingClientRect.bottom <= headerHeight);
        },
        { rootMargin: `-${headerHeight}px 0px 0px 0px`, threshold: 0 },
      );
      observer.observe(heroElement);
    } else {
      setHeroPassed(false);
    }
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", updateScroll);
    };
  }, [pathname]);
  return (
    <>
      <ScrollProgress />
      <div className="top-strip">
        A better home for your old device. A better price for you.{" "}
        <span className="ml-3 inline-flex items-center gap-1">
          Get your free quote <ArrowUpRight size={11} />
        </span>
      </div>
      <header
        ref={headerRef}
        className={`main-header premium-header editorial-header ${scrolled ? "header-scrolled" : ""}`}
      >
        <div className="container-smp header-main">
          <Wordmark />
          <motion.div
            className={`header-search ${showSearch ? "header-search-visible" : ""}`}
            initial={false}
            animate={{ opacity: showSearch ? 1 : 0, y: showSearch || reduced ? 0 : -6 }}
            transition={{ duration: reduced ? 0 : 0.3 }}
            inert={!showSearch}
            aria-hidden={!showSearch}
          >
            <DeviceSearch />
          </motion.div>
          <Button variant="ghost" className="header-city" onClick={() => setCityOpen(true)}>
            <MapPin size={15} />
            {city}
            <ChevronDown size={13} />
          </Button>
          <Dialog open={cityOpen} onOpenChange={setCityOpen}>
            <DialogContent className="city-dialog">
              <DialogTitle>Where should we pick up?</DialogTitle>
              <DialogDescription>
                Select your city or check your pincode for free doorstep pickup.
              </DialogDescription>
              <div className="grid grid-cols-3 gap-3 my-4">
                {cities.map((c) => (
                  <Button
                    variant="outline"
                    key={c}
                    className={city === c ? "choice-selected" : ""}
                    onClick={() => {
                      setCity(c);
                      setCityOpen(false);
                    }}
                  >
                    {c}
                  </Button>
                ))}
              </div>
              <PincodeChecker />
            </DialogContent>
          </Dialog>
          <Button variant="outline" asChild className="header-call">
            <a href="tel:+917065727170">
              <Phone />
              Quick Call
            </a>
          </Button>
          <div className="mobile-nav">
            <Button
              variant="ghost"
              size="icon"
              aria-label={menu ? "Close navigation" : "Open navigation"}
              aria-expanded={menu}
              aria-controls="mobile-menu"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        <div className="container-smp nav-row">
          <nav className="nav-links">
            {categories.map((c) => (
              <div className="nav-category" key={c.id}>
                <Link to="/sell/$category" params={{ category: c.id }}>
                  {c.label}
                  <ChevronDown size={11} />
                </Link>
                <div className="nav-mega">
                  <div>
                    <h3>Top brands</h3>
                    {Array.from(
                      new Set(devices.filter((d) => d.category === c.id).map((d) => d.brand)),
                    )
                      .slice(0, 8)
                      .map((b) => (
                        <Link
                          key={b}
                          to="/sell/$category"
                          params={{ category: c.id }}
                          search={{ brand: b }}
                        >
                          {b}
                        </Link>
                      ))}
                  </div>
                  <div>
                    <h3>Popular devices</h3>
                    {devices
                      .filter((d) => d.category === c.id)
                      .slice(0, 5)
                      .map((d) => (
                        <Link
                          key={d.id}
                          to="/sell/$category"
                          params={{ category: c.id }}
                          search={{ device: d.id }}
                        >
                          {d.name}
                        </Link>
                      ))}
                    <Link to="/sell/$category" params={{ category: c.id }} className="text-primary">
                      View all {c.name.toLowerCase()} →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/info/$page" params={{ page: "about-us" }}>
              About Us
            </Link>
          </nav>
          <span className="flex items-center gap-2 text-muted-foreground">
            <ShieldCheck size={14} className="text-primary" />
            Your device. Your data. Always safe.
          </span>
        </div>
        <AnimatePresence initial={false}>
          {menu && (
            <motion.nav
              id="mobile-menu"
              aria-label="Mobile menu"
              className="container-smp mobile-menu"
              initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : -8, scale: reduced ? 1 : 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : -6, scale: reduced ? 1 : 0.99 }}
              transition={{ duration: reduced ? 0 : 0.22 }}
            >
              {categories.map((c) => (
                <Link
                  key={c.id}
                  to="/sell/$category"
                  params={{ category: c.id }}
                  onClick={() => setMenu(false)}
                >
                  {c.label}
                </Link>
              ))}
              <Link to="/how-it-works" onClick={() => setMenu(false)}>
                How It Works
              </Link>
              <a href="tel:+917065727170">Quick Call</a>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      {!pathname.startsWith("/sell/") && (
        <nav className="mobile-bottom-nav !grid-cols-3" aria-label="Mobile navigation">
          <Button asChild variant="ghost">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              activeProps={{ className: "mobile-tab-active", "aria-current": "page" }}
            >
              <HomeIcon />
              <span>Home</span>
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/sell/$category" params={{ category: "phone" }}>
              <Smartphone />
              <span>Sell device</span>
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <a href="tel:+917065727170">
              <Phone />
              <span>Call us</span>
            </a>
          </Button>
        </nav>
      )}
    </>
  );
}
const legal = [
  ["about-us", "About Us"],
  ["our-story", "Our Story"],
  ["contact-us", "Contact Us"],
  ["cancellation", "Refund & Cancellation"],
  ["privacy", "Privacy Policy"],
  ["terms", "Terms & Conditions"],
  ["cookies", "Cookies Policy"],
];
export function Footer() {
  return (
    <footer className="footer-smp">
      <div className="container-smp">
        <div className="footer-grid">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-64">
              Good for your pocket.
              <br />
              Better for the planet.
            </p>
            <p>Giving your old tech a new beginning, one device at a time.</p>
            <span className="eyebrow">
              <ShieldCheck size={12} />
              Safe. Simple. CellZ.
            </span>
          </div>
          <div>
            <h4>Sell your device</h4>
            {categories.map((c) => (
              <Link key={c.id} to="/sell/$category" params={{ category: c.id }}>
                {c.label}
              </Link>
            ))}
          </div>
          <div>
            <h4>Get to know us</h4>
            {legal.map(
              ([page, label]) =>
                page && (
                  <Link key={page} to="/info/$page" params={{ page }}>
                    {label}
                  </Link>
                ),
            )}
          </div>
          <div>
            <h4>We’re here to help</h4>
            <a href="tel:+917065727170">+91 70657 27170</a>
            <div className="mb-4">
              <ContactLinks />
            </div>
            <Link to="/info/$page" params={{ page: "contact-us" }}>
              Contact our support team <ArrowUpRight size={12} className="inline" />
            </Link>
            <p>Serving Delhi NCR & Aligarh</p>
            <p>Office address: to be confirmed</p>
            <p>Monday – Sunday, 10 AM – 6 PM</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} CellZ. All rights reserved.</span>
          <span className="flex items-center gap-2">
            <ShieldCheck size={13} />
            Built on trust. Powered by a greener tomorrow.
          </span>
        </div>
      </div>
    </footer>
  );
}
