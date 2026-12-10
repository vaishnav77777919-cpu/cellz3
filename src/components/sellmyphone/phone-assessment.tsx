import {
  Battery,
  BatteryMedium,
  BatteryWarning,
  BellOff,
  Bluetooth,
  Camera,
  Check,
  Circle,
  Code2,
  CreditCard,
  Droplets,
  FileText,
  Fingerprint,
  Gauge,
  Headphones,
  Home,
  LockKeyhole,
  Mic,
  Move3d,
  Package,
  PanelsTopLeft,
  PhoneCall,
  PlugZap,
  Power,
  Radio,
  ScanFace,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Speaker,
  Touchpad,
  Vibrate,
  Volume2,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  phoneFaults,
  phonePhysicalChoiceOptions,
  phoneAccessoryOptions,
  phoneAgeOptions,
  type PhoneAssessmentDraft,
} from "@/data/devices";

const faultIcons: Record<string, LucideIcon> = {
  "Front Camera not working": Camera,
  "Back Camera not working": Camera,
  "Camera Glass Broken": Camera,
  "Volume Button not working": Volume2,
  "Silent Button not working": BellOff,
  "Power Button not working": Power,
  "Home / navigation buttons": Home,
  "Finger Touch not working": Fingerprint,
  "Face Sensor not working": ScanFace,
  "Proximity Sensor not working": Gauge,
  "Motion sensors": Move3d,
  "WiFi not working": Wifi,
  "Bluetooth not working": Bluetooth,
  "SIM / network": Radio,
  "SIM tray": CreditCard,
  "Carrier lock": LockKeyhole,
  "Speaker Faulty": Speaker,
  "Audio Receiver not working": PhoneCall,
  "Microphone not working": Mic,
  "Headphone jack": Headphones,
  "Charging Port not working": PlugZap,
  "Vibrator is not working": Vibrate,
  "Battery in Service (Health is less than 80%)": BatteryWarning,
  "Battery Health 80-85%": BatteryMedium,
  "Battery Faulty": Battery,
  "Battery swollen / overheating": BatteryWarning,
  "Water damage": Droplets,
  "Rooted / modified software": Code2,
};

const physicalIcons: Record<string, LucideIcon> = {
  "Light scratches on device screen": ScanLine,
  "Deep scratches on device screen": ScanLine,
  "Cracked/broken device screen": Smartphone,
  "Dead spots on device screen": Touchpad,
  "Visible lines on device screen": ScanLine,
  "Discoloration/patches on device screen": PanelsTopLeft,
  "Light scratches on device body": Smartphone,
  "Heavy scratches on device body": Smartphone,
  "Dents on device body": Smartphone,
  "Cracked/broken back panel": PanelsTopLeft,
  "Device panel missing/broken": PanelsTopLeft,
  "Bent device body/frame": Smartphone,
};
const accessoryIcons: Record<string, LucideIcon> = {
  "Original Box": Package,
  Charger: PlugZap,
  "Original Earphone": Headphones,
};
const accessoryLabels: Record<string, string> = {
  "Original Box": "Matching original box",
  Charger: "Original charger",
  "Original Earphone": "Original earphones",
};

function ConditionPreview({ option }: { option: string }) {
  const body = option.includes("body") || option.includes("panel") || option.includes("frame");
  const damage = option.includes("scratches") ? "scratches" : option.includes("Cracked") ? "crack" : option.includes("lines") ? "lines" : option.includes("spots") ? "spots" : option.includes("patches") ? "patches" : "dent";
  return <span className={`condition-preview ${body ? "preview-back" : "preview-front"} preview-${damage}`} aria-hidden="true"><span className="preview-camera" /><span className="preview-damage" /></span>;
}

const stageNames = ["Everyday use", "Look & feel", "Quick checks", "The finishing touches"];
const binaryAnswers = {
  on: ["It powers on", "It won’t turn on"],
  calls: ["Calls work fine", "There’s a call issue"],
  touch: ["Touch works everywhere", "Some touches don’t work"],
  originalScreen: ["Original / authorised replacement", "Replaced at a local shop"],
  unlocked: ["I can sign out", "I need to remove a lock"],
  bill: ["I have the bill", "I don’t have it"],
} as const;

function ChoiceGrid<T extends string>({
  options,
  selected,
  onChange,
  noneLabel,
  label,
  kind,
}: {
  options: readonly T[];
  selected: readonly T[] | undefined;
  onChange: (selected: T[]) => void;
  noneLabel: string;
  label: string;
  kind: "physical" | "fault" | "accessory";
}) {
  const choices = selected ?? [];
  const toggle = (option: T) =>
    onChange(
      choices.includes(option) ? choices.filter((item) => item !== option) : [...choices, option],
    );
  return (
    <div className={`assessment-choice-grid assessment-${kind}-grid`} role="group" aria-label={label}>
      {options.map((option) => {
        const active = choices.includes(option);
        const Icon =
          kind === "physical"
            ? (physicalIcons[option] ?? Smartphone)
            : kind === "accessory"
              ? (accessoryIcons[option] ?? Package)
              : (faultIcons[option] ?? Smartphone);
        return (
          <Button
            key={option}
            variant="outline"
            aria-pressed={active}
            className={`assessment-choice-card ${active ? "choice-selected" : ""}`}
            onClick={() => toggle(option)}
          >
            <span className="assessment-card-check" aria-hidden="true">
              {active ? <Check size={13} /> : <Circle size={15} />}
            </span>
            <span className="assessment-card-visual" aria-hidden="true">
              {kind === "physical" ? <ConditionPreview option={option} /> : <Icon size={30} strokeWidth={1.6} />}
            </span>
            <span className="assessment-card-label">
              {kind === "accessory" ? (accessoryLabels[option] ?? option) : option}
            </span>
          </Button>
        );
      })}
      <Button
        variant="outline"
        aria-pressed={selected?.length === 0}
        className={`assessment-none-card ${selected?.length === 0 ? "choice-selected" : ""}`}
        onClick={() => onChange([])}
      >
        {selected?.length === 0 ? <Check size={17} /> : <Circle size={17} />}
        {noneLabel}
      </Button>
    </div>
  );
}

export function PhoneAssessmentForm({
  draft,
  stage,
  onChange,
}: {
  draft: PhoneAssessmentDraft;
  stage: number;
  onChange: (draft: PhoneAssessmentDraft) => void;
}) {
  const update = <K extends keyof PhoneAssessmentDraft>(key: K, value: PhoneAssessmentDraft[K]) =>
    onChange({ ...draft, [key]: value });
  const binary = (
    key: "on" | "calls" | "touch" | "originalScreen" | "unlocked" | "bill",
    title: string,
    detail: string,
  ) => (
    <fieldset className="assessment-question assessment-binary-question" key={key}>
      <legend>{title}</legend>
      <p>{detail}</p>
      <div className="assessment-binary">
        {[true, false].map((value) => (
          <Button
            key={String(value)}
            variant="outline"
            aria-pressed={draft[key] === value}
            className={draft[key] === value ? "choice-selected" : ""}
            onClick={() => update(key, value)}
          >
            <span className="assessment-radio" aria-hidden="true">
              {draft[key] === value && <span />}
            </span>
            {binaryAnswers[key][value ? 0 : 1]}
          </Button>
        ))}
      </div>
    </fieldset>
  );
  const heading =
    stage === 0
      ? "Let’s get to know your phone."
      : stage === 1
        ? "A closer look at your phone."
        : stage === 2
          ? "Anything not working as it should?"
          : "What’s coming with your phone?";
  const subheading =
    stage === 0
      ? "Grab your phone. Tell us what you notice in everyday use."
      : stage === 1
        ? "Check the front, then the back. Tap every sign of wear you can see."
        : stage === 2
          ? "Try the camera, buttons and connections. Select only the issues you’ve noticed."
          : "Gather the extras, then tell us a little about its history.";
  return (
    <section className="phone-assessment" aria-label="Phone condition assessment">
      <div className="assessment-stage-label">
        CHECK {stage + 1} / 4 · {stageNames[stage]}
      </div>
      <header className="assessment-heading">
        <h2>{heading}</h2>
        <p>{subheading}</p>
      </header>
      {stage === 0 && (
        <div className="assessment-basic-list">
          {binary(
            "on",
            "Press the power button. Does it wake up?",
            "A working phone should reach its lock screen or home screen.",
          )}
          {binary(
            "calls",
            "Can you have a clear phone call?",
            "Try calling someone with your SIM, and check that incoming calls connect.",
          )}
          {binary(
            "touch",
            "Does the screen respond wherever you tap?",
            "Swipe across the screen and type a short message to check for unresponsive areas.",
          )}
          {binary(
            "originalScreen",
            "Has the screen ever been replaced?",
            'Pick "Yes" if screen was never changed or was changed by an Authorized Service Center. Pick "No" if screen was changed at a local shop.',
          )}
          {binary(
            "unlocked",
            "Can you hand it over without an account lock?",
            "Account locks must be removed before the sale can be completed. Never share your password.",
          )}
          {draft.unlocked === false && (
            <p className="assessment-note">
              <ShieldCheck size={18} /> You can continue the estimate, but please remove the account
              lock before pickup.
            </p>
          )}
        </div>
      )}
      {stage === 1 && (
        <div className="condition-look-section">
        <div className="condition-guide"><Smartphone size={22} /><div><strong>Front, back & edges</strong><p>Use good light. Look for scratches with the screen off, then turn it on to check the display.</p></div></div>
        <ChoiceGrid
          kind="physical"
          label="Screen and body defects"
          options={phonePhysicalChoiceOptions}
          selected={draft.physicalDefects}
          onChange={(value) => update("physicalDefects", value)}
          noneLabel="My screen and body look good"
        />
        </div>
      )}
      {stage === 2 && (
        <ChoiceGrid
          kind="fault"
          label="Functional or physical problems"
          options={phoneFaults}
          selected={draft.faults}
          onChange={(value) => update("faults", value)}
          noneLabel="Everything works as expected"
        />
      )}
      {stage === 3 && (
        <>
          <ChoiceGrid
            kind="accessory"
            label="Available accessories"
            options={phoneAccessoryOptions}
            selected={draft.accessories}
            onChange={(value) => update("accessories", value)}
            noneLabel="Just the phone — no extras"
          />
          <div className="assessment-history">
            {binary(
              "bill",
              "Is the purchase bill still with you?",
              "Keep the bill ready if it is available.",
            )}
            <fieldset className="assessment-question">
              <legend>When did you start using this phone?</legend>
              <p>An approximate purchase date is fine.</p>
              <div className="assessment-history-options">
                {phoneAgeOptions.map((label, age) => (
                  <Button
                    key={label}
                    variant="outline"
                    aria-pressed={draft.age === age}
                    className={draft.age === age ? "choice-selected" : ""}
                    onClick={() => update("age", age)}
                  >
                    <span className="assessment-radio" aria-hidden="true">
                      {draft.age === age && <span />}
                    </span>
                    {label}
                  </Button>
                ))}
              </div>
            </fieldset>
            <fieldset className="assessment-question">
              <legend>Does the manufacturer still cover repairs?</legend>
              <p>Check the warranty in your device settings or on your purchase bill.</p>
              <div className="assessment-history-options">
                {(["In warranty", "Out of warranty", "Not sure"] as const).map((value) => (
                  <Button
                    key={value}
                    variant="outline"
                    aria-pressed={draft.warranty === value}
                    className={draft.warranty === value ? "choice-selected" : ""}
                    onClick={() => update("warranty", value)}
                  >
                    <span className="assessment-radio" aria-hidden="true">
                      {draft.warranty === value && <span />}
                    </span>
                    {value}
                  </Button>
                ))}
              </div>
            </fieldset>
          </div>
          <p className="assessment-note assessment-document-note">
            <FileText size={18} /> Accessories, bill and warranty are verified during inspection.
          </p>
        </>
      )}
    </section>
  );
}
