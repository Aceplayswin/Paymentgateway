# Casypay: UI guide and memory for Claude

The one notes file for this project: design rules, the user's editing and testing style, a log of their edits, and their reusable prompt. Read it before any UI edit. Do not create other notes files.

## Keep this file updated

**After every edit the user asks for, update this file in the same turn, without being asked.**

- Add one row to the log for each edit.
- If the user corrects, rejects or prefers something, update the style lists. If it is a design decision, update the rules, palette or sizes.
- Update the page status when a page changes, and the file table when style files are added, moved or removed.
- If a new request contradicts an old rule, replace the old rule. Do not keep both.
- Record only what the user said or did. Mark a guess as "(guess)".
- If the log passes 40 rows, remove the oldest ones already covered by the lists.
- Never write passwords, keys, customer data or personal details here.

## Rules

1. **Only `FE/` changes.** Never touch `API/`, `demo-store/`, the database, endpoints, request bodies or auth behaviour. If a design needs data the API does not return, say so.
2. **One colour: blue.** No purple, violet, indigo or pink, and no blue-to-purple gradients. See the palette below.
3. **Uniform.** The same kind of card, button or field has the same size, radius and gap everywhere. No text spilling out, no clipped labels, no empty card interiors.
4. **Professional, not AI-looking.** Payment graphics should be detailed and relate to the product (UPI, cards, payouts, settlements).
5. **Match the landing page style** on every page: light background with soft blue glows, white rounded cards, pill buttons.
6. **Light and dark both work.** Light is the default.
7. **Use the space.** No large empty areas on any page or screen size. Avoid grids that leave an empty cell.
8. **Mobile responsive, always.** Every page and every edit must work from 320px up. See "Mobile rules".
9. Commit or push only when asked. A push to `main` that touches `FE/**` deploys to casypay.com.

## Palette

| Use | Light | Dark |
|---|---|---|
| Brand fill: buttons, panels, active items | `#2563eb` | `#2563eb` |
| Button hover | `#1d4ed8` | `#1d4ed8` |
| Coloured heading text | `#2563eb` | `#60a5fa` |
| Page background | `#fafafa` | `#070d19` |
| Main text | `#0f172a` | `#f8fafc` |
| Secondary text | `#475569` | `#94a3b8` to `#a3b1c6` |
| Second chart series | `#93c5fd` bars, `#60a5fa` dashed line | same |
| Deep navy, for payment cards in graphics | `#0f2350` | same |

- Brand fills are solid. Blue-only gradients remain on older pages (KYC, onboarding, SweetAlert); use solid blue when you redesign them.
- Keep these colours, because they carry meaning: green for success or money in, red for failed, amber for pending. The logo keeps its orange. Payment brand logos (UPI, RuPay, Visa, Mastercard, Amex) keep their own colours; do not use brands whose colour is purple, such as PhonePe.
- Charts: tell series apart by light and dark blue, plus a dashed line or slate `#64748b`. Never bring purple back for contrast.

## Where the styles live

| Area | File | Colour variables |
|---|---|---|
| Shared kit for redesigned pages | `FE/src/styles/ui.css` | `--ui-brand`, `--ui-brand-hover`, `--ui-brand-text` |
| Landing | `FE/src/landing/landing.css` | `--brand`, `--brand-hover`, `--brand-text`, `--primary`, `--secondary` |
| Hero iPhone and hero text size | `FE/src/landing/hero-phone.css`, `components/HeroPhone.jsx`; the phone body is `components/IphoneFrame.jsx` | uses `--brand` |
| Two-column section with equal heights (Global coverage, Checkout) | `.coverage-grid`, `.coverage-copy` in `FE/src/landing/world-map.css` | |
| Global coverage map | `FE/src/landing/world-map.css`, `components/WorldMap.jsx`, `worldDots.js` (land dots) | uses `--brand` |
| Payment methods tiles, Checkout section | `FE/src/landing/payments.css`, `components/Methods.jsx`, `Checkout.jsx`, `CheckoutGraphic.jsx`, `PaymentLogo.jsx`, `brandPaths.js` (logo outlines) | uses `--brand` |
| Landing on phones: centred layout | `FE/src/landing/mobile.css` | |
| Security section | `FE/src/landing/security.css`, `components/Security.jsx`, `FE/src/assets/security-card-lock.webp` (3D render, transparent background) | uses `--brand` |
| Decorative QR pattern (Checkout) | `FE/src/utils/qrPattern.js` | |
| Login, sign up | `FE/src/styles/auth.css`, `FE/src/components/auth/AuthSplitLayout.jsx`, `FE/src/assets/auth-phone-cards.webp` (3D render, transparent background) | uses `--ui-*` |
| Dashboard home (admin and merchant) | `FE/src/styles/dashboard-home.css`, `FE/src/pages/Dashboard/Home.jsx`, `DashboardParts.jsx` (cards, panels, empty states), `dashboardFormat.js` (rupee, trends, filling empty months and days), `FE/src/assets/dashboard-cards.webp` (3D render, transparent background) | uses `--ui-*` |
| New requests, KYC requests, All merchants | `FE/src/styles/merchant-pages.css` (on top of `dashboard-home.css`), `FE/src/pages/Merchant/MerchantParts.jsx` (page, table, row buttons: reuse for other list pages), `merchantFormat.js` | uses `--ui-*` |
| Seven Payin pages (Transactions, Summary, Refund Callback, Settlements, Sales Report, Chargebacks & Liens, Complaints) | Same style file as the merchant pages, `FE/src/pages/Payin/PayinParts.jsx` (`PayinListPage`: cards, table, details window for a list page), `payinFormat.js`. `LeadCell`, `ViewButton` and `DetailsDialog` are in `MerchantParts.jsx` | uses `--ui-*` |
| Gateway (`/admin/gateway`) | Same style file as the merchant pages, `FE/src/pages/Gateway/AdminGatewayPage.jsx`; the confirm window is `confirmDeactivateGateway` in `utils/sweetAlert.js` | uses `--ui-*` |
| Sidebar and its movement | `FE/src/styles/sidebar.css`, `FE/src/layout/Sidebar.jsx`, `sidebarMotion.js` (list of cards that glide), `DashboardLayout.jsx` (open and close) | `--ds-*` |
| Top bar, other dashboard pages and shared components | `FE/src/index.css` | `--ds-*`, plus hardcoded hex values |
| Forgot password, legal pages | `FE/src/styles/login.css`, `legal.css` | `--auth-*` |
| Onboarding, KYC, dialogs | `FE/src/styles/onboarding.css`, `kyc.css`, `sweetalert.css` | |

Chart colours are set in JSX: `pages/Dashboard/Home.jsx`, `pages/Payin/Reports.jsx`, `pages/Payin/SalesReport.jsx`, `utils/chartTheme.js`.

To change the brand colour, update `--brand*` and `--ui-brand*`, then search `FE/src` for `2563eb`.

**All CSS is global.** `landing.css` also loads on the dashboard and styles bare `p`, `a`, `h1`, `h2` and `h3`; text sizes for the inner pages are reset right after those rules. Set colour and margin explicitly in new components.

## Text

- One font for the whole project: **Inter**. It is set once, as `--app-font` in `index.css`; `--ui-font` and the landing `--font` point to it. Never name another font in a component.
- Every page except the landing page uses only these sizes, from `index.css`. Do not write new `rem` or `px` text sizes there.

| Variable | Size | Use |
|---|---|---|
| `--fs-2xs` | 11px | small badges |
| `--fs-xs` | 12px | notes, captions, chart labels |
| `--fs-sm` | 13px | labels, table text, small buttons |
| `--fs-base` | 14px | normal text, menu, buttons, fields |
| `--fs-md` | 15px | card titles |
| `--fs-lg` | 18px | section titles |
| `--fs-xl` | 20px | window and small page titles |
| `--fs-2xl` | 24px | main numbers in cards |

- The one larger number is the dashboard home panel (32 to 42px). Form fields stay 16px on phones.
- The landing page keeps its own larger sizes, because it is a marketing page.

## Sizes

- Buttons and inputs: 48px high. Large landing buttons: 54px. Buttons are pills; inputs have a 14px radius.
- Landing headline: 60px at most, two lines on desktop.
- Cards: 20px radius. Page width: 1200px. Header: 72px.
- Landing section headings above a card grid: centred, blue label, one-line title on desktop, description below (680px at most).
- Space between landing sections: set only by `--section-space` in `landing.css` (40px desktop, 36px tablet, 28px phone; the gap is twice that, 80 / 72 / 56px). Every section uses `.section-pad`. Never add extra padding or margin at the start or end of a section.
- Section heading to its cards: 36px, 28px on tablets and phones.
- Button labels stay on one line.
- Dashboard home: 12-column grid, 20px gaps (14px on phones), 20px card radius. Columns follow the width of the content area (container query), because the sidebar can be open or collapsed.
- **No page behind the login has a title row**: no page title, description or Refresh button at the top. The page starts with its first card. Keep `<h1 className="ui-visually-hidden">` for screen readers. Page buttons go inside a card: table bar (`actions` of `DataTable`), chart header (`actions` of `ChartCard`) or card header. A failed load shows a "Try again" button.
- Dashboard list pages: three equal white number cards (on phones the first is full width and the other two share a row), then the table. No blue panel. The first column is the row heading (icon or letter, name, ID) and becomes the centred heading of the card on small screens. Row buttons are 36px pills (40px in cards).
- Number cards must be true. When the API sends only part of the records, the first card shows the real total and the others say "In the latest 100".
- Pages with charts instead of a table: the three number cards, then a wide card beside a smaller one (`.payin-panels`), which reach the bottom of the window on desktop. Their content fills the card.
- Sidebar opens and closes with the panel button at the left of the top bar (the same place as the phone menu button); the choice is remembered. Width is `--sidebar-width`: 272px open, 72px closed. Icons must keep the same position in both, and an open group stays open as icons. The movement uses the browser's View Transitions: never animate the page width itself, because cards and charts then redraw on every step. If a new page has its own kind of card, add its class to `sidebarMotion.js`.
- Top bar 72px. No Admin or Merchant label in the top bar. The account button is a white pill with avatar, name and arrow (avatar only up to 768px). Everything in the top bar (search, buttons, account) has one height, `--topbar-control` in `index.css`: 44px, 40px up to 768px wide. The current page in the sidebar is a solid blue row with white text.
- Never give a form card a fixed height; use a minimum height.
- Login and sign up share one layout route (`AuthSplitLayout` in `App.jsx`) and one card height, `--auth-card-height` (640px) in `auth.css`. If a field is added, raise that value so both cards stay equal.

## Mobile rules

- Nothing may run off the screen. Only tables and code samples may scroll sideways, inside their own box.
- In CSS grids use `minmax(0, 1fr)`, not `1fr` or an implicit column. Wide tables and code push plain columns off the screen.
- Landing page phone alignment lives in `FE/src/landing/mobile.css`, which loads last. Centre new landing cards there.
- Short cards (stats, metrics, tags, contact) sit two per row on phones, not one tall column.
- Form fields use 16px text on phones, so iPhones do not zoom in when a field is tapped.
- Merchant tables turn into cards when the table box is under 900px wide, so Approve and Reject are never hidden by sideways scrolling.
- Search fills the row; Filter and Export share the row below.
- Full desktop menu from 1025px, hamburger menu below that.

## Status

| Page | State |
|---|---|
| Landing hero, login, sign up | Redesigned |
| Landing "Trusted by", Features heading, Global coverage, Payment methods, Checkout (replaced the API section), Security, blue banner, Contact | Redesigned to use the full width |
| Dashboard home (`/dashboard/admin`, `/dashboard/merchant`), sidebar, top bar | Redesigned in the landing style |
| New requests, KYC requests, All merchants (`/merchant/new-request`, `/merchant/kyc-requests`, `/merchant/all`) | Redesigned like the dashboard home |
| The seven Payin pages (`/payin/...`, listed in the file table) | Redesigned like the merchant pages |
| Gateway (`/admin/gateway`) | Redesigned like the merchant pages |
| Rest of landing, other dashboard pages | Blue palette and mobile layout done, desktop layout unchanged |
| Forgot password, OTP, reset password, onboarding, KYC, legal | Old layout, already blue, fits on mobile |

Known issue: the landing contact form does not send anything. It waits 800ms and shows a success message. It needs an API endpoint.

Known issue: the API multiplies the admin chart figures (`ADMIN_REVENUE_SCALE` 2.4 and `ADMIN_VOLUME_SCALE` 3.2 in `API/utils/payinAnalytics.js`), so the admin revenue and volume charts do not match the real totals in the cards. Backend change, needs the user's decision.

Known issue: the top bar search, the Export button on tables and the Filter on Sales Report do nothing yet.

Known issue: the API works out "Avg Ticket" on Payin Summary as the last 30 days of revenue divided by all successful payments ever, so the average is too low. Backend change.

Known issue: the Amount Range filter on payments reads "7,350.50" as 735050 (`parseInrAmount` in `FE/src/utils/filterUtils.js`).

## Editing style

- Works one page or one section at a time, starting from a screenshot. The screenshot shows the exact area to change.
- Writes short instructions, such as "remove this" or "use the empty space". Do exactly that, and leave the rest of the page alone.
- **Empty space is their most frequent complaint.** Check every section for it before handing over. When something is removed, check the gap it leaves and fill it with something useful, in the same edit.
- In the landing hero, fill space with wide text, not oversized text. The headline is two lines, 60px at most on desktop; 84px was "so big". No extra cards or floating labels beside the iPhone.
- Likes payment graphics on login and sign up, as one composed illustration.
- Wants real-looking detail: the phone must look like a real iPhone. Put app and checkout screens inside the shared `IphoneFrame`, not in a plain card.
- Do not split a heading and its description into left and right halves. Keep them together.
- Large gaps between the end of one section and the start of the next are "so much space". Measure them on every landing edit; all must be equal.
- Cards side by side must end at the same height. A short card next to a tall one "is not looking good".
- Wants the whole site mobile responsive, in every edit.
- Wants everything uniform: same card, button and field sizes, same gaps, edges lined up.
- Wants related pages to look like one product. Login and sign up share one layout, and every page follows the landing page style.
- Nothing may jump when switching between related pages. Header, panel, card and title stay in the same place; only the form changes.
- Rejects anything plain or AI-looking. A code sample does not count as a graphic; show real payment logos and checkout screens. Flat boxes with icons are "not looking good at all"; use realistic 3D pictures of real objects (glossy card with metal chip, steel padlock) with proper light and shadow.
- The dashboard home should look premium, like a senior developer built it, in the landing page style: a blue panel with 3D art, one clear main number, then charts. There, a plain grid of equal stat cards is "so generic".
- **The blue panel with 3D art belongs on the dashboard home only.** Do not add it to any other page behind the login; use plain white number cards there. Login, sign up and the landing page keep their own graphics.
- Uses only blue. No purple and no blue-purple gradient.
- Changes the frontend only. The backend and API stay as they are.

## Testing style

- Tests by eye in the browser at http://localhost:5173/ and sends a screenshot of what is wrong.
- Sends screenshots of both the desktop and the phone view, in light mode. Check those first, then dark mode and tablet.
- Looks for: empty space, uneven sizes or gaps, text running out of its card, pages that do not match, graphics that look fake.
- Before handing over, Claude looks at its own screenshot for each of those points and fixes what it finds.
- When the user gives a MY TEST list, report pass or fail for each point.

### Standing tests

The user asked for these to be checked on every future edit. Report pass or fail for each.

1. **Mobile is centred, not "left centric".** On phones (below 600px) headings, icons, text, prices, badges and buttons sit in the middle of their card and of the screen. Only form fields, FAQ questions, table text and check-mark lists stay left-aligned (the list itself is centred as a block).
2. **Section gaps are small and equal.** See `--section-space` under Sizes.
3. **Everything is mobile responsive.** Nothing runs off the screen from 320px up, and no empty side areas or empty grid cells.

## Checks before saying it is done

Dev servers are usually already running: FE on 5173, API on 3000. Do not start a second one or stop the user's.
Node comes from fnm. In PowerShell run `fnm env --shell powershell | Out-String | Invoke-Expression` first.

1. From `FE/`: `npm run build` passes.
2. `npm run lint` gives no new problems. Baseline: 37 errors, 3 warnings.
3. No purple. From the repo root, this must print nothing:
   ```
   grep -rniE "8b5cf6|7c3aed|6d28d9|5b21b6|4f46e5|6366f1|a78bfa|c084fc|ede9fe|139, 92, 246|124, 58, 237" FE/src --include=*.css --include=*.jsx --include=*.js
   ```
4. Look at the page in a browser, light and dark, at 320px, 375px, 768px, 1025px and 1440px or wider. For shared CSS, check every route at 375px and 768px.
5. Test forms with mocked API replies. Do not create real accounts or payments.
6. Update this file (see "Keep this file updated").

## Log

| Date | What the user asked or said | What to remember |
|---|---|---|
| 2026-12-21 | Login looks AI-generated; card sizes and gaps differ | Professional and uniform |
| 2026-12-21 | Login and sign up look different from each other | Related pages share one layout and graphic |
| 2026-12-21 | New login "not good at all"; add payment graphics, match the landing page | Landing page style, rich payment graphics |
| 2026-12-21 | Remove "Enterprise payment infrastructure" and use the empty space | Fill the gap after removing something |
| 2026-12-21 | Make a proper iPhone screen so it looks authentic | Realistic device detail |
| 2026-12-21 | Remove the blue-purple palette, use only blue | Blue only |
| 2026-12-21 | Remove the "UPI · Live" and "T+1 Settlement" labels | No floating labels around graphics |
| 2026-12-21 | "Still it has empty space, use it" beside the iPhone | Check for gaps before handing over |
| 2026-12-21 | Remove the three payment cards beside the iPhone, "not looking good"; use the text to fill the space | Use existing content before adding new elements |
| 2026-12-21 | Track my editing and testing style | Record it as it shows up |
| 2026-12-21 | Keep CLAUDE.md and memory.md in one file, updated after every edit | This is the only notes file; do not create others |
| 2026-12-21 | Hero headline is "so big", keep it professional | Fill space with width and spacing, not huge type |
| 2026-12-21 | "Trusted by" section has too much empty space; always watch space and uniformity; make the whole site mobile responsive | Space, uniformity and mobile are checked on every edit |
| 2026-12-21 | Contact cards "not looking good" (short info card beside a tall form) | Neighbouring cards share one height; one card per item, same gap |
| 2026-12-21 | "Everything your payment operations team needs" heading (title left, text right) "is not looking good" | Centred heading like the other sections |
| 2026-12-21 | Global coverage: "same height card and component with better graphics" | Real dotted world map with payment routes, both sides one height; map labels never overlap |
| 2026-12-21 | Fix squeezed banner buttons and narrow Analytics stat cards | Banner centred, buttons in one row; Analytics was removed later |
| 2026-12-21 | Payment methods has too much empty space and weak graphics; remove the API section and put better graphics there | Logo tiles that fill the card; Checkout illustration instead of a code sample. The header link "Developers" became "Checkout" |
| 2026-12-21 | Put the Checkout screen inside the iPhone, with better UI | Same iPhone body as the hero; the payment steps run beside it |
| 2026-12-21 | Security section: the cards do not match and the UI is not good | Eight equal cards with icon, title and one line; payment graphic panel the same height |
| 2026-12-21 | Remove the landing Analytics section | Close the gap it leaves; never leave two paddings between sections with the same background |
| 2026-12-21 | Remove the landing Industries section | Security now leads straight into Testimonials |
| 2026-12-21 | Security panel: "use real looking graphics", be creative | 3D rendered payment card and steel padlock instead of flat boxes and check marks |
| 2026-12-21 | "So much space" between the end of a section and the start of the next; keep it in mind for next changes; everything mobile responsive | Gaps halved (160px to 80px) and made equal through `--section-space` |
| 2026-12-21 | "For mobile version everything is feel like left centric"; add it as my test for future changes | Phone layout centred across the landing page; saved under Standing tests |
| 2026-12-21 | Login and sign up "have old kind of graphic and layout than the landing page"; read my test and change it with better UI | When the landing style moves on, update login and sign up too. Blue panel with a 3D phone, cards and coins, same height as the form card; panel stays visible on tablet and phone |
| 2026-12-21 | "Why the login and register section jumping? fix it" | Same card height and top position on both pages, one shared layout; Email and Phone sit side by side on sign up (stacked on phones) |
| 2026-12-21 | Admin dashboard "is so generic"; change the whole page to the landing style, premium, as if a senior developer with 15+ years built it | Blue revenue panel with 3D cards, list of work to do, four number cards, charts with designed empty states instead of blank boxes, no fake trends such as "+150000%". The merchant dashboard, sidebar and top bar got the same style |
| 2026-12-21 | Fix the non-stop pending merchants API calls on admin pages; "don't change anything in API, do in FE only" | Listeners of `paygate-notifications-changed` in `AdminNotificationContext.jsx` only re-read stored notifications, never call `refresh`; the event is sent only when something changed |
| 2026-12-21 | Top bar: "keep all the component in same height" | Search, badge, round buttons and avatar share one height and one gap |
| 2026-12-21 | `/merchant/kyc-requests` "has some routing issues" (address changed, page did not) | Fixed a re-render loop in `TableToolbar`. Default list props must be one shared constant, never `= []`. KYC links with an email now open the right merchant |
| 2026-12-21 | New requests, KYC requests and All merchants: "UI design like dashboard/admin", with my test and editing style | One shared page layout; rows become cards on small screens; a failed load shows "Could not load", never 0. "Last Login" and "Requested At" left All merchants because the API does not send them |
| 2026-12-21 | Blue panels with 3D pictures on the three merchant pages: "dont add this thing, only keep it in dashboard", "I dont need this on other places" | Blue 3D panel on the dashboard home only; its number became a white card |
| 2026-12-21 | Change the font family and text size of the project to an "ideal dashboard type"; it looked "a little bit bigger" | Inter everywhere, one scale of eight sizes, page titles 24px, normal text 14px. Prefer compact text on dashboard pages |
| 2026-12-21 | Remove the Admin label, the Refresh button and "Platform overview" with its date; make the top "more professional" | Dashboard home starts with the content; the account button shows the name. No labels or buttons that do not help the work |
| 2026-12-21 | Sidebar "is jumping" when it opens and closes; make it smooth with better UI | Icons never move, each card glides to its new place, icon names appear on hover, submenus slide; phone menu is a drawer with a close button |
| 2026-12-21 | Page title, description and Refresh on New requests: "remove this kind of thing in every page" | Removed from all pages behind the login; useful buttons moved into the cards |
| 2026-12-21 | The seven Payin pages: "use the same UI" as New Request, KYC Requests and All Merchants, no 3D blue panel, "it is only for dashboard" | One shared list page; new list pages must reuse it. Summary and Sales Report have number cards and two cards that fill the window |
| 2026-12-21 | Gateway page: "change this page as you change other page" | Three number cards, then a wide gateway card beside a setup check. Details are rows with icons, not big boxes with little in them. Browser pop-ups become the site's own confirm window |
| 2026-12-21 | Update `.gitignore` | `API/uploads/` (KYC documents) is ignored. 22 older KYC images are still in Git; the next deploy after untracking them also deletes them on the server, so back them up there first |

## Prompt for UI changes

Copy the block, fill in the parts in [brackets] and paste it to Claude. Attach a screenshot if you can.

```
Read CLAUDE.md in the project root first and follow it.

PAGE: [page name or URL, for example http://localhost:5173/otp]

MY INSTRUCTION:
[What you want changed, added or removed. One point per line.]

MY TEST:
[What must be true when it is done. For example:
- The page matches the login page
- All cards are the same size with the same gap
- No empty space is left
- It works on mobile and in dark mode]

Rules:
- Change the frontend (FE folder) only. Do not change the backend or the API.
- Use only the blue palette from CLAUDE.md. No purple and no blue-purple gradient.
- Keep cards, buttons, fields and gaps uniform with the rest of the project.
- If you remove something, use the space it leaves.
- Keep everything that works now: forms, links, login, validation.
- Change only what I asked for. If you notice another problem, tell me instead of fixing it.

Before you say it is done:
- Run the checks in CLAUDE.md.
- Check the Standing tests in CLAUDE.md and each point in MY TEST, and tell me pass or fail for each one.
- Look at the page in light and dark mode, on mobile and desktop.
- Update CLAUDE.md with this edit and anything new about my style.
- Do not commit or push unless I ask.
```

### Filled-in example

```
PAGE: http://localhost:5173/forgot-password

MY INSTRUCTION:
- Make it look like the login page
- Use the same payment graphic on the left

MY TEST:
- The button and input are the same size as on the login page
- An invalid email shows an error under the field
- It looks right on a phone and in dark mode
```
