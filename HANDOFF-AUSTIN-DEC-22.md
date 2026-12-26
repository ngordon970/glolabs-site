# Austin: Dec 22 handoff (start here)

This file bundles the affiliate work since the last handoff. The unlimited BOGO and its countdown are gone: the site runs **Buy 2, Get 1 Free** (see `CHANGES-FOR-AUSTIN.md`).

| # | Job | Deadline | Size |
|---|---|---|---|
| 1 | **Affiliate program changes**: account page + dashboard, instant signup, payout requests, no head affiliates, 40/15 rates | Next | Bigger: front end is done here; backend and admin work is in `DEV-HANDOFF-ACCOUNT-AFFILIATE.md` |

Preview everything locally:

```bash
git pull
python -m http.server 8000
```

Then open `http://localhost:8000/account/` (account and affiliate).

**CSS:** paste the whole `custom.css` into the Lapis Custom CSS box, as before. 

---

## Affiliate program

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
- Buy 2, Get 1 Free is the live promotion again (not part of this affiliate job).
- Self-referral: **blocked**. An affiliate using their own code gets the discount but no commission. Show the order as "No commission" ($0).

## Still open (doesn't block the front end)

1. Customer discount on affiliate codes: is 10% right?
