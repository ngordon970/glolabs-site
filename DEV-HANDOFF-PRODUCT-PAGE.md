# Dev handoff: product page + catalog additions (Rounds 13–16)

For Austin and the Lapis devs. This covers everything added after the "We accept" payment badges, starting with the badges themselves:

| # | Change | Where it shows |
|---|--------|----------------|
| A | "We accept" payment badges | Product page, under Buy now / BOGO callout |
| B | Benefits rows (shipping, tested, protection, free gift) | Product page, under the badges |
| C | Compound categories (pill on product page, label on cards, filter chips on catalog) | Product page, catalog, home featured grid |
| D | FAQ / objection handling ("Questions, answered") | Product page, under the lab certificate cards |
| E | Full-width product photo on mobile and tablet | Product page |
| F | Flat size pills (dark grey selected, transparent unselected) | Product page, catalog and home cards |
| G | Cache-busting version on CSS/JS links | All pages (snapshot only) |

Older rounds (cart drawer, one-page checkout, mobile menu, gate, etc.) are in `CHANGES-FOR-AUSTIN.md`.

---

## 0. How to look at it

This repo is a **static snapshot** of the Lapis storefront plus overrides. Nothing here changes the live site until it is re-built in Lapis.

```bash
git pull
python -m http.server 8000
```

Open `http://localhost:8000/catalog/glp-3rt-81tl/` (a product page with lab certificates) and `http://localhost:8000/catalog/` (catalog). Use a phone-width window; mobile is ~90% of traffic. Hard refresh after pulling (see G).

Files touched:

- `custom.css` — sections **18** (badges, benefits, FAQ, category pill), **19** (chips, card label, full-width photo), **20** (size pills). Section 15 has one edited line (see C1).
- `catalog/<slug>/index.html` — all 18 product pages (badges, benefits, category pill, FAQ).
- `catalog/index.html` — chips, `data-cat` attributes, card labels, filter script.
- `index.html` and `store/index.html` (identical) — card category labels only.
- `assets/pay/venmo.png`, `cashapp.png`, `paypal.png`, `zelle.png` — payment logos (160px).
- Every `*.html` — `?v=` on the `custom.css` and `glo-cart.js` links.

## 1. Lapis gotchas (read first)

These cost time already:

1. **Lapis's own custom CSS is injected as `<style id="lapis-custom-css">` wrapped in `:where(...)` with `!important`, and it includes rules for the buy box.** In particular, anything that is a `ul` inside `.aionsci-pdp-rise.aionsci-pdp-rise-late` gets a pale-blue box (`background:#F0F4FA`, radius 20px, padding 24px 28px), and `li:nth-child(1)` (and others) inside it is `display:none !important`. My first version of the payment badges used a `ul/li` and lost its first items. **The badges and benefits therefore use plain `div`/`span`.** Keep them that way, or remove/scope those Lapis rules.
2. **My overrides are prefixed with `#lapis-main`** (the id on `<main>`) so they beat Tailwind utilities. If Lapis renders the page under a different root, re-key the prefix. A few things (checkout, header) sit outside `<main>` and use un-prefixed selectors.
3. **Compliance guard.** `[data-lf-compliance]` / `[data-lf-ruo]` elements must stay visible and unchanged. Nothing here touches them, but do not wrap them in the new sections.
4. **Colors / tokens used throughout** (hex, no CSS variables, so they work anywhere):
   - Brown `#4A4038`; brown 3D gradient `linear-gradient(180deg,#6A5D53,#4A4038 55%,#3B322C)`; dark edge `#29221D`
   - Gold `#E0B24C` / `#C9962F`, deep gold text `#8A6420`, pale gold fill `#FFF8E4` / border `#E8D299`
   - Ink `#1F1915`, muted `#6B6159`, line `#E9E2D8`, cream page `#FBF9F5`, green `#1E7A4A`
   - Font: Inter

---

## A. "We accept" payment badges

**What:** a centered "We accept" label and a row of payment marks under the Buy now button (and under the BOGO callout), on all 18 product pages.

**Markup** (`div.glo-accept`, inserted just after the BOGO callout `div.glo-bogo-pdp`):

```html
<div class="glo-accept" data-glo="accept">
  <span class="glo-accept-l">We accept</span>
  <div class="glo-accept-list">
    <span aria-label="Visa"><svg ...></svg></span>          <!-- Visa, Mastercard, American Express, Apple Pay, Google Pay: inline SVG -->
    ...
    <span class="glo-accept-br" aria-hidden="true"></span>   <!-- forces the app logos onto their own line on mobile -->
    <span class="glo-accept-app" aria-label="Venmo"><img src="/assets/pay/venmo.png" alt="" width="28" height="28" loading="lazy"></span>
    <!-- Cash App, PayPal, Zelle likewise -->
  </div>
</div>
```

**CSS:** `custom.css` section 18, selectors `.glo-accept`, `.glo-accept-l`, `.glo-accept-list > span`, `.glo-accept-app`, `.glo-accept-br` (the break is hidden at ≥640px, so desktop is one row).

**Notes**
- Venmo, Cash App, PayPal, Zelle are the **real logo images Noah supplied**. Visa/Mastercard/Amex/Apple Pay/Google Pay are **hand-drawn SVG approximations**: swap in the official files already used on the live Lapis checkout.
- Decorative only (aria-labels on each mark). No behavior.
- Which methods are shown should match what checkout actually accepts: card (incl. Apple Pay / Google Pay), Venmo, Cash App, PayPal, Zelle.

## B. Benefits rows

**What:** four stacked rows under the badges. Brown 3D icon tile, bold title, one-line subtitle. 1 column on mobile, 2×2 at ≥1024px.

| Title | Subtitle |
|-------|----------|
| Free 2-day shipping | On orders over $150 |
| Third-party tested | Certificate of analysis on every lot |
| Free shipping protection | Included on every order |
| Free Glo H₂O gift | A complimentary vial with every order |

**Markup:** `div.glo-perks` > `div.glo-perk` > `span.glo-perk-ic` (inline SVG) + `span.glo-perk-tx` (`b` title, `small` subtitle). Plain divs, see gotcha 1.

**CSS:** section 18, "benefits rows" block (`.glo-perks`, `.glo-perk`, `.glo-perk-ic`, `.glo-perk-tx`).

**Notes**
- These claims must match what the store really does (free shipping threshold, protection, the gift). They are tied to the cart rules from Round 9: free Glo H₂O auto-added to every order, free shipping protection, free 2-day shipping at $150 (measured after deal savings; the BOGO was replaced by Buy 2, Get 1 Free in Round 18). If any rule changes, change this copy.
- The older Lapis perks `ul` (2-3 day delivery, ships from USA, etc.) is still hidden by an earlier `custom.css` rule (`.aionsci-pdp-rise-late > ul`) as before; these rows replace it visually.

## C. Compound categories

### C1. Category pill above the product name (product page)

The old "Research Compound" eyebrow `<p>` (hidden by CSS since Round 8) is now the category:

```html
<p class="glo-cat" data-glo="category"><span>Metabolic</span></p>
```

- Sits first in `.aionsci-pdp-rise-late` (the buy box), `flex: 0 0 100%`, `order: 0`, above the title/price row.
- Style: gold-tinted pill, 11px, 800 weight, uppercase, letter-spacing .09em, text `#8A6420`, fill `#FFF8E4`, border `#E8D299`.
- The CSS rule that hides the eyebrow was changed to `.aionsci-pdp-rise-late > p:first-child:not(.glo-cat) { display:none }` (section 15). In Lapis this should render a **category field**, not static text.

### C2. Category label on product cards (catalog and home featured grid)

```html
<p class="glo-card-cat">Metabolic</p>
```

Inserted between the price `<p>` and the `div.mt-auto` that holds Details / Add. Small centered gold caps (`11px`, `.09em`, `#8A6420`), 10px above, and the button row below gets 12px top padding.

### C3. Category filter chips (catalog page)

```html
<div class="glo-chips" role="group" aria-label="Filter by category" data-glo="chips">
  <button type="button" class="glo-chip" aria-pressed="true"  data-cat="">All</button>
  <button type="button" class="glo-chip" aria-pressed="false" data-cat="Metabolic">Metabolic</button>
  ...
</div>
```

- Placed inside `.glo-toolbar`, right after the search `label.glo-search`. Order: All, Metabolic, Tissue Research, Growth, Longevity, Aesthetic, Cognitive & Sleep, Blends & Bundles, Lab Essentials.
- **Mobile:** one horizontally scrolling row (`overflow-x:auto`, hidden scrollbar, scroll-snap, bleeds to the screen edges with `margin:0 -20px; padding:0 20px`; 24px at ≥640px). **Desktop (≥1024px):** wraps below search + sort (`order:3`).
- Chip style: pill, 42px tall, 14px/700. Selected = brown 3D gradient with white text; unselected = white with a thin cream-tan border.
- **Behavior** (inline script `data-glo="catalog-tools"` at the top of `catalog/index.html`): each grid wrapper has `data-cat="..."`. Clicking a chip sets the active category; the grid shows only cards whose `data-cat` matches **and** that match the search box; sort still applies. The text next to the sort dropdown shows "N results" while a search or category is active, otherwise "Every lot lab-tested" (deliberately no product count).
- This is demo JS. In Lapis it needs a real category field, a server or client filter, and ideally a URL param (e.g. `?category=growth`) so chips are linkable.

### C4. Category assignments (my suggestion, please confirm with Noah)

| Category | Compounds |
|----------|-----------|
| Metabolic | GLP-3 (RT) |
| Tissue Research | BPC-157, KPV |
| Growth | Ipamorelin, Tesamorelin |
| Longevity | Glutathione, MOTS-C, NAD+ |
| Aesthetic | GHK-Cu, Melanotan 1, Melanotan II |
| Cognitive & Sleep | Selank, Semax |
| Blends & Bundles | CJC (No DAC) + Ipa, GLOW, KLOW, Wolverine |
| Lab Essentials | Glo H₂O (BAC) |

Category names follow Evo's. They are navigation labels, not claims. Keep wording on this page at "research category" level; do not add benefit or outcome language.

## D. FAQ ("Questions, answered")

**What:** seven expandable cards directly under the lab certificate cards. Native `<details>/<summary>`, **no JavaScript**, keyboard and screen-reader friendly.

**Placement:** the COA section is rendered twice by Lapis (a mobile copy inside `div.lg:hidden`, a desktop copy in `div.hidden.lg:block`). The FAQ is inserted after **each** so it appears once per breakpoint. The four products that have no certificates yet (Glo H₂O, Ipamorelin, Selank, Semax) have empty placeholders in the same spots, so the FAQ fills them.

**Markup:**

```html
<section class="glo-faq" data-glo="faq" aria-label="Frequently asked questions">
  <div class="glo-faq-head"><h2>Questions, answered</h2><p>Straight answers on testing, shipping and payment. Still stuck? <a href="/contact">Contact us</a>.</p></div>
  <div class="glo-faq-list">
    <details class="glo-faq-item"><summary>Question</summary><div class="glo-faq-a"><p>Answer</p></div></details>
    ...
  </div>
</section>
```

**Look:** each item is a white rounded card (18px radius, soft shadow). Closed = cream `+` circle; open = gold outline, pale-gold gradient, brown 3D `−` button. Desktop: heading on the left (340px column), cards on the right. CSS: section 18, `.glo-faq*`.

**Copy** (same on every product page; confirm before launch):

| Question | Answer |
|----------|--------|
| How do I know the purity? | Every lot is tested by an independent third-party lab, and the certificate of analysis is published right above on each product page. You can also look up any lot on the Lab results page. (link: `/lab-results`) |
| How fast will my order arrive? | Most orders arrive in 2-3 days on average. Shipping is free 2-day air on orders over $150, and you'll get tracking by email once your order ships. |
| How does Buy 2, Get 1 Free work? | Add any 3 compounds and the cheapest one is free. Mix and match any products and sizes. Add 6 and the two cheapest are free (up to 2 free per order). No code needed: it applies automatically at checkout. |
| What payment options are accepted? | Credit and debit cards (including Apple Pay and Google Pay), plus Venmo, Cash App, PayPal and Zelle. With Venmo, Cash App, PayPal or Zelle you send payment first using a code shown at checkout, then place your order. |
| Is anything included with my order? | Yes. Every order comes with a free vial of Glo H₂O (BAC) as a complimentary gift, plus free shipping protection. |
| What if my order arrives damaged or lost? | Every order includes free shipping protection. If something arrives damaged or never shows up, contact us with your order number and we'll help sort it out. Details are in our Shipping & Refund Policy. (links: `/contact`, `/legal/refunds`) |
| What does "Research Use Only" mean? | Our compounds are sold strictly for in-vitro laboratory research. They are not for human or animal consumption, and they have not been evaluated by the FDA to diagnose, treat, cure or prevent any disease. Read more on our Research Use Only page. (link: `/legal/research-use-only`) |

**Needs a business check:** "2-3 days on average" (matches the existing perk text), "free 2-day air over $150", "tracking by email once it ships" (assumption), the payment-with-code wording (taken from the current checkout), and the damaged/lost answer (deliberately makes no refund promise).

## E. Full-width product photo (mobile and tablet)

On screens under 1024px the product photo now runs edge to edge, flush under the header, with no rounded corners. Desktop is unchanged.

The page wrapper has `px-5` (20px) and `sm:px-6` (24px) side padding and `py-6` top padding, so the media block cancels them:

```css
@media (max-width: 1023px) {
  #lapis-main .lf-page-product .aionsci-pdp-rise > .lf-product-media {
    width: calc(100% + 40px); max-width: none; margin: -24px -20px 0; border-radius: 0 !important;
  }
}
@media (min-width: 640px) and (max-width: 1023px) {
  /* same with 48px / -24px */
}
```

In Lapis it is cleaner to remove the wrapper padding for that block than to use negative margins. The prev/next arrows inside the photo are untouched.

## F. Flat size pills

Selected size = solid dark grey `#2B2825`, white text, no gradient, no shadow. Unselected = **transparent** with a 1.5px `#CBBFAD` outline (hover darkens the outline). Reason: the old brown 3D selected pill looked like the brown Add to cart button.

Applies to **every** `.lf-size-pill` (product page, catalog cards, home cards). CSS: section 20, which deliberately overrides the earlier pill rules in `custom.css` (sizes, radius and padding are still set there). Selected state is driven by `aria-pressed="true"` (and `.lf-size-pill-active`).

## G. Cache-busting

Browsers kept serving an old `custom.css` after pulls, so new sections looked unstyled. All pages now link `/custom.css?v=20261210c` and `/glo-cart.js?v=20261210c`. **Bump the value whenever either file changes.** Not needed in Lapis if it fingerprints assets.

---

## What is demo-only vs. ready to port

| Item | Status |
|------|--------|
| Badges, benefits, FAQ, category pill/labels, size-pill and photo styling | Pure HTML + CSS. Port as content/sections + the CSS. |
| Category chips + filtering | Demo JS. Needs a real category field, filter logic and ideally URL params in Lapis. |
| Category data | Assignments above are suggestions; store as a product field. |
| Card-brand logos (Visa, Mastercard, Amex, Apple Pay, Google Pay) | Approximations. Use official assets. |
| FAQ copy | Draft. Business sign-off needed. |

## QA checklist

- [ ] Product page, 390px wide: photo edge to edge; category pill above title; size pills flat; badges on two lines (cards, then apps); four benefit rows; FAQ opens/closes; no horizontal scroll.
- [ ] Product page, 1366px: badges on one line; benefits 2×2; FAQ heading left, cards right; photo keeps its rounded corners.
- [ ] A product with no certificates (Glo H₂O, Ipamorelin, Selank, Semax): FAQ still appears.
- [ ] Catalog: chips scroll sideways on mobile; each chip filters correctly; chip + search + sort combine; "All" resets; no product count shown.
- [ ] Home and catalog cards: category label above the Add button; selected size pill dark grey.
- [ ] Badges and benefits render as horizontal/stacked blocks, not inside a pale-blue box (gotcha 1).
- [ ] Compliance copy and RUO links untouched.

## Questions for Noah

1. Are the category assignments right (especially Wolverine/GLOW/KLOW as Blends & Bundles and Melanotan under Aesthetic)?
2. Confirm the FAQ answers, especially shipping speed, tracking email and the damaged/lost wording.
3. Should the category also appear in the page title/SEO and as a filter URL?
