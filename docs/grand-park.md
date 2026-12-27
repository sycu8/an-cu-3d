# Grand Park pilot

Start at /projects/vinhomes-grand-park/3d. Links use tower=S1.01, floor=3..25, unit=CH-01..CH-19 and view=site|floor|2d|3d|analysis|compare. Financial assumptions and the shortlist live only in React state. No saved prices or stock status.

## Data boundaries

- [Vinhomes Market](https://market.vinhomes.vn/toa-nha/s1-01-vinhomes-grand-park) gives the tower, total count and shape. The Rainbow S1 brochure page 2 and [floor diagram](https://market.vinhomes.vn/en/blog/toa-s101-vinhomes-grand-park) supply typical positions and areas. The entries are plan codes, not legal addresses. The site diagram illustrates connections, not surveyed boundaries.
- Geometry is a schematic interpretation of the typical floor, with simplified rooms, openings, height and furniture. No dimension, view, time to station or furniture clearance is certified. The buyer must confirm exceptions, renumbering and renovations against the actual unit.
- The catalog is a reviewed release snapshot. The API accepts a matching version from D1 and R2 and uses the release for valid units before the first sync. Change the revision and explicitly migrate the approved keys when issuing replacement plans. The browser retains the reviewed schematic offline. Untrusted AI results are never used as fallback.
- In Admin → Tools, synchronize the fixed PDF, floor image and four type sheets. The weekly job does the same. The leftmost layout on a multi-plan sheet is requested for internal inspection, never assigned by bedroom count. Wrong counts, overlaps, invalid bounds and malformed responses stay out of the review viewer. Failed sources retry at the next sync. Check originals before approval. Internal approval cannot publish. A future surveyed plan requires a separate release and provenance review.
- D1 migration 0010 is additive. The private-plans/ prefix is inaccessible from the public media route. Roll back both code and public media protection together, keeping this prefix blocked on any earlier worker. Never expose the R2 bucket publicly.

## Acceptance

Run the repository CI suite including grand-park.spec.ts. On the canonical host open a shared unit link, switch floor and views, compare two units and confirm the 3D fallback with WebGL disabled. Confirm API reads return the matching unit and source and invalid addresses are rejected. Check the scheduled sync summary and review queue separately from the public catalog.

## Pilot operations

Set the public web Worker's GRAND_PARK_ENABLED to 0 to pause this route on reload and stop new plan reads at origin. The project page and floor brochure remain available. Remove the variable or set it to 1 to resume. If config is unreachable, the shipped public viewer remains available. This switch is not a means of revoking published information or cached copies.

For a common time window group the web Worker's 204 request logs by path under /api/grand-park/events/. Divide plan and analysis counts separately by open for approximate view rates per Explorer mount. Divide fallback by try-3d for the share of attempts requiring SVG. Browsers with privacy signals or blocked requests and sampling affect counts. No form data, room, address, cookie or referrer is sent with these events. Do not interpret them as unique users.

Furniture dimensions are per selection and session, in cm. Use measured clear floor space excluding door swing and obstructions. Only compare the selected rectangular orientation with the requested front clearance. Do not derive measurements from schematic geometry.

## Rainbow release and tower directory

The explorer now exposes 49 profiles across The Rainbow, The Origami, The Beverly and Glory Heights. The 17 Rainbow towers support unit lookups. Other towers use the additional schedules described below. Do not inherit a Rainbow address. Go to /projects/vinhomes-grand-park/3d?view=advisor to use the adviser.

The S1.01 path keeps its existing catalog and D1/R2 verification. Other Rainbow addresses come from the versioned static atlas shipped in the web Worker and client. Each page points to the matching S1, S2, S3 or S5 PDF and its own stack table. Pages for a single level override the standard range, including refuge floors. Level 20 on S1.02 has 16 entries. S5.01 stops at 33 as documented in the source, despite the building profile listing 35 levels. Counts describe floor/stack combinations, never available homes. S2 was reconciled using the diagram labels and repeated layout tables. Recheck the marketing PDF against a signed plan before using a measurement. Layout order is simplified. New interior views illustrate the type and do not certify orientation or as-built dimensions.

The local shortlist considers the selected level. It requires private rooms and applies the optional budget using per-address inputs or a shared assumed unit price. Asking for AI sends only goal, occupancy bucket, office flag and up to six arrays of bedroom count, rounded floor area and relative cost and yield ranks. The same-origin handler returns a validated index and one checklist key. Its per-isolate cache and throttle are best effort. AI downtime preserves the local shortlist. Do not log inputs or display generated free text.

## Residential directory and marketing schedules

The 32 Origami, Beverly and Glory Heights schedules add 16,104 floor and stack combinations. The building index includes profiles with different total counts from these combinations. Do not infer availability or complete coverage. The configured sources point to marketing plans, with page references where available. Some small labels are hard to read. Treat the transcription as provisional until compared with signed plans. Use the source for location and any purchasing decision. BE schedules skip floor 14 and GH3 uses a separate floor 20.

The S6.03 studio and two bedroom stacks with a compass annotation use approximate proportions traced from the page, not survey data. The rest use illustrative layouts. Normalizing polygon area to net area does not establish room dimensions. The hero is an original illustrative cityscape and must not be used as evidence of the appearance of any specific project.

The sale and rental snapshots are asking prices by bedroom count. They come from separate publications with different sample populations. Update their dates, sample sizes and links together. Personal dated comparisons use optional local browser storage per unit. No entered quote history is sent to the adviser. The houses and villas directory uses the projects route with type=house or type=villa and separate scope for land dimensions.
