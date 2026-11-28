# Dashboard design and component architecture

## Page structure

The POI experience is a single, long-form research page rather than a set of
separate routes. The sticky navigation links to Overview, Geography, Analysis,
Methodology and Report sections, preserving the relationship between the
filtered sample, its charts, the scoring explanation and the source report.
This keeps the dashboard usable as both a scannable portfolio and a continuous
research story.
The photo-led hero spans the viewport beneath the overlaid navigation. Dashboard
analysis, methodology, team profiles and the report use distinct surface
treatments to make the reading flow easier to scan.

`App.tsx` owns CSV loading, filters, aggregation and the page reading order.
Reusable presentation components live in `src/components/`:

- `BrandMark.tsx` renders the shared POML wordmark at header, section and footer
  sizes.
- `SiteChrome.tsx` contains the sticky anchor navigation and footer.
- `ChartCard.tsx` standardizes chart title, explanatory text, unit and source
  note across chart types.
- `ReportReader.tsx` owns the configurable, read-only PDF frame, availability
  state and open-in-new-tab control.

Chart visualizations remain focused React components alongside the dashboard
aggregation that supplies their data. POI parsing and scoring stay separate
in `src/data/poi.ts`.

## Logo and colors

`BrandMark.tsx` now uses the current `public/logo.jpg` directly across the
navigation, methodology, report and footer. Its original proportions are
preserved; responsive width settings keep the full stacked wordmark legible
without overwhelming the navigation. The navigation and logo-bearing report,
methodology and footer surfaces use white backing so the logo's white image
background reads as intentional rather than as a mismatched block.

The Team section uses small circular portraits in an auto-fitting card grid.
Lubaisha Sheikh's portrait comes from `public/ceo.jpg`; Abdul Waris Ghazi's
image is a vector illustration at `public/team-abdulwaris-avatar.svg`, not a
photograph or likeness. It uses the Adventurer Neutral artwork by Lisa
Wischofsky (CC BY 4.0); replace it with his approved portrait if one is added.

| Token | Color | Use |
|---|---|---|
| Slate accent | `#334155` | Primary chart series, navigation and links |
| Slate ink | `#0F172A` | Headlines, labels and data readouts |
| Brass | `#B45309` | Secondary emphasis and low-opportunity tier |
| Warm paper | `#FAFAF8` | Page background |
| White | `#FFFFFF` | Chart and document surfaces |
| Warm panel | `#F4F3EF` | Filter and editorial callout surfaces |
| Hairline | `#E2E8F0` | Card, chart and section borders |

Chart accents are reserved for categories and opportunity-score bands. Interface
accents use slate, brass and muted neutrals; the supplied POML logo retains its
own brand colors.

## Type and numbers

Display headings and navigation use Newsreader; body copy and controls use
DM Sans, both loaded from Google Fonts with system fallbacks. Scores, counts,
percentages and chart axes use `font-variant-numeric: tabular-nums` through the
`.tabular-nums` utility or component-level number styles.
