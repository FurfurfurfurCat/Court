# 🎾 Court Availability

A single-page tool that checks open tennis court times across venues in
northern Sydney, in one view, with a 16-day weather outlook.

The thing it does that the booking sites don't: **find contiguous blocks**. Ask
for 90 minutes and it only shows starts where the next three 30-minute slots
are all free, across every court at every venue, filtered to the time window
you actually play in.

- Pick a date and a range of days (up to 2 weeks)
- Filter by slot length (30 / 60 / 90 / 120 min) and a from–to window
- Times open the booking page. Council courts require choosing the date and time again.
- Weather per day, so you can skip the wet ones
- Venue address, phone, email, rates and a maps link on every card

Select venues and choose **Save selection** to recall them with **★ Favourites**.
Search results and counts exclude mini courts, clubhouses, club rooms,
pavilions and shelters when identified by the booking system.
**Today** and **Tomorrow** select one day. **Weekend** selects the upcoming
Saturday and Sunday, or just Sunday when used on Sunday. **Check Availability**
refreshes the selected dates. Adjust From, To or Duration to filter the current
results instantly, then use **Filter Results** to jump to them. Open **Rates &
contact** on a result for the casual hire details. Confirm prices when booking.

## Venues

Ten venues are checked directly, seven use Court Capture, and Galuwa and Chatswood have optional automatic filtering.

| Venue | Source | How |
|---|---|---|
| Allan Small, Tyron, Roseville, Loyal Henry, Elizabeth, Richmond Park, St Ives Village Green | Ku-ring-gai Council (Bookable) | Automatic |
| Beecroft, Cowells Lane, Lane Cove West | tennisbcs.com.au | Automatic |
| Marsfield, GPA, Ryde, Artarmon, Vince Barclay, Midson, Pennant Hills | tennisvenues.com.au | Automatic browser-assisted capture — see below |
| Galuwa Lane Cove | Mindbody | Live tennis calendar with optional automatic filtering |
| Chatswood Tennis Club | ClubSpark | Official schedule and start-time checks with optional automatic filtering |

## Chatswood Tennis Club

Choose 30, 60 or 90 minutes. Pick a date on the result card and use
**Open full schedule** to see that day on ClubSpark. Choose a time and
press **Check** to ask the club for a synthetic grass court in a new tab.
The time selector lists possible searches. Only confirmed matches count in totals.

For automatic filtering, install [Chatswood Capture](https://furfurfurfurcat.github.io/Court/chatswood-capture.user.js)
with Userscripts in Safari or Tampermonkey in desktop Chrome. Allow it on
Court Search and approve access to play.tennis.com.au, then reload the page.
The helper requests the public timetable for the selected dates in one go.
It excludes table tennis and sends only court details and open intervals back
to Court Search. Confirm availability and complete your booking with ClubSpark.
The club's published holiday closure applies from 25 Dec 2026 through 1 Jan 2027.

## Galuwa Lane Cove

Select Galuwa and press **Check Availability**. The official Mindbody calendar
opens inside the result for your chosen duration. Choose the date on that
calendar to view times and book. Bookings open seven days ahead.

For automatic date and time filtering, install [Galuwa Capture](https://furfurfurfurcat.github.io/Court/galuwa-capture.user.js)
using Userscripts in Safari or Tampermonkey in desktop Chrome. Allow the
extension on `go.mindbodyonline.com` and run the search again. This separate
helper reads visible start times for the first available court. Changing the
duration loads the matching tennis service. From and To filter those starts
locally. Selecting a time and confirming a booking happen in Mindbody.

Ku-ring-gai searches use the public council calendar directly. Each search
loads the selected date range once per venue, including date-specific daylight
hours, booking lead times, maintenance and other bookings.

## Tennis Venues

Marsfield, GPA, Ryde, Artarmon, Vince Barclay, Midson and Pennant Hills are on
tennisvenues.com.au, which does not permit other sites to read its
availability — its `robots.txt` disallows the data endpoint and an AWS WAF
challenge enforces it. **This app does not try to get around that.**

They still appear in the list with their address, phone, email, rates and a
maps link. The Court Capture userscript reads only the visible booking links on the
official page opened in your own browser; it does not copy cookies or make
hidden requests.

## Use it

Open the published page. Only the seven Tennis Venues locations require setup.
On iPhone use Safari’s Share menu and Add to Home Screen for a shortcut.
Keep the shortcut in Safari so the extension can run.

For local use, `start.command` (macOS: double-click) serves the folder at
<http://localhost:8777/index.html> and opens it.

Prefer the served URL over opening `index.html` off disk — Safari
extensions and some browser features don't work on `file://` pages.

### Automatic capture on iPhone or iPad

Chrome on a phone cannot install the extension required for capture. Open Court
Search in Safari, then:

1. Install the free [Userscripts Safari extension](https://apps.apple.com/au/app/userscripts/id1463298887).
2. Enable it under **Settings → Apps → Safari → Extensions**.
3. Open `court-capture.user.js` in Safari, open the Userscripts extension
   menu, and approve the installation.
4. Allow Userscripts on `tennisvenues.com.au`, then sign in to Tennis Venues
   once in Safari.
5. In Court Search, select a Tennis Venues location and press **Check
   Availability**. The capture starts automatically.

Safari opens the official selected-date page, the userscript reads the visible
times, then returns to Court Search in the same tab. No copying, dragging,
password access or cookie access is used.

### Automatic capture in Chrome on a computer

1. Install [Tampermonkey from the Chrome Web Store](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo).
2. Open **Chrome → Extensions → Manage Extensions → Tampermonkey →
   Details**, then turn on **Allow User Scripts**.
3. Open `court-capture.user.js`, then select **Install** in Tampermonkey.
4. Allow Tampermonkey on `tennisvenues.com.au`, then sign in there once.
5. Return to Court Search in Chrome and press **Check Availability**.

The same Court Capture userscript works in Chrome on Mac and Windows. Keep the
browser open while the selected venue and date pages are processed.

### Capture selected venues and days

Install or update to `court-capture.user.js` version 1.1, then select the Tennis
Venues locations, starting date and Days filter. Every time **Check
Availability** is pressed, Court Search refreshes all selected Tennis Venues
pages first and then displays the results. Court Search processes those
venue/date pages one at a time in the same browser tab, with a short delay
between pages. Slot length and From/To filters are applied after capture.
**Stop capture** displays partial results. **Retry capture** visits just the
missed venue and date and keeps the original search range. Mobile Chrome
shows direct links to the official times for these venues.

## Fork it

The three tennisbcs.com.au venues require a proxy for their booking forms.
Ku-ring-gai searches work without a proxy.

1. **Deploy the Worker.** Cloudflare dashboard → Workers & Pages → Create →
   Worker. Paste `court-proxy-worker.js`, Deploy.
2. **Lock it down.** In that file, edit `ALLOWED_ORIGINS` to your own GitHub
   Pages origin. Skipping this leaves anyone who finds the URL able to proxy
   through your Cloudflare account.
3. **Point the page at it.** In `index.html`, set:
   ```js
   const PROXY = "https://court-proxy.<you>.workers.dev/?url=";
   ```
4. **Publish.** Repo → Settings → Pages → deploy from branch. Then set
   `ALLOWED_ORIGINS` to that Pages origin.

To change the venue list, edit `VENUES` (tennisvenues slugs), `KRG` (Bookable
venue ids), `BCS` (hostnames) and `DETAILS` (address / phone / email / map)
near the top of the script.

### Worker limits

The Worker allowlists which hosts it will forward to, checks `Origin`, and
applies in-memory burst limits (300 req/min per IP, 3000 global).

Be clear-eyed about what the `Origin` check buys you: browsers can't forge
that header, so it stops someone embedding your Worker in their own site. A
script can just omit it, so it is **not** security. The destination allowlist
is the real containment — the Worker can only ever talk to three domains.

The rate limits live in isolate memory, and Workers recycle isolates freely,
so treat them as free burst protection rather than a quota. For an actual
quota, add a Cloudflare Rate Limiting rule (Security → WAF → Rate limiting
rules), e.g. 600 requests per minute per IP on the Worker's route.

## How it works

Single HTML file, no build step, no dependencies, no framework.

| Source | Access |
|---|---|
| Ku-ring-gai (Bookable/Attekus) | Direct public venue calendar with daily hours, booking lead times and closures. Roseville excludes the pavilion and shows the council’s current Court 6 maintenance dates. |
| tennisbcs.com.au | ASP.NET pages via Worker; POST-driven date and pagination, scraped |
| tennisvenues.com.au | Captured from the visible official page in the user's signed-in browser session |
| Open-Meteo | Called directly from the browser; free, no key, CORS-friendly |

**Every automatic check refetches.** Pressing *Check Availability* goes back to
the network for Ku-ring-gai and BCS venues and starts a fresh browser capture for
the selected Tennis Venues locations. Court availability changes minute to
minute, so a cached answer for a fresh check would be wrong. Captured pages stay
in the current tab’s session storage. Automatic results and council opening
hours are reused within a single search. Up to five venue/date checks run at
a time. Venues, favourites and filters persist in `localStorage`.

The Tennis Venues locations are never fetched by the app. With no imported
capture their cards stay as official links; with a capture they show the saved
visible times and direct booking links.

A venue that fails to load is never shown as "0 slots" or hidden by *Hide
venues with no slots* — "we couldn't read it" and "there's nothing available"
are different answers and the UI keeps them distinct.

## Files

| File | |
|---|---|
| `index.html` | The whole app |
| `court-proxy-worker.js` | Cloudflare Worker CORS proxy — deploy your own |
| `start.command` | Serves the folder locally on port 8777 (macOS) |

## Limitations

- Availability is only as fresh as the moment you check; nothing is pushed
- Tennis Venues results require the Court Capture userscript and an active signed-in
  session; each check refreshes the selected venue and date pages
- BCS venues are scraped from HTML, so a redesign there will break them
- Sydney daylight-saving offsets are computed, not looked up — correct under
  current rules, would need updating if those change
- Weather is a single forecast point for northern Sydney, not per venue
