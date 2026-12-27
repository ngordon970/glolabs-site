# Dev handoff: customer account + affiliate dashboard

For Austin and the Lapis devs. Updated **Dec 22** with Noah's latest decisions. Where this file and the original PDF disagree, **this file wins**.

There is one account page on glolabs.us. It holds orders, profile **and** the affiliate dashboard. There is no separate portal and no Lapis login for affiliates.

**What changed since the PDF (Dec 22):**

| Topic | PDF said | Now |
|---|---|---|
| Joining | Apply, then Glo Labs approves | **Instant.** The customer picks a code and it is live right away. No application, no approval queue |
| TikTok / Instagram | Required | **Optional** |
| Payouts | Paid on a schedule (every two weeks) | **The affiliate requests a payout whenever they want.** Glo Labs approves the request and sends the money. Nothing is paid automatically |
| Head affiliates / teams | Team tab, recruit links, differential | **Removed for now.** No Team tab, no head badge, no recruit links |
| Returning-customer rate | 20% | **15%** (new customers stay at 40%) |
| Levels / tiers (Bronze → Platinum, 20–35%) | Public on `/affiliate` | **Removed.** Everyone starts at 40/15. Glo Labs may raise a strong affiliate's rate privately, as a per-affiliate admin override. Nothing public about it |
| Hold window | Not set | **3 days**, then the commission becomes Available |
| Minimum payout | Not set | **$25** |

Noah's goal: get as many people as possible holding a code. Signing up must be frictionless.

**What this repo contains:** the finished **front end** (layout, styles, copy, every state, the interactions) running on demo data.

**What it can't contain:** auth, the database, emails, commission maths, attribution and the admin screens. Sections 2–7 spell out what the front end expects from them.

Top rule: **reuse the existing affiliate backend and admin.** Don't rebuild what already works.

---

## 0. How to look at it

```bash
git pull
python -m http.server 8000
```

Open `http://localhost:8000/account/`. A dashed yellow **Design preview** bar at the top switches between the two states:

| State | URL | What the Affiliate tab shows |
|---|---|---|
| Customer (not an affiliate yet) | `/account/?as=customer` | "Become a Glo Labs Affiliate" card → **Get my affiliate code** → short form → instantly becomes the dashboard |
| Affiliate | `/account/?as=affiliate` | Dashboard: Overview · Links & codes · Earnings · Resources |

Try it: in the customer state, tap **Get my affiliate code**, type a code, tick the box and tap **Create my code**. The page switches straight to the dashboard with a green "You're in. CODE is live." banner and zero balances.

Deep links work: `#orders`, `#profile`, `#affiliate`, `#affiliate/links`, `#affiliate/earnings`, `#affiliate/resources`.

**The yellow preview bar and all the numbers are demo-only. Do not ship the bar.**

Files touched:

- `account/index.html`: the page. It uses the site's normal header and footer. Its `<main>` and the inline `<script data-glo="account">` are the whole feature. The script holds the demo data (`CONFIG`, `ME`, `ORDERS`, `affiliateData()`), and every render function reads only from those objects, so swapping them for API data is mechanical.
- `assets/js/qrcode.min.js`: QR code generator (qrcode-generator 1.4.4, MIT). It renders the downloadable QR in the browser with no external service. In Next.js use the npm package `qrcode-generator` (or `qrcode`).
- `custom.css`:
  - **Section 21** holds all `.ac-*` classes, plus the tail rules for `.glo-apply-acct`.
  - **Section 23** (new) holds the payout request card, the welcome banner and the new status pills (including `.ac-pill-excluded`).
  - It reuses the checkout's floating-label inputs (`.co-field`, `.co-fields`).
- `affiliate/index.html`: the public affiliate page.
  - Every "Apply" button now says **Get your code** and points to `/account#affiliate`.
  - The copy now says instant signup and payouts on request.
  - **The Levels and Bonuses block is removed.** It's replaced by two cards: "40% on a new customer's first order" and "15% on every order they place after that". The "Levels and bonuses" benefit card is now "Payouts on request".

---

## 1. Page layout

**Mobile** (most traffic):

1. Name card: initials avatar, name, email. Affiliates also get a gold "Affiliate · CODE" badge.
2. A 3-way segmented tab bar: **Orders · Profile · Affiliate**.
3. The tab's content.

**Desktop (≥1024px):** a sticky left sidebar (name card, the same 3 items as a vertical list, Sign out) and the content column on the right.

The default tab is **Affiliate** for affiliates and **Orders** for everyone else. For customers, the Affiliate tab has a small gold dot, and the Orders tab opens with a slim "Become a Glo Labs Affiliate" banner.

### Orders
- Order rows: order number, date, item count, total and a fulfilment pill (Processing / Shipped / Delivered / Cancelled).
- Tapping a row expands it to show the items, the tracking number, "Buy again" and "Get help".

### Profile

| Card | Contents |
|---|---|
| Personal info | Name, email, phone. **Edit** turns them into inputs |
| Sign-in & security | **Change password**: current, new, confirm. Needs 8+ characters and a match |
| Addresses | Default shipping and billing ("same as shipping" checkbox), with Edit |
| Payment | "No saved cards". Cards are entered at checkout through the processor |
| Settings | Toggles for email offers and SMS order updates, plus **Sign out** |

### Affiliate: customer (not an affiliate yet)

**Invite card** (dark brown):
- Headline "Become a Glo Labs Affiliate".
- Three facts:
  - The new-customer rate and the returning-customer rate. Both come from `CONFIG.defaultRates`, not hardcoded.
  - "Instant: your code, no approval".
- A gold **Get my affiliate code** button.

**Signup form.** The button opens it in place.

| Field | Required | Notes |
|---|---|---|
| Pick your code | **Yes** | Upper-case A–Z and 0–9 only, 3–15 characters. A live hint says "CODE is available. Your link: glolabs.us/?ref=CODE" or "CODE is taken". The demo checks a fixed list; **the real check is an API call** |
| Full name | Yes | Pre-filled from the profile |
| Phone number | Yes | Pre-filled from the profile |
| TikTok or Instagram | **No** | Labelled "(optional)" |
| Payout method | **No** | "(you can add this later)". They must add one before requesting a payout |
| Research-use agreement | Yes | Checkbox |

- Email isn't asked for: they're signed in, so use the account email.
- **Create my code** creates the affiliate on the spot. The page switches to the dashboard with a green "You're in. CODE is live." banner.
- There is no "pending" or "rejected" state any more.

### Affiliate dashboard
A scrollable pill sub-nav: **Overview · Links & codes · Earnings · Resources**.

| Sub-tab | Contents |
|---|---|
| **Overview** | Dark **rates strip**: new %, returning %, customer discount %. **Payout card** (see below). **6 stat cards**: Total sales, Sales this month, Commission earned, Pending, **Available**, Paid out. **Performance card** with a 30 days / All time toggle: link clicks, orders, conversion, revenue, and one thin bar splitting new vs returning sales. **Share card**: referral link and code with Copy |
| **Links & codes** | Referral link and discount code with Copy. **QR code** of the referral link with **Download PNG**. **Product link generator**: pick a product to get `glolabs.us/catalog/<slug>?ref=CODE` with Copy |
| **Earnings** | **Payout card** at the top. Three totals: Pending, Available, Paid. **Commission history** with filter chips: All · Pending · Available · Paid · Reversed. Collapsible "How commissions work". **Payout method** with Change. **Payouts** list: every request with amount, date, method, reference and a status pill |
| **Resources** | Five collapsed accordions: Marketing materials, Content guidelines, Open briefs, Submit content for approval, Request product |

### The payout card (new)
A pale-gold card at the top of Overview and Earnings. It has three states.

1. **Ready.**
   - Shows "Available to withdraw $127.57" and a gold **Request payout** button.
   - The button is disabled while the available balance is under the minimum. The text then says "You can request a payout once you have $25.00 available."
2. **Requesting.** The card opens a small form:
   - Amount, pre-filled with the full available balance.
   - The hint "Minimum $25.00, up to $127.57".
   - The payout method they'll be paid to, with a **Change** link.
   - Cancel and **Send request** buttons.
   - Validation: the amount must be at least the minimum and no more than the available balance. If no payout method is saved, the form says to add one first and the button is disabled.
3. **Under review.**
   - Shows a blue "Under review" pill and the line "You requested $100.00 to Venmo on Dec 22. We'll review it and send it soon."
   - **Only one open request at a time.** The button comes back once Glo Labs pays or declines it.
   - The requested amount is subtracted from Available straight away, so it can't be requested twice.

Status colours, used everywhere:

| Status | Colour | Meaning |
|---|---|---|
| No commission | grey | Commission: the affiliate's own order (self-referral). $0 |
| Pending | grey | Commission: order placed, inside the return window |
| Available | gold | Commission: confirmed, can be requested |
| Under review | blue | Payout: requested, waiting for Glo Labs |
| Paid | green | Commission or payout: sent |
| Declined | red | Payout: not sent; the money went back to Available |
| Reversed | red, struck through | Commission: refunded, cancelled or charged back |

---

## 2. Data the page needs (suggested API shape)

The demo objects in the script mirror these shapes. The field names are suggestions; match whatever the Lapis backend already returns.

All endpoints are **scoped to the signed-in customer**. Never take a customer or affiliate id from the client.

```jsonc
// GET /api/account/me
{ "first": "Alex", "last": "Morgan", "email": "…", "phone": "…",
  "ship": { … }, "billSame": true, "prefs": { "offers": true, "sms": false },
  "affiliateStatus": "none" | "active" | "suspended" }

// GET /api/account/orders  → [{ "no": "GL-10482", "date": "2026-12-09", "status": "processing|shipped|delivered|cancelled",
//                               "total": 113.98, "track": "…", "items": [["BPC-157","10MG",2], …] }]

// GET /api/affiliate/config  (admin settings, never hardcoded)
{ "defaultRates": { "newPct": 40, "returningPct": 15 },
  "payoutMethods": [{ "id": "venmo", "name": "Venmo", "ph": "@username" }, …],
  "minPayout": 25, "holdDays": 3 }

// GET  /api/affiliate/code-available?code=ALEX → { "available": true }
// POST /api/affiliate/join  { code, name, phone, social?, payoutMethod?, payoutHandle?, agreed: true }
//      → 201 { affiliate dashboard payload }   409 { "error": "code_taken" | "already_affiliate" }

// GET /api/affiliate/dashboard   (only when affiliateStatus = active)
{ "code": "ALEX", "discountPct": 10,
  "rates": { "newPct": 40, "returningPct": 15 },          // this affiliate's CURRENT rates, incl. admin overrides
  "links": { "referral": "https://glolabs.us/?ref=ALEX" },
  "stats": { "sales": 4862.40, "salesMonth": 612.75, "earned": 1398.09,
             "pending": 90.40, "available": 127.57, "requested": 0, "paid": 1180.12 },
  "perf":  { "d30": { "clicks": 1284, "orders": 21, "revenue": 1428.60, "newSales": 918.40, "retSales": 510.20 }, "all": { … } },
  "commissions": [{ "order": "GL-10479", "date": "…", "base": 118.98, "cust": "new|returning", "pct": 40, "amt": 47.59,
                    "status": "pending|approved|paid|reversed", "note": "Order refunded" }],   // paginate. "approved" is shown as "Available"
  "payout":  { "method": "venmo", "handle": "@alex-morgan" } | null,
  "payouts": [{ "date": "…", "amt": 212.40, "method": "Venmo", "ref": "PR-2291", "status": "requested|paid|declined", "note": "…" }] }

// PUT  /api/affiliate/payout-method   { method, handle }   (method must be in config.payoutMethods)
// POST /api/affiliate/payout-requests { amount }          → 201 { request }   422 { "error": "below_min" | "over_available" | "no_method" | "open_request" }
// POST /api/affiliate/content-submissions { link, platform, note }
// POST /api/affiliate/product-requests { productSlug, plan }
```

`commissions[].pct` and `amt` must be the values **stored when the commission was created**. Never recalculate them from the current rate.

---

## 3. Instant signup (backend)

`POST /api/affiliate/join` does everything in one step:

1. The customer must be signed in, and the agreement must be `true`.
2. Validate the code:
   - Upper-case it; it must be A–Z and 0–9, 3–15 characters.
   - It must be unique, case-insensitively, against **every existing affiliate code and every promo code**.
   - Keep a blocklist of reserved words (GLO, GLOLABS, ADMIN, TEST, SALE, FREE, BOGO, competitor names, profanity).
3. Return 409 if this customer is already an affiliate. One affiliate per customer account.
4. In the same transaction:
   - Create the affiliate record linked to the customer, with status **active**.
   - Create the discount code with the default customer discount.
   - Generate the referral link.
   - Copy the **current default rates** onto the affiliate (40 / 15 today).
   - Save the optional social handle and payout method.
5. Send a "Welcome, your code is live" email with the code, link and a link to `/account#affiliate`.
6. Return the dashboard payload so the page can show it without reloading.

**Because nobody reviews signups any more, the guardrails have to be on the server:**
- **Self-referral: block it (Noah confirmed).** Don't pay commission when the order is placed by the affiliate's own customer account. Also block it when the order shares the affiliate's email, phone, shipping address or payment fingerprint, if Lapis exposes these.
  - Without this, anyone can sign up and use their own code for 10% off, then earn 40% back on top.
  - **The customer discount still applies.** Only the commission is blocked.
  - Still create the commission row, with status `excluded`, amount 0 and the note "Your own order". The dashboard shows it with a grey "No commission" pill, so the affiliate can see why. The demo has one (#GL-10388).
  - Admin can override a false match (for example, roommates at the same address).
- **Rate-limit** the join and code-available endpoints, per account and per IP.
- **Admin can suspend** any affiliate. A suspended affiliate's code stops working, and the dashboard shows a short notice instead.
- Admin can rename a code (for example an offensive one) and add words to the blocklist.

---

## 4. Payout requests (backend)

The affiliate **asks**. Glo Labs **approves and sends**. Nothing is paid automatically, and the affiliate can never mark anything paid.

**Balances:**
- **Available** = approved commissions not yet attached to a payout request.
- **Requested** = the amount of the open request.
- **Paid** = the total of payout requests marked paid.

**`POST /api/affiliate/payout-requests { amount }`:**
- `amount ≥ minPayout`, `amount ≤ available`, a payout method is saved, and there is no other open request. Otherwise return 422 with the reason.
- Create the request with status **requested**. Snapshot the payout method and handle onto it (so a later change of method doesn't change this request), and give it a reference (`PR-####`).
- Attach approved commissions to the request, oldest first, until they cover the amount. Split the last commission if needed, or simply allow only "full available balance" requests if splitting is awkward in Lapis; tell Noah which.
- Notify Glo Labs: an email to Noah, or an admin notification.

**Admin side (new queue: "Payout requests"):**

| Action | What happens |
|---|---|
| **Mark paid** | Enter the reference or transaction id, then save. The request becomes **paid**, its commissions become **paid**, and the affiliate gets a "Payout sent" email |
| **Decline** | Enter a reason, which the affiliate sees. The request becomes **declined**, its commissions go back to **available**, and the affiliate gets an email |

- Admin can also create a manual payout or adjustment, as today.
- If an order is refunded **after** its commission was requested but before it's paid, reduce the request or flag it in the queue. If it's refunded after it was paid, store a negative adjustment against the next payout. Never edit paid history.

---

## 5. Commission rules (unchanged unless noted)

- **Rates:**
  - **40% on new customers, 15% on returning customers** (the returning rate was 20% in the PDF). These are **defaults in admin settings**, copied onto each affiliate when they sign up.
  - Admins can override any affiliate's rates. **This is how performance bumps work now:** there are no public tiers, and Glo Labs raises a rate privately when an affiliate earns it. The dashboard always shows that affiliate's own current rates, and nobody else sees them.
  - Retire any automatic level/tier logic (Bronze/Silver/Gold/Platinum and the 20–35% ladder). Existing affiliates keep whatever rate they have now.
- **Base:**
  - Eligible product revenue after discounts, excluding shipping and tax.
  - Free items earn nothing: the BOGO free unit and the free Glo H₂O gift.
  - "New vs returning" means: is this the customer's first paid order?
- **Not retroactive.** Each commission row stores the rate and amount used at the time.
- **Lifecycle:**
  - Commission: Pending → Available (**3 days** after the order, an admin setting) → Paid (only through a paid payout request). It goes to Reversed on a refund or chargeback.
  - Partial refund: recalculate the commission on the eligible revenue that remains.
- **Attribution:**
  - Keep every existing link format and code working.
  - `?ref=CODE` on any URL sets the 30-day attribution window and auto-applies the code's discount at checkout.
  - Count link clicks.

---

## 6. Head affiliates: removed for now

Noah: "We're going to remove head affiliates completely for now."

- **Front end:** done. There is no Team tab, no "Head affiliate" badge, no recruitment link and no differential line. The dashboard is the same for everyone.
- **Backend:**
  - Stop assigning new affiliates to heads. Ignore `?recruit=`.
  - **Don't delete the existing head/sub data.** Keep it in the database so it can come back later.
  - Existing head affiliates simply see the standard dashboard with their own personal commissions.
- Noah confirmed there are **no head affiliates today**, so nothing needs migrating. Just hide the feature.

---

## 7. Admin: what must keep working or be added

- **New:** Payout requests queue (section 4).
- **New:** Default rates (40/15), minimum payout ($25) and hold window (3 days) as settings, not code.
- **New: editable commission rates (Noah's requirement).** The new-customer % and returning-customer % must be editable by Glo Labs at any time, with no developer involved. Stand-in screen to copy: `/admin-rates/` in this repo.
  - **Default rates:** two number fields (today 40 and 15). Applies to affiliates who sign up after the change. Existing affiliates are not touched.
  - **Per-affiliate rates:** on each affiliate's admin record, editable new % and returning %, independent of each other (for example 50 / 25). Leaving them blank means "use the default".
  - **Values:** any number from 0 to 100, decimals allowed (for example 12.5). Reject anything else with a clear message. Never hardcode 40 or 15 anywhere.
  - **Effect:** a change applies to **new orders only**. Past and pending commissions keep the rate they were created with.
  - **Dashboard:** the affiliate sees their own current rates (`rates` in the affiliate payload). The public `/affiliate` page and the invite card read the **default** rates from `GET /api/affiliate/config`, so editing the defaults updates the marketing copy too.
  - **Audit:** log who changed which rate, when, and the old and new values.
- **No longer needed:** the applications approve/reject queue. Keep it if it's harmless; nothing feeds it now.
- Per-affiliate rate overrides; suspend and reactivate; rename a code; the code blocklist.
- Payout methods list (feeds `config.payoutMethods`).
- Content submissions, product requests and open briefs: a simple list or email is fine for v1.
- Performance and sales reporting.

Permissions:
- A customer sees only their own profile and orders.
- An affiliate sees only their own commissions, payouts and stats.
- Check everything server-side:
  - The code is unique.
  - The payout method is in the allowed list.
  - The payout amount rules from section 4 hold.
  - There is no endpoint that lets an affiliate change a status or a rate.

---

## 8. Migration and rollout

- Keep all existing affiliates, codes, links, sales, commission history and payout records.
- **Existing affiliates keep their current rates.** 40/15 is only for people who sign up after launch.
- Existing commissions that are already approved but unpaid show as **Available**, and the affiliate can request them.
- Keep the old Lapis portal running until the new dashboard has been tested.
- After launch:
  - Point every "affiliate portal" link and email to `/account#affiliate`.
  - Noah can now send anyone the link `glolabs.us/affiliate` or `glolabs.us/account#affiliate` and they sign up on their own.

---

## 9. Front-end notes for the Lapis/Next build

- Markup is plain `div`/`section`/`details`. Collapsibles are native `<details>`. Inputs are 16px, so iOS doesn't zoom.
- Copy buttons use `navigator.clipboard` with a fallback.
- The QR code renders to a canvas. The PNG download is `glo-labs-<code>-qr.png`.
- The account page is `noindex`.
- Remove the `.ac-demo` bar, the `?as=` handling and the `glo-acct-demo` / `glo-acct-joined` localStorage keys when wiring up real data.
- Brand tokens are the same as the rest of the site:

| Token | Value |
|---|---|
| Brown 3D gradient | `#6A5D53 → #4A4038 → #3B322C` |
| Gold button | `#F6DD98 → #E0B24C → #C9962F` |
| Pale gold card | `#FFF8E4`, border `#E8D299` |
| Ink / muted / line | `#1F1915` / `#6B6159` / `#E9E2D8` |
| Green / blue pill | `#1E7A4A` / `#2F5E8A` |

## 10. QA checklist

- [ ] At 390px wide: no sideways scroll on any tab or state.
- [ ] Customer → Get my affiliate code:
  - A taken code shows "taken" and won't submit.
  - Without the agreement box it shows an error.
  - Social and payout method can be left blank.
  - A valid submit lands on the dashboard straight away with the code working at checkout.
- [ ] Signing up twice from the same account returns 409. Two accounts can't take the same code (case-insensitive).
- [ ] Self-referral: an affiliate buying with their own code gets the discount, but the order shows as "No commission" ($0).
- [ ] Payout request:
  - Disabled under $25. A new commission shows as Pending, then turns Available after 3 days.
  - Can't request more than Available.
  - Can't open a second request while one is under review.
  - Requires a payout method.
  - Mark paid moves the commissions to Paid.
  - Decline puts them back in Available, with the reason shown.
- [ ] No Team tab, head badge or recruit link anywhere. `?recruit=` does nothing.
- [ ] Copy buttons, QR scan and download, and product links all work on iOS Safari and Android Chrome.
- [ ] A rate change in admin affects only new orders.
- [ ] Admin can edit the default new % and returning %, and a single affiliate's two rates, with no code change. Invalid values (negative, over 100, blank) are rejected.
- [ ] Editing the defaults updates the `/affiliate` page and invite card, and leaves existing affiliates' rates alone.

## 11. Decided by Noah (Dec 22)

- Minimum payout: **$25**.
- Hold window: **3 days** before a commission becomes Available.
- Head affiliates: **none exist today**. Remove the feature; there's nothing to migrate.
- Public tiers: **removed**. Rate increases are private, performance-based admin overrides.
- Self-referral: **blocked**. There's no commission on an affiliate's own orders; the discount still applies.

## 12. Still open

1. **Customer discount** on affiliate codes: 10% in the demo.
