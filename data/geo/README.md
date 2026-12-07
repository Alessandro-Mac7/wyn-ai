# Map shapes

What the guest's screens draw when a wine is presented: where it comes from.

- `<region>.outline.json`: the outline of the region. Sent to the browser.
- `<region>.municipalities.json`: shape and centre of every municipality of the region, keyed by slug. Read on the server only.
- `zones.json`: the municipalities of a denomination's production zone, keyed by the denomination's slug. `core` lies wholly inside the zone, `partly` only in part. Written by hand from the official production rules (the same ones `data/registry/denominations/` cites); a denomination that is not listed simply has no zone drawn.

The first two are generated: `node scripts/geo-build.mjs calabria 18` (region slug, ISTAT region code). They come from the administrative limits of ISTAT, released under CC-BY 4.0 and published as GeoJSON by openpolis/geojson-italy. The attribution is on the privacy page and must stay there.
