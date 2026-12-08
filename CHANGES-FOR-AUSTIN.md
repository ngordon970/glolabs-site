# Glo Labs refresh: changes for Austin

Preview locally: `python3 -m http.server 8000` then open http://localhost:8000/store/
Everything visual lives in **`custom.css`** (paste the whole file into Lapis Custom CSS, below the existing rules).
Every rule is prefixed `#lapis-main`, so it overrides the old inline Custom CSS without editing it.

## 1. Colours (Lapis "Colours and sizes" panel)
The old palette mixed a warm brown with a cool blue-grey (`#f1f5fa`) and a pale tan accent that is too faint on white.
New values (brand brown/tan are unchanged, taken from the label artwork):

| Setting | Old | New |
|---|---|---|
| Primary | `#473e37` | `#4A4038` (exact logo/label brown) |
| Accent / Signature | `#b8a389` | `#B8862B` ("glo gold", already used in the headline underline) |
| Secondary / Muted | `#f1f5fa` | `#F6F2EC` (warm cream) |
| Background / Card | `#ffffff` | `#FFFFFF` |
| Text | `#2a231e` | `#1F1915` |
| Border | `#e1e5ec` | `#E9E2D8` |

Extra colours used in the CSS: deep gold `#8A6420` (small gold text), verified-green `#1E7A4A` (purity chips / PASS).
In Typography, set the **Accent font** to Inter (it is Exo 2 today; the CSS already forces this).

## 2. New / changed content (needs HTML in Lapis)
- **Top announcement bar** (new, first thing in the page): "Free shipping on orders over $150 • 2-day air shipping • Third-party tested".
- **Home hero**: countdown card + two pill buttons now sit inside the hero text column (below the subtitle).
  The separate "Shop the Collection button" block is no longer needed (delete it). Buttons: "Shop the sale →" -> /catalog, "View COAs" -> /lab-results.
- **Benefits strip** replaces the "Simple benefits" list block. Four items, each with an icon, a title and a one-line subtitle:
  Third-party tested / Lot-specific COA on every batch · 2-day air shipping / Fast, tracked delivery · Free shipping over $150 / Clear rates at checkout · Real support / Questions answered by our team.
  Exact markup: search `id="glo-benefits"` in `store/index.html`.
- **Countdown script**: the `<script data-glo="countdown">` at the end of `store/index.html`. It counts to the next local midnight and resets daily.
  To end on a fixed date instead, add `data-end="2026-12-25T23:59:59"` to the `.glo-deal` element.
  (The snapshot had scripts stripped, so this one is new; Lapis needs a custom HTML/embed spot for it.)

## 3. CSS-only changes (no HTML needed)
- Header/nav, buttons (solid brand-brown pill + outlined pill), one font family for UI.
- Product cards (home carousel, catalog, "Completes the set"): consistent purity chip, size pills now visible, price pinned to the bottom so rows line up, calmer shadow, neutral image well.
- Product page: cleaner size/qty/price/CTA stack, trust row, certificate cards, disclaimer panel.

## 4. Bug found in the existing Custom CSS
`.aionsci-pdp-rise.aionsci-pdp-rise-late ul li:nth-child(1|2|4) { display:none }` hides items in **every** `<ul>` in the product column,
including the Certificate-of-Analysis cards. On mobile only the last COA (e.g. "RT 30") was showing; RT 10 and RT 20 were hidden.
`custom.css` section 9 restores them. Better fix: delete or scope that old rule.

## 5. Things to check before publishing
- **Shipping claims**: the banner and benefits say "2-day air shipping"; the product page still says "2-3 Day Delivery Time (Average)". Make these agree.
- **Countdown wording**: it says "Christmas BOGO ends in" and resets at midnight every day. If the offer actually runs longer, a timer that resets daily
  can be treated as misleading urgency. Either tie it to the real end date (`data-end`) or reword (e.g. "Today's deal").
- Research-use-only / compliance elements (`data-lf-ruo`, `data-lf-compliance`) are untouched apart from colour.
- Not in the snapshot, so not restyled: cart drawer, checkout, search, login.
- Product photos have mixed backdrops (cream, blue, grey). A consistent cream backdrop would look more polished than any CSS fix.
