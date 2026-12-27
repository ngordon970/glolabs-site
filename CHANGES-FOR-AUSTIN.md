# Glo Labs refresh: changes for Austin

Preview locally: `python -m http.server 8000`, then open http://localhost:8000/store/
All visual changes live in **`custom.css`**. Paste the whole file into the Lapis Custom CSS box, below the existing rules.
Every rule is prefixed `#lapis-main`, so it overrides the old inline Custom CSS without editing it.

## 1. Colours (Lapis "Colours and sizes" panel)
| Setting | Old | New |
|---|---|---|
| Primary | `#473e37` | `#4A4038` (exact logo/label brown) |
| Accent / Signature | `#b8a389` | `#B8862B` (glo gold) |
| Secondary / Muted | `#f1f5fa` | `#F6F2EC` (warm cream) |
| Background / Card | `#ffffff` | `#FFFFFF` |
| Text | `#2a231e` | `#1F1915` |
| Border | `#e1e5ec` | `#E9E2D8` |

Also used: deep gold `#8A6420`, verified green `#1E7A4A`. Set the **Accent font** to Inter (it is Exo 2 today).

## 2. Copy changes (edit in Lapis)
Legal/terms pages and every research-use-only / FDA disclaimer are unchanged. Wording only changed where noted.

| Where | Old | New |
|---|---|---|
| Home H1 | Premium Research Peptides (Verified for Purity) | Research peptides you can verify |
| Home sub | USA sourced. Third-party tested. Precision quality. | USA-sourced compounds, independently tested, with a lot-specific certificate of analysis you can read before you order. |
| Hero chip (new) | n/a | Winter sale · Buy one, get one |
| Hero buttons | Shop the Sale / View COAs | Shop the BOGO sale / See lab results |
| Countdown label | n/a | BOGO sale ends in |
| Featured heading + sub | Featured Compounds / Available across multiple strengths. | Featured compounds / Choose your strength. Every lot has a published COA. |
| Home "about" block | The Future Doesn't Wait. Neither Does Research. | Documentation first. Everything else second. (+ new paragraph, see `store/index.html`) |
| Home FAQ heading | FAQs / Common questions | Questions, answered / Quick answers about testing, shipping and orders. |
| FAQ answers (purity, shipping, storage, order problems) | see old text | tightened; shipping answer now mentions free over $150 and 2-day air |
| Catalog H1 + sub | All Products / Browse research-grade compounds, each batch verified... | Shop all compounds / Every compound is independently tested, with its certificate of analysis published by lot. |
| Product page | Every test report for X. / Completes The Set | Independent test results for X, by lot. / More from Glo Labs |
| Footer tagline | Specialized peptides advancing the edge of scientific research. | Research peptides, verified lot by lot. |
| Newsletter | Get updates on new compounds, restocks and research notes. / Sign up | New compounds, restocks and lab updates, straight to your inbox. / Subscribe |
| About, Contact, Lab Results, FAQ page | various | rewritten; diff `about/`, `contact/`, `lab-results/`, `faq/` for exact text |

## 3. Home page
- **Top announcement bar** (new): Free shipping on orders over $150 • 2-day air shipping • Third-party tested.
- **Hero**: BOGO image removed. Dark brand-brown hero with CSS snowfall (hero only; hidden for "reduce motion").
  Contains chip, headline, sub, countdown card, and two pill buttons. The old "Shop the Collection button" block is no longer needed.
- **Countdown**: `<script data-glo="countdown">` at the end of `store/index.html`. Counts to the next local midnight and resets daily.
  For a fixed end date add `data-end="2026-12-25T23:59:59"` to the `.glo-deal` element.
- **Benefits strip** (`id="glo-benefits"`) replaces the "Simple benefits" list. Four icon items.
- Snow is pure CSS (`::before` / `::after` on `.lf-section-hero`), no script.
- **Floating vials** (hero): three transparent vial images in `assets/vials/` (`glo-vial-glp3.webp`, `glo-vial-ghk.webp`, `glo-vial-bpc.webp`), brown vial in the middle. Each bobs up and down on its own tempo (5-7 seconds, out of phase) with a slow sway, tilted -13° / 0° / +12°, with a warm gold glow behind. Pure CSS (see `.glo-vials`, `@keyframes glo-bob`), switched off for "reduce motion". Markup: `<div class="glo-vials">` at the start of the hero container in `store/index.html`. In Lapis, upload the three images to media and point the `<img src>` at them.
  Phone: vials above the headline. Desktop: vials left, text right.

## 4. Buttons, cards, product page
- **Buttons**: subtle 3D look (gradient, bottom edge, soft drop shadow, pressed state). Dark brown for primary, gold for "Buy now" and the hero button, cream for outline.
- **BOGO sticker**: gold stamp, top-right of every product card (catalog, home carousel, "More from Glo Labs"). It is CSS-only (`::after`).
  If only some products qualify, scope it, e.g. `.lf-card:has(a[href*="glp-3rt"]) .lf-card-media::after`.
  The purity chip moved to the top-left.
- **Product page buy box** (CSS only): price under the title, then size pills, then `[ - 1 + ] [ Add to cart ]` on one row, then a gold "Buy now" without the lightning bolt.
  Removed: purity pill under the price, the "Third-Party Tested" box, and the "Research use only" tile.
- **Certificate cards**: now show purity (large), identity, net content, lot, laboratory, and a View certificate button.
- **Disclaimer moved**: the "Research Use Only. This product is sold strictly for in-vitro laboratory research..." panel now sits at the very bottom of each product page, below "More from Glo Labs".
  This is an HTML change (`<div class="glo-ruo-bottom">` before the footer in `catalog/*/index.html`); CSS alone cannot move it across containers, so in Lapis it needs a template/layout change. It stays fully visible, and the same text is also in the page footer.

## 5. Bug found in the existing Custom CSS
`.aionsci-pdp-rise.aionsci-pdp-rise-late ul li:nth-child(1|2|4) { display:none }` and `... dl { display:none }` hide items in every list in the product column,
including two of the three certificates and the data rows inside the certificate cards. `custom.css` section 9b restores them. Better fix: delete or scope those old rules.

## 6. Check before publishing
- **Shipping claims**: banner/benefits/FAQ say "2-day air shipping"; the product page still shows "2-3 Day Delivery Time (Average)" in the hidden trust list. Make them agree.
- **Countdown wording**: "BOGO sale ends in" resets at midnight every day. If the offer really runs longer, tie it to the real end date (`data-end`) or reword (e.g. "Today's deal"); a timer that resets daily can be treated as misleading urgency.
- **BOGO**: the sticker shows on every product. Confirm the offer applies store-wide, otherwise scope it.
- Not in the snapshot, so not restyled: cart drawer, checkout, search, login. FAQ accordions don't open in the snapshot (no scripts).
- Product photos have mixed backdrops (cream, blue, grey). Shooting all on the cream backdrop (like the new Glo H2O photo) would look more polished than any CSS fix.

## Round 3: grid, cards, catalog tools, BOGO callouts

- **Announcement bar (all pages)**: now "BOGO sale: buy one, get one. No code needed. Applies automatically at checkout."
- **BOGO callouts** (`.glo-bogo`): gold strip above the home grid, under the catalog title, and under the Buy now button on product pages. Hero countdown card also says "No code needed. Applies automatically at checkout." Confirm the wording matches the real offer mechanics.
- **Home "Featured compounds"**: carousel and dots replaced by a 2-column grid (`.glo-grid`), first 10 products = 5 rows on mobile (desktop shows 9 at 3 columns, 8 at 4 columns), then a "Browse all 18 compounds" button.
- **Product cards (home + catalog)**: every card now has a size pill, including single-size products (taken from each product page). Title, size pills and price are centered.
- **Catalog**: H1 "Research compounds"; subtitle and "All" chip removed; taller search bar with shadow and focus ring; sort dropdown (Featured default, price low to high, high to low, A-Z) plus a live "18 compounds" count. Sort and search are inline JS (`data-glo="catalog-tools"`). In Lapis this needs real implementation: sort by lowest variant price, name, and original order. Cards carry `data-i`, `data-price`, `data-name` for this.
- **Home "About" (desktop)**: logo + "Research Peptides" lockup removed; replaced by a heading, copy, a "Read the lab results" button and three proof-point cards.

## Round 4: lab results page, header

- **Header**: the arrow-to-catalog button is removed on every page. On mobile the cart and menu buttons now sit together as a matching pair.
- **Announcement bar + page background on inner pages**: lab results, about, contact, faq and affiliate render the bar, header and footer outside `<main>`, so the `#lapis-main` rules missed them (the bar showed unstyled, and the page background was the old blue). The bar rules are now un-prefixed and there is an un-prefixed `.lf-page` block in section 4.
- **/lab-results**: cream background, gold eyebrow, trust chips (16 certificates on file, independent lab, tied to a batch), styled lot lookup, a prominent live search with count (inline JS, `data-glo="lab-search"`), certificate cards with a product thumbnail, batch, green "Tested" date chip and a View button (1 / 2 / 3 columns), a restyled "How our testing works", and a closing "Read the report, then order" button to the catalog. The View buttons are the original ones, so their behavior is unchanged. The thumbnails reuse the catalog product photos.

## Round 5: unlimited BOGO wording

BOGO copy now says it is unlimited and free: announcement bar ("Unlimited BOGO: buy one, get one free. No limit. No code needed. Applies automatically at checkout."), hero chip ("Winter sale · Unlimited BOGO"), the countdown note ("Buy as many as you like, get one free for each..."), and the gold callouts on home, catalog and product pages ("Unlimited buy one, get one free. No cap on free vials..."). The checkout/discount logic in Lapis must actually be uncapped for this copy to be accurate.

## Round 6: researcher verification pop-up (first visit only)

- Full-screen "Researcher verification" gate modeled on the Refined one: Glo logo (light version at `assets/glo-logo-light.png`), two required checkboxes (21+, qualified researcher for in-vitro use), gold "Enter Glo Labs" button disabled until both are ticked, FDA/RUO fine print, and an "Exit" link.
- Appears once per browser. Remembered in `localStorage` (`glo-researcher-verified`) with a 1-year cookie fallback. It is skipped on `/legal/*` so the Terms link can be read. Visit any page with `?verify=reset` to see it again.
- Markup (`#glo-gate`) and script (`data-glo="gate-script"`) sit at the end of `<body>` on every page; styles are section 13 of `custom.css`. In Lapis this needs to go in as a site-wide custom HTML / footer script block.
- This is a client-side acknowledgement only, not real age verification. Whether it satisfies your legal requirements is a question for your counsel.

## Round 7: BOGO wording, top banner, cart + checkout design

- **BOGO wording** now matches the real mechanic: "Pick any two. The cheaper one is free. No code needed. Applies automatically at checkout." (banner, hero note, callouts on home / catalog / product pages, and the checkout page).
- **Top banner**: gold "UNLIMITED BOGO" tag, bold main line, quieter sub-line (CSS section 3 + `.glo-ann-*` markup). Single row on desktop, two rows on mobile.
- **Cart + checkout**: the snapshot never contained `/checkout` (the header cart icon links there), so it 404'd locally. I built `checkout/index.html` as a **design stand-in** (and `/cart` redirects to it). It is NOT the real Lapis checkout: the cart items are hard-coded samples and the Place order button does nothing. What it shows is the layout and styling to apply to the real one (CSS section 14, classes `.co-*`; the live site's own classes include `.lf-checkout-card`, `.lf-checkout-summary`, `.lf-checkout-steps`, `.lf-fsb`, `.lf-field` so the equivalent rules can be re-keyed to those).
  - 3 steps (Cart, Details, Payment) with a stepper; mobile has a sticky bottom bar (total + main button) and a collapsible order summary on steps 2-3; desktop is two columns with a sticky summary.
  - Cart step: free-shipping progress bar, a BOGO status strip, line items with quantity steppers, "BOGO FREE" tags with struck-through prices, an "add one more to unlock another free vial" nudge when the unit count is odd, subtotal / BOGO savings / shipping / total.
  - Details step: floating-label fields, inline validation. Payment step: ship-to recap, a placeholder where the payment provider's card form loads, and a required research-use-only confirmation.
  - **Assumptions in the sample logic (confirm against Lapis)**: free shipping at $150 measured after BOGO savings; flat $9.95 shipping under that (placeholder); BOGO = units sorted by price, then every second unit (the cheaper of each pair) is free, with no cap.

## Round 8: product page top section (CSS section 15)

Removed: the "Tap to zoom" pill, the carousel dots under the photo (swiping still works), and the "Research Compound" label above the title. The title is smaller (26px mobile, 40px desktop) with the price on the same row at the right. Size pills are smaller (38px tall), fully rounded and centered, with the "SIZE" label centered above them. All CSS-only, so each can be reverted by deleting its rule.

## Round 9: slide-out cart (no cart page), free Glo H2O gift, savings callout

- **Cart is now a drawer** that slides in from the right on any page (not a page, the URL stays put). It opens from the header cart icon and whenever someone taps Add on a card or Add to cart on a product page. The header cart icon shows an item-count badge. Shared code: `glo-cart.js` (loaded on every page); styles are CSS section 16 (`.gc-*`, `.gc-badge`). State lives in `localStorage` here. In Lapis this UI and the rules below belong to the real cart.
- **Drawer contents**: "Your cart / N items", free-shipping progress bar ("You're $X away from free 2-day shipping", threshold $150 measured after BOGO savings), line items with quantity steppers, remove (x), "BOGO" tags with struck-through prices, promo code (collapsed link; BOGO needs none), subtotal, BOGO savings, shipping, **Shipping protection: Free** on every order, total, a green **"You're saving $X on this order"** strip (BOGO savings + the free gift value), and a gold Checkout button.
- **Free gift**: Glo H2O (BAC) is added automatically as a complimentary gift to every non-empty cart, 1 per order, not removable, shown struck-through and FREE. It is outside the BOGO pairing. The 50% upsell idea was dropped.
- **Checkout page** (`/checkout`, still a design stand-in) now reads the same cart: 2 steps (Details, Payment), a summary with the gift row, shipping protection and the savings strip, and an "Edit cart" link that opens the drawer. `/cart` still redirects to `/checkout`; if Lapis has no `/cart` page, nothing else is needed.
- **Assumptions to confirm / replace with real data**: per-size prices are not in the snapshot, so the demo uses the card's displayed price for every size; $9.95 flat shipping under $150 is a placeholder; Glo H2O's $13.99 comes from the catalog.

## Round 10: banner, "18" removed, cart promo, one-page checkout

- **Top banner:** the "No code needed. Applies automatically at checkout." line is gone. It is now just the gold "Unlimited BOGO" tag plus "Pick any two. The cheaper one is free." (31 pages; `.glo-ann-sub` CSS removed).
- **No "18" anywhere:** the home button reads "Browse all compounds →". On `/catalog` the count next to the sort dropdown now reads "Every lot lab-tested", and shows "N results" only while the shopper is searching.
- **Cart drawer:** the promo code field is open by default (no "Have a promo code?" link).
- **Checkout is now one page** (the live Lapis one is already single-page; the old 2-step stand-in is gone). Order:
  1. Order summary, **collapsed on mobile** (tap to open: items, "Edit cart", promo field, subtotal, BOGO savings, shipping, free protection, total, green "You're saving" strip). Always open in the right column on desktop.
  2. Contact details, 3. Shipping address (same fields as before, now in separate cards), 4. Payment.
  - **Payment** rows: Pay by card (PREFERRED), Venmo, Cash App, PayPal, Zelle. The "Pay with X. Your order ships after..." sub-text is removed. The selected row opens its instructions (Venmo/Cash App/PayPal/Zelle: pay first, paste code, place order). QR codes are not drawn in this demo; keep Lapis's.
  - **No "Review & place order" block.** Research-use checkbox and email opt-in are **pre-checked**; the "Tick the box above" line is removed. One gold button: **"Place order · $total"** (Zelle total when Zelle is picked).

## Round 11: mobile menu

- Mobile menu (hamburger) is now a full-height panel under the header. Order: **Catalog** (big gold "Shop all compounds" hero card with a vial), **COAs** (Lab reports by batch), **Affiliates**, **Contact**, **Account**. "Home" is dropped (the logo goes home). Each row is a white tile with a brown icon, a one-line subtitle and an arrow. The research-use-only line sits at the bottom.
- Markup: `<nav aria-label="Mobile" class="glo-menu">` on all pages. CSS is section 17 of `custom.css`. The open/close (X icon, Esc, closes on link tap, locks page scroll) is a small block at the end of `glo-cart.js`; in Lapis this belongs to the existing menu toggle.
- The "COAs" label is only in the mobile menu. The desktop nav still says "Lab Results".

## Round 12: payment logos

- Checkout payment rows now use brand marks (Venmo, Cash App, PayPal, Zelle tiles; Visa, Mastercard, Amex, Apple Pay, Google Pay in the card row) instead of letter tiles. Venmo, Cash App, PayPal and Zelle use the real logo images supplied by Noah (resized to 160px in `assets/pay/`). The card brands (Visa, Mastercard, Amex, Apple Pay, Google Pay) are still inline-SVG approximations; in Lapis, keep the official files already used on the live checkout.

- Zelle "Save 5%" badge and the Zelle discount math were removed on request.

## Round 13: product page payment badges + FAQ

- **"We accept" badges** under Buy now (all 18 product pages): Visa, Mastercard, Amex, Apple Pay, Google Pay (inline SVG approximations) and Venmo, Cash App, PayPal, Zelle (real logos in `assets/pay/`). Markup is `div.glo-accept` (plain divs/spans, not a `ul`, because Lapis's custom CSS styles `.aionsci-pdp-rise-late ul` and hides `li:nth-child(1)`).
- **FAQ ("Questions, answered")** right under the lab certificate cards, on mobile and desktop (two copies, one per breakpoint, like the COA cards). 7 native `<details>` rows, no JS: purity, shipping speed, how BOGO works, payment options, what's included (free Glo H₂O + shipping protection), damaged/lost, what "Research Use Only" means. On products with no certificates yet (Glo H₂O, Ipamorelin, Selank, Semax) it fills the empty slot where the cards would be.
- Copy to confirm before it goes live: "2-3 days on average", "free 2-day air over $150", "tracking by email once it ships", and the payment-with-code wording. CSS is section 18 of `custom.css`.

## Round 14: benefits rows, category pill, FAQ restyle

- **Benefits rows** under the "We accept" badges (all 18 product pages): Free 2-day shipping (orders over $150), Third-party tested (COA on every lot), Free shipping protection (every order), Free Glo H₂O gift (every order). Plain `div.glo-perks` (not a `ul`, same Lapis CSS reason as the badges). 4 stacked rows on mobile, 2x2 on desktop.
- **Category pill** above the product name, replacing the hidden "Research Compound" line (`p.glo-cat`). Categories: Metabolic (GLP-3 RT); Tissue Research (BPC-157, KPV); Growth (Ipamorelin, Tesamorelin); Aesthetic (GHK-Cu, Melanotan 1, Melanotan II); Longevity (Glutathione, MOTS-C, NAD+); Cognitive & Sleep (Selank, Semax); Blends & Bundles (CJC + Ipa, GLOW, KLOW, Wolverine); Lab Essentials (Glo H₂O). In Lapis this should be a product field/tag.
- **FAQ** restyled as cards (rounded, gold outline + brown minus button when open).
- **Cache busting:** every page now links `/custom.css?v=20261210` and `/glo-cart.js?v=20261210`. Browsers were showing old CSS after a `git pull`, which made new sections look unstyled. Bump the number whenever either file changes.

## Round 15: category chips, card category label, full-width product photo

- **Catalog category chips** under the search bar: All, Metabolic, Tissue Research, Growth, Longevity, Aesthetic, Cognitive & Sleep, Blends & Bundles, Lab Essentials. Horizontal swipe row on mobile (bleeds to the screen edges), wrapped row on desktop. They filter the grid together with search and sort (`data-cat` on each card wrapper; inline script `data-glo="catalog-tools"`). Needs a real category field and filter in Lapis.
- **Category label on product cards** (catalog and home featured grid): small gold caps text between the price and the Add button (`p.glo-card-cat`).
- **Product page photo is full width on mobile/tablet**: no side padding, no rounded corners, flush under the header (`.lf-product-media`, section 19 of `custom.css`).
- Cache-bust version is now `?v=20261210c` on `custom.css` and `glo-cart.js` links.

## Round 16: size pills

- Size pills are now flat so they don't look like buttons: selected = solid dark grey (`#2B2825`, no gradient or shadow), unselected = transparent with a thin outline. Applies on the product page and on catalog/home cards (section 20 of `custom.css`). Cache-bust is `?v=20261210c`.

> Dev-ready write-up of Rounds 13-16 (badges, benefits, categories, FAQ, full-width photo, size pills) with markup, selectors, copy and a QA checklist: see `DEV-HANDOFF-PRODUCT-PAGE.md`.

## Round 17: customer account + integrated affiliate dashboard

- **New `/account` page**:
  - Tabs on mobile, sidebar on desktop: **Orders · Profile · Affiliate**.
  - **Profile:** personal info with edit, change password, shipping/billing addresses, payment note, settings toggles, sign out.
  - **Orders:** expandable rows with fulfilment status and tracking.
- **Affiliate tab states:**
  - Customers see a **"Become a Glo Labs Affiliate"** card and an in-page application form.
  - Pending applicants see a status timeline and can't re-apply.
  - Rejected applicants see a short notice.
  - Approved affiliates see the dashboard: Overview (rates strip, 6 stat cards, performance), Links & codes (copy, QR download, product link generator), Earnings (commission history with Pending/Approved/Paid/Reversed, payout method, payout history), Resources (collapsed: materials, guidelines, briefs, content submission, product request).
  - Head affiliates also get **Team** (recruitment link, team stats, per-affiliate breakdown, no rate controls).
- Front end only, on demo data, with a "Design preview" switcher (`/account/?as=customer|pending|rejected|affiliate|head`). Auth, data, approvals, emails and commission logic belong in the Lapis backend.
- `/affiliate` page: the public application form is replaced by a pointer to `/account#affiliate`.
- CSS is section 21 of `custom.css`; the QR library is `assets/js/qrcode.min.js` (MIT). Cache-bust is now `?v=20261216a`.

> Full spec for the backend, admin, permissions, migration, API shapes, QA and open questions: see `DEV-HANDOFF-ACCOUNT-AFFILIATE.md`.

## Round 18: Unlimited BOGO replaced by "Buy 2, Get 1 Free"

The unlimited BOGO is ending. It gave away half of every large order. The new offer lifts order size and caps the giveaway.

**The rule (cart/checkout logic):**
- For every 3 compounds in the cart, 1 is free.
- **At most 2 free per order.**
- The free units are **always the cheapest units in the cart.**
- Mix and match any products and sizes. No code needed; it applies automatically.
- Promo/affiliate codes still stack on top, as they did with BOGO.
- Still the same as before:
  - The free Glo H₂O gift is added to every order and doesn't count toward the 3.
  - Free shipping protection.
  - Free 2-day shipping at $150, measured after the deal discount.

| Compounds in cart | Free |
|---|---|
| 1–2 | 0 |
| 3–5 | 1 (the cheapest) |
| 6+ | 2 (the two cheapest) |

`glo-cart.js` `calc()` is the reference implementation. It returns `deal` (the dollar discount), `freeN` and `need` (how many more units until the next free one). `MAX_FREE = 2` is a constant there; in Lapis it should be a setting.

**What changed on the site:**
- **Announcement bar (every page):** "BUY 2, GET 1 FREE · Add any 3 compounds. The cheapest one is free."
- **Product-card sticker:** now reads "BUY 2 / GET 1" (CSS `content` in section 8 of `custom.css`).
- **Callout on product pages, the home grid and the catalog:** "Buy 2, get 1 free. Mix and match." with the rules in one sentence.
- **Home hero:** the eyebrow reads "Winter sale · Buy 2, Get 1 Free", the countdown says "Sale ends in", and the button says "Shop the sale".
- **Product-page FAQ:** the question is now "How does Buy 2, Get 1 Free work?" with the new answer.
- **Cart drawer:**
  - A new progress strip under the free-shipping bar (section 22 of `custom.css`). It shows 3 dots and messages like "Add 1 more compound and the cheapest one is free", "1 free compound unlocked. Add 3 more for a second free one" and "Max unlocked: 2 free compounds".
  - The line tag reads "Buy 2 Get 1 · free".
  - The totals line "BOGO savings" is now "Buy 2, Get 1 Free".
- **Checkout:** the same totals and savings wording.
- **Account page:** the open brief is updated.
- Class names still say `bogo` (`.glo-bogo`, `.gc-bogo`) so nothing else breaks; only the copy and the logic changed. Cache-bust is now `?v=20261222a`.

## Round 19: hero countdown removed

- Removed the "Sale ends in" countdown box (`div.glo-deal`) and its inline `<script data-glo="countdown">` from the home hero (`index.html` and `store/index.html`). The hero is now: eyebrow ("Winter sale · Buy 2, Get 1 Free") → headline → subtext → buttons.
- The old `.glo-deal` / `.glo-timer` / `.glo-deal-note` rules in `custom.css` are now unused and safe to delete.

## Round 20: standard returning-customer rate is 15%

- Default starting rates for newly approved standard affiliates are now **40% new / 15% returning** (was 20% in the PDF). On `/account`, the invite card and the dashboard rates strip both read the value from `CONFIG.defaultRates`, and the demo commission rows and totals are recalculated to match. `DEV-HANDOFF-ACCOUNT-AFFILIATE.md` is updated.
- In the admin this is just the default-rate setting. Existing affiliates keep their current rates (no retroactive change).

## Round 21: editable commission rates

- New stand-in admin screen `/admin-rates/`: edit the default new-customer % and returning-customer % (today 40 / 15), and set custom rates for one affiliate. Values 0 to 100, decimals allowed. Preview only; it saves to the browser and the `/account/` page reads it.
- Real requirement for Lapis: rates are admin settings, not code; changes apply to new orders only. Full spec in `DEV-HANDOFF-ACCOUNT-AFFILIATE.md` section 7.
