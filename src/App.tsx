import { useEffect, useMemo, useState } from "react";
import {
  getIncomeBand,
  getScoreBand,
  parsePoiCsv,
  type PoiResponse,
} from "./data/poi";
import ChartCard from "./components/ChartCard";
import ReportReader from "./components/ReportReader";
import { SiteFooter, SiteHeader } from "./components/SiteChrome";
import "./App.css";

type Filters = {
  province: string;
  setting: string;
  institution: string;
  aiUsage: string;
  income: string;
  tier: string;
};

type ChartValue = {
  label: string;
  value: number;
  count: number;
  detail?: string;
};

const emptyFilters: Filters = {
  province: "",
  setting: "",
  institution: "",
  aiUsage: "",
  income: "",
  tier: "",
};

const bands = [
  { label: "Exceptional opportunity", min: 90, color: "#334155" },
  { label: "High opportunity", min: 75, color: "#526779" },
  { label: "Moderate", min: 60, color: "#D6A53D" },
  { label: "Low", min: 40, color: "#B45309" },
  { label: "Critical opportunity gap", min: 0, color: "#A43D36" },
];

const aiOptions = ["Daily", "Weekly", "Occasionally", "Never"];
const incomeOptions = [
  "Below 20,000",
  "20,000–50,000",
  "50,000–100,000",
  "100,000–500,000",
  "Above 500,000",
  "Ambiguous (excluded)",
  "Not reported",
];
const aspirationColors = [
  "#334155",
  "#B45309",
  "#526779",
  "#8A8176",
  "#9A493B",
  "#A8A18D",
];
const teamMembers = [
  {
    name: "Lubaisha Shaikh",
    role: "Director",
    image: `${import.meta.env.BASE_URL}ceo.jpg`,
    alt: "Portrait of Lubaisha Sheikh",
    isPlaceholder: false,
  },
  {
    name: "Abdul Waris Ghazi",
    role: "Director",
    image: `${import.meta.env.BASE_URL}user.png`,
    alt: "Illustrated avatar",
  },
];
const minimumGroupSize = 5;
const minimumScatterSize = 10;

function average(responses: PoiResponse[]) {
  return responses.length
    ? responses.reduce((total, response) => total + response.score, 0) /
        responses.length
    : 0;
}

function uniqueCount(values: string[]) {
  return new Set(
    values.map((value) => value.trim().toLowerCase()).filter(Boolean),
  ).size;
}

function groupBy(
  responses: PoiResponse[],
  getKey: (response: PoiResponse) => string,
): ChartValue[] {
  const grouped = new Map<string, PoiResponse[]>();
  responses.forEach((response) => {
    const key = getKey(response);
    if (!key) return;
    grouped.set(key, [...(grouped.get(key) ?? []), response]);
  });
  return [...grouped.entries()]
    .map(([label, values]) => ({
      label,
      count: values.length,
      value: average(values),
    }))
    .filter((entry) => entry.count >= minimumGroupSize)
    .sort((a, b) => b.value - a.value);
}

function formatScore(value: number) {
  return value.toFixed(1);
}

function formatCount(value: number) {
  return new Intl.NumberFormat("en").format(value);
}

function HorizontalBars({
  values,
  metric = "score",
  accent = "#334155",
  maxValue = 100,
  countTotal,
  emptyText = `No reportable groups (n ≥ ${minimumGroupSize}) match these filters.`,
}: {
  values: ChartValue[];
  metric?: "score" | "count";
  accent?: string;
  maxValue?: number;
  countTotal?: number;
  emptyText?: string;
}) {
  if (!values.length) return <p className="empty-chart">{emptyText}</p>;
  const rowHeight = 34;
  const height = Math.max(130, values.length * rowHeight + 42);
  const left = 230;
  const right = 594;
  const width = right - left;
  const limit =
    metric === "count"
      ? Math.max(...values.map((entry) => entry.count), 1)
      : maxValue;

  return (
    <div className="chart-scroll">
      <svg
        className="chart-svg"
        viewBox={`0 0 620 ${height}`}
        role="img"
        aria-label={`${metric === "score" ? "Average POI score" : "Response count"} by category`}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const x = left + fraction * width;
          return (
            <g key={fraction}>
              <line
                x1={x}
                y1="8"
                x2={x}
                y2={height - 26}
                className="chart-gridline"
              />
              <text
                x={x}
                y={height - 8}
                textAnchor="middle"
                className="chart-tick"
              >
                {Math.round(fraction * limit)}
              </text>
            </g>
          );
        })}
        {values.map((entry, index) => {
          const y = 17 + index * rowHeight;
          const value = metric === "score" ? entry.value : entry.count;
          const barWidth = (value / limit) * width;
          const share = countTotal ? (entry.count / countTotal) * 100 : 0;
          const detail =
            metric === "score"
              ? `${entry.label}: ${formatScore(entry.value)} average POI; n=${entry.count} (${share.toFixed(1)}% of respondents)`
              : `${entry.label}: ${entry.count} respondents (${share.toFixed(1)}% of respondents)`;
          return (
            <g key={entry.label}>
              <title>{detail}</title>
              <text
                x={left - 12}
                y={y + 13}
                textAnchor="end"
                className="chart-label"
              >
                {entry.label.length > 32
                  ? `${entry.label.slice(0, 30)}…`
                  : entry.label}
              </text>
              <rect
                x={left}
                y={y}
                width={width}
                height="17"
                rx="2"
                className="chart-track"
              />
              <rect
                x={left}
                y={y}
                width={Math.max(barWidth, 1)}
                height="17"
                rx="2"
                fill={accent}
                className="chart-bar"
              />
              <text
                x={Math.min(left + barWidth + 7, right - 29)}
                y={y + 13}
                className="chart-value"
              >
                {metric === "score" ? formatScore(value) : formatCount(value)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function ScatterPlot({
  responses,
  xValue,
  xLabel,
  xTicks,
  description,
  yValue = (response) => response.score,
  yLabel = "POI score",
  yTicks = [0, 25, 50, 75, 100].map((value) => ({
    value,
    label: String(value),
  })),
}: {
  responses: PoiResponse[];
  xValue: (response: PoiResponse) => number | null;
  xLabel: string;
  xTicks: { value: number; label: string }[];
  description: string;
  yValue?: (response: PoiResponse) => number;
  yLabel?: string;
  yTicks?: { value: number; label: string }[];
}) {
  if (responses.length < minimumScatterSize) {
    return (
      <p className="empty-chart">
        Scatter points are hidden for groups with fewer than{" "}
        {minimumScatterSize} responses.
      </p>
    );
  }
  const plot = { left: 56, top: 16, right: 596, bottom: 232 };
  const yMin = yTicks[0].value;
  const yMax = yTicks.at(-1)!.value;
  const y = (value: number) =>
    plot.bottom - ((value - yMin) / (yMax - yMin)) * (plot.bottom - plot.top);
  const x = (value: number) =>
    plot.left +
    ((value - xTicks[0].value) / (xTicks.at(-1)!.value - xTicks[0].value)) *
      (plot.right - plot.left);

  return (
    <div className="chart-scroll">
      <svg
        className="chart-svg scatter-svg"
        viewBox="0 0 620 270"
        role="img"
        aria-label={description}
      >
        {yTicks.map((tick) => (
          <g key={tick.value}>
            <line
              x1={plot.left}
              y1={y(tick.value)}
              x2={plot.right}
              y2={y(tick.value)}
              className="chart-gridline"
            />
            <text
              x={plot.left - 10}
              y={y(tick.value) + 4}
              textAnchor="end"
              className="chart-tick"
            >
              {tick.label}
            </text>
          </g>
        ))}
        {xTicks.map((tick) => (
          <g key={tick.value}>
            <line
              x1={x(tick.value)}
              y1={plot.top}
              x2={x(tick.value)}
              y2={plot.bottom}
              className="chart-gridline vertical"
            />
            <text
              x={x(tick.value)}
              y={plot.bottom + 18}
              textAnchor="middle"
              className="chart-tick"
            >
              {tick.label}
            </text>
          </g>
        ))}
        {responses.map((response, index) => {
          const xValueForPoint = xValue(response);
          if (xValueForPoint === null) return null;
          const jitter = ((index * 37) % 17) - 8;
          const cx = x(xValueForPoint) + jitter;
          const pointY = yValue(response);
          const cy = y(pointY);
          return (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r="3.5"
              fill="#334155"
              fillOpacity="0.48"
              stroke="#fff"
              strokeWidth="0.8"
            >
              <title>
                {`${xLabel}: ${xTicks.find((tick) => tick.value === xValueForPoint)?.label ?? xValueForPoint}; ${yLabel}: ${formatScore(pointY)}; POI ${formatScore(response.score)}; n=1 (${responses.length ? (100 / responses.length).toFixed(1) : "0.0"}% of plotted responses)`}
              </title>
            </circle>
          );
        })}
        <text
          x={(plot.left + plot.right) / 2}
          y="265"
          textAnchor="middle"
          className="chart-axis-label"
        >
          {xLabel}
        </text>
        <text
          x="15"
          y={(plot.top + plot.bottom) / 2}
          textAnchor="middle"
          transform={`rotate(-90 15 ${(plot.top + plot.bottom) / 2})`}
          className="chart-axis-label"
        >
          {yLabel}
        </text>
      </svg>
    </div>
  );
}

function ScoreDistribution({ responses }: { responses: PoiResponse[] }) {
  if (!responses.length) {
    return <p className="empty-chart">No respondents match these filters.</p>;
  }
  const bins = Array.from({ length: 10 }, (_, index) => {
    const start = index * 10;
    const end = start + 10;
    const values = responses.filter(
      (response) => response.score >= start && response.score < end,
    );
    return { start, end, count: values.length };
  });
  const max = Math.max(...bins.map((bin) => bin.count), 1);
  const top = 24;
  const bottom = 220;
  const barSpace = 47;
  const chartHeight = bottom - top;
  const getColor = (score: number) =>
    bands.find((band) => score >= band.min)!.color;

  return (
    <div className="chart-scroll">
      <svg
        className="chart-svg"
        viewBox="0 0 620 276"
        role="img"
        aria-label="Distribution of POI scores in ten-point score ranges"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const y = bottom - fraction * chartHeight;
          return (
            <g key={fraction}>
              <line x1="46" y1={y} x2="604" y2={y} className="chart-gridline" />
              <text x="38" y={y + 4} textAnchor="end" className="chart-tick">
                {Math.round(max * fraction)}
              </text>
            </g>
          );
        })}
        {bins.map((bin, index) => {
          const x = 56 + index * barSpace;
          const height = (bin.count / max) * chartHeight;
          return (
            <g key={bin.start}>
              <title>{`${bin.start}–${bin.end}: ${bin.count} respondents (${responses.length ? ((bin.count / responses.length) * 100).toFixed(1) : "0.0"}%)`}</title>
              <rect
                x={x}
                y={bottom - height}
                width="34"
                height={height}
                fill={getColor(bin.start)}
                rx="2"
              />
              <text
                x={x + 17}
                y={bottom + 17}
                textAnchor="middle"
                className="chart-tick"
              >
                {bin.start}
              </text>
            </g>
          );
        })}
        <text x="330" y="266" textAnchor="middle" className="chart-axis-label">
          POI score band · bar width = 10 points
        </text>
      </svg>
    </div>
  );
}

function AspirationDonut({ responses }: { responses: PoiResponse[] }) {
  const counts = new Map<string, number>();
  responses.forEach((response) => {
    counts.set(response.aspiration, (counts.get(response.aspiration) ?? 0) + 1);
  });
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const primary = sorted.slice(0, 5);
  const remainingCount = sorted
    .slice(5)
    .reduce((sum, item) => sum + item[1], 0);
  const entries = [
    ...primary.map(([label, count]) => ({ label, count })),
    ...(remainingCount
      ? [{ label: "All other fields", count: remainingCount }]
      : []),
  ];
  const total = entries.reduce((sum, entry) => sum + entry.count, 0);
  const circumference = 2 * Math.PI * 64;
  let offset = 0;

  if (!total)
    return <p className="empty-chart">No responses match these filters.</p>;

  return (
    <div className="donut-layout">
      <svg
        viewBox="0 0 210 210"
        role="img"
        aria-label="Career aspirations among filtered respondents"
      >
        <circle
          cx="105"
          cy="105"
          r="64"
          fill="none"
          stroke="#E5E7EB"
          strokeWidth="22"
        />
        {entries.map((entry, index) => {
          const length = (entry.count / total) * circumference;
          const segmentOffset = offset;
          offset += length;
          return (
            <circle
              key={entry.label}
              cx="105"
              cy="105"
              r="64"
              fill="none"
              stroke={aspirationColors[index % aspirationColors.length]}
              strokeWidth="22"
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={-segmentOffset}
              transform="rotate(-90 105 105)"
            >
              <title>
                {`${entry.label}: ${entry.count} respondents (${((entry.count / total) * 100).toFixed(1)}%)`}
              </title>
            </circle>
          );
        })}
        <text x="105" y="100" textAnchor="middle" className="donut-total">
          {formatCount(total)}
        </text>
        <text x="105" y="120" textAnchor="middle" className="donut-caption">
          responses
        </text>
      </svg>
      <div className="donut-legend">
        {entries.map((entry, index) => (
          <div className="legend-row" key={entry.label}>
            <span
              className="legend-swatch"
              style={{
                background: aspirationColors[index % aspirationColors.length],
              }}
            />
            <span className="legend-name">{entry.label}</span>
            <span className="legend-value tabular-nums">
              {entry.count}{" "}
              <span>{((entry.count / total) * 100).toFixed(0)}%</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SelectFilter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="filter-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All {label.toLowerCase()}</option>
        {options.map((option) => (
          <option value={option} key={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function App() {
  const [responses, setResponses] = useState<PoiResponse[]>([]);
  const [excludedRows, setExcludedRows] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState<Filters>(emptyFilters);

  useEffect(() => {
    let active = true;
    const source =
      import.meta.env.VITE_POI_CSV_URL ||
      `${import.meta.env.BASE_URL}data/poi-responses.csv`;

    fetch(source)
      .then((response) => {
        if (!response.ok)
          throw new Error(`Dataset request failed (${response.status}).`);
        return response.text();
      })
      .then((text) => {
        const dataset = parsePoiCsv(text);
        if (active) {
          setResponses(dataset.responses);
          setExcludedRows(dataset.excludedRows);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "The dataset could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const optionSets = useMemo(
    () => ({
      province: [
        ...new Set(responses.map((response) => response.province)),
      ].sort(),
      setting: [
        ...new Set(responses.map((response) => response.setting)),
      ].sort(),
      institution: [
        ...new Set(responses.map((response) => response.institution)),
      ].sort(),
      aiUsage: aiOptions,
      income: incomeOptions,
      tier: bands.map((band) => band.label),
    }),
    [responses],
  );

  const filtered = useMemo(
    () =>
      responses.filter((response) => {
        if (filters.province && response.province !== filters.province)
          return false;
        if (filters.setting && response.setting !== filters.setting)
          return false;
        if (filters.institution && response.institution !== filters.institution)
          return false;
        if (filters.aiUsage && response.aiUsage !== filters.aiUsage)
          return false;
        if (filters.income && getIncomeBand(response.income) !== filters.income)
          return false;
        if (filters.tier && getScoreBand(response.score) !== filters.tier)
          return false;
        return true;
      }),
    [responses, filters],
  );

  const provinceData = useMemo(
    () => groupBy(filtered, (response) => response.province),
    [filtered],
  );
  const settingData = useMemo(
    () => groupBy(filtered, (response) => response.setting),
    [filtered],
  );
  const parentEducationData = useMemo(
    () => groupBy(filtered, (response) => response.parentEducation),
    [filtered],
  );
  const institutionData = useMemo(
    () => groupBy(filtered, (response) => response.institution),
    [filtered],
  );
  const aiUsageData = useMemo(
    () =>
      aiOptions
        .map((label) => ({
          label,
          count: filtered.filter((response) => response.aiUsage === label)
            .length,
          value: 0,
        }))
        .filter((entry) => entry.count >= minimumGroupSize),
    [filtered],
  );
  const barrierData = useMemo(() => {
    const totals = new Map<string, number>();
    filtered.forEach((response) => {
      response.barriers.forEach((barrier) => {
        totals.set(barrier, (totals.get(barrier) ?? 0) + 1);
      });
    });
    return [...totals.entries()]
      .map(([label, count]) => ({ label, count, value: count }))
      .filter((entry) => entry.count >= minimumGroupSize)
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [filtered]);
  const incomeTicks = [
    "Below 20,000",
    "20,000–50,000",
    "50,000–100,000",
    "100,000–500,000",
    "Above 500,000",
  ].map((label, index) => ({ value: index, label }));
  const incomeResponses = filtered.filter((response) =>
    incomeTicks.some((tick) => tick.label === getIncomeBand(response.income)),
  );
  const confidenceTicks = [1, 2, 3, 4, 5].map((value) => ({
    value,
    label: String(value),
  }));
  const avg = average(filtered);
  const lowestDimension = [
    {
      label: "Technology access",
      value:
        filtered.reduce((sum, item) => sum + item.dimensions.technology, 0) /
        (filtered.length || 1),
    },
    {
      label: "Digital learning",
      value:
        filtered.reduce(
          (sum, item) => sum + item.dimensions.digitalLearning,
          0,
        ) / (filtered.length || 1),
    },
    {
      label: "Mentorship",
      value:
        filtered.reduce((sum, item) => sum + item.dimensions.mentorship, 0) /
        (filtered.length || 1),
    },
    {
      label: "Opportunity access",
      value:
        filtered.reduce(
          (sum, item) => sum + item.dimensions.opportunityAccess,
          0,
        ) / (filtered.length || 1),
    },
  ].sort((a, b) => a.value - b.value)[0];
  const selectedFilterCount = Object.values(filters).filter(Boolean).length;
  const updateFilter = (key: keyof Filters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }));

  if (loading) {
    return (
      <main className="loading-state">
        <p>Loading the Pakistan Opportunity Index…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="error-state">
        <p className="kicker">OPPORTUNITY MAPPING LAB · DATA STATUS</p>
        <h1>We couldn’t load the survey data.</h1>
        <p>{error}</p>
        <p className="error-help">
          Check the CSV URL and its sharing permissions, or restore
          <code> public/data/poi-responses.csv</code>.
        </p>
      </main>
    );
  }

  return (
    <main className="site-shell">
      <SiteHeader />

      <section className="intro" id="top">
        <div className="intro-grid">
          <div>
            <h1>Opportunity is shaped by more than access alone.</h1>
            <p className="intro-copy">
              A survey-based view of how technology, digital learning,
              mentorship and opportunity awareness intersect across Pakistan.
            </p>
          </div>
        </div>
      </section>

      <section
        className="summary-section"
        id="overview"
        aria-label="Survey summary"
      >
        <div className="section-lead">
          <p className="kicker">THE SAMPLE</p>
          <p className="section-context">
            {filtered.length === responses.length
              ? "A snapshot of the index-eligible survey sample."
              : `Showing ${formatCount(filtered.length)} of ${formatCount(responses.length)} respondents`}
          </p>
        </div>
        <div className="kpi-grid">
          <article className="kpi-card">
            <span className="kpi-label">Index responses</span>
            <strong className="kpi-number">
              {formatCount(filtered.length)}
            </strong>
            <span className="kpi-note">Complete POI observations</span>
          </article>
          <article className="kpi-card">
            <span className="kpi-label">Average POI score</span>
            <strong className="kpi-number">
              {formatScore(avg)}
              <small> / 100</small>
            </strong>
            <span className="kpi-note">Four equally weighted dimensions</span>
          </article>
          <article className="kpi-card">
            <span className="kpi-label">Cities &amp; towns</span>
            <strong className="kpi-number">
              {uniqueCount(filtered.map((item) => item.city))}
            </strong>
            <span className="kpi-note">Distinct self-reported locations</span>
          </article>
          <article className="kpi-card">
            <span className="kpi-label">Institution types</span>
            <strong className="kpi-number">
              {uniqueCount(filtered.map((item) => item.institution))}
            </strong>
            <span className="kpi-note">Not a count of individual schools</span>
          </article>
          <article className="kpi-card">
            <span className="kpi-label">University cities</span>
            <strong className="kpi-number">
              {uniqueCount(
                filtered
                  .map((item) => item.universityCity)
                  .filter((city) => city.toLowerCase() !== "nill"),
              )}
            </strong>
            <span className="kpi-note">
              Where a university location was provided
            </span>
          </article>
        </div>
      </section>

      <section className="filter-section" aria-label="Dashboard filters">
        <div className="filter-topline">
          <div>
            <p className="kicker">EXPLORE THE SAMPLE</p>
            <p className="filter-subtitle">
              Filter every chart by respondent group.
            </p>
          </div>
          <button
            className="reset-button"
            type="button"
            onClick={() => setFilters(emptyFilters)}
            disabled={!selectedFilterCount}
          >
            Reset filters <span aria-hidden="true">↺</span>
          </button>
        </div>
        <div className="filter-grid">
          <SelectFilter
            label="Province / region"
            value={filters.province}
            options={optionSets.province}
            onChange={(value) => updateFilter("province", value)}
          />
          <SelectFilter
            label="Community setting"
            value={filters.setting}
            options={optionSets.setting}
            onChange={(value) => updateFilter("setting", value)}
          />
          <SelectFilter
            label="Institution type"
            value={filters.institution}
            options={optionSets.institution}
            onChange={(value) => updateFilter("institution", value)}
          />
          <SelectFilter
            label="AI use"
            value={filters.aiUsage}
            options={optionSets.aiUsage}
            onChange={(value) => updateFilter("aiUsage", value)}
          />
          <SelectFilter
            label="Income band"
            value={filters.income}
            options={optionSets.income}
            onChange={(value) => updateFilter("income", value)}
          />
          <SelectFilter
            label="POI classification"
            value={filters.tier}
            options={optionSets.tier}
            onChange={(value) => updateFilter("tier", value)}
          />
        </div>
        <div className="filter-status" aria-live="polite">
          <span className="status-dot" />
          {formatCount(filtered.length)} respondents in view
          {selectedFilterCount > 0 && (
            <span>
              {" "}
              · {selectedFilterCount} active{" "}
              {selectedFilterCount === 1 ? "filter" : "filters"}
            </span>
          )}
          <span> · groups under n=5 suppressed; scatter hidden below n=10</span>
        </div>
      </section>

      {excludedRows > 0 && (
        <p className="data-warning" role="status">
          {excludedRows} rows were excluded because one or more POI v1 scoring
          responses were missing or unrecognised. No scores are imputed.
        </p>
      )}

      {filtered.length > 0 ? (
        <section className="finding-callout" aria-label="Key finding">
          <div className="finding-index">01</div>
          <div>
            <p className="kicker">A PATTERN IN THIS SAMPLE</p>
            <h2>{lowestDimension.label} is the lowest-scoring dimension.</h2>
            <p>
              Among the respondents currently in view, this dimension averages{" "}
              <strong>{formatScore(lowestDimension.value)} / 100</strong>. Group
              differences are descriptive associations, not evidence of cause.
            </p>
          </div>
          <div className="finding-score">
            <strong>{formatScore(lowestDimension.value)}</strong>
            <span>dimension mean</span>
          </div>
        </section>
      ) : (
        <p className="data-warning" role="status">
          No respondents match these filters. Reset the filters to restore the
          full sample.
        </p>
      )}

      <section className="visual-section visual-section--place" id="geography">
        <div className="section-title">
          <div>
            <p className="kicker">01 : PLACE &amp; INSTITUTION</p>
            <h2>Opportunity differs across settings.</h2>
          </div>
          <p className="section-summary">
            Average POI scores describe the filtered sample. Small group counts
            should be interpreted with care.
          </p>
        </div>
        <div className="chart-grid">
          <ChartCard
            eyebrow="GEOGRAPHY"
            title="Average score by province"
            description="Respondent averages · sorted by POI score"
            unit="0–100"
            footnote="Province-level response counts are shown in each tooltip."
          >
            <HorizontalBars
              values={provinceData}
              countTotal={filtered.length}
            />
          </ChartCard>
          <ChartCard
            eyebrow="SETTLEMENT"
            title="Urban, semi-urban &amp; rural"
            description="The report uses “peri-urban”; the workbook labels this “Semi-Urban”."
            unit="0–100"
            footnote="Mean POI by self-reported community setting."
          >
            <HorizontalBars
              values={settingData}
              accent="#B45309"
              countTotal={filtered.length}
            />
          </ChartCard>
          <ChartCard
            eyebrow="SCHOOLING"
            title="Institution type"
            description="A comparison of reported institution categories."
            unit="0–100"
            footnote="Categories are school/college and university types, not named institutions."
          >
            <HorizontalBars
              values={institutionData}
              accent="#526779"
              countTotal={filtered.length}
            />
          </ChartCard>
          <ChartCard
            eyebrow="FAMILY BACKGROUND"
            title="Parents’ highest education"
            description="Average POI by the highest reported parental attainment."
            unit="0–100"
            footnote="Values describe association in this sample; they are not causal estimates."
          >
            <HorizontalBars
              values={parentEducationData}
              accent="#334155"
              countTotal={filtered.length}
            />
          </ChartCard>
        </div>
      </section>

      <section
        className="visual-section visual-section--resources"
        id="analysis"
      >
        <div className="section-title">
          <div>
            <p className="kicker">02 : MATERIAL ACCESS</p>
            <h2>Household resources and opportunity.</h2>
          </div>
          <p className="section-summary">
            Income categories with ambiguous labels are excluded from this
            comparison, following the POI v1 report.
          </p>
        </div>
        <div className="chart-grid">
          <ChartCard
            eyebrow="HOUSEHOLD INCOME"
            title="Income band and individual POI scores"
            description="Each mark is one respondent; small horizontal jitter separates overlapping scores."
            className="chart-card-wide"
            footnote="“Above 100,000” and undisclosed income are omitted from this chart (n varies). The upper band combines brackets above PKR 500,000."
          >
            <ScatterPlot
              responses={incomeResponses}
              xValue={(response) =>
                incomeTicks.findIndex(
                  (tick) => tick.label === getIncomeBand(response.income),
                )
              }
              xLabel="Monthly household income · PKR"
              xTicks={incomeTicks}
              description="Individual POI scores across classifiable income brackets."
            />
          </ChartCard>
          <ChartCard
            eyebrow="SCORE DISTRIBUTION"
            title="The index across respondents"
            description="Ten-point bins, shaded by the requested score classifications."
            footnote="Bands follow the dashboard brief and are not validated POI v1 classifications."
          >
            <ScoreDistribution responses={filtered} />
            <div className="band-legend">
              {bands.map((band) => (
                <span key={band.label}>
                  <i style={{ background: band.color }} />
                  {band.label}
                </span>
              ))}
            </div>
          </ChartCard>
        </div>
      </section>

      <section className="visual-section visual-section--digital">
        <div className="section-title">
          <div>
            <p className="kicker">03 : DIGITAL LEARNING &amp; FUTURE</p>
            <h2>Tools, confidence and aspirations.</h2>
          </div>
          <p className="section-summary">
            AI frequency and career-resource confidence are self-reported; these
            measures do not establish impact.
          </p>
        </div>
        <div className="chart-grid">
          <ChartCard
            eyebrow="AI USE"
            title="Frequency of AI use"
            description="For learning or work · all response categories"
            footnote="“Occasionally” is the workbook’s response label for the non-daily category."
          >
            <HorizontalBars
              values={aiUsageData}
              metric="count"
              accent="#334155"
              countTotal={filtered.length}
            />
          </ChartCard>
          <ChartCard
            eyebrow="AI USE &amp; CAREER CONFIDENCE"
            title="AI use and career confidence"
            description="Each mark is one respondent; confidence is self-rated from 1 to 5."
            footnote="Career confidence is a self-reported resource rating and also contributes to POI v1."
          >
            <ScatterPlot
              responses={filtered}
              xValue={(response) => aiOptions.indexOf(response.aiUsage)}
              xLabel="AI use frequency"
              xTicks={aiOptions.map((label, value) => ({ value, label }))}
              yValue={(response) => response.careerConfidence}
              yLabel="Confidence (1–5)"
              yTicks={confidenceTicks}
              description="Individual career confidence ratings by AI-use frequency."
            />
          </ChartCard>
          <ChartCard
            eyebrow="CAREER CONFIDENCE"
            title="Confidence in available resources"
            description="Respondents rate how well their current environment supports their desired career, from 1 to 5."
            footnote="This confidence item also contributes to POI v1 opportunity-access scoring."
          >
            <ScatterPlot
              responses={filtered}
              xValue={(response) => response.careerConfidence}
              xLabel="Self-rated confidence · 1–5"
              xTicks={confidenceTicks}
              description="Individual POI scores against self-rated career-resource confidence."
            />
          </ChartCard>
          <ChartCard
            eyebrow="CAREER ASPIRATIONS"
            title="Fields respondents aspire to"
            description="Most frequent coded responses; remaining fields are grouped."
            footnote="The source includes a large “Other” category; it is retained as reported."
          >
            <AspirationDonut responses={filtered} />
          </ChartCard>
        </div>
      </section>

      <section className="visual-section visual-section--barriers barriers-section">
        <div className="section-title">
          <div>
            <p className="kicker">04 : PERCEIVED BARRIERS</p>
            <h2>What respondents say holds them back.</h2>
          </div>
          <p className="section-summary">
            Multiple selections are possible, so percentages can add up to more
            than 100%.
          </p>
        </div>
        <ChartCard
          eyebrow="BARRIERS TO SUCCESS"
          title="Most frequently reported barriers"
          description="Count of respondents selecting each barrier; multiple answers allowed."
          footnote="Seven source responses did not provide a barrier selection."
        >
          <HorizontalBars
            values={barrierData}
            metric="count"
            accent="#A43D36"
            countTotal={filtered.length}
          />
        </ChartCard>
      </section>

      <section className="methodology-section" id="methodology">
        <div className="methodology-intro">
          <div className="methodology-label">
            <p className="kicker">READ THE MEASURE</p>
          </div>
          <h2>What the index does and does not measure.</h2>
          <p>
            POI v1 is a study-specific composite of reported access and
            awareness. It is not a validated national ranking or a measure of
            future success.
          </p>
        </div>
        <div className="dimension-grid">
          {[
            [
              "01",
              "Technology access",
              "Laptop access, internet reliability, personal-device access and hours online.",
            ],
            [
              "02",
              "Digital learning",
              "AI-use frequency, online learning resources and confidence with technology.",
            ],
            [
              "03",
              "Mentorship & guidance",
              "Having a mentor and feeling encouraged by teachers or mentors.",
            ],
            [
              "04",
              "Opportunity access",
              "Knowledge of resources and scholarships, missed opportunities and career-resource confidence.",
            ],
          ].map(([number, title, description]) => (
            <article className="dimension-item" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
              <small>25% of overall score</small>
            </article>
          ))}
        </div>
        <div className="methodology-bottom">
          <div>
            <h3>Scoring bands shown in this dashboard</h3>
            <div className="score-band-list">
              {bands.map((band, index) => (
                <span key={band.label}>
                  <i style={{ background: band.color }} />
                  <b>{["90+", "75–89", "60–74", "40–59", "<40"][index]}</b>
                  {band.label}
                </span>
              ))}
            </div>
            <p className="method-note">
              These descriptive bands follow the dashboard brief; they are not
              classifications defined or validated in the POI v1 research
              report.
            </p>
            <p className="method-note">
              The project brief also proposes a separate five-pillar, 20-point
              model. Those pillars are not the four dimensions scored in the
              source report, so they are not presented as POI v1.
            </p>
          </div>
          <details className="method-details">
            <summary>Full methodology &amp; limitations</summary>
            <div>
              <p>
                Each item is converted to 0–100. The technology dimension uses a
                2:2:2:1 weighting for laptop, internet reliability, personal
                device and internet hours. Items within each remaining dimension
                are equally weighted; the four dimension means each contribute
                25% to the overall score. No missing item is imputed.
              </p>
              <p>
                The analytical sample includes 411 complete standardized
                responses. Two shorter forms (60 English and 43 Urdu responses)
                do not contain the index inputs and are not scored. The total
                across forms is 514, but only 411 are POI-eligible.
              </p>
              <p>
                This is a convenience survey, not a probability sample of
                Pakistan. Income is self-reported; “Above 100,000” and “Prefer
                not to say” are excluded from the report’s income comparisons.
                The contactable-professionals field was excluded because ranges
                were corrupted into dates. Findings are descriptive, not causal.
                The index is study-specific and has not been externally
                validated.
              </p>
              <p>
                Source: Pakistan Opportunity Index v1 methodology report and
                cleaned “Standardized Tally” worksheet. The repository CSV is
                de-identified; contact details, respondent identifiers,
                timestamps and free-text answers are not published here.
              </p>
            </div>
          </details>
        </div>
      </section>

      <section className="team-section" id="team" aria-labelledby="team-title">
        <div className="section-title">
          <div>
            <p className="kicker">THE PEOPLE BEHIND THE INDEX</p>
            <h2 id="team-title">Meet the team.</h2>
          </div>
          <p className="section-summary">
            The people coordinating the Opportunity Mapping Lab’s research and
            public-facing work.
          </p>
        </div>
        <div className="team-grid">
          {teamMembers.map((member) => (
            <article className="team-card" key={member.name}>
              <div className="team-portrait">
                <img src={member.image} alt={member.alt} loading="lazy" />
              </div>
              <div className="team-card-copy">
                <h3>{member.name}</h3>
                <p>{member.role}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ReportReader />

      <SiteFooter />
    </main>
  );
}

export default App;
