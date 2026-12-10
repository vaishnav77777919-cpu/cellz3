// Cloudflare build step: copy downloaded pictures into the build, and send any
// picture not yet downloaded to the Lovable-hosted site instead.
import { readFileSync, readdirSync, existsSync, cpSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";

const LOVABLE_SITE = "https://screenshot-to-interface-2792.lovable.app";
const out = ["dist/client", ".output/public", "dist"].find((d) => existsSync(d));
if (!out) {
  console.warn("Cloudflare pictures step skipped: no build output folder found");
  process.exit(0);
}
console.log(`Adding pictures to ${out}`);

const pointers = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith(".asset.json")) pointers.push(p);
  }
};
walk("src");

if (existsSync("cloudflare-assets/__l5e")) cpSync("cloudflare-assets/__l5e", join(out, "__l5e"), { recursive: true });

const missing = pointers
  .map((p) => JSON.parse(readFileSync(p, "utf8")).url)
  .filter((url) => url && !existsSync(join("cloudflare-assets", url)));
writeFileSync(join(out, "_redirects"), missing.map((u) => `${u} ${LOVABLE_SITE}${u} 302`).join("\n") + "\n");
console.log(`Pictures: ${pointers.length - missing.length} served by Cloudflare, ${missing.length} sent to Lovable site`);
