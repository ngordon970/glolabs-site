# Austin: Dec 22 handoff (start here)

This file bundles everything since the last handoff. There are **two jobs**. Do job 1 first, because it is time-sensitive.

| # | Job | Deadline | Size |
|---|---|---|---|
| 1 | **Unlimited BOGO countdown** in the home hero, ending **Friday Dec 25, 11:59 PM Pacific** | Live ASAP, before Friday | Small: one markup block, one script, CSS already in `custom.css` |
| 2 | **Affiliate program changes**: account page + dashboard, instant signup, payout requests, no head affiliates, 40/15 rates | Next | Bigger: front end is done here; backend and admin work is in `DEV-HANDOFF-ACCOUNT-AFFILIATE.md` |

Preview everything locally:

```bash
git pull
python -m http.server 8000
```

Then open `http://localhost:8000/store/` (hero) and `http://localhost:8000/account/` (account and affiliate).

**CSS:** paste the whole `custom.css` into the Lapis Custom CSS box, as before. The cache-bust on every page is now `?v=20261222c`.

---

## Job 1: Unlimited BOGO countdown (ends Fri Dec 25, 11:59 PM PT)

The **unlimited BOGO stays as it is** (pick any two, the cheaper one is free). Nothing changes in the cart, checkout, banner or product pages. This job only adds a real deadline to the hero countdown.

**Where:** the home hero, in both `/` and `/store` (`index.html` and `store/index.html`), between the subtext and the two buttons.

**Markup** (the `svg` is the small check icon, unchanged):

```html
<div class="glo-deal" data-countdown data-end="2026-12-25T23:59:00-08:00" role="group" aria-label="BOGO sale countdown">
  <div class="glo-deal-label"><i aria-hidden="true"></i>Unlimited BOGO ends Friday</div>
  <div class="glo-timer" role="timer">
    <div><b data-d>00</b><small>Days</small></div>
    <div><b data-h>00</b><small>Hours</small></div>
    <div><b data-m>00</b><small>Min</small></div>
    <div><b data-s>00</b><small>Sec</small></div>
  </div>
  <p class="glo-deal-note"><svg…/>Pick any two, the cheaper one is free. No code needed. Ends Friday, Dec 25 at 11:59 PM PT.</p>
</div>
```

**Script** (`<script data-glo="countdown">` at the end of the page):

```js
(function () {
  var roots = document.querySelectorAll('[data-countdown]');
  if (!roots.length) return;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var now = Date.now();
    roots.forEach(function (root) {
      var s = Math.max(0, Math.floor((new Date(root.getAttribute('data-end')) - now) / 1000));
      if (!s) { root.hidden = true; root.style.display = 'none'; return; }
      root.querySelector('[data-d]').textContent = pad(Math.floor(s / 86400));
      root.querySelector('[data-h]').textContent = pad(Math.floor(s % 86400 / 3600));
      root.querySelector('[data-m]').textContent = pad(Math.floor(s % 3600 / 60));
      root.querySelector('[data-s]').textContent = pad(s % 60);
    });
  }
  tick(); setInterval(tick, 1000);
})();
```

**What's different from the countdown you have now:**
- It counts to a **fixed time**, `data-end="2026-12-25T23:59:00-08:00"` (11:59 PM Pacific), instead of resetting every midnight. Every visitor sees the same deadline whatever their time zone.
- There is a new **Days** box, so there are 4 boxes. The existing `.glo-timer` CSS already handles 4 boxes on mobile and desktop.
- The label reads **"Unlimited BOGO ends Friday"** and the note ends with **"Ends Friday, Dec 25 at 11:59 PM PT."**
- **When it hits zero, the whole box hides itself.** The hero then shows: eyebrow, headline, subtext, buttons.

> ⚠️ **The countdown only hides itself. It does not turn the BOGO off.** At 11:59 PM PT Friday, the cart discount, the announcement bar ("Unlimited BOGO"), the hero eyebrow, the product-card stickers, the callouts and the product FAQ are all still live. Someone has to switch those off, or schedule it in Lapis if it supports that. Confirm with Noah what replaces it on Saturday.
>
> **Saturday:** Noah confirmed that **"Buy 2, Get 1 Free" replaces the BOGO**. The full version (cart logic plus all the copy) is already designed and saved in this repo's git history (commit `cb17edf`). Noah will send it as its own handoff before Saturday; it's **not** part of this one.

QA: the countdown shows about 3 days on Dec 22; the numbers tick every second; there is no layout jump on a 390px phone; the box disappears after the deadline. Test that by temporarily setting `data-end` to one minute from now.

---

## Job 2: Affiliate program

**Full spec (backend, admin, API shapes, QA, open questions):** `DEV-HANDOFF-ACCOUNT-AFFILIATE.md`. Here is the short version.

### What Noah wants
1. **Anyone can become an affiliate instantly.** There is no application and no approval. Noah wants as many people holding a code as possible. He'll send people the link and they sign up on their own.
2. **TikTok / Instagram is optional.**
3. **Payouts on request.** In their dashboard, affiliates tap **Request payout** whenever they want. It sends a request to Glo Labs. **We approve it, then send the money.** It is never automatic.
4. **No head affiliates for now.** No Team tab, no recruit links, no differential shown.
5. **Rates for new affiliates: 40% on new customers, 15% on returning customers.**
6. **No public tiers.** The Bronze/Silver/Gold/Platinum levels and "20–35%" are gone. Glo Labs will privately raise a strong affiliate's rate using the per-affiliate override in admin. That stays private.
7. **Commission becomes Available 3 days after the order. Minimum payout is $25.**

### What's built (front end, demo data)
- **`/account`**:
  - One page with **Orders · Profile · Affiliate**. Tabs on mobile, sidebar on desktop.
  - The Affiliate tab:
    - Customer: an invite card, then **Get my affiliate code**. A short form (code, name, phone, optional social, optional payout method, agreement box), then **Create my code**. They land straight on the dashboard with "You're in. CODE is live."
    - Affiliate: the dashboard, with **Overview · Links & codes · Earnings · Resources**.
  - **Payout card** at the top of Overview and Earnings:
    - "Available to withdraw $X" with **Request payout**.
    - The form takes an amount (minimum $25, up to the available balance) and sends to the saved method.
    - The request then shows **Under review** until Glo Labs pays or declines it.
    - One open request at a time.
- **`/affiliate`** (public page):
  - "Apply" buttons now read **Get your code** and point to `/account#affiliate`.
  - Copy updated to: 40% on new customers and 15% on returning, payouts "Anytime", "no application, no waiting", and how payout requests work.
  - **The Levels/Bonuses block is removed.** It's replaced by two cards, 40% and 15%. The "Levels and bonuses" benefit is now "Payouts on request".
- **CSS:** section 21 (the account page) and **section 23** (new: payout card, welcome banner, new pills) of `custom.css`.

Try it: `/account/?as=customer` → Affiliate tab → Get my affiliate code. Then `/account/?as=affiliate#affiliate/earnings` → Request payout.

### What you need to build in Lapis
1. **`POST /api/affiliate/join`:**
   - Creates an **active** affiliate, their discount code and their link in one step.
   - Copies the default rates (40/15) and sends a welcome email.
   - Code is unique, case-insensitive; 409 if it's taken or the customer is already an affiliate.
2. **Server-side guardrails**, since nobody reviews signups any more:
   - **No commission on self-referred orders** (Noah confirmed). Match the affiliate's own account, plus email, phone, address or payment where available. The discount still applies, and the order shows on their dashboard as "No commission".
   - Rate limits, a code blocklist, and admin suspend and rename.
3. **Payout requests:**
   - `POST /api/affiliate/payout-requests` with validation: at least the minimum, no more than available, a payout method saved, one open request at a time.
   - A **new admin queue** with **Mark paid** (enter the reference) and **Decline** (enter a reason; the money returns to Available). Email the affiliate either way, and notify Noah when a request comes in.
4. **Head affiliates:**
   - Hide everything head-related and stop new team assignments.
   - Noah says there are no head affiliates today, so there's nothing to migrate.
5. **Admin settings, not hardcoded:** default rates (40/15), minimum payout ($25), hold window (3 days), payout methods. Retire the automatic tier logic; per-affiliate overrides are how rates go up now.
6. **Keep all existing affiliates exactly as they are.** Same codes, links, rates and history. Already-approved unpaid commissions show as Available.

### Don't ship
- The dashed yellow **Design preview** bar on `/account`, and the `?as=` switcher. Both are demo-only.
- The demo numbers.

---

## Decided (Dec 22)

- Minimum payout: **$25**.
- Hold window: **3 days**.
- Head affiliates: **none exist**. Remove the feature.
- Public tiers: **removed**. Rate bumps are private admin overrides.
- Saturday: **Buy 2, Get 1 Free** replaces the BOGO. That's a separate handoff.
- Self-referral: **blocked**. An affiliate using their own code gets the discount but no commission. Show the order as "No commission" ($0).

## Still open (doesn't block the front end)

1. Customer discount on affiliate codes: is 10% right?
