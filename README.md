# Pakistan Opportunity Index dashboard

An editorial, responsive React and Tailwind CSS dashboard for the Opportunity
Mapping Lab. The dashboard reads a de-identified CSV, calculates POI v1 scores
in the browser, and filters and aggregates the sample without publishing
respondent IDs, contact details, timestamps, or free-text answers.

## Run locally

```bash
npm install
npm run dev
```

`npm run build` type-checks and builds the static site. The included sample data
is `public/data/poi-responses.csv`.

## Update or connect a data source

To refresh the local snapshot, replace `public/data/poi-responses.csv` with a
CSV export from the **Standardized Tally** worksheet. Keep its header row and
the POI v1 scoring fields intact. The browser parser accepts extra columns but
requires the headers listed in the [data audit](docs/data-audit.md). It
calculates the score from the survey answers; do not add precomputed scores or
edit response values to fit the dashboard.

For a public Google Sheets CSV export or another CORS-enabled CSV endpoint, set
`VITE_POI_CSV_URL` in a local `.env` file and restart the dev server:

```dotenv
VITE_POI_CSV_URL=https://example.com/public-survey-export.csv
```

The value is included at build time. Do not point the public dashboard at a
sheet containing contact details, respondent identifiers, or unreviewed
free-text responses. Incomplete or unrecognized scoring rows are excluded and
counted in the dashboard; no score is imputed. Missing required headers or an
unreadable CSV are shown as a data-load error.

## Data and scoring notes

The source files do **not** contain POI scores or dimension sub-scores. POI v1
is calculated from the 13 complete index items in the cleaned master workbook:

- **Technology Access:** laptop access, internet reliability, personal-device
  Likert item, and internet hours (weighted 2:2:2:1).
- **Digital Learning Engagement:** AI-use frequency, use of at least one online
  learning resource, and confidence using technology.
- **Mentorship & Guidance:** having a mentor and mentor encouragement.
- **Opportunity Access & Awareness:** knowing quality resources, knowing how
  to access opportunities, not having missed an opportunity, and confidence
  that the current environment supports a desired career.

Each item is scaled to 0–100; the four dimension means each carry 25% of POI
v1. This is the methodology in `POI.pdf`. It differs from the five equal
20-point pillars in the project brief, so this dashboard does not invent or
present those alternative pillars as the published index. The displayed score
bands follow the brief and are descriptive only; they are not validated
classifications in the POI v1 report.

The analytical sample is 411 complete standardized responses. The two shorter
forms contain 60 English and 43 Urdu responses but do not have the 13 required
items; the report excludes those 103 respondents from POI scoring. The sample
is a convenience survey, not a nationally representative probability sample.
Associations are descriptive, not causal. See `docs/data-audit.md` and the
methodology drawer in the dashboard for the source audit and limitations.
