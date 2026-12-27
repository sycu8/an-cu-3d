# Project maps and market data

Open /projects/vinhomes-grand-park/3d and choose a tower with coordinates. Its projected block shows the floor. Open the floor to inspect the unit and its source drawing. The centre coordinates in grand/locations.ts are OSM references via Mapcarta. Each reference links to the underlying feature. Centroids locate towers only. Floor heights and footprints are symbolic. Other towers remain in the directory. The geographic map is optional, loads OpenFreeMap Bright on demand and uses a Web Mercator fallback for devices without WebGL. Approximate map centres frame the vicinity and do not represent plot boundaries.

## Pricing operations

- GET /api/grand-park/prices returns public series with zone, bedroom count, metric, observation day, amount in million VND and sample count. Rent is monthly. Sources are defined in grand/prices.ts. The two site-wide series use middle asking prices from Tuan Anh Realty and rent medians from Cư Dân Grand Park. Individual quotes remain local to the browser.
- Worker cron 15 23 * * * runs at 06:15 ICT. It does not run the weekly plan or blog jobs. The initial production read may reserve a single warm-up in R2. No background request can be directed to a caller-supplied URL. The scheduled refresh is independent of this reservation.
- The R2 object grand-park/market-v1.json contains public aggregates only. Check checked (last attempt, ICT), received (parsed sale and/or rent), the actual dates on rows and the Worker log Grand Park price rows. A successful check does not imply a newer source publication. Browser responses cache for up to 15 minutes.
- If either source changes its format or cannot be read, keep the other series. Check the column labels, dates and units before updating the parser and fixtures. Each chart displays only the latest observation for each calendar month over 12 months. Gaps stay empty. No comparison across a missing month. No projection from older guides with incompatible room groups.
- To roll back, redeploy the previous reviewed version with its original schedules. The old release ignores the new R2 objects. No database schema changes.
