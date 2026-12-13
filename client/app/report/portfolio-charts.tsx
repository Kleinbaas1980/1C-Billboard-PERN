import { conditions, priorities, maintenanceTypes } from "../../lib/ratings";
import { assetTypes } from "../../lib/asset-taxonomy";
const conditionColors = [
  "#8897aa",
  "#087443",
  "#35b76e",
  "#edbb28",
  "#f17b28",
  "#d83245",
];
const priorityColors = ["#8897aa", "#d83245", "#f17b28", "#edbb28", "#3478db"];
const typeColors = [
  "#8897aa",
  "#f57920",
  "#3478db",
  "#169d79",
  "#d83245",
  "#8556cf",
  "#129eaf",
  "#dca721",
  "#cf4f93",
  "#45546b",
];
function shade(color: string) {
  return (
    "#" +
    color
      .slice(1)
      .match(/../g)!
      .map((v) =>
        Math.round(parseInt(v, 16) * 0.55)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
function Pie({
  title,
  subtitle,
  labels,
  colors,
  assets,
  field,
  fallback,
}: {
  title: string;
  subtitle: string;
  labels: string[];
  colors: string[];
  assets: any[];
  field: string;
  fallback: string;
}) {
  const counts = labels.map(
      (l) => assets.filter((a) => (a[field] || fallback) === l).length,
    ),
    total = counts.reduce((a, b) => a + b, 0);
  let angle = -Math.PI / 2;
  const slices = counts
    .map((n, i) => {
      const start = angle;
      angle += total ? (n / total) * Math.PI * 2 : 0;
      return {
        n,
        i,
        mid: (start + angle) / 2,
        path: `M160 150 L${160 + 125 * Math.cos(start)} ${150 + 125 * Math.sin(start)} A125 125 0 ${n / total > 0.5 ? 1 : 0} 1 ${160 + 125 * Math.cos(angle)} ${150 + 125 * Math.sin(angle)} Z`,
      };
    })
    .filter((s) => s.n);
  const leader = slices.reduce((best, s) => (s.n > best.n ? s : best), {
    n: 0,
    i: 0,
  });
  return (
    <section className="portfolio-chart professional-chart">
      <header className="chart-heading">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        <span className="chart-total">
          <b>{total}</b>
          <small>ASSETS</small>
        </span>
      </header>
      <div className="chart-body">
        {total ? (
          <div className="chart-visual">
            <svg
              viewBox="0 0 320 270"
              role="img"
              aria-label={
                title +
                " for " +
                total +
                " assets. " +
                slices.map((s) => labels[s.i] + ": " + s.n).join(", ")
              }
            >
              <defs>
                {slices.map((s) => (
                  <linearGradient
                    key={s.i}
                    id={`${field}-${s.i}`}
                    x1="0"
                    y1="0"
                    x2="0.7"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={colors[s.i]} />
                    <stop offset="100%" stopColor={shade(colors[s.i])} />
                  </linearGradient>
                ))}
              </defs>
              <ellipse
                cx="160"
                cy="233"
                rx="122"
                ry="17"
                fill="#15243b"
                opacity=".1"
              />
              {Array.from({ length: 18 }, (_, j) => 18 - j).map((depth) => (
                <g
                  key={depth}
                  transform={`translate(0 ${38 + depth}) scale(1 .72)`}
                  aria-hidden="true"
                >
                  {slices.map((s) =>
                    s.n === total ? (
                      <circle
                        key={s.i}
                        cx="160"
                        cy="150"
                        r="125"
                        fill={shade(colors[s.i])}
                      />
                    ) : (
                      <path key={s.i} d={s.path} fill={shade(colors[s.i])} />
                    ),
                  )}
                </g>
              ))}
              <g transform="translate(0 38) scale(1 .72)">
                {slices.map((s) =>
                  s.n === total ? (
                    <circle
                      key={s.i}
                      cx="160"
                      cy="150"
                      r="125"
                      fill={`url(#${field}-${s.i})`}
                      stroke="white"
                      strokeWidth="2"
                    >
                      <title>{labels[s.i] + ": " + s.n}</title>
                    </circle>
                  ) : (
                    <path
                      key={s.i}
                      d={s.path}
                      fill={`url(#${field}-${s.i})`}
                      stroke="white"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    >
                      <title>{`${labels[s.i]}: ${s.n} (${Math.round((s.n / total) * 100)}%)`}</title>
                    </path>
                  ),
                )}
              </g>
              {slices
                .filter((s) => s.n / total >= 0.08)
                .map((s) => (
                  <text
                    key={s.i}
                    x={160 + 82 * Math.cos(s.mid)}
                    y={43 + (150 + 82 * Math.sin(s.mid)) * 0.72}
                    textAnchor="middle"
                    fill="white"
                    fontSize="16"
                    fontWeight="750"
                    style={{
                      paintOrder: "stroke",
                      stroke: "#15243b55",
                      strokeWidth: 3,
                    }}
                  >
                    {Math.round((s.n / total) * 100)}%
                  </text>
                ))}
            </svg>
            <p className="chart-insight">
              <strong>{labels[leader.i]}</strong>
              <span>
                Largest share · {Math.round((leader.n / total) * 100)}%
              </span>
            </p>
          </div>
        ) : (
          <p className="chart-empty">No assets to chart</p>
        )}
        <ul aria-label={title + " breakdown"}>
          {labels.map((label, i) => (
            <li key={label} className={!counts[i] ? "chart-zero" : ""}>
              <i style={{ background: colors[i] }} />
              <span className="chart-legend-label">
                {label}
                <span className="chart-meter">
                  <span
                    style={{
                      width: (total ? (counts[i] / total) * 100 : 0) + "%",
                      background: colors[i],
                    }}
                  />
                </span>
              </span>
              <b>{counts[i]}</b>
              <small>
                {total ? Math.round((counts[i] / total) * 100) : 0}%
              </small>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
export default function PortfolioCharts({ assets }: { assets: any[] }) {
  return (
    <div className="portfolio-charts">
      <Pie
        title="Asset types"
        subtitle="Composition of your portfolio"
        labels={assetTypes}
        colors={["#f57920", "#3478db", "#169d79", "#8556cf", "#45546b"]}
        assets={assets}
        field="assetType"
        fallback="Billboards"
      />
      <Pie
        title="Condition ratings"
        subtitle="Current condition across assets"
        labels={conditions}
        colors={conditionColors}
        assets={assets}
        field="condition"
        fallback="Not assessed"
      />
      <Pie
        title="Maintenance priority"
        subtitle="Where attention is needed most"
        labels={priorities}
        colors={priorityColors}
        assets={assets}
        field="priority"
        fallback="Not assigned"
      />
      <Pie
        title="Maintenance type"
        subtitle="Distribution of planned work"
        labels={maintenanceTypes}
        colors={typeColors}
        assets={assets}
        field="maintenanceType"
        fallback="Not specified"
      />
    </div>
  );
}
