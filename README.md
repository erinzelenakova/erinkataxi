# Erinka Taxi & Erinka Transport

Official website of **Erinka Taxi**, a pre-booked taxi service in Košice and surrounding areas.

**Erinka Transport** offers furniture and appliance delivery, transport of bulky items, help with moving and towing of customers' trailers. The service covers Košice and the surrounding area, with longer trips within Slovakia by arrangement.

Primary website: **https://www.erinkataxi.sk/**  
Additional domains: **https://www.taxierinka.sk/** and **https://www.erinkataxi.eu/**

## Website structure

The project is intentionally lightweight and static. It uses HTML5, embedded CSS and vanilla JavaScript and is suitable for GitHub Pages hosting.

```text
/
├── index.html              # Erinka Taxi – Slovak
├── availability.js         # Shared SK/EN availability renderer + Google Calendar availability
├── booking-check.js        # Non-binding SMS ride request + availability conflict pre-check
├── status.js               # Live driver status renderer
├── reviews.js              # Customer reviews data and renderer
├── cennik.pdf              # Slovak downloadable price list
├── Prepravny_poriadok_ErinkaTAXI_revizia_k_datumu_20260828.pdf
├── IMG_8532.jpeg           # Original profile photo / fallback
├── IMG_8532-800.webp       # Optimized profile photo for smaller screens
├── IMG_8532-1200.webp      # Optimized profile photo for larger screens
├── services.css            # Shared Taxi / Transport navigation
├── taxi-nav.webp           # Taxi navigation photo
├── transport-nav.webp      # Transport navigation photo
├── erinka-taxi.vcf         # Shared SK/EN Taxi contact card
├── erinka-taxi-logo.png    # Erinka Taxi branding
├── stahovanie/
│   ├── index.html          # Erinka Transport – Slovak
│   ├── transport.css       # Shared SK/EN Transport layout
│   ├── transport.js        # Calendar check, SMS and email enquiries
│   ├── transport.webp      # Illustrative trailer photo
│   ├── Erinka-Prepravny-poriadok.pdf
│   ├── Erinka-Cenove-podmienky.pdf
│   ├── Erinka-Prepravny-list.pdf
│   └── Erinka-Supis-zasielky.pdf
├── sitemap.xml
├── robots.txt
├── CNAME
├── README.md
└── en/
    ├── index.html          # Erinka Taxi – English
    ├── moving/
    │   └── index.html      # Erinka Transport – English
    └── cennik-en.pdf       # English downloadable price list
```

## Page layout

### Service selection

Erinka Taxi remains the default landing page. Each service has a Slovak and an English page.

| Service | Slovak | English |
| --- | --- | --- |
| Erinka Taxi | [`/`](index.html) | [`/en/`](en/index.html) |
| Erinka Transport | [`/stahovanie/`](stahovanie/index.html) | [`/en/moving/`](en/moving/index.html) |

The two photos appear directly below the header. Each photo and its caption form one keyboard-accessible link. Choosing another service preserves the language. Switching languages keeps the visitor on the same service.

The current link uses `aria-current="page"` and a full-colour photo. Only the other photo is muted. Both captions stay fully visible. Hover, keyboard focus and press restore the original colours.

### Erinka Taxi

Both language versions follow the same general structure:

1. Header and language switch with photo navigation directly below
2. Ride / airport-transfer reservation
3. Standard operating hours
4. Live driver / booking status
5. Contact details
6. Dynamic availability exceptions and booked time slots
7. Booking instructions + services included in the ride
8. Payment methods
9. Advance-booking notice
10. About Erinka Taxi
11. Driver profile
12. Customer reviews
13. Main price cards
14. Expandable full price list
15. Target customer groups
16. Legal information and downloadable documents
17. Footer
18. Sticky Call / SMS contact bar
19. Quick SMS ride-request panel with availability pre-check

The booking area is deliberately compact: standard operating hours are shown only in the dedicated booking-hours box, while the two-column booking box contains **How to book** and **Included in the ride**. Payment methods are displayed below both columns.

### Erinka Transport

The Transport pages share a layout and enquiry form in both languages.

1. Header, language switch and two-line introduction
2. Taxi / Transport photo navigation
3. Furniture delivery, bulky items and moving assistance
4. Direct links to request a quote or call the driver
5. Pricing, trailer transport and the rental van option
6. Expandable details about packing, carrying and towing a customer's trailer
7. Terms, pricing and printable consignment forms
8. Transport enquiry with calendar check, message preview and SMS / email actions
9. Business details, contact information and build identifier

The Slovak header reads *Šetrná preprava • Pomoc pri sťahovaní* and *V Košiciach a okolí za vopred dohodnutú cenu*. The service description covers longer trips within Slovakia.

## Responsive layout

### Erinka Taxi

The page uses a mobile-friendly single-column width (`max-width: 600px`). At smaller viewport widths:

- contact details stack vertically,
- booking/service columns stack vertically,
- legal-information columns stack vertically,
- reservation notices adapt to the available width,
- live status remains compact and clearly visible,
- short-term calendar availability remains compact and readable,
- the sticky Call / SMS bar remains available at the bottom of the screen,
- the quick SMS request panel opens as a compact mobile-friendly overlay,
- passenger counts use select controls instead of numeric text inputs, avoiding unnecessary mobile keyboards,
- booking fields use mobile-safe input sizing to prevent iOS focus zoom and horizontal scrolling.

### Service navigation and Transport layout

The service selector uses two equal columns up to 600 px wide in total. The inactive photo uses 65% greyscale, 92% brightness and 84% opacity. The 200 ms colour transition respects reduced-motion preferences.

Transport uses a 700 px maximum width for its main content and footer. Balanced headings, paragraph spacing and non-breaking spaces keep short Slovak prepositions with the following word. Automatic hyphenation is disabled in headings and paragraphs.

## Live driver status

The website displays the current Erinka Taxi operating status using `status.js`.

Four states are supported:

- `available` — **Available – accepting rides**
- `driving` — **Driving – please text me**
- `booking` — **Accepting bookings**
- `offline` — **Offline**

The Slovak and English labels are selected automatically according to the page language.

The `driving` state is intended for periods when the driver is actively driving or handling scheduled rides and may not be able to answer phone calls. Customers are advised to use SMS instead.

The public status is retrieved from the Erinka Taxi Cloudflare Worker and periodically refreshed by the website without requiring a page reload.

The status backend uses Cloudflare Workers and KV storage. Status changes are performed through protected administrative endpoints and are not exposed through the public website interface.

A scheduled Cloudflare Cron Trigger provides automatic nightly offline handling. During the configured night period the public status is forced to `offline`, preventing an outdated active status from remaining visible overnight.

Legacy `online` and `busy` status values remain supported by the backend for compatibility.

## Availability system

Taxi availability uses three sources. Transport checks only the first one.

- **short-term busy availability** — loaded automatically from the main Google Calendar,
- **private extra availability** — loaded from a separate Google Calendar and used only by the booking checker,
- **long-term availability** — maintained manually in `availability.js` for holidays and longer closures.

This means ordinary booked rides no longer have to be entered manually into the website.

### Google Calendar integration

The short-term availability flow is:

```text
Google Calendar
      ↓
Google Calendar API / FreeBusy
      ↓
Cloudflare Worker
      ↓
/availability endpoint
      ↓
availability.js
      ↓
Slovak + English website
```

The website currently requests:

```text
/availability?days=31
```

so short-term busy periods are loaded for the upcoming **31 days**.

The calendar remains the operational source of truth for ordinary bookings. A ride entered into the Erinka Taxi Google Calendar automatically becomes visible on the website as an occupied time slot.

The website receives only the time intervals needed for availability decisions. Event names, passenger details, route information, notes and other private calendar content are not rendered on the public website.

A second private calendar can provide `extraAvailable` intervals. Those intervals are used only by `booking-check.js` and are intentionally not rendered in the public availability list.

### Calendar backend

The calendar integration uses:

- Google Calendar API,
- a dedicated Google Cloud service account,
- Cloudflare Worker server-side authentication,
- Cloudflare environment variables / secrets,
- the Google Calendar `freeBusy` data model.

Credentials and private keys are stored outside the public repository and must never be committed to GitHub.


### Extra-availability calendar

Exceptional availability outside the usual public schedule is managed through a second private Google Calendar, for example `Erinka Taxi – Extra availability`.

The Worker uses Google Calendar FreeBusy for both calendars:

- main Erinka Taxi calendar `busy` intervals → `busy[]`,
- extra-availability calendar `busy` intervals → `extraAvailable[]`.

The second calendar is deliberately interpreted in reverse: an event there opens a private one-off availability window for the booking checker.

The `/availability` endpoint is expected to return:

```json
{
  "busy": [],
  "extraAvailable": []
}
```

`availability.js` publicly renders only `busy[]`. `extraAvailable[]` remains invisible as a timetable and is used only by `booking-check.js`.


### Short-term rendering

`availability.js`:

- fetches busy intervals from the Cloudflare Worker,
- converts them to the `Europe/Bratislava` timezone,
- groups multiple occupied slots by date,
- detects full-day blocks,
- renders localized Slovak or English labels,
- displays compact rows using separate date / lock / time columns,
- shows a visible fallback message if booked time slots cannot be loaded.

Example:

```text
09. 09. 2026     🔒     08:00–09:00
11. 09. 2026     🔒     07:45–08:00
12. 09. 2026     🔒     celý deň
```

If more than one booking exists on the same date, the time slots are displayed on one line:

```text
11. 09. 2026     🔒     05:20–06:00 · 07:45–08:30 · 16:30–17:15
```

### Long-term availability

Longer closures, holidays and similar exceptions remain intentionally manual.

They are configured in the `longTerm` array in `availability.js`.

Example:

```js
longTerm: [
    {
        date: "24. 09. – 11. 10. 2026",
        time: "",
        icon: "🌴",

        startDate: "2026-09-24",
        endDate: "2026-10-11",

        text_sk: "V tomto termíne budem na dovolenke.",
        text_en: "I will be on holiday during this period.",

        nextAvailableDate: "12. 10. 2026",
        nextAvailableTime: "04:00"
    }
]
```

`endDate` is used to automatically stop rendering an expired long-term notice after the configured period ends.

`nextAvailableDate` and `nextAvailableTime` can optionally show customers when new bookings resume.

### Availability switch

The availability notice can still be disabled globally without deleting stored long-term entries:

```js
const availabilityData = {
    enabled: false,
    // ...
};
```

### Transport calendar check

Both Transport pages load `availability.js` for the shared `AVAILABILITY_API` endpoint. The separate `stahovanie/transport.js` script checks the full period from the requested start through the estimated end, including loading and unloading.

| Result | Calendar check | Customer action |
| --- | --- | --- |
| `clear` | No overlap with a main-calendar `busy` interval | Request confirmation of the time, vehicle and price |
| `busy` | An existing booking overlaps the requested period | Change the time or ask for an alternative |
| `manual` | The end exceeds the 31-day window, the response is invalid or the request fails or times out after nine seconds | Ask the driver to check availability personally |

A booking ending exactly when the job starts, or starting exactly when it ends, does not overlap. The driver allows for preparation and travel when reserving the agreed job.

Taxi status, usual ride hours, `extraAvailable` and manual `longTerm` closures do not control Transport. To block a holiday or break for both services, mark it as busy in the main Google Calendar.

## Quick SMS ride request

`booking-check.js` provides a lightweight ride-request workflow without turning the website into a full booking system.

The customer can enter:

- date and time,
- pickup location,
- destination,
- total number of passengers and how many of them are children (maximum 4 passengers in total),
- per-child seating / restraint requirement,
- larger luggage,
- pet,
- optional flight number.

Pickup and destination are required. The customer selects the **total number of passengers (1–4)** and then specifies **how many of them are children (0–total passengers)**. The child count can never exceed the total passenger count. Child-only pre-booked rides can also be represented. For every child, the customer selects the required equipment separately.

The selected ride time is always interpreted in the `Europe/Bratislava` timezone, independent of the timezone configured on the customer's device.

### Availability conflict pre-check

Before opening the SMS application, the website checks the requested time against:

- the usual weekday ride times (`03:00–08:00` and `16:00–22:00`),
- short-term busy intervals from the main Google Calendar,
- private extra-availability intervals from the second Google Calendar,
- manually configured long-term closures,
- the weekend rule (`by prior arrangement`).

The request is checked using an approximate time window:

```text
requested time - 15 minutes
requested time + 30 minutes
```

The result can be:

- **time can currently be requested** — inside usual weekday hours or inside an extra-availability interval,
- **possible time conflict / blocked period**,
- **outside usual ride times** — request can still be sent for individual confirmation,
- **weekend / by prior arrangement**,
- **availability could not be verified**.

The check is advisory only. It never blocks the customer from sending the SMS.

### Non-binding booking workflow

Sending the generated SMS is only a **non-binding ride request**.

The booking workflow is:

```text
Customer sends a ride request
      ↓
Driver checks route and real availability
      ↓
Driver confirms availability and proposes the price
      ↓
Customer confirms the offer
      ↓
Booking is confirmed
```

A request is therefore not considered a confirmed reservation until availability and price have been agreed by both sides.

The generated SMS starts with the universal marker `[ERINKA TAXI / REQUEST]` and includes a status flag so website-generated requests are easy to recognize and search in the messaging app.

## Transport enquiry by SMS or email

The Transport form handles goods and moving requests separately from the Taxi passenger form. Both languages use `stahovanie/transport.js`.

### Service and vehicle selection

- Choose delivery after purchase, moving, bulky items or towing a customer's trailer.
- Choose a car with trailer, a customer's braked or unbraked trailer, a rental van or help selecting the vehicle.
- Selecting towing restricts the vehicle choices to the customer's own trailer and requires the loaded trailer weight.
- Select help with loading, unloading, carrying and packing independently. Moving requests can also include a separate cleaning quote.

### Route and timing

Pickup, destination and a description of the load are required. The customer selects the start date and time and estimates the total duration from 1 to 12 hours. The default is two hours. Additional notes are optional.

The form interprets dates in `Europe/Bratislava` and rejects past times, nonexistent times and ambiguous times during daylight-saving changes. Editing the form clears the previous result and message links so an earlier calendar response cannot overwrite a newer request.

### Message preview and confirmation

After the calendar check, the customer can review the message and open it in the SMS or email application. The first line identifies the service and language.

- Slovak — `ERINKA TRANSPORT – DOPYT`
- English — `ERINKA TRANSPORT – REQUEST`

The draft includes the route, load, vehicle, time, duration and selected help. A conflict changes the closing request to ask for an alternative time. The customer sends the message from their own application. The driver confirms the vehicle, timing and price directly and records the agreed job in the shared calendar.

## Customer reviews

Selected customer reviews are maintained separately in `reviews.js`.

The review data is rendered dynamically on the website, keeping review content separate from the main HTML structure and making future updates easier.

## Pricing model

### Erinka Taxi

Erinka Taxi uses **pre-agreed pricing** and does not use a taximeter.

The published price list uses a flexible model:

- minimum fare within Košice starts from **€5**,
- short city rides start from **€5**,
- normal city rides are shown as an indicative range,
- longer cross-city rides are shown as an indicative range,
- rides outside Košice are priced individually according to route and date,
- airport transfers have published starting prices,
- special requirements and additional services may be priced individually.

Published prices are indicative. The final price is determined according to the exact pickup location, destination, route, distance, time and any special requirements.

The final price is communicated to the customer before the ride and the ride takes place only after the price has been accepted.

Fixed surcharge zones are no longer used in the public price presentation.

### Erinka Transport

The driver quotes each job individually based on the route, load dimensions and weight, estimated duration and requested help. Standard transport uses a car and trailer. A rental van with a gross vehicle weight of up to 3.5 t is quoted separately, including the cost of hire.

The customer agrees to the total price before the job. Additional work and any price changes require prior agreement. Cleaning after a move is quoted separately.

## Price lists and transport regulations

### Erinka Taxi

The website provides downloadable documents for customers:

- Slovak price list — `cennik.pdf`
- English price list — `en/cennik-en.pdf`
- Erinka Taxi transport regulations — `Prepravny_poriadok_ErinkaTAXI_revizia_k_datumu_20260828.pdf`

The HTML price presentation and downloadable price lists are maintained together so that published pricing information remains consistent.

The current revised price-list model is valid from **10 September 2026**.

### Erinka Transport

Both language versions link to four printable A4 documents in Slovak.

| Document | Pages | Purpose |
| --- | ---: | --- |
| [Prepravný a reklamačný poriadok](stahovanie/Erinka-Prepravny-poriadok.pdf) | 3 | Terms of carriage and complaints procedure |
| [Cenové podmienky](stahovanie/Erinka-Cenove-podmienky.pdf) | 1 | Pricing and agreed additional services |
| [Prepravný list](stahovanie/Erinka-Prepravny-list.pdf) | 1 | Consignment details for an individual job |
| [Súpis zásielky](stahovanie/Erinka-Supis-zasielky.pdf) | 1 | Additional inventory sheet attached to the consignment note |

For larger moves, use as many inventory sheets as needed to record boxes and individual items. Only blank forms belong in the public repository.

## Payments

Supported payment methods shown on the website:

- payment card
- Apple Pay
- Google Pay
- QR payment
- cash

## Ride equipment and additional services

Depending on prior arrangement and vehicle capacity, the booking section highlights:

- child seat 9–36 kg,
- booster seat 22–36 kg,
- own infant carrier below 9 kg,
- pets,
- wheelchair,
- stroller,
- bicycle,
- larger luggage.

The quick SMS request form allows the customer to distinguish between:

- no child seat,
- child seat 9–36 kg,
- booster seat 22–36 kg,
- own infant carrier below 9 kg.

A child seat or booster seat should normally be requested at least **6 hours in advance**. For shorter notice, availability is not guaranteed.

For each child in the request, the form dynamically creates a separate equipment selector with these options:

- no child seat / booster needed,
- child seat 9–36 kg required,
- booster seat 22–36 kg required,
- customer's own infant carrier for a child under 9 kg.

Current onboard equipment capacity is **1× child seat 9–36 kg and 1× booster seat 22–36 kg**. The child seat and booster are treated as limited onboard resources: once selected for one child, the same item is disabled for the other children in that request. The no-seat and own-infant-carrier options are not quantity-limited.

## Transport equipment and trailer limits

The weight field applies to the customer's trailer and includes both the trailer and its contents.

| Trailer | Maximum loaded weight accepted by the form |
| --- | ---: |
| Unbraked | 730 kg |
| Braked | 1,300 kg |

The website also lists a combined vehicle limit of 3,322 kg. The driver checks the actual trailer specifications and combined weight before confirming a request. The 3.5 t figure for a hired van refers to gross vehicle weight, not payload.

## SEO and language versions

### Erinka Taxi

The Slovak page is canonical at `https://www.erinkataxi.sk/` and the English page at `https://www.erinkataxi.sk/en/`.

Both pages define `hreflang` links for `sk`, `en` and `x-default`.

Both pages include `TaxiService` structured data.

### Erinka Transport

The Slovak canonical URL is `https://www.erinkataxi.sk/stahovanie/` and the English canonical URL is `https://www.erinkataxi.sk/en/moving/`. Both pages reference each other through `hreflang`, with the Slovak Transport page as `x-default`.

### Sitemap and navigation

`sitemap.xml` contains all four service and language URLs. The original Taxi URLs are unchanged. `robots.txt` allows crawling and points search engines to the sitemap.

Hosted navigation uses directory URLs. When opening the site directly from disk, the navigation script resolves local directory links to `index.html`.

## Technology stack

### Frontend

- HTML5
- embedded CSS
- shared service navigation in `services.css` and Transport styles in `stahovanie/transport.css`
- vanilla JavaScript
- GitHub Pages

### Backend services

- Cloudflare Workers
- Cloudflare KV
- Cloudflare Cron Triggers
- Google Calendar API
- Google Cloud service account

The website itself remains static. Dynamic status and calendar availability are provided through the Cloudflare Worker API.

## Security and privacy

The public website does not contain administrative credentials, Google private keys or Cloudflare secrets.

Sensitive values are stored as Cloudflare Worker secrets or environment variables.

The calendar integration exposes only availability intervals required for customer-facing scheduling. Private calendar event metadata is kept outside the public website.

The SMS request form is client-side and does not create a customer account or store booking data on the website.

Transport prepares its SMS and email drafts on the customer's device. The availability check requests calendar intervals without submitting the customer's route, cargo description or notes.

## Versioning

Stable website versions are marked using GitHub release tags. Earlier development milestones are documented using their corresponding Git commits.

### Releases

| Version | Description |
| --- | --- |
| `v2.5.0` | Stable version before booking and services layout optimization |
| `v2.6.0` | Optimized booking and services layout, SK/EN synchronization and availability improvements |
| `v2.7.0` | Live driver status, customer reviews, updated price lists, transport regulations and further availability/layout improvements |
| `v2.8.0` | Extended live status system with separate available, driving, booking and offline states |
| `v3.0.0` | Google Calendar powered short-term availability, Cloudflare Worker calendar API integration, automatic booked-slot rendering and compact availability layout |
| `v3.1.0` | Quick SMS ride request, usual-hours + private extra-availability pre-check, sticky contact controls, timezone-safe booking logic and flexible route-based pricing |
| `v3.1.1` | Save & Share, vCard, branding and responsive contact layout |
| `v3.1.2` | Booking validation, live status, availability freshness, image performance and accessibility |
| `v3.2.0` | Erinka Transport, bilingual service navigation, calendar checks, SMS and email enquiries, printable documents and sitemap |

The **v3.1.0** milestone marked the stable Taxi SMS workflow. The **v3.2.0** update adds Transport alongside the existing Taxi service.

### Historical milestones

| Milestone | Commit | Description |
| --- | --- | --- |
| `v1.0.0` | `50a338e` | Initial stable website version |
| `v2.0.0` | `3d236a8` | Major website redesign and English version |
| `v2.1.0` | `8a931b8` | Driver profile and profile photo section |
| `v2.2.0` | `87c4a73` | Card and mobile payment options |
| `v2.3.0` | `c157c9f` | Layout, styling and contact information improvements |
| `v2.4.0` | `49d1a79` | Availability system, branding and website URL updates |

## v3.1.0 release highlights

The `v3.1.0` release extends the calendar-based availability system with a customer-facing SMS request workflow and revises the public pricing model to better reflect individually planned rides.

### Added

- `booking-check.js`
- sticky **Call / SMS** contact bar
- quick SMS ride-request panel
- required pickup and destination fields
- total passenger count (1–4) with a dependent “of which children” selector
- dynamic per-child equipment selection when one or more children are entered
- optional luggage, pet and flight-number information
- advisory availability pre-check before opening SMS
- usual weekday ride-time logic
- private extra-availability support through a second Google Calendar
- combined conflict checking against Google Calendar and long-term closures
- `Europe/Bratislava` timezone-safe interpretation of requested ride times
- approximate conflict window of **15 minutes before** and **30 minutes after** the requested pickup time
- universal `[ERINKA TAXI / REQUEST]` SMS prefix
- SMS status flag for possible conflict / available / outside usual hours / weekend / unavailable verification
- visible availability API error message instead of silently hiding unavailable calendar data
- `TaxiService` structured data in both language versions

### Changed

- SMS ride requests are explicitly treated as **non-binding requests**
- a reservation becomes confirmed only after driver availability and price are confirmed and the customer accepts the offer
- the public pricing model now uses minimum fares, indicative ranges and individually proposed prices
- fixed public surcharge zones were removed
- city pricing now reflects the actual route, distance, time and conditions instead of generic district-to-district fixed examples
- Slovak and English price presentation was synchronized
- child-equipment wording was clarified in both SK and EN so customers select what each child needs
- downloadable price lists were revised to match the new pricing model

### Operational impact

The driver keeps full control of every booking while customers can send a structured request with the key information needed to evaluate the ride.

The website does not automatically accept a ride. It only helps to:

1. collect the necessary request details,
2. identify a possible calendar conflict,
3. open a prepared SMS,
4. allow the driver to verify the real route and availability,
5. propose the final price,
6. confirm the ride only after customer acceptance.

This keeps the workflow lightweight while reducing incomplete requests and avoidable scheduling conflicts.

## v3.0.0 release highlights

The `v3.0.0` release introduced a major operational improvement to the availability system.

### Added

- Google Calendar integration for short-term booked time slots
- dedicated Google Cloud service account
- Cloudflare Worker authentication to Google Calendar
- public `/availability` endpoint
- 31-day forward availability window
- automatic SK/EN rendering of calendar busy intervals
- grouping of multiple bookings by date
- full-day availability detection
- compact date / lock / time grid layout
- automatic hiding of expired long-term notices using `endDate`

### Changed

- `shortTerm` is no longer maintained manually in `availability.js`
- Google Calendar is now the source of truth for ordinary booked rides
- long-term closures remain manually controlled
- public availability output is limited to busy time intervals
- availability presentation is more compact and easier to scan

### Operational impact

The driver can manage ordinary bookings directly from the calendar already used on the phone.

There is no need to:

1. enter a booking into Google Calendar,
2. open the website repository,
3. edit `availability.js`,
4. duplicate the same booking manually,
5. commit and deploy the change.

A calendar booking is enough. The website updates from the shared availability backend automatically.

## Copyright

Copyright © Erin Zeleňáková. All rights reserved.

This project is protected by copyright under the relevant laws of the Slovak Republic and international conventions.

All texts, graphics, source code, site structure and original visual elements of this project are the intellectual property of the author unless stated otherwise.

The content and source code of this project may not be copied, modified, redistributed, published or used to create derivative works without prior permission from the author.

## Ownership

The website and both services, Erinka Taxi and Erinka Transport, are owned and maintained by **Erin Zeleňáková**.

## Contact

Email: **erinkataxi@gmail.com**  
Web: **https://www.erinkataxi.sk/**

## Visible build identifier

All four SK and EN pages display the same build identifier in the footer. The previous Taxi build was `v3.1.2 • build 2026-09-14.1`.

`v3.2.0 • build 2026-12-30.5`

The release version may remain unchanged while the build suffix is incremented for test deployments. This makes it easy to confirm which GitHub Pages deployment is currently loaded, including on cached mobile browsers.

### Static asset cache-busting

The shared Taxi scripts have used versioned URLs since build `2026-09-11.3`. The following example is from Taxi v3.1.2.

```html
<script src="availability.js?v=3.1.2-20260914.1"></script>
<script src="booking-check.js?v=3.1.2-20260914.1"></script>
<script src="status.js?v=3.1.2-20260914.1"></script>
<script src="reviews.js?v=3.1.2-20260914.1"></script>
```

The English page uses the same version with `../` paths.

Versioned URLs help browsers and intermediary caches fetch changed files after a GitHub Pages deployment. Update the footer on all pages for each build and change the query string of each modified asset wherever it is referenced. Unchanged assets may retain their existing query strings.

### Taxi availability priority

1. concrete busy interval from the main Google Calendar -> conflict
2. private Extra availability interval -> clear
3. manual long-term closure / holiday -> conflict
4. normal weekday ride hours -> clear
5. weekend -> by arrangement
6. otherwise -> outside usual hours

A deliberate Extra availability slot can therefore override a general holiday/long-term closure, while a concrete busy booking always wins.

### Two-step SMS flow for uncertain availability

Build `2026-09-11.4` changes the ride-request UX so customers have time to understand an uncertain result before the SMS app opens.

- `clear` -> show the green result and open the prepared SMS automatically
- `conflict` -> show the warning and require **Send request anyway**
- `outside` -> show the outside-usual-hours message and require **Send request anyway**
- `weekend` -> show the weekend/by-arrangement message and require **Send request anyway**
- `unknown` -> fail safe; show that availability could not be verified and require **Send request anyway**

The second action does not confirm a booking. It only opens the same non-binding SMS request. The driver still verifies availability and price, and the booking exists only after mutual confirmation.

The main form button is now labelled **Skontrolovať dostupnosť / Check availability**, because submitting the form no longer always opens SMS immediately.

### Contact button accessibility – build 2026-09-11.5

The fixed bottom Call and SMS actions now use monochrome inline SVG outline icons instead of system emoji. Only these two sticky contact icons changed; booking, availability and calendar logic remain unchanged.

## v3.1.1 – Save & Share

Build `2026-09-14.1` adds two lightweight actions directly below the main phone and email contact row:

- **❤️ Save contact / Uložiť kontakt** downloads `erinka-taxi.vcf` with the Erinka Taxi name, phone, email and website.
- **↗ Share / Zdieľať** uses the native Web Share API where supported.
- If native sharing is unavailable, the site falls back to copying the website URL, then to a manual copy prompt.
- Slovak and English pages are both supported.
- The fixed bottom Call / SMS bar remains unchanged.
- Booking, Google Calendar availability and Worker logic remain unchanged.

### Branding assets – build 2026-09-14.2

- Added the official Erinka Taxi logo as browser/favicon branding.
- Added Apple Touch Icon and 192/512 px icon assets for mobile use.
- Added the Erinka Taxi logo as the embedded contact photo in `erinka-taxi.vcf`.
- Save & Share functionality is unchanged.
- Booking, availability, Google Calendar and Worker logic remain unchanged.

### Save & Share polish – build 2026-09-14.3

- Reduced the visual size of the Save contact heart and Share arrow.
- Corrected the vCard identity and added the driver's personal/business name.
- vCard display name: `Ing. Erin Zelenakova - ERINKA`.
- vCard organization: `Ing. Erin Zelenakova - ERINKA / Erinka Taxi`.
- Retained the Erinka Taxi logo as the embedded contact photo.
- Booking, availability, Google Calendar and Worker logic remain unchanged.

### Final vCard naming – build 2026-09-14.4

- Final customer-facing saved-contact name is `Erinka Taxi`.
- The personal/business identity `Ing. Erin Zelenakova - ERINKA` remains supplementary metadata.
- The Erinka Taxi logo remains embedded as the contact photo.
- Retains the smaller Save/Share symbols introduced in build `.3`.
- Booking, availability, Google Calendar and Worker logic remain unchanged.

### Language-neutral vCard – build 2026-09-14.5

- Removed the free-text note from `erinka-taxi.vcf`.
- The same clean, language-neutral Erinka Taxi contact card is used by both SK and EN pages.
- Contact name, logo, phone, email and website remain unchanged.
- Booking, availability, Google Calendar and Worker logic remain unchanged.

### Compact contact layout – build 2026-09-14.6

- Reworked the Save & Share area into a compact two-column layout inspired by the selected “F” mockup.
- Row 1: phone number on the left, Save contact on the right.
- Row 2: email address on the left, Share on the right.
- Reduced action-button height, padding and icon size, especially on mobile.
- Preserved the existing vCard, logo, favicon and share behaviour.
- The fixed bottom Call / SMS bar remains unchanged.
- Booking, availability, Google Calendar and Worker logic remain unchanged.

### Final responsive Save & Share layout – build 2026-09-14.8

- Finalized the compact two-row contact/action layout:
  - phone number + Save contact
  - email address + Share
- Desktop and tablet:
  - center the entire contact/action block
  - limit width to 620 px
  - keep Save and Share aligned and visually secondary
- Mobile:
  - preserve the more spacious build `.6` proportions
  - retain larger text and tap targets than build `.7`
  - keep the compact two-column layout on iPhone-sized screens
- The shared language-neutral vCard still saves as `Erinka Taxi`.
- The Erinka Taxi logo remains embedded in the vCard and used for favicon / Apple touch branding.
- Native Share API and clipboard/manual fallbacks remain unchanged.
- Fixed bottom Call / SMS actions remain unchanged.
- Booking, availability, Google Calendar, Extra Availability and Worker logic remain unchanged.


## v3.1.2 – Reliability, performance & accessibility polish

### Build 2026-09-14.1

Focused maintenance release based on v3.1.1 build 2026-09-14.8.

### Booking date/time protection

- Set the booking date minimum dynamically using the `Europe/Bratislava` timezone.
- Reject pickup dates/times that have already passed.
- Keep a second JavaScript validation in addition to the browser date limit.
- Validate at minute precision so the current minute remains usable while submitting.

### Live driver status

- Reduce polling from 10 seconds to 30 seconds.
- Stop polling while the page/tab is hidden.
- Refresh immediately when the customer returns, then resume the 30-second cadence.
- Prevent duplicate polling intervals.
- Rewrite the live region only when the rendered status actually changes.

### Availability freshness

- No cache was added between `availability.js` and `booking-check.js`.
- The public availability display and the booking check intentionally remain separate.
- The booking flow continues to fetch fresh data at submission time.
- Private `extraAvailable` intervals remain private and available to booking logic.

### Profile image optimization

- Add `IMG_8532-800.webp`.
- Add `IMG_8532-1200.webp`.
- Keep the original `IMG_8532.jpeg` as fallback and for existing social/structured-data references.
- Use responsive WebP `srcset` in both SK and EN pages.

### Accessibility

- Booking result: `role="status"`, `aria-live="polite"`, `aria-atomic="true"`.
- Live driver status: same polite live-region behaviour.
- Existing visual layout and primary Call / SMS actions remain unchanged.

### Reviews

- Pause automatic review rotation while the page/tab is hidden.
- On return, keep the current review visible and begin a fresh 6-second cycle.
- No previous/next arrows were added.

### Unchanged

- SMS request workflow and non-binding confirmation model
- Google Calendar conflict checking
- private Extra Availability calendar
- manual long-term closures
- child equipment logic
- flexible pricing
- Save Contact / vCard
- Web Share
- sticky Call / SMS actions
- SK / EN page structure

## v3.2.0 – Erinka Transport & moving services

### Build 2026-12-30.5

### Added

- Slovak and English Transport pages at `/stahovanie/` and `/en/moving/`.
- Shared photo navigation with one clickable photo and caption per service, visible keyboard focus and a muted alternative photo.
- A dedicated Transport enquiry for deliveries, moving, bulky items and towing, with vehicle selection, loaded trailer weight and optional help.
- A full-duration calendar check with separate outcomes for free periods, conflicts and manual verification.
- SMS and email previews with service-specific wording in both languages.
- Individual quotes for trailer transport and a separate rental van option.
- Four printable documents, including repeatable inventory sheets for larger consignments.

### Changed

- Added service selection below the header on both existing Taxi pages. Taxi remains the default landing page.
- Adapted the Transport header and text wrapping for small screens in both languages.
- Extended canonical links, language alternatives and the sitemap to cover both services.

### Operational impact

The driver manages confirmed rides and transport jobs in one calendar. Each service has its own request workflow. A Transport enquiry leaves the calendar unchanged until the driver records the agreed job.

### Unchanged

- Taxi URLs, passenger booking workflow, pricing, equipment selection and live status
- Existing `availability.js`, `booking-check.js`, `status.js` and `reviews.js` file contents
- Taxi PDFs, contact card, custom domain and original hosting structure
