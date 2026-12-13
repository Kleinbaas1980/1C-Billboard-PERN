"use client";
import { useId } from "react";
import { maintenanceStatus as status } from "../lib/maintenance-status";
import { assetTypes } from "../lib/asset-taxonomy";
type PortfolioAsset = {
  id: string;
  assetType: string;
  condition: string;
  priority: string;
};
export default function PortfolioInfographic({
  assets,
  owner,
  assetType,
  heading = "Your assets. A clearer view.",
}: {
  assets: PortfolioAsset[];
  owner: string;
  assetType: string;
  heading?: string;
}) {
  const chartId = useId().replaceAll(":", "");
  const total = assets.length;
  const metrics = [
    {
      label: "Good condition",
      n: assets.filter((a) => ["Good", "Very Good"].includes(a.condition))
        .length,
      filter: "Good condition",
      help: "Good and Very Good ratings. Unassessed assets are excluded from this count.",
    },
    {
      label: "Non-urgent",
      n: assets.filter((a) => /^P[234]/.test(a.priority)).length,
      filter: "Non-urgent",
      help: "P2, P3 and P4 assets. Assets without a priority are excluded from this count.",
    },
    {
      label: "Not overdue",
      n: assets.filter((a) => ["Scheduled", "Due soon"].includes(status(a)))
        .length,
      filter: "Not overdue",
      help: "Scheduled assets and assets due soon. Assets without maintenance or service targets are excluded from this count.",
    },
  ];
  const href = (filter: string, type = assetType) =>
    "/workspace?" +
    new URLSearchParams({
      view: "register",
      filter,
      ...(owner && { owner }),
      ...(type && { type }),
    }).toString();
  const groups = [
    ["P1", "Urgent", "#ff7a26"],
    ["P2", "High", "#f0f4fa"],
    ["P3", "Medium", "#ff9b54"],
    ["P4", "Low", "#d3dce9"],
    ["None", "Unassigned", "#8093ab"],
  ].map(([key, label, color]) => ({
    key,
    label,
    color,
    n: assets.filter((a) =>
      key === "None" ? !/^P[1-4]/.test(a.priority) : a.priority.startsWith(key),
    ).length,
  }));
  const max = Math.max(1, ...groups.map((g) => g.n));
  return (
    <section className="portfolio-infographic" aria-label="Portfolio insights">
      <header className="insight-intro">
        <div>
          <span>PORTFOLIO INTELLIGENCE</span>
          <h2>{heading}</h2>
        </div>
        <p>{total} assets in your current view</p>
      </header>
      <div className="portfolio-rings">
        {metrics.map((m) => {
          const pct = total ? Math.round((m.n / total) * 100) : 0;
          return (
            <article className="metric-ring-card" key={m.label}>
              <div className="metric-ring">
                <svg
                  viewBox="0 0 300 300"
                  role="img"
                  aria-label={`${m.label}: ${m.n} of ${total} assets, ${pct} percent`}
                >
                  <circle
                    cx="150"
                    cy="150"
                    r="135"
                    fill="none"
                    stroke="#ff7a26"
                    strokeWidth="2"
                  />
                  <circle
                    cx="150"
                    cy="150"
                    r="135"
                    fill="none"
                    stroke="#f9fcff"
                    strokeWidth="12"
                    strokeLinecap={pct ? "round" : "butt"}
                    strokeDasharray={`${total ? (m.n / total) * 848.23 : 0} 848.23`}
                    transform="rotate(-90 150 150)"
                  />
                </svg>
                <div className="metric-ring-copy">
                  <strong>{total ? pct + "%" : "—"}</strong>
                  <h3>{m.label}</h3>
                  <p>
                    {m.n} of {total} assets
                  </p>
                </div>
              </div>
              <a href={href(m.filter)}>View matching assets</a>
              <p className="metric-definition">{m.help}</p>
            </article>
          );
        })}
      </div>
      <div className="infographic-panels">
        <section className="insight-panel">
          <h3>Assets by type</h3>
          <p>Composition of this portfolio</p>
          <div className="asset-type-bars">
            {assetTypes.map((type) => {
              const n = assets.filter((a) => a.assetType === type).length;
              return (
                <a
                  key={type}
                  href={href("All assets", type)}
                  aria-label={`${type}: ${n} assets`}
                >
                  <span>{type}</span>
                  <span className="type-bar-track">
                    <i
                      style={{ width: (total ? (n / total) * 100 : 0) + "%" }}
                    />
                  </span>
                  <b>{n}</b>
                </a>
              );
            })}
          </div>
        </section>
        <section className="insight-panel">
          <h3>Maintenance priorities</h3>
          <p>Assets by assigned priority</p>
          {total ? (
            <div className="priority-cylinders">
              {groups.map((g) => {
                const height = (g.n / max) * 125;
                return (
                  <a
                    href={href(
                      g.key === "None" ? "Priority not assigned" : g.key,
                    )}
                    key={g.key}
                    aria-label={`${g.label}: ${g.n} assets`}
                  >
                    <svg
                      viewBox="0 0 90 200"
                      role="img"
                      aria-label={g.n + " " + g.label}
                    >
                      <defs>
                        <linearGradient
                          id={"cylinder-" + chartId + "-" + g.key}
                        >
                          <stop offset="0" stopColor={g.color} />
                          <stop offset=".6" stopColor={g.color} />
                          <stop
                            offset="1"
                            stopColor={
                              g.key === "None"
                                ? "#40516a"
                                : g.color === "#ff7a26" || g.color === "#ff9b54"
                                  ? "#ad3d00"
                                  : "#8797ac"
                            }
                          />
                        </linearGradient>
                      </defs>
                      {g.n > 0 && (
                        <>
                          <path
                            d={`M13 ${163 - height} A32 10 0 0 0 77 ${163 - height} V163 A32 10 0 0 1 13 163 Z`}
                            fill={
                              "url(#cylinder-" +
                              chartId +
                              "-" +
                              g.key +
                              ") " +
                              g.color
                            }
                          />
                          <ellipse
                            cx="45"
                            cy={163 - height}
                            rx="32"
                            ry="10"
                            fill={g.color}
                          />
                        </>
                      )}
                      <text
                        x="45"
                        y={g.n ? 140 - height : 150}
                        textAnchor="middle"
                        fill="white"
                        fontSize="21"
                        fontWeight="700"
                      >
                        {g.n}
                      </text>
                      <line
                        x1="5"
                        x2="85"
                        y1="177"
                        y2="177"
                        stroke="#ffffff40"
                      />
                    </svg>
                    <strong>{g.key === "None" ? "None" : g.key}</strong>
                    <small>{g.label}</small>
                  </a>
                );
              })}
            </div>
          ) : (
            <p className="insight-empty">No assets in this view.</p>
          )}
        </section>
      </div>
    </section>
  );
}
