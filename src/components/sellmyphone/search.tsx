import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search, X } from "lucide-react";
import { devices } from "@/data/devices";
import { DeviceImage } from "./device-image";

const visibleResultCount = 8;

export function DeviceSearch({ hero = false }: { hero?: boolean }) {
  const navigate = useNavigate();
  const wrapper = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const matches = useMemo(() => {
    const terms = query.toLowerCase().replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    if (!terms.length) return [];
    return devices.filter((device) => {
      const text = `${device.brand} ${device.name}`.toLowerCase().replace(/\s+/g, " ");
      const compact = text.replace(/\s/g, "");
      return terms.every((term) => text.includes(term) || compact.includes(term));
    });
  }, [query]);
  const results = matches.slice(0, visibleResultCount);
  const primaryCategory = matches[0]?.category ?? "phone";
  const categoryResultCount = matches.filter((device) => device.category === primaryCategory).length;
  const resultsId = hero ? "hero-device-results" : "header-device-results";

  useEffect(() => setActiveIndex(0), [query]);
  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  const openDevice = (index: number) => {
    const selected = results[index] ?? results[0];
    if (!selected) return;
    setOpen(false);
    setQuery("");
    void navigate({
      to: "/sell/$category",
      params: { category: selected.category },
      search: { device: selected.id },
    });
  };

  return (
    <div className={`search-wrap ${hero ? "hero-search" : ""}`} ref={wrapper}>
      <div className="search-field">
        <Search size={18} aria-hidden="true" />
        <input
          role="combobox"
          aria-label={hero ? "Search your device" : "Global device search"}
          aria-expanded={open && Boolean(query.trim())}
          aria-controls={resultsId}
          aria-autocomplete="list"
          aria-activedescendant={open && results[activeIndex] ? `${resultsId}-${activeIndex}` : undefined}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" && results.length) {
              event.preventDefault();
              setOpen(true);
              setActiveIndex((current) => Math.min(current + 1, results.length - 1));
            } else if (event.key === "ArrowUp" && results.length) {
              event.preventDefault();
              setActiveIndex((current) => Math.max(current - 1, 0));
            } else if (event.key === "Enter" && results.length) {
              event.preventDefault();
              openDevice(activeIndex);
            } else if (event.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder="Search by brand or model"
          autoComplete="off"
          spellCheck={false}
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            aria-label="Clear device search"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>
      {open && query.trim() && (
        <div className="search-results" id={resultsId} role="listbox" aria-label="Matching devices">
          <div className="search-results-heading">
            <span>{matches.length ? `${matches.length} matching ${matches.length === 1 ? "device" : "devices"}` : "No matches"}</span>
          </div>
          {results.length ? (
            <>
              {results.map((device, index) => (
                <Link
                  id={`${resultsId}-${index}`}
                  role="option"
                  aria-selected={activeIndex === index}
                  key={device.id}
                  to="/sell/$category"
                  params={{ category: device.category }}
                  search={{ device: device.id }}
                  className={`search-result-device ${activeIndex === index ? "search-result-active" : ""}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => {
                    setOpen(false);
                    setQuery("");
                  }}
                >
                  <DeviceImage device={device} className="search-result-photo" />
                  <span className="search-result-copy">
                    <small>{device.brand}</small>
                    <strong>{device.name}</strong>
                    <span>{device.storage.join(" · ")}</span>
                  </span>
                  <ArrowRight size={15} className="text-primary shrink-0" aria-hidden="true" />
                </Link>
              ))}
              {categoryResultCount > results.length && (
                <Link
                  className="search-view-all"
                  to="/sell/$category"
                  params={{ category: primaryCategory }}
                  search={{ q: query.trim() }}
                  onClick={() => setOpen(false)}
                >
                  View all {categoryResultCount} results <ArrowRight size={15} />
                </Link>
              )}
            </>
          ) : (
            <div className="search-empty">
              <strong>No devices found</strong>
              <p>Try a brand like Samsung or a model like iPhone 15.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
