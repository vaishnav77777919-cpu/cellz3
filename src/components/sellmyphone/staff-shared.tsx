import { Camera, FileImage, UserRoundCheck } from "lucide-react";
import { phoneAssessmentSchema, type PhoneAssessment } from "@/data/devices";
import { inspectionStatusLabels, pickupStatusLabels } from "@/lib/staff";

export function StatusBadge({
  value,
  type = "pickup",
}: {
  value: string;
  type?: "pickup" | "inspection" | "payment" | "vendor";
}) {
  const label =
    type === "pickup"
      ? pickupStatusLabels[value]
      : type === "inspection"
        ? inspectionStatusLabels[value]
        : undefined;
  return (
    <span className={`staff-status staff-status-${value}`}>
      {label ?? value.replaceAll("_", " ")}
    </span>
  );
}

export function AssessmentReadout({ assessment }: { assessment: unknown }) {
  const parsed = phoneAssessmentSchema.safeParse(assessment);
  if (!parsed.success) {
    if (typeof assessment !== "object" || assessment === null)
      return <p>No assessment recorded.</p>;
    return (
      <dl className="staff-definition-list">
        {Object.entries(assessment).map(([key, value]) => (
          <div key={key}>
            <dt>{key.replaceAll("_", " ")}</dt>
            <dd>{Array.isArray(value) ? value.join(", ") || "None" : String(value)}</dd>
          </div>
        ))}
      </dl>
    );
  }
  const answer = parsed.data as PhoneAssessment;
  const rows: [string, string][] = [
    ["Switches on", answer.on ? "Yes" : "No"],
    ["Can make and receive calls", answer.calls ? "Yes" : "No"],
    ["Touch working properly", answer.touch ? "Yes" : "No"],
    ["Original screen", answer.originalScreen ? "Yes" : "No"],
    ["Account and screen locks can be removed", answer.unlocked ? "Yes" : "No"],
    ["Screen/body defects", answer.physicalDefects.join("; ") || "None"],
    ["Functional or physical problems", answer.faults.join("; ") || "None"],
    ["Accessories", answer.accessories.join(", ") || "None"],
    ["Valid purchase bill", answer.bill ? "Yes" : "No"],
    [
      "Age",
      ["Under 6 months", "6–12 months", "1–2 years", "Over 2 years"][answer.age] ?? "Not recorded",
    ],
    ["Warranty", answer.warranty],
  ];
  return (
    <dl className="staff-definition-list">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PhotoGrid({ photos }: { photos: { id: string; kind: string; url: string }[] }) {
  if (!photos.length) return <p className="staff-muted">No inspection photos uploaded.</p>;
  return (
    <div className="staff-photo-grid">
      {photos.map((photo) => (
        <a
          key={photo.id}
          href={photo.url}
          target="_blank"
          rel="noreferrer"
          className="staff-photo-link"
        >
          {photo.url ? (
            <img
              src={photo.url}
              alt={
                photo.kind === "id_proof"
                  ? "Seller identification uploaded privately"
                  : "Inspected device"
              }
            />
          ) : (
            <FileImage />
          )}
          <span>
            {photo.kind === "id_proof" ? <UserRoundCheck /> : <Camera />}
            {photo.kind === "id_proof" ? "Seller ID" : "Device photo"}
          </span>
        </a>
      ))}
    </div>
  );
}

export const formatStaffDate = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(
        new Date(value),
      )
    : "—";
