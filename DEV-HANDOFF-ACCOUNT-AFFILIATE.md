# Dev handoff: customer account + integrated affiliate dashboard (Round 17)

For Austin and the Lapis devs. This implements Noah's spec, "Glo Labs – Customer Profile & Integrated Affiliate Dashboard": one account page on glolabs.us that holds orders, profile **and** the affiliate dashboard. There is no separate portal and no Lapis login for affiliates.

**What this repo contains:** the finished **front end** (layout, styles, copy, every state, the interactions) running on demo data.

**What it can't contain:** auth, the database, admin approval, emails, commission maths and attribution. These live in the Lapis backend and admin. Sections 4–8 spell out what the front end expects from them.

Top rule from the spec: **reuse the existing affiliate backend and admin.** Don't rebuild what already works. The work is the new front end, the enrolment flow, and a few commission-logic changes.

---

## 0. How to look at it

```bash
git pull
python -m http.server 8000
```

Open `http://localhost:8000/account/`. A dashed yellow **Design preview** bar at the top switches between the five states you have to support. You can also pass a URL parameter:

| State | URL | What the Affiliate tab shows |
|---|---|---|
| Customer (not an affiliate) | `/account/?as=customer` | "Become a Glo Labs Affiliate" card → application form |
| Applied (pending) | `/account/?as=pending` | Status card with a timeline. No form, so no duplicate applications |
| Not approved (rejected) | `/account/?as=rejected` | Short "not approved" card. No affiliate tools |
| Affiliate (standard) | `/account/?as=affiliate` | Dashboard: Overview · Links & codes · Earnings · Resources |
| Head affiliate | `/account/?as=head` | Same dashboard **plus a Team tab** and a "Head affiliate" badge |

Deep links work: `#orders`, `#profile`, `#affiliate`, `#affiliate/links`, `#affiliate/earnings`, `#affiliate/team`, `#affiliate/resources`. In the customer state, submitting the form switches the demo to "Applied".

**The yellow preview bar and all the numbers are demo-only. Do not ship the bar.**

Files touched:

- `account/index.html` — new page. It uses the site's normal header and footer. Its `<main>` and the inline `<script data-glo="account">` are the whole feature. The script holds the demo data (`CONFIG`, `ME`, `ORDERS`, `affiliateData()`), and every render function reads only from those objects, so swapping them for API data is mechanical.
- `assets/js/qrcode.min.js` — QR code generator (qrcode-generator 1.4.4, MIT, Kazuhiko Arase). It renders the downloadable QR in the browser with no external service. In Next.js use the npm package `qrcode-generator` (or `qrcode`).
- `custom.css` — **section 21** (all `.ac-*` classes, plus the tail rules for `.glo-apply-acct`). It reuses the checkout's floating-label inputs (`.co-field`, `.co-fields`).
- `affiliate/index.html` — the public affiliate page no longer has its own application form. "Apply now" and the bottom section now point to `/account#affiliate` (the spec says no separate registration portal).
- Every `*.html` — cache-bust bumped to `?v=20261216a`.

---

## 1. Page layout

**Mobile** (most traffic):

1. Name card: initials avatar, name, email, and a status badge.
2. A 3-way segmented tab bar: **Orders · Profile · Affiliate**.
3. The tab's content.

**Desktop (≥1024px):** a sticky left sidebar (name card, the same 3 items as a vertical list, Sign out) and the content column on the right.

The default tab is **Affiliate** for approved affiliates and **Orders** for everyone else. For customers, the Affiliate tab has a small gold dot, and the Orders tab opens with a slim "Become a Glo Labs Affiliate" banner. Both keep the invitation visible without taking over the page.

### Orders
- Order rows: order number, date, item count, total and a fulfilment pill (Processing / Shipped / Delivered / Cancelled).
- Tapping a row expands it to show the items, the tracking number, "Buy again" and "Get help".

### Profile
| Card | Contents |
|---|---|
| Personal info | Name, email, phone. **Edit** turns them into inputs |
| Sign-in & security | **Change password**: current, new, confirm. Needs 8+ characters and a match |
| Addresses | Default shipping and billing ("same as shipping" checkbox), with Edit |
| Payment | "No saved cards". Cards are entered at checkout through the processor; Venmo, Cash App, PayPal and Zelle are chosen per order |
| Settings | Toggles for email offers and SMS order updates, plus **Sign out** (Sign out sits in the sidebar on desktop) |

### Affiliate: customer (not applied)
- A dark brown card titled **"Become a Glo Labs Affiliate"**:
  - A short invitation.
  - Three facts: the new and returning rates, which read from `CONFIG.defaultRates` and aren't hardcoded, and "2× payouts a month".
  - A gold **Become an Affiliate** button.
- The button opens the application form in place. The fields are full name, email, phone, TikTok/Instagram username, preferred affiliate code and preferred payout method. Name, email and phone are pre-filled from the profile.
- The form also has a research-use agreement checkbox.
- The code field:
  - Forces upper-case and allows only A–Z and 0–9, 3 to 15 characters.
  - Shows a live "available / taken" hint and previews the link. The demo uses a fixed list; **the real check is an API call.**

### Affiliate: applied (pending)
- An "Application received" card with a 3-step timeline: Submitted ✓ → In review → Dashboard unlocks.
- Below it: the requested code, social handle and payout method.
- There is no form and no apply button, so a duplicate application can't be submitted. The backend must reject duplicates as well (see section 6).

### Affiliate: rejected
- A plain card that says the application wasn't approved, with a contact link and no affiliate tools.
- The rest of the account (orders, profile) works as normal.

### Affiliate dashboard (approved)
A scrollable pill sub-nav. **Team** appears only for head affiliates.

| Sub-tab | Contents |
|---|---|
| **Overview** | Dark **rates strip**: new-customer %, returning-customer %, customer discount %, labelled "Set by Glo Labs". Head affiliates also get "Plus your team differential". **6 compact stat cards**: Total sales, Sales this month, Commission earned, Pending, Approved, Paid out. **Performance card** with a 30 days / All time toggle: link clicks, orders, conversion, revenue, plus one thin bar splitting new vs returning customer sales (the only "chart"). **Share card**: referral link and code with one-click Copy |
| **Links & codes** | Referral link and discount code with Copy, and a note on the customer discount. **QR code** of the referral link with **Download PNG**. **Product link generator**: pick a product to get `glolabs.us/catalog/<slug>?ref=CODE` with Copy |
| **Earnings** | Three totals (Pending / Approved / Paid, each colour-coded). **Commission history** with status filter chips (All · Pending · Approved · Paid · Reversed). Each row shows the order number, date, new/returning, rate × eligible amount, commission and a status pill. Reversed rows are struck through with a reason. A collapsible "How commissions work" explains the statuses and the calculation base. **Payout method** with **Change**: method from the admin-configured list plus handle. **Payout history**: amount, date, method, reference, "Paid". The affiliate has **no way to mark anything paid** |
| **Team** (head only) | **Recruitment link** with Copy ("people who apply through this link join your team automatically"). 4 stat cards: Team members (n active), Team sales, Team sales this month, Your team earnings (differential). **Member list**: avatar, name, code, joined date and sales. Expanding a member shows clicks, orders, conversion, their commission and **your earnings from them**. Footer: "Commission rates for your team are set by Glo Labs". **No rate controls of any kind** |
| **Resources** | Five collapsed accordions so they never dominate: Marketing materials (approved product images, download links); Content guidelines (research-use-only, no medical or dosing claims, disclose #ad, don't edit labels or COAs); Open briefs; **Submit content for approval** form (link, platform, notes); **Request product** form (product plus what you'll create; ships to the default address) |

Status colours, used consistently everywhere:

| Status | Colour | Meaning |
|---|---|---|
| Pending | grey | Order placed, inside the return window |
| Approved | gold | Confirmed, queued for the next payout |
| Paid | green | Sent |
| Reversed | red, struck through | Refunded, cancelled or charged back |

**Standard vs head affiliate** is shown three ways:
- A gold "Affiliate" badge vs a dark "★ Head affiliate" badge.
- The extra Team tab.
- The extra differential line in the rates strip.

---

## 2. Data the page needs (suggested API shape)

The demo objects in the script mirror these shapes. Field names are suggestions; match whatever the Lapis backend already returns. All endpoints are **scoped to the signed-in customer**: never take a customer or affiliate id from the client.

```jsonc
// GET /api/account/me
{ "first": "Alex", "last": "Morgan", "email": "…", "phone": "…",
  "ship": { "name": "…", "line1": "…", "line2": "…", "city": "…", "state": "TX", "zip": "…" },
  "billSame": true, "prefs": { "offers": true, "sms": false },
  "affiliateStatus": "none" | "pending" | "rejected" | "active" | "suspended",
  "affiliateType": "standard" | "head" | null }

// GET /api/account/orders  → [{ "no": "GL-10482", "date": "2026-12-09", "status": "processing|shipped|delivered|cancelled",
//                               "total": 113.98, "track": "…", "items": [["BPC-157","10MG",2], …] }]

// GET /api/affiliate/config  (admin-controlled, never hardcoded in the front end)
{ "defaultRates": { "newPct": 40, "returningPct": 15 },
  "payoutMethods": [{ "id": "venmo", "name": "Venmo", "ph": "@username" }, …],
  "payoutSchedule": "every two weeks" }

// GET /api/affiliate/application  → { "submitted": "2026-12-14", "code": "ALEX", "social": "@…", "payout": "venmo", "status": "pending|rejected" }
// POST /api/affiliate/application  { name, email, phone, social, code, payout }  → 201 | 409 (already applied / code taken)
// GET  /api/affiliate/code-available?code=ALEX → { "available": true }

// GET /api/affiliate/dashboard   (only when affiliateStatus = active)
{ "type": "standard|head", "code": "ALEX", "discountPct": 10,
  "rates": { "newPct": 40, "returningPct": 15 },          // this affiliate's CURRENT rates, incl. admin overrides
  "links": { "referral": "https://glolabs.us/?ref=ALEX", "recruit": "…" },   // recruit only for head
  "stats": { "sales": 4862.40, "salesMonth": 612.75, "earned": 1398.09, "pending": 90.40, "approved": 127.57, "paid": 1180.12 },
  "perf":  { "d30": { "clicks": 1284, "orders": 21, "revenue": 1428.60, "newSales": 918.40, "retSales": 510.20 }, "all": { … } },
  "commissions": [{ "order": "GL-10479", "date": "…", "base": 118.98, "cust": "new|returning", "pct": 40, "amt": 47.59,
                    "status": "pending|approved|paid|reversed", "note": "Order refunded" }],   // paginate
  "payout":  { "method": "venmo", "handle": "@alex-morgan" },
  "payouts": [{ "date": "…", "amt": 212.40, "method": "Venmo", "ref": "PO-2291" }],
  "team": { "month": 1184.30, "members": [{ "name": "…", "code": "…", "joined": "…", "status": "active|pending",
            "clicks": 0, "orders": 0, "sales": 0, "commissions": 0, "yours": 0 }] } }   // head only, else null

// PUT /api/affiliate/payout-method { method, handle }   (method must be in config.payoutMethods)
// POST /api/affiliate/content-submissions { link, platform, note }
// POST /api/affiliate/product-requests { productSlug, plan }
```

`commissions[].pct` and `amt` must be the values **stored when the commission was created**. Never recalculate them from the current rate (see 3.4).

---

## 3. Commission rules (backend)

### 3.1 Starting rates
- **Standard affiliates:** 40% on first-time customers and 15% on returning customers (changed from the PDF's 20% at Noah's request).
- **Head affiliates:** their designated head structure. **Noah still has to confirm these numbers.** The demo shows 40% / 25%.
- These are **defaults stored in admin settings**, applied only when an affiliate is **newly approved**. No hardcoded numbers anywhere: the front end reads `config.defaultRates` and `dashboard.rates`.

### 3.2 Per-affiliate overrides
- Admins can set any affiliate's new and returning rates individually. This includes raising the returning rate as a reward for performance.
- The dashboard always shows the affiliate's current effective rates.
- Head affiliates **cannot** set or edit their sub-affiliates' rates. There is no UI for it, and the API must refuse it as well.

### 3.3 Calculation base
- Commission is calculated on **eligible product revenue after discounts**, excluding shipping and tax.
- Free items have no revenue, so they earn nothing: the Buy 2, Get 1 Free unit and the free Glo H₂O gift.
- "New vs returning" is decided per order: is this the customer's first paid order?

### 3.4 Not retroactive
- Each commission row stores the rate and amount used at the time.
- Changing an affiliate's rate only affects orders placed after the change.

### 3.5 Reversals

| Event | What happens to the commission |
|---|---|
| Full refund, cancellation or chargeback | Set to **Reversed**, amount 0, shown struck through with a reason |
| Partial refund | Recalculate on the remaining eligible revenue |
| Refund after the commission was already **paid** | Store a negative adjustment against the next payout. Never edit paid history |

### 3.6 Status lifecycle
- The full path is: Pending → Approved → Paid (or → Reversed).
- **Pending → Approved:** after the return or hold window. Noah to confirm how many days.
- **Approved → Paid:** happens **only** through an admin payout.
- Affiliates can never change a status.

### 3.7 Head affiliate differential
- **Keep the existing calculation exactly as it is today.**
- The Team tab only needs to display it:
  - `members[].yours`: what the head earned from that member.
  - The total as "Your team earnings".

### 3.8 Attribution
- Keep every existing referral link format and code working (old links must not break).
- `?ref=CODE` on any URL, including the product links the generator builds, must:
  - Set the attribution window (the public page promises 30 days).
  - Auto-apply the code's customer discount at checkout.
- Clicks are counted for "Link clicks".

### 3.9 Recruitment
- `/account?recruit=CODE` stores the recruiting head affiliate (cookie or session) through sign-up and the application.
- When the application is approved, the new affiliate is assigned to that head automatically.
- Admins can still reassign.

---

## 4. Application and approval workflow

1. A customer (signed in, same login as orders) submits the form. The backend creates an application with **Pending** status.
2. Reject a duplicate with 409 if the customer already has a pending or active application, or is already an affiliate. Also return 409 if the code is taken (case-insensitive).
3. The admin approves or rejects it in the **existing admin dashboard**.
4. **On approve**, automatically:
   - Create and activate the affiliate account linked to the same customer record.
   - Reserve the approved code (the admin may edit it before approving).
   - Generate the referral link from the code.
   - Assign the starting rates for the affiliate type (3.1).
   - Attach the recruiting head if there is one (3.9).
   - Send the approval email.
   - The dashboard then appears in the account on the next load.
5. **On reject**: send the rejection email. The account shows the rejected card and no affiliate tools.
   - Whether a rejected applicant can re-apply later is a decision for Noah. Today there is no button.
6. Existing affiliates never see the invitation or the form.
7. Nothing redirects to Lapis.

---

## 5. Admin dashboard: what must keep working (or be added)

- Applications queue: approve, reject, and edit the code before approving.
- Default rates for new affiliates (standard, and head) as settings, **not code**.
- Per-affiliate overrides of the new and returning rates.
- Head ↔ sub assignments, and viewing the hierarchy.
- Activate and suspend affiliates. A suspended affiliate should see a notice instead of the dashboard; the copy is a decision for Noah.
- Commission differentials, unchanged.
- Payout methods list (feeds `config.payoutMethods`).
- Payout approvals: marking commissions paid, payout records with a reference number, adjustments.
- Content submissions and product requests: somewhere to see them. A simple list or email is fine for v1.
- Open briefs: create, edit and close.
- Performance and sales reporting.

Don't remove or break anything that exists today.

---

## 6. Permissions and security

| Who | What they can see |
|---|---|
| Customer | Only their own profile, orders and application. Derive every query from the session |
| Affiliate | Only their own commissions, payouts and stats |
| Head affiliate | Their own data plus a **read-only summary** of their direct recruits: name, code, joined, status, clicks, orders, sales, commission and the head's own earnings from them |
| Admin | Full access, as today |

Head affiliates must not see their recruits' emails, phones, addresses or customers' details unless Noah wants that.

Server-side checks are needed for all of these, not just hidden buttons:
- The code is unique.
- The payout method is in the allowed list.
- There is no endpoint that lets an affiliate change a status or a rate.

---

## 7. Migration and rollout

- Keep all existing affiliate accounts, codes, links, head/sub relationships, sales and commission history, and payout records.
- **Do not reset existing rates.** Current affiliates keep their structure unless an admin changes it. The 40/15 default applies only to affiliates approved after launch.
- Keep the Lapis affiliate portal running until the new account dashboard has been tested.
- Test matrix before switching off Lapis: a regular customer, a pending applicant, a rejected applicant, a standard affiliate, a head affiliate with sub-affiliates, and an admin. Check each against the states in section 0.
- When live:
  - Point any "affiliate portal" links and emails to `/account#affiliate`.
  - Update the public `/affiliate` page copy (see question 3).

---

## 8. Front-end notes for the Lapis/Next build

- Markup is plain `div`/`section`/`details`. The lists are `ul`/`li` but sit outside the product-page `.aionsci-pdp-rise` area that the Lapis custom CSS targets, so they are safe.
- Collapsibles are native `<details>`, so they work without JS.
- Inputs are 16px, so iOS doesn't zoom.
- Copy buttons use `navigator.clipboard` with a fallback, and show "Copied" for 1.6s.
- The QR code renders to a canvas (dark `#1F1915` on white, 4-module quiet zone). PNG download is `glo-labs-<code>-qr.png`.
- The account page is `noindex`.
- Remove the `.ac-demo` bar and the `?as=` handling when wiring up real data.
- Brand tokens are the same as the rest of the site:

| Token | Value |
|---|---|
| Brown 3D gradient | `#6A5D53 → #4A4038 → #3B322C` |
| Gold button | `#F6DD98 → #E0B24C → #C9962F` |
| Cream | `#FBF9F5` |
| Ink | `#1F1915` |
| Muted | `#6B6159` |
| Line | `#E9E2D8` |
| Green | `#1E7A4A` |

## 9. QA checklist

- [ ] At 390px wide: no sideways scroll on any tab or state. The sub-nav and filter chips swipe, and the active sub-tab is scrolled into view.
- [ ] Customer → Become an Affiliate → submit with a missing field shows an error. Without the agreement box it shows an error. Valid submit shows the Pending card.
- [ ] Pending: there is no way to apply again (UI **and** API 409).
- [ ] Rejected: no dashboard, links or codes reachable (UI **and** API 403).
- [ ] Affiliate: the Copy buttons work on iOS Safari and Android Chrome. The QR scans to the referral link and the PNG downloads. A product link opens that product with the code applied.
- [ ] Earnings: the filters work. Pending + Approved + Paid = Commission earned (reversed rows excluded). Payout method change persists and only allows configured methods.
- [ ] Head: the Team tab shows only their own recruits and there are no rate controls. The recruitment link attributes a new applicant to them.
- [ ] Standard affiliate: no Team tab, and `/api/affiliate/dashboard` returns `team: null`.
- [ ] Rate change in admin: new orders use the new rate and old commission rows are unchanged.
- [ ] Refund, partial refund and chargeback each produce the right reversal or adjustment.

## 10. Questions for Noah (affect copy and data, not layout)

1. **Head affiliate starting rates.** The demo shows 40% new / 25% returning. What is the real structure?
2. **Customer discount** on affiliate codes. The demo shows 10%.
3. The public `/affiliate` page still says **"20-35%"** and shows Bronze/Silver/Gold/Platinum **levels**. Do the levels stay alongside the new 40/15 starting rates, or does that copy change to 40/15?
4. **Hold window** before a commission moves from Pending to Approved (for example 14 days)?
5. **Payout methods** to offer (the demo has Venmo, Cash App, PayPal, Zelle) and the payout schedule (the demo says every two weeks).
6. Can **rejected** applicants re-apply after a while?
7. What should head affiliates see about their recruits: just name, code and numbers (the current design), or contact details too?
