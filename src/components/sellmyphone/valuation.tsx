import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Truck,
  Smartphone,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  brands,
  categories,
  devices,
  initialCondition,
  issueDeductions,
  money,
  serviceable,
  timeSlots,
  type Condition,
  type Device,
  phoneAssessmentSchema,
  phoneAssessmentStageComplete,
  conditionFromPhoneAssessment,
  derivePhoneAssessment,
  type PhoneAssessmentDraft,
} from "@/data/devices";
import { useSellSession, type Booking } from "./session";
import { useServerFn } from "@tanstack/react-start";
import { requestPickup } from "@/lib/pickup.functions";
import { pickupToday } from "@/data/pickup-request";
import { BrandMark } from "./brand-mark";
import { DeviceImage } from "./device-image";
import { browseDevices, cataloguePageSize } from "@/data/catalogue";
import { PhoneAssessmentForm } from "./phone-assessment";
import { requestedQuote } from "@/data/quote-visibility";
export function Valuation({
  category,
  deviceId,
  brandName,
  query = "",
}: {
  category: string;
  deviceId?: string | undefined;
  brandName?: string | undefined;
  query?: string | undefined;
}) {
  const reduced = useReducedMotion();
  const preset = devices.find((d) => d.id === deviceId && d.category === category);
  const [step, setStep] = useState(preset || brandName || query ? 1 : 0);
  useEffect(() => {
    if (window.matchMedia("(max-width: 640px)").matches) {
      document
        .getElementById("valuation-start")
        ?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [step]);
  const [brand, setBrand] = useState(preset?.brand ?? brandName ?? (query ? "All brands" : ""));
  const [device, setDevice] = useState<Device | undefined>(preset);
  const [storage, setStorage] = useState(preset?.storage[0] ?? "");
  const [filter, setFilter] = useState(query);
  const [sort, setSort] = useState("name");
  const [letter, setLetter] = useState("All");
  const [cataloguePage, setCataloguePage] = useState(1);
  const [brandFilter, setBrandFilter] = useState("");
  const [condition, setCondition] = useState<Condition>({ ...initialCondition });
  const [phoneAssessment, setPhoneAssessment] = useState<PhoneAssessmentDraft>({});
  const [assessmentStage, setAssessmentStage] = useState(0);
  const [promo, setPromo] = useState("");
  const [applied, setApplied] = useState("");
  const [promoError, setPromoError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submissionKey, setSubmissionKey] = useState("");
  const sendRequest = useServerFn(requestPickup);
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { addBooking } = useSellSession();
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    address: "",
    pincode: "",
    date: "",
    slot: timeSlots[0] ?? "",
    payment: "Instant UPI",
  });
  const update = (key: keyof typeof form, value: string) => {
    setForm((old) => ({ ...old, [key]: value }));
  };
  const price = requestedQuote(step, device, storage, condition, applied);
  const eligibleBrands = brands.filter((b) =>
    devices.some((d) => d.category === category && d.brand === b),
  );
  const matches = browseDevices(devices, category, brand, filter, sort, letter);
  const pageCount = Math.max(1, Math.ceil(matches.length / cataloguePageSize));
  const activePage = Math.min(cataloguePage, pageCount);
  const visibleModels = matches.slice(
    (activePage - 1) * cataloguePageSize,
    activePage * cataloguePageSize,
  );
  const setList = (key: "issues" | "accessories", item: string) =>
    setCondition((old) => ({
      ...old,
      [key]: old[key].includes(item) ? old[key].filter((s) => s !== item) : [...old[key], item],
    }));
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!device || !price || submitting) return;
    setError("");
    setSubmitting(true);
    const key = submissionKey || crypto.randomUUID();
    setSubmissionKey(key);
    try {
      const assessment =
        category === "phone" ? phoneAssessmentSchema.parse(phoneAssessment) : undefined;
      const result = await sendRequest({
        data: {
          submissionKey: key,
          deviceId: device.id,
          storage,
          ...form,
          promo: applied === "BONUS500" ? "BONUS500" : "",
          condition,
          ...(assessment ? { assessment } : {}),
        },
      });
      const booking: Booking = {
        id: result.reference,
        device: `${device.name} · ${storage}`,
        total: result.total,
        ...form,
        ...(assessment ? { assessment } : {}),
      };
      addBooking(booking);
      await navigate({ to: "/pickup-success", search: { reference: result.reference } });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "We couldn’t save your request. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <div className="container-smp sell-mobile-first">
      <div className="valuation-layout">
        <div className="valuation-main" id="valuation-start">
          <Link to="/" className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <ArrowLeft size={14} />
            Back to home
          </Link>
          <h1 className="mt-5">{step === 0 ? "Your next chapter starts here." : step === 1 ? "Find your device." : step === 2 ? "Your phone. Your story." : step === 3 ? "Your CellZ offer." : "Let’s arrange your pickup."}</h1>
          <div className="flow-progress" aria-label={`Step ${step + 1} of 6`}>
            {[0, 1, 2, 3, 4, 5].map((s) => (
              <span key={s} className={step >= s ? "active" : ""} />
            ))}
          </div>
          <div className="flow-step-labels">
            {["Brand", "Device", "Condition", "Quote", "Pickup", "Done"].map((label, index) => (
              <span
                key={label}
                className={step === index ? "current" : ""}
                aria-current={step === index ? "step" : undefined}
              >
                {label}
              </span>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              className="valuation-step"
              key={step}
              initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : -8 }}
              transition={{ duration: reduced ? 0 : 0.32 }}
            >
              {step === 0 && (
                <>
                  <h2>Select your brand</h2>
                  <p className="text-muted-foreground text-xs mb-5">
                    Find your brand. We’ll take it from there.
                  </p>
                  <Button
                    variant="outline"
                    className="mb-5"
                    onClick={() => {
                      setBrand("All brands");
                      setStep(1);
                      setCataloguePage(1);
                    }}
                  >
                    Browse all phone models A–Z <ArrowRight />
                  </Button>
                  <input
                    aria-label="Search brands"
                    placeholder="Search your brand..."
                    value={brandFilter}
                    onChange={(e) => setBrandFilter(e.target.value)}
                    className="mb-6"
                  />
                  <div className="brand-options">
                    {[...eligibleBrands]
                      .sort((a, b) => a.localeCompare(b))
                      .filter((b) => b.toLowerCase().includes(brandFilter.toLowerCase()))
                      .map((b) => (
                        <Button
                          variant="outline"
                          key={b}
                          aria-label={b}
                          onClick={() => {
                            setBrand(b);
                            setDevice(undefined);
                            setStep(1);
                          }}
                        >
                          <BrandMark brand={b} />
                          <span className="brand-option-label">
                            {b} ·{" "}
                            {devices.filter((d) => d.category === category && d.brand === b).length}{" "}
                            models
                          </span>
                        </Button>
                      ))}
                  </div>
                </>
              )}
              {step === 1 && (
                <>
                  <div className="catalogue-brand-heading">
                    <h2>Select your {brand === "All brands" ? "phone" : brand} device</h2>
                    <Button
                      variant="link"
                      onClick={() => {
                        setStep(0);
                        setFilter("");
                        setLetter("All");
                        setCataloguePage(1);
                      }}
                    >
                      Change brand
                    </Button>
                  </div>
                  <select
                    aria-label="Browse phone brand"
                    value={brand}
                    onChange={(e) => {
                      setBrand(e.target.value);
                      setFilter("");
                      setLetter("All");
                      setCataloguePage(1);
                    }}
                    className="mb-3"
                  >
                    <option>All brands</option>
                    {eligibleBrands
                      .slice()
                      .sort((a, b) => a.localeCompare(b))
                      .map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                  </select>
                  <div className="catalogue-search">
                    <Search size={18} aria-hidden="true" />
                    <input
                      aria-label="Filter device models"
                      value={filter}
                      onChange={(e) => {
                        setFilter(e.target.value);
                        setCataloguePage(1);
                      }}
                      placeholder="Search your model"
                      autoComplete="off"
                    />
                    {filter && (
                      <button
                        type="button"
                        aria-label="Clear model search"
                        onClick={() => setFilter("")}
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                  {device && (
                    <motion.section
                      id="selected-device"
                      className="selected-device-panel"
                      aria-label="Selected device and variant"
                      initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reduced ? 0 : 0.35 }}
                    >
                      <div className="selected-device-overview">
                        <DeviceImage device={device} />
                        <div>
                          <span className="selected-device-label">
                            <CheckCircle2 size={14} /> Selected device
                          </span>
                          <h3>{device.name}</h3>
                        </div>
                      </div>
                      <div className="selected-variant-options" id="storage-variants">
                        <label className="form-label">Choose your storage variant</label>
                        <p className="variant-help">Find it in Settings → About your device.</p>
                        <div className="choices">
                          {device.storage.map((option) => (
                            <Button
                              key={option}
                              variant="outline"
                              aria-pressed={storage === option}
                              className={
                                storage === option ? "choice-selected tabular-nums" : "tabular-nums"
                              }
                              onClick={() => setStorage(option)}
                            >
                              {option}
                            </Button>
                          ))}
                        </div>
                      </div>
                      <Button className="selected-device-continue" onClick={() => setStep(2)}>
                        Continue to condition <ArrowRight />
                      </Button>
                    </motion.section>
                  )}
                  <div className="catalogue-toolbar">
                    <span>{matches.length} models available</span>
                    <select
                      aria-label="Sort device models"
                      value={sort}
                      onChange={(e) => {
                        setSort(e.target.value);
                        setCataloguePage(1);
                      }}
                    >
                      <option value="popular">Recommended</option>
                      <option value="high">Price: high to low</option>
                      <option value="low">Price: low to high</option>
                      <option value="name">Name: A to Z</option>
                    </select>
                  </div>
                  <div className="alphabet-filter" aria-label="Filter models A to Z">
                    {["All", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((l) => (
                      <Button
                        key={l}
                        variant="ghost"
                        size="sm"
                        className={letter === l ? "choice-selected" : ""}
                        onClick={() => {
                          setLetter(l);
                          setCataloguePage(1);
                        }}
                      >
                        {l}
                      </Button>
                    ))}
                  </div>
                  <div className="model-options">
                    {visibleModels.map((d) => (
                      <Button
                        key={d.id}
                        aria-label={`Select ${d.name}`}
                        aria-pressed={device?.id === d.id}
                        variant="outline"
                        className={`model-option ${device?.id === d.id ? "choice-selected" : ""}`}
                        onClick={() => {
                          setDevice(d);
                          setStorage(d.storage[0] ?? "");
                          requestAnimationFrame(() =>
                            document.getElementById("selected-device")?.scrollIntoView({
                              block: "center",
                              behavior: reduced ? "instant" : "smooth",
                            }),
                          );
                        }}
                      >
                        <DeviceImage device={d} />
                        <strong>{d.name}</strong>
                        <span className="model-card-cta">
                          Choose <ArrowRight />
                        </span>
                      </Button>
                    ))}
                  </div>
                  {matches.length === 0 && (
                    <p className="py-7 text-muted-foreground">
                      No models match your search. Try another name or letter.
                    </p>
                  )}
                  {pageCount > 1 && (
                    <div className="catalogue-pagination">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={activePage === 1}
                        onClick={() => setCataloguePage(activePage - 1)}
                      >
                        <ArrowLeft />
                        Previous
                      </Button>
                      <span>
                        Page {activePage} of {pageCount}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={activePage === pageCount}
                        onClick={() => setCataloguePage(activePage + 1)}
                      >
                        Next
                        <ArrowRight />
                      </Button>
                    </div>
                  )}
                </>
              )}
              {step === 2 && category === "phone" && (
                <PhoneAssessmentForm
                  draft={phoneAssessment}
                  stage={assessmentStage}
                  onChange={(draft) => {
                    const derived = derivePhoneAssessment(draft);
                    setPhoneAssessment(derived);
                    const parsed = phoneAssessmentSchema.safeParse(derived);
                    if (parsed.success) setCondition(conditionFromPhoneAssessment(parsed.data));
                  }}
                />
              )}
              {step === 2 && category !== "phone" && (
                <>
                  <h2>A quick check. An honest price.</h2>
                  <p className="text-xs text-muted-foreground">
                    Tell us how your device is doing.
                  </p>
                  <div className="field-group">
                    <label className="form-label">
                      Power it on. Is everything running normally?
                    </label>
                    <div className="choices">
                      {[true, false].map((v) => (
                        <Button
                          variant="outline"
                          key={String(v)}
                          className={condition.on === v ? "choice-selected" : ""}
                          onClick={() => setCondition((c) => ({ ...c, on: v }))}
                        >
                          {v ? "Yes" : "No"}
                        </Button>
                      ))}
                    </div>
                  </div>
                  {(
                    [
                      {
                        key: "screen",
                        label: "Take a look at the display. What do you see?",
                        items: ["Flawless", "Minor scratches", "Cracked / Dead pixels"],
                      },
                      {
                        key: "body",
                        label: "How do the casing and edges look?",
                        items: ["Like new", "Light wear", "Heavy dents / Bent frame"],
                      },
                      {
                        key: "age",
                        label: "How long have you had it?",
                        items: [
                          "Under 6 months / In warranty",
                          "6–12 months / In warranty",
                          "1–2 years / Out of warranty",
                          "Over 2 years / Out of warranty",
                        ],
                      },
                    ] as const
                  ).map((group) => (
                    <div className="field-group" key={group.key}>
                      <label className="form-label">{group.label}</label>
                      <div className="choices">
                        {group.items.map((item, index) => (
                          <Button
                            variant="outline"
                            key={item}
                            className={condition[group.key] === index ? "choice-selected" : ""}
                            onClick={() => setCondition((c) => ({ ...c, [group.key]: index }))}
                          >
                            {item}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="field-group">
                    <label className="form-label">
                      What needs a little attention? Tap anything that isn’t working.
                    </label>
                    <div className="choices">
                      {Object.keys(issueDeductions).map((issue) => (
                        <Button
                          variant="outline"
                          key={issue}
                          aria-pressed={condition.issues.includes(issue)}
                          className={condition.issues.includes(issue) ? "choice-selected" : ""}
                          onClick={() => setList("issues", issue)}
                        >
                          {condition.issues.includes(issue) && <CheckCircle2 />}
                          {issue}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="field-group">
                    <label className="form-label">Which extras can you include?</label>
                    <div className="choices">
                      {["Original Box", "Charger", "Valid GST Bill"].map((a) => (
                        <Button
                          variant="outline"
                          key={a}
                          className={condition.accessories.includes(a) ? "choice-selected" : ""}
                          onClick={() => setList("accessories", a)}
                        >
                          {a}
                        </Button>
                      ))}
                    </div>
                  </div>
                </>
              )}
              {step === 3 && price && (
                <>
                  <h2>Here’s what your device is worth.</h2>
                  <div className="eyebrow">
                    <ShieldCheck size={13} />
                    Transparent quote. No pickup fees.
                  </div>
                  <div className="quote-total tabular-nums my-5">{money(price.total)}</div>
                  <p className="text-xs text-muted-foreground mb-5">
                    Estimated payout, subject to confirmation during device inspection.
                  </p>
                  {category === "phone" && (
                    <>
                      <p className="assessment-note">
                        Existing condition deductions apply to this estimate. Other reported faults,
                        replacement parts and warranty will be checked during inspection; they do
                        not have separate price adjustments yet.
                      </p>
                      <AssessmentSummary assessment={phoneAssessment} />
                    </>
                  )}
                  <div>
                    {price.rows
                      .filter((r) => r.amount !== 0)
                      .map((r) => (
                        <div className="breakdown-row" key={r.label}>
                          <span>{r.label}</span>
                          <span className="tabular-nums">
                            {r.amount < 0 ? "−" : "+"}
                            {money(Math.abs(r.amount))}
                          </span>
                        </div>
                      ))}
                  </div>
                  <form
                    className="flex gap-2 mt-6"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (promo.trim().toUpperCase() === "BONUS500") {
                        setApplied("BONUS500");
                        setPromoError("");
                      } else {
                        setApplied("");
                        setPromoError("That code isn’t valid. Try BONUS500.");
                      }
                    }}
                  >
                    <input
                      aria-label="Promo code"
                      placeholder="Promo code (try BONUS500)"
                      value={promo}
                      onChange={(e) => setPromo(e.target.value)}
                    />
                    <Button variant="outline" size="lg" type="submit">
                      Apply
                    </Button>
                  </form>
                  {applied && (
                    <p className="text-xs text-primary mt-2">
                      BONUS500 applied — an extra ₹500 is included.
                    </p>
                  )}
                  {promoError && <p className="text-xs text-destructive mt-2">{promoError}</p>}
                </>
              )}
              {step === 4 && (
                <>
                  <h2>A few details. We’ll handle the next step.</h2>
                  <p className="text-xs text-muted-foreground mb-5">
                    Enter your details to request a pickup. Your preferred time will be confirmed by
                    our team.
                  </p>
                  <form id="pickup-form" onSubmit={submit}>
                    <div className="pickup-section-heading"><span>01</span><div><h3>How can we reach you?</h3><p>Your name and number help us coordinate your pickup.</p></div></div>
                    <div className="booking-form">
                      <Field label="Full name">
                        <input
                          required
                          aria-label="Full name"
                          placeholder="Your full name"
                          value={form.name}
                          onChange={(e) => update("name", e.target.value)}
                          autoComplete="name"
                        />
                      </Field>
                      <Field label="Mobile number">
                        <input
                          required
                          aria-label="Mobile number"
                          placeholder="10-digit mobile number"
                          pattern="[6-9][0-9]{9}"
                          maxLength={10}
                          value={form.mobile}
                          onChange={(e) => update("mobile", e.target.value)}
                          autoComplete="tel"
                          inputMode="tel"
                        />
                      </Field>
                      <div className="wide pickup-section-heading"><span>02</span><div><h3>Where & when?</h3><p>Choose a convenient address and preferred time.</p></div></div>
                      <div className="wide">
                        <Field label="Pickup address">
                          <textarea
                            required
                            aria-label="Pickup address"
                            placeholder="House / flat, street, area and landmark"
                            value={form.address}
                            onChange={(e) => update("address", e.target.value)}
                            autoComplete="street-address"
                          />
                        </Field>
                      </div>
                      <Field label="Pincode">
                        <input
                          aria-label="Pickup pincode"
                          placeholder="6-digit pincode"
                          required
                          pattern="[0-9]{6}"
                          maxLength={6}
                          value={form.pincode}
                          onChange={(e) => update("pincode", e.target.value)}
                          inputMode="numeric"
                        />
                        {form.pincode.length === 6 && (
                          <p
                            className={`text-xs mt-2 ${serviceable(form.pincode) ? "text-primary" : "text-destructive"}`}
                          >
                            {serviceable(form.pincode)
                              ? "Free pickup available"
                              : "Not currently serviceable"}
                          </p>
                        )}
                      </Field>
                      <Field label="Pickup date">
                        <input
                          required
                          aria-label="Pickup date"
                          type="date"
                          min={pickupToday()}
                          value={form.date}
                          onChange={(e) => update("date", e.target.value)}
                        />
                      </Field>
                      <Field label="Two-hour time slot">
                        <select
                          aria-label="Pickup time slot"
                          value={form.slot}
                          onChange={(e) => update("slot", e.target.value)}
                        >
                          {timeSlots.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Preferred payment">
                        <select
                          aria-label="Payment mode"
                          value={form.payment}
                          onChange={(e) => update("payment", e.target.value)}
                        >
                          {["Instant UPI", "IMPS Bank Transfer", "Cash on Pickup"].map((p) => (
                            <option key={p}>{p}</option>
                          ))}
                        </select>
                      </Field>
                    </div>
                    <div className="pickup-checklist">
                      <ShieldCheck size={18} />
                      <div>
                        <strong>Before your pickup</strong>
                        <p>
                          Back up your files, remove your SIM, and sign out of iCloud or Google.
                          Keep your device charged for inspection.
                        </p>
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-5">
                      Payment details are collected only after the final inspection. Never share
                      your UPI PIN or banking OTP.
                    </p>
                  </form>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          {error && (
            <p role="alert" className="mt-4 text-destructive text-xs">
              {error}
            </p>
          )}
          {step > 1 && step < 5 && (
            <div className="flow-actions">
              <Button
                variant="outline"
                onClick={() => {
                  if (step === 2 && category === "phone" && assessmentStage > 0) {
                    setAssessmentStage(assessmentStage - 1);
                    document.getElementById("valuation-start")?.scrollIntoView({
                      block: "start",
                      behavior: reduced ? "instant" : "smooth",
                    });
                  } else setStep(Math.max(0, step - 1));
                  setError("");
                }}
                disabled={submitting}
              >
                <ArrowLeft />
                Back
              </Button>
              {step === 4 ? (
                <Button type="submit" form="pickup-form" disabled={submitting}>
                  {submitting ? "Sending request…" : "Request Pickup"} <ArrowRight />
                </Button>
              ) : (
                <Button
                  disabled={
                    step === 0 ||
                    (step === 1 && !device) ||
                    (step === 2 &&
                      category === "phone" &&
                      !phoneAssessmentStageComplete(phoneAssessment, assessmentStage))
                  }
                  onClick={() => {
                    if (step === 2 && category === "phone") {
                      if (!phoneAssessmentStageComplete(phoneAssessment, assessmentStage)) return;
                      if (assessmentStage < 3) {
                        setAssessmentStage(assessmentStage + 1);
                        document.getElementById("valuation-start")?.scrollIntoView({
                          block: "start",
                          behavior: reduced ? "instant" : "smooth",
                        });
                        return;
                      }
                      const parsed = phoneAssessmentSchema.safeParse(phoneAssessment);
                      if (!parsed.success) return;
                      setCondition(conditionFromPhoneAssessment(parsed.data));
                    }
                    setStep(step + 1);
                  }}
                >
                  {step === 3
                    ? "Request Free Doorstep Pickup"
                    : step === 2
                      ? category === "phone" && assessmentStage < 3
                        ? "Continue"
                        : "Get My Price"
                      : "Continue"}
                  <ArrowRight />
                </Button>
              )}
            </div>
          )}
        </div>
        <aside className="valuation-summary">
          <div className="summary-device-heading">
            <div className="summary-device-image">
              {device ? (
                <DeviceImage device={device} />
              ) : (
                <Smartphone className="text-primary" size={25} />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-semibold">{device?.name ?? "Your next payday"}</p>
              <p className="text-xs text-muted-foreground">
                {device ? storage : "Choose a device to begin"}
              </p>
            </div>
          </div>
          {step === 2 && category === "phone" && (
            <DeviceEvaluation assessment={phoneAssessment} />
          )}
          {price && (
            <div className="summary-price border-t mt-5 pt-5">
              <span className="text-xs text-muted-foreground">Estimated value</span>
              <strong className="block text-primary text-3xl mt-1 tabular-nums">
                {money(price.total)}
              </strong>
            </div>
          )}
          {device && step < 3 && (
            <Button
              variant="link"
              size="sm"
              onClick={() => {
                setStep(1);
                setError("");
              }}
            >
              Change device
            </Button>
          )}
          <div className="summary-details">
            <div className="border-t mt-5 pt-5 space-y-4 text-xs text-muted-foreground">
              <p className="flex gap-2 items-center">
                <Truck size={16} className="text-primary" />
                Free doorstep pickup
              </p>
              <p className="flex gap-2 items-center">
                <ShieldCheck size={16} className="text-primary" />
                Your data stays protected
              </p>
              <p className="flex gap-2 items-center">
                <CheckCircle2 size={16} className="text-primary" />
                No hidden pickup fees
              </p>
            </div>
            <p className="text-[10px] text-muted-foreground mt-6">
              Need a hand?{" "}
              <a className="text-primary" href="tel:+917065727170">
                Call +91 70657 27170
              </a>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
function DeviceEvaluation({ assessment }: { assessment: PhoneAssessmentDraft }) {
  const yesNo = (value: boolean | undefined, positive = "Yes", negative = "No") =>
    value === undefined ? undefined : value ? positive : negative;
  const groups = [
    {
      label: "Device Details",
      rows: [
        ["Switches on", yesNo(assessment.on)],
        ["Able to Make and Receive Calls", yesNo(assessment.calls)],
        ["Touch Screen", yesNo(assessment.touch, "Working", "Not working")],
        ["Original Screen", yesNo(assessment.originalScreen)],
        ["Account Lock", yesNo(assessment.unlocked, "Can be removed", "Must be removed")],
      ],
    },
    {
      label: "Screen & Body",
      rows:
        assessment.physicalDefects === undefined
          ? []
          : [
              [
                "Defects",
                assessment.physicalDefects.length
                  ? assessment.physicalDefects.join(", ")
                  : "None selected",
              ],
            ],
    },
    {
      label: "Functional Problems",
      rows:
        assessment.faults === undefined
          ? []
          : [["Problems", assessment.faults.length ? assessment.faults.join(", ") : "None selected"]],
    },
    {
      label: "Accessories & History",
      rows: [
        assessment.accessories === undefined
          ? undefined
          : [
              "Accessories",
              assessment.accessories.length ? assessment.accessories.join(", ") : "None selected",
            ],
        yesNo(assessment.bill) === undefined
          ? undefined
          : ["Purchase bill", yesNo(assessment.bill)],
        assessment.age === undefined
          ? undefined
          : ["Phone age", ["Under 6 months", "6–12 months", "1–2 years", "Over 2 years"][assessment.age]],
        assessment.warranty === undefined ? undefined : ["Warranty", assessment.warranty],
      ],
    },
  ];
  return (
    <section className="device-evaluation" aria-label="Your device evaluation">
      <h3>Device Evaluation</h3>
      {groups.map((group) => {
        const rows = group.rows.filter(
          (row): row is (string | undefined)[] => Boolean(row && row[1] !== undefined),
        );
        if (!rows.length) return null;
        return (
          <div className="evaluation-group" key={group.label}>
            <h4>{group.label}</h4>
            {rows.map(([label, value]) => (
              <p key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </p>
            ))}
          </div>
        );
      })}
    </section>
  );
}
function AssessmentSummary({ assessment }: { assessment: PhoneAssessmentDraft }) {
  return (
    <details className="assessment-summary">
      <summary>Your phone assessment</summary>
      {[
        ["Power", assessment.on ? "Switches on" : "Does not switch on"],
        ["Calls", assessment.calls ? "Working" : "Not working"],
        ["Display & touch", assessment.touch ? "Working" : "Not working"],
        ["Original screen", assessment.originalScreen ? "Yes" : "No"],
        ["Account lock", assessment.unlocked ? "Can be removed" : "Cannot be removed yet"],
        ["Screen & body defects", assessment.physicalDefects?.join(", ") || "None"],
        ["Screen", assessment.screen],
        ["Body", assessment.body],
        ["Main camera", assessment.camera],
        ["Functional issues", assessment.faults?.join(", ") || "None"],
        ["Accessories", assessment.accessories?.join(", ") || "None"],
        ["Purchase bill", assessment.bill ? "Available" : "Not available"],
        [
          "Phone age",
          ["Under 6 months", "6–12 months", "1–2 years", "Over 2 years"][assessment.age ?? 0],
        ],
        ["Warranty", assessment.warranty],
      ].map(([label, value]) => (
        <div className="breakdown-row" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </details>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="form-label">{label}</label>
      {children}
    </div>
  );
}
