<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## App architecture
- Store customers separately from staff accounts and link pickups by customer_id; preserve pickup snapshots when contacts change and archive contacts without hiding financial/job history. Manual pickups explicitly remain unassessed until vendor inspection.
- Keep admin queue filters in the client-safe admin-operations module; combine vendor, pickup and payment filters without changing staff permissions or commercial controls.
- Share email and social profile links between the footer and contact page so public contact details remain consistent.
- Render the approved CDN phone symbol with live typography through the shared CellZLogo component in public and staff shells; retain the favicon derived from that same symbol so branding stays consistent and lettering stays crisp.
- Present detailed screen/body choices separately from the accepted legacy defect enum so existing pickup answers remain valid without introducing new deduction rates.
- Share inspection evidence checks between the vendor form and server submission, and preserve in-progress answers across pickup refreshes so missing evidence is actionable without losing work.
- Gate valuation output through requestedQuote using the quote/pickup stages, so no device amount appears before Get My Price and returning to assessment hides the prior quote.
- Keep phone-assessment choices, validation and legacy deduction mapping in devices.ts; collect explicit answers in staged frontend questions and retain them in stored pickup requests without implying live diagnostics or new unapproved fault rates.
- Keep device models, variants, pricing deductions and city coverage in `src/data/devices.ts` so valuation rules remain independently testable.
- Use the shared SellSession provider only for current-visit confirmation details; guest requests are validated and stored through a public server function with private database access, because requests must survive refresh without exposing customer details.
- Keep guest pickup success in its own route, show private details only from the current visit, and never imply confirmed dispatch or payment; no customer sign-in or account pages are offered.
- Keep the shared header/footer in the root route and the valuation journey in a category-specific route so all device entry points use the same calculator.
- Legal and information content uses the `/info/$page` route with page-specific metadata; draft policies remain clearly labeled until business approval.
- Store reference-imported model photography in CDN asset pointers and map it by device ID; never hotlink external product photos or substitute another phone model's image.
- Keep additional reference-catalogue models separate from the primary device values and merge without overriding existing estimates, so expanding discovery preserves established pricing.
- Keep the complete reference catalogue and its coverage manifest separate from established price data; preserve existing device IDs and quote values when adding source models.
- Paginate phone discovery at 24 models and filter/search before pagination so every imported model remains reachable without loading hundreds of image elements at once.
- Keep mobile navigation in the shared shell and hide its bottom bar during valuation so it never competes with the selling journey's sticky actions.
- Keep motion presets shared across homepage and route/step transitions and respect reduced-motion preferences; animate only transform and opacity so every page stays fast and accessible.
- Homepage device video uses a muted CDN loop with a poster fallback, a pause control and visibility-aware playback; reduced-motion users see only the still to avoid unwanted motion and decoding work.
- Load variable fonts locally through installed font packages and assign typography through shared CSS role tokens; this keeps all pages consistent without external font requests while preserving company wordmarks.
- Keep sourced internal-storage capacities and provenance in a separate catalogue manifest, applied through devices.ts; match 4G/5G identities separately, deduplicate RAM pairs into capacities, and preserve established quotes for retained capacities independently of option ordering.
- Forward each new pickup request to the owner's Telegram (TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID) from src/lib/telegram.server.ts after the row is saved; send failures are logged and never block the request, so leads are always stored.
- Staff use username/password Auth with roles in user_roles and usernames in profiles; vendor and Master Admin reads stay role-scoped by RLS, while privileged mutations run in server functions only after verifying role, active vendor status and assignment. Inspection device and seller-ID images belong in the private inspection-evidence bucket and are uploaded/downloaded with short-lived signed URLs; never expose seller documents publicly.

- Vendor inspections retain the stored customer assessment without presenting a questionnaire; keep evidence, identifiers, notes and vendor commercial controls independent of questionnaire navigation.
- Keep model discovery cards photo-and-name only; capacities belong in the selected-device variant panel so mobile browsing stays compact without losing storage selection.
- Present customer assessment through original conversational copy and illustrative condition previews while preserving stored option values and existing valuation validation.
- Share editorial styling, floating translucent navigation and scroll-linked selling phrases across public pages; use shared reduced-motion presets and keep staff navigation operational and separate.
- Drive the homepage device scene with scroll motion values and transform-only springs; keep its sticky duration short and collapse it to a static scene under reduced motion so browsing never requires animation.

- Keep scenic search above decorative layers; use one optimized CDN nature loop with a poster, visible pause control and visibility-aware playback, and a scroll-driven CellZ phone wordmark instead of a second video to limit mobile decoding.

- Scope Playfair Display to public editorial headlines and oversized selling phrases; retain shared sans typography for controls and staff screens so the reference font never reduces operational readability.

- Cloudflare self-hosting: root wrangler.jsonc serves the nitro build in .output/ (the folder Cloudflare CI produces; local builds use dist/); build with `bun run build:cloudflare`, which copies downloaded pictures from cloudflare-assets/ (refresh via scripts/download-cloudflare-assets.py) and redirects any missing picture to the Lovable site.
