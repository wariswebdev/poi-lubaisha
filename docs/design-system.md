# Dashboard design and component architecture

## Page structure

The POI experience is a single, long-form research page rather than a set of
separate routes. The sticky navigation links to Overview, Geography, Analysis,
Methodology and Report sections, preserving the relationship between the
filtered sample, its charts, the scoring explanation and the source report.
This keeps the dashboard usable as both a scannable portfolio and a continuous
research story.

`App.tsx` owns CSV loading, filters, aggregation and the page reading order.
Reusable presentation components live in `src/components/`:

- `BrandMark.tsx` renders the shared POML wordmark at header, section and footer
  sizes.
- `SiteChrome.tsx` contains the sticky anchor navigation and footer.
- `ChartCard.tsx` standardizes chart title, explanatory text, unit and source
  note across chart types.
- `ReportReader.tsx` owns the configurable, read-only PDF frame, availability
  state and compact/expanded controls.

Chart visualizations remain focused React components alongside the dashboard
aggregation that supplies their data. POI parsing and scoring stay separate
in `src/data/poi.ts`.

## Logo and colors

The supplied `public/logo.jpg` is the source artwork. `public/poml-logo.png` is
a tightly cropped transparent derivative used in the interface to avoid the
large white image margins and background rectangle.

| Token | Color | Use |
|---|---|---|
| Forest | `#14532D` | POML brand, primary chart series, navigation and links |
| Slate ink | `#0F172A` | Headlines, labels and data readouts |
| Brass | `#B45309` | Secondary emphasis and low-opportunity tier |
| Warm paper | `#FAFAF8` | Page background |
| White | `#FFFFFF` | Chart and document surfaces |
| Warm panel | `#F4F3EF` | Filter and editorial callout surfaces |
| Hairline | `#E2E8F0` | Card, chart and section borders |

Chart accents are reserved for categories and opportunity-score bands; there
are no decorative gradients or glow effects.

## Type and numbers

Display headings use a Georgia/Times editorial serif stack; body copy and
controls use Inter with Segoe UI and Arial system fallbacks. This avoids
external font requests while retaining an editorial/research hierarchy. Scores,
counts, percentages and chart axes use `font-variant-numeric: tabular-nums`
through the `.tabular-nums` utility or component-level number styles.
