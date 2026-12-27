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
