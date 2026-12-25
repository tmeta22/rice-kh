# Cambodia Rice Atlas

[Open the atlas](https://tmeta22.github.io/rice-kh/) · [English](https://tmeta22.github.io/rice-kh/?lang=en)

Explore 26 dry seasons from 2000–01 to 2025–26. Select a region or search by Latin name or code. Use Ctrl + scroll or the zoom buttons. The interface supports Khmer and English. Public labels use HDX names with administrative codes for unmatched areas. No village registry or village point layer is included.

Satellite detections are experimental and require field verification. National wet and dry harvest figures come from USDA FAS Table 1. Production is in metric tons. The 2025–26 estimates and 2026–27 forecasts are the values in that report, independent of the map.

Serve this directory through a static HTTP server. GitHub Pages uses main at the root. The gzip payloads layer0, layer1 and layer2 contain the atlas tables and geometry, an empty village array and the raster grid respectively. Bump cacheName in sw.js on each release.

## Historical comparisons

[Compare 2000–01 with 2025–26](https://tmeta22.github.io/rice-kh/?lang=en&base=2001&year=2026&view=1). A year labels the end of a season. The first complete dry season follows the [start of the Terra record](https://developers.google.com/earth-engine/datasets/catalog/MODIS_061_MOD13Q1) in February 2000.

The fixed 2021 paddy map excludes former fields converted before 2021. It may include land that was first cultivated later. Irrigation, planting dates and crop varieties have changed. The 2023 administrative geography stays fixed for all years. Treat a long-term change as a satellite signal for field investigation. The model has no independent validation for the early years.

The chart uses the area detected on observed land for each individual season. Gain, loss and net change use only land observed in both selected seasons. A dash marks missing data. The table highlights coverage under 75%. Select a season from the table or use the two date selectors. Download all 26 rows for the selected area using the button below the trend chart. Import area codes as text to preserve leading zeroes.

## Data and checks

[Satellite inventory](observations.csv) includes the 572 tile identifiers and links for the two source bands. Storage access may require a fresh Planetary Computer signature. No access tokens are included.

Each season uses 11 observations. The MODIS composites start on days 321, 337 and 353 of the preceding year and on days 1 through 113 in steps of 16. Aqua substitutes for two unavailable Terra intervals, day 57 of 2023 and day 345 of 2024. The additional seasons use Terra only. NDVI is divided by 10,000 and screened for reliability values 0 or 1. Eligible cells have at least 10% paddy. Area sums use the native sinusoidal grid weighted by the paddy fraction. The lower resolution display layer is for navigation.

Run `node verify.mjs` from this folder to check the published dataset. The 26 season tables contain 49,036 area records. There are 325 season pairs with 612,950 area comparisons. The raster payload starts with the commune ID grid (little-endian uint16), paddy percentage and an eligibility mask (both uint8). Each of the 26 annual byte planes contains only eligible pixels, in row-major order. The display grid has 2,574 columns by 2,352 rows.

## Sources

The adapted database is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Original datasets retain their own terms. The interface embeds Noto Sans Khmer under the [OFL](OFL.txt).

| Input | Use and attribution |
|---|---|
| NASA LP DAAC [Terra MOD13Q1.061](https://doi.org/10.5067/MODIS/MOD13Q1.061) and [Aqua MYD13Q1.061](https://doi.org/10.5067/MODIS/MYD13Q1.061) | 16-day NDVI and pixel reliability, tiles h27v07 / h28v07 from [Microsoft Planetary Computer](https://planetarycomputer.microsoft.com/api/stac/v1/collections/modis-13Q1-061). See observations.csv for identifiers and URLs. |
| Ginting et al. [Open-SEA-Rice-10](https://doi.org/10.5281/zenodo.14627003) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Merged 2021 classes, clipped and aggregated as paddy fractions. |
| [Cambodia COD-AB](https://data.humdata.org/dataset/cod-ab-khm) | Cambodia Ministry of Land Management, Urban Planning and Construction (MLMUPC), revised by WFP RBB, distributed via HDX/OCHA. [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). Source geography valid January 2023, version 01. Reassigned commune IDs, dissolved to NCDD parents, rasterized and simplified. No source endorsement. |
| [geoBoundaries gbOpen Cambodia](https://www.geoboundaries.org/api/current/gbOpen/KHM/ADM1/) | Original paddy clipping mask KHM-ADM1-37992800, 2017. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via Wambacher, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Retain attribution and review applicable database-sharing obligations. |
| [NIS Statistical Yearbook of Cambodia 2021, Table 9.1](https://data.opendevelopmentcambodia.net/en/dataset/fc687db9-ec25-4518-ae58-f32d61544bfd/resource/71785f60-208c-4053-a856-a689c5d0eb1f/download/statistical_yearbook__00.12.2021.pdf#page=125) and [USDA FAS Grain and Feed Annual 2026, Table 1](https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Grain+and+Feed+Annual_Phnom+Penh_Cambodia_CB2026-0003.pdf#page=4) | Selected dry-season harvested area reference figures, converted from thousand hectares. No calibration of satellite estimates. |
| [Natural Earth](https://www.naturalearthdata.com/) | Public-domain 1:10m rivers and lakes. Simplified for orientation. |
| [Noto Sans Khmer](https://github.com/google/fonts/tree/main/ofl/notosanskhmer) | The Noto Project Authors, SIL Open Font License 1.1, embedded regular and bold. See OFL.txt. |
## [Historical archive · 1961–1989](https://tmeta22.github.io/rice-kh/?lang=en#history)

The archive separates three measures. They have different units, scales and observation windows.

* **National annual production** in tonnes includes all seasons. Food and Agriculture Organization of the United Nations (2025), with major processing by Our World in Data, [Rice production – UN FAO](https://ourworldindata.org/grapher/rice-production). The chart and download cover Cambodia from 1961 through 1989. Source data may include estimated or imputed values.
* **Scene inventory** uses [USGS Landsat Collection 2 Level 1](https://landsatlook.usgs.gov/stac-server/collections/landsat-c2l1). [Landsat 1](https://www.usgs.gov/landsat-missions/landsat-1) launched on July 23, 1972. Of 1,349 unique results for the 1972–1989 bounding box 102.3,10.3,107.7,14.8, 1,179 intersect at least one simplified atlas province. Each ID counts once nationally. The same scene may intersect several provinces. Cloud metadata refers to the full footprint. A gap means no matching catalog record in this query. The 1970s records provide metadata only.
* **Takeo pilot** uses [USGS Landsat Collection 2 Level 2](https://planetarycomputer.microsoft.com/dataset/landsat-c2-l2) TM surface reflectance. The map is north-up, 400 × 400 pixels, 30 metres each, EPSG 32648. The northwest edge is E 488535, N 1238565. The site was selected for a dry-season time series, with no claim of regional representativeness. Each acquisition ID is linked in the archive.

### Takeo screening and checks

The series uses 11 Landsat 5 acquisitions from 20 November 1988 to 29 April 1989 at 16-day intervals. Only the first scene was Tier 2 and contributed no usable paddy pixels. Red and NIR use scale 0.0000275 and offset −0.2. Exclude raw values outside 7273–43636, nonzero QA_RADSAT, and QA_PIXEL bits 0, 1, 3, 4 or 5. For the augmented series only, replace invalid 23 January and 28 March pixels with valid Landsat 4 observations from 31 January and 5 April. No temporal interpolation. Compute NDVI from the scaled reflectances. Use nearest-neighbor sampling of the atlas 2021 paddy fraction, at least 10%, weighted by 0.09 ha per pixel.

Require seven usable dates including one in the first three, three in slots 4–9 and one in the last three. For a peak in slots 4–9 require NDVI at least 0.55, an adjacent value at least 0.44, a low of at most 0.40 two to five slots earlier, a rise of at least 0.23 and a fall of at least 0.14 within four slots. Sensitivity shifts the peak, rise and fall thresholds together by ±0.04. The interval is a sensitivity range, not a confidence interval.

The independent screening check reproduced all three weighted totals and the raster candidate mask. The two runs have different observed denominators. Results are experimental, sensitive to clouds, mixed pixels, the modern mask and threshold transfer. They have no historical field validation. No province or national area was extrapolated. No Landsat results enter the MODIS comparisons.

Run `node verify-archive.mjs` to check the archive payload.

## National Landsat method

[Open the national Landsat report](https://tmeta22.github.io/rice-kh/?lang=en#landsat). The default is 1994–95, the best observed season. The report covers the 25 provinces and capital combined as 25 administrative units. Years label season ends. [Estimates](landsat.csv) · [Earlier coverage](early-coverage.csv) · [Source inventory](landsat-scenes.csv).

The early check intersects [USGS Level 1](https://landsatlook.usgs.gov/stac-server/collections/landsat-c2l1) scene footprints with the atlas paddy grid and tests the same temporal coverage rule without testing clouds. It is an optimistic geometric ceiling on this mask. Only 1972–73 passed anywhere in the 15 early seasons. The MSS sensor and lack of compatible surface reflectance prevent a like-for-like rice estimate. No early production or mapped area was interpolated.

The 13 dry seasons ending in 1988–2000 use 1,985 [Landsat Collection 2 Level 2](https://planetarycomputer.microsoft.com/dataset/landsat-c2-l2) scenes intersecting the simplified Cambodia boundary. November through April was queried in 102.3–107.7° E, 10.3–14.8° N. The November 1982–April 1987 dry-season queries returned no matching products. Landsat 4/5 TM and 7 ETM+ red, near-infrared, QA_PIXEL and QA_RADSAT assets use the 16× reduced overview, nominally 480 m. Pixels are assigned by original scene transform and overview shape to the atlas sinusoidal grid centers. Values are spatially correlated. No 30 m field interpretation is possible. Overview resampling and a single quality value for a mixed footprint can miss cloud contamination.

Eleven target dates are spaced 16 days apart starting November 17. Assign dates to the closest target, ties to the later slot, with the first and last slots taking the season edges. For each cell and slot take the first usable acquisition in tier, date distance, scene cloud and ID order. The reflectance scaling, QA exclusions, eligible paddy fraction and vegetation tests use the criteria described above for Takeo. Weights use native atlas cell area times the 2021 fraction and are applied only within mapped administrative polygons. The map is a nearest-neighbor display. The original 30 m pilot uses a different resolution and acquisition schedule. Do not splice these data onto MODIS as a continuous growth series.

“Any” means at least one usable slot. “Observed” requires seven slots, including the early, central and late tests. All area estimates exclude unobserved cells. Blank detection fields mean no adequate observation. The extremes are alternative thresholds, not error bars. Fixed 2021 paddy, 2023 boundaries, cloud availability, seasonal shifts, resampling and sensor differences can all bias the results. No historical field validation or national extrapolation was performed.

A separate classification pass checked every season and aggregation against the stored observation stacks. All province sums reconcile. Twelve sample band arrays across 1988, 1995 and 2000 matched independent GDAL overview reads. These are processing checks, not evidence of agronomic accuracy.

## Harvest and trade

[Open the report](https://tmeta22.github.io/rice-kh/?lang=en#trade) · [Annual data](rice-data.csv) · [2023 census](census-2023.csv). This is a selection of public sources, not an exhaustive global inventory.

- [FAOSTAT QCL](https://www.fao.org/faostat/en/#data/QCL) and [TCL](https://www.fao.org/faostat/en/#data/TCL), Cambodia M49 116, 1961–2024. FAO data adapted for this atlas, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Production, area and yield are calendar-year, all-season statistics. Original kg/ha and thousand USD retained in CSV. Trade items 27, 28, 31 and 32 correspond to paddy, husked, milled and broken rice. Item 30 is a separate milled-equivalent series. Respect original flags. FAO production matches the earlier OWID series.
- [UN Comtrade](https://comtradeplus.un.org/) annual HS, reporter Cambodia, partner World, imports and exports, 2000–2025. The report uses net weight in tonnes and primary value in USD. Subheadings 100610, 100620, 100630 and 100640 are components of 1006. Missing subheadings remain blank. No pre-2000 customs series is claimed. Older requests included empty responses and rate limits. [World Bank WITS](https://wits.worldbank.org/trade/comtrade/en/country/KHM/year/2023/tradeflow/Exports/partner/ALL/product/1006) is a rounded republication of Comtrade, checked for both flows in 2000–2024. It is not independent corroboration.
- [NIS Cambodia Census of Agriculture 2023](https://nis.gov.kh/nis/Agriculture%20Census/2-CAC2023-Main%20Report_EN.pdf#page=136), Table D1, PDF pages 136–137. Province figures are reported by variety. The national line is retained as published. Rounded province sums differ by up to 3 ha or 2 t. The census and FAO use different statistical frameworks.
- [Cambodia Rice Federation via AKP, 2025](https://www.akp.gov.kh/post/detail/358179), [January–June 2026](https://akp.gov.kh/post/detail/375173) and [USDA FAS Cambodia Grain and Feed Annual 2026](https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Grain+and+Feed+Annual_Phnom+Penh_Cambodia_CB2026-0003.pdf#page=3), New Post columns. Partial-year shipments, border trade, customs declarations and marketing-year balances are separate measures. No totals are summed across sources.

Run `node verify-reports.mjs` to check the published report data.
## Irrigation data

The irrigation directory combines two user-supplied exports dated 16–17 December 2026. The data is attributed to Cambodia's Ministry of Water Resources and Meteorology (MOWRAM). The supplied metadata says the server certificate had expired when retrieved, so its identity could not be verified at acquisition. The user-provided snapshot has not been independently authenticated.

The reference directory contains 2,388 screened schemes, 1,615 reservoirs, 39 basin entries and 582 water sources. Two schemes have no province. Scheme IDs are internal IDs. Water sources are basin records, and reservoir and scheme IDs must not be joined. One scheme, 01020381, has a separately inspected area of 13,500 ha. No nationwide scheme area totals are inferred. The source excluded eight marked test schemes, two reservoirs and one uncertain scheme. Unmarked test entries may remain.

The GIS contains 2,375 scheme points, 3,959 current canals, 7,425 current structures, 6,059 historical CISIS polygons, 10,303 CISIS lines and 15,544 CISIS points. CISIS lines include non-canal types, and its polygons include different land and water types. The current and historical layers may overlap. Do not add them together. Map geometries are simplified by 0.0004 degrees for display and may contain unverified locations. The GIS and list are independent snapshots. Equal names or identifiers do not establish complete matches, and source completeness, currency and redistribution terms are unspecified in the supplied files.

Province list links use the matching province name and code only. The source lists contain 15 reservoirs without codes and four records sharing code 22032157, which remain distinct. These data describe infrastructure records and do not measure irrigation use or explain a change in rice area.
