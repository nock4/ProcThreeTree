# Detroit planting calendar

## Schema

`michigan-phenology.json` maps decimal catalog IDs to records. It covers local recipes 1441–1540 (including parked 1478 and 1490) and 188, 299 and 307 only. No preset reads these data by default. Dates are inclusive **1–365**, Jan 1 = 1, using a non-leap year. For leap years map Feb 29 to Feb 28 and subtract one after February. The chart runs from day 60 through day 59 of the following year.

| Fields | Meaning |
| --- | --- |
| `name`, `taxon`, `guild` | Catalog common and scientific names, and one display group per row (not a habitat constraint). |
| `emerge`, `leafout_full` | First shoots or first bud break, then full leaf area. An evergreen's new flush does not replace its whole canopy. |
| `bud_start`, `bloom_start`, `bloom_peak`, `bloom_end` | Visible developing flower buds, opening, strongest display, last typical flowers. Grasses and sedges use emerging inflorescences and anthesis; cedar uses pollen cones. All four null for ferns. Buds can precede full leaves. |
| `seed_start`, `seed_persist_until` | Visible developing fruit, pods, cones or heads through last conspicuous display, not seed viability. An end in Jan–Feb means next year (add 365 before comparing). May overlap bloom. Ferns use fertile fronds, not seeds. Witch hazel (1527) shows the previous year's fruit before autumn bloom. Assume successful pollination and fruit-bearing plants where applicable. |
| `fall_colour_start`, `fall_colour_peak`, `senesce` | Onset, strongest foliage change, then dead or shed leaves. For ephemerals this happens in spring or summer. For evergreen and semi-evergreen habits use winter tint or old leaf change and null whole-plant senescence. Dead beech leaves may remain attached. |
| `flower_colour_hex`, `fall_colour_hex`, `fall_colour_note`, `winter_colour_hex` | sRGB #RRGGBB display swatches and short foliage description. Flower swatch null on ferns. Winter swatch represents residual stems, bark, litter or retained foliage, not snow. |
| `winter_habit` | `standing-tan`, `standing-dark-seedheads`, `collapses`, `evergreen`, `semi-evergreen`, `woody-bare`, `woody-persistent-fruit` or `woody-evergreen`. Assumes no autumn cutback. |
| `height_progression` | Estimated fractions of mature height at `emerge_plus_14`, `emerge_plus_30` and `bloom_start` (null for ferns). Sort by date, not key order. Established woody frames stay at 1. |
| `month_notes`, `confidence`, `sources` | Month summary, evidence grade for seasonal timing, and URL list. Day values are estimates even at high confidence. |

## Succession charts

[Full calendar](bloom-chart.png) · [Back garden](bloom-chart-backyard.png). Run `python3 -I docs/phenology/chart.py` from the repository root with Pillow and Arial or DejaVu Sans available. The garden subset comes from the 22 distinct placement IDs in `docs/beds/oudolf-backyard.json`. Within guilds rows follow bloom onset (emergence for ferns). A dark tick marks peak bloom, a pale band marks reproductive structures and a dot marks peak foliage colour. The bottom strip shows retained structure after senescence, or from November for evergreens. No strip implies collapse, not plant death.

## How to read the estimates

Typical established plants near Detroit, 42.4° N, zone 6a. These are planning dates, not a station record or a forecast. Allow several weeks for weather, shade and site moisture. Michigan Flora Online is first for identity, habitat and seasonal remarks where available, **not** a complete monthly bloom table. Search subsequent guides by taxon: Wildtype's Mason cultural guide supplies most bloom windows, checked where possible against Detroit Abloom and Bloomfield Township. Bloom bars show likely local display within broad nursery windows rather than every possible flowering day. For rattlesnake master, Detroit Abloom and NC State agree on summer; we did not use Wildtype's Sep–Oct. Serviceberry uses the local genus window plus NC State for the species. Michigan Flora includes black chokeberry under *Aronia prunifolia*; the catalog and NC State distinguish *A. melanocarpa*.

NC State Extension fills gaps for habit and broad season, using later northern spring timing rather than North Carolina first flowers. Prairie Moon's Minnesota July–October envelope for dwarf blazing star is narrowed to late July–September with an August peak, not a uniform latitude offset. No Illinois dates were imported. High = corroborated local window or explicit Michigan phenophase with supporting guide; med = one useful regional window or broad season with supporting description; low = weaker transfer, taxonomy or limited evidence for the main display. Check 1460, 1480, 1495, 1502, 1503 and 1511 locally first.

Exact starts, peaks, visible fruit duration, leaf change, colours and height curves are modeling choices, not measurements from the links. Bud lead is about one to two weeks; growth profiles distinguish spring ephemerals, cool- and warm-season grasses, tall summer stems and woody crowns. Winter retention is particularly sensitive to birds, snow and wind. Use the habit separately from fruit retention: a grass can still stand after seed dispersal.
