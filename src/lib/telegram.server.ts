// Forwards new pickup requests to the owner's Telegram chat. Failures are logged, never shown to visitors.
const esc = (v: unknown) =>
  String(v ?? "—").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export interface PickupNotice {
  reference: string;
  name: string;
  mobile: string;
  address: string;
  pincode: string;
  device: string;
  total: number;
  date: string;
  slot: string;
  payment: string;
  promo: string;
  issues: string[];
  accessories: string[];
  assessment?: Record<string, unknown> | null;
}

export function formatPickupNotice(n: PickupNotice) {
  const a = n.assessment;
  const yn = (v: unknown) => (v ? "Yes" : "No");
  const lines = [
    "📦 <b>New CellZ pickup request</b>",
    `<code>${esc(n.reference)}</code>`,
    "",
    "👤 <b>Seller</b>",
    `Name: ${esc(n.name)}`,
    `Mobile: <a href="tel:+91${esc(n.mobile)}">+91 ${esc(n.mobile)}</a>`,
    `Address: ${esc(n.address)}, ${esc(n.pincode)}`,
    "",
    "📱 <b>Device</b>",
    `${esc(n.device)}`,
    `Estimated price: <b>₹${n.total.toLocaleString("en-IN")}</b>${n.promo ? ` (promo ${esc(n.promo)})` : ""}`,
    "",
    "🗓 <b>Pickup</b>",
    `${esc(n.date)} · ${esc(n.slot)}`,
    `Payment: ${esc(n.payment)}`,
  ];
  if (a) {
    const list = (v: unknown) => (Array.isArray(v) && v.length ? v.map(esc).join(", ") : "None");
    lines.push(
      "",
      "🔍 <b>Condition answers</b>",
      `Switches on: ${yn(a["on"])} · Calls: ${yn(a["calls"])} · Touch: ${yn(a["touch"])} · Unlocked: ${yn(a["unlocked"])}`,
      `Original screen: ${yn(a["originalScreen"])}`,
      `Screen/body defects: ${list(a["physicalDefects"])}`,
      `Screen: ${esc(a["screen"])} · Body: ${esc(a["body"])} · Camera: ${esc(a["camera"])}`,
      `Faults: ${list(a["faults"])}`,
      `Accessories: ${list(a["accessories"])}`,
      `Bill: ${yn(a["bill"])} · Age bucket: ${esc(a["age"])} · Warranty: ${esc(a["warranty"])}`,
    );
  } else {
    lines.push(
      "",
      "🔍 <b>Condition</b>",
      `Issues: ${n.issues.length ? n.issues.map(esc).join(", ") : "None"}`,
      `Accessories: ${n.accessories.length ? n.accessories.map(esc).join(", ") : "None"}`,
    );
  }
  return lines.join("\n");
}

export async function sendPickupToTelegram(n: PickupNotice) {
  const token = process.env["TELEGRAM_BOT_TOKEN"];
  const chatId = process.env["TELEGRAM_CHAT_ID"];
  if (!token || !chatId) {
    console.error("Telegram forwarding skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID missing");
    return;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: formatPickupNotice(n),
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });
    if (!res.ok) console.error(`Telegram send failed [${res.status}]: ${await res.text()}`);
  } catch (e) {
    console.error("Telegram send failed", e);
  }
}
