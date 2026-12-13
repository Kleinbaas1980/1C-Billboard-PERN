"use client";
import { useEffect, useState } from "react";
import { useAuth, RequireAuth } from "@/contexts/auth-context";
import { apiRequest } from "@/services/http";
import ReportPrintOptions from "./print-options";
import ReportCover from "./report-cover";
import { normalizeAsset } from "../../lib/asset-taxonomy";
import { recordedTime } from "../../lib/photo-stamp";
import VehicleReport from "./vehicle-report";
import { serviceStatus } from "../../lib/vehicles";
import { conditions, priorities, isUrgent } from "../../lib/ratings";
import PrintControls from "./print-controls";
import ReportSelector from "./report-selector";
import { reportAssets, reportPortfolios } from "../../lib/report-portfolios";
import PortfolioInfographic from "../portfolio-infographic";

function PortfolioRegister({
  assets,
  photos,
}: {
  assets: any[];
  photos: any[];
}) {
  return (
    <section className="portfolio-register">
      <h2>Assets in this portfolio</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Asset</th>
              <th>Owner / type</th>
              <th>Location / advertiser</th>
              <th>Condition</th>
              <th>Priority</th>
              <th>Maintenance type</th>
              <th>Next due</th>
              <th>Photos</th>
            </tr>
          </thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a.id}>
                <td>
                  <a href={"/report?asset=" + encodeURIComponent(a.id)}>
                    {a.id}
                  </a>
                </td>
                <td>
                  {a.company}
                  <br />
                  <small>
                    {a.assetType}
                    {a.vehicle ? " · " + a.vehicle.registration : ""}
                  </small>
                </td>
                <td>
                  {a.location}
                  <br />
                  <small>{a.advertiser || "No advertiser recorded"}</small>
                </td>
                <td>{a.condition}</td>
                <td>{a.priority}</td>
                <td>{a.maintenanceType || "Not specified"}</td>
                <td>
                  {a.vehicle
                    ? [
                        a.vehicle.nextServiceKm === undefined
                          ? ""
                          : a.vehicle.nextServiceKm.toLocaleString() + " km",
                        a.vehicle.nextServiceDate,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "Not scheduled"
                    : a.next || "Not scheduled"}
                </td>
                <td>{photos.filter((p) => p.asset_id === a.id).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function AssetRecord({ asset: a, photos }: { asset: any; photos: any[] }) {
  return (
    <article className="report-asset" data-report-asset={a.id} key={a.id}>
      <header>
        <h2>
          <a href={"/report?asset=" + encodeURIComponent(a.id)}>{a.id}</a>
        </h2>
        <span className={"badge priority-" + a.priority.slice(0, 2)}>
          {a.priority}
        </span>
        <span className={"badge condition-" + a.condition.replaceAll(" ", "-")}>
          {a.condition}
        </span>
      </header>
      <div className="report-details">
        {[
          ["Asset owner", a.company],
          ["Asset type", a.assetType],
          ["Location", a.location],
          ["GPS coordinates", a.gps],
          ["Advertiser", a.advertiser],
          ["Advertiser contact", a.contact],
          ["Email", a.email],
          ["Phone", a.phone],
          ["Maintenance type", a.maintenanceType],
          ["Last maintenance", a.last],
          ["Next maintenance due", a.next],
          ["Last condition assessment", a.lastAssessmentDate],
          ["Next condition assessment due", a.nextAssessmentDate],
          ["Last recorded by", a.assessor],
        ]
          .filter(
            ([k]) =>
              a.assetType !== "Vehicles" ||
              ![
                "GPS coordinates",
                "Advertiser",
                "Advertiser contact",
                "Email",
                "Phone",
              ].includes(k),
          )
          .map(([k, v]) => (
            <div key={k}>
              <span>{k}</span>
              <b>{v || "Not recorded"}</b>
            </div>
          ))}
      </div>
      {a.assetType === "Vehicles" && a.vehicle && (
        <VehicleReport vehicle={a.vehicle} />
      )}
      <section className="report-comments">
        <h3>General comments</h3>
        <p>{a.comments || "No comments recorded."}</p>
      </section>
      <section>
        <h3>Asset photographs</h3>
        {photos.some((p) => p.asset_id === a.id) ? (
          <div className="report-photos">
            {photos
              .filter((p) => p.asset_id === a.id)
              .map((p: any, i: number) => (
                <figure key={p.id}>
                  <img
                    src={"/api/photos/" + p.id}
                    alt={"Asset photo " + (i + 1) + " for " + a.id}
                  />
                  <figcaption>
                    {a.id} · Photo {i + 1} · {p.name}
                    <br />
                    Uploaded: {recordedTime(p.uploaded_at)}
                    {p.scanned_at && (
                      <>
                        <br />
                        Scanned: {recordedTime(p.scanned_at)}
                      </>
                    )}
                    {p.uploaded_by && (
                      <>
                        <br />
                        Assessor: {p.uploaded_by}
                      </>
                    )}
                    {p.comment && <p>{p.comment}</p>}
                  </figcaption>
                </figure>
              ))}
          </div>
        ) : (
          <p>No photographs uploaded for this asset.</p>
        )}
      </section>
    </article>
  );
}
export default function Report() {
  const { user, loading: authLoading } = useAuth();
  const [allAssets, setAllAssets] = useState<any[]>([]),
    [loaded, setLoaded] = useState(false),
    [error, setError] = useState("");
  const [params, setParams] = useState<Record<string, string>>({});
  useEffect(() => {
    setParams(Object.fromEntries(new URLSearchParams(window.location.search)));
    if (!user) return;
    apiRequest("/api/assets")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw Error(d.error);
        setAllAssets(d.map(normalizeAsset));
        setLoaded(true);
      })
      .catch((e) => setError(e.message));
  }, [user]);
  if (authLoading) return <p>Loading account…</p>;
  if (!user)
    return (
      <RequireAuth>
        <span />
      </RequireAuth>
    );
  if (error)
    return (
      <div className="access-page">
        <h1>Report unavailable</h1>
        <p role="alert">{error}</p>
      </div>
    );
  if (!loaded) return <p>Loading report…</p>;
  const member = { displayName: user.name },
    owner = params.owner || "",
    assetType = params.type || "",
    scoped = reportAssets(allAssets, owner, assetType),
    assets = params.asset
      ? scoped.filter((a) => a.id === params.asset)
      : scoped,
    photos = assets.flatMap((a) => a.photos || []);
  const date = new Date().toLocaleDateString("en-ZA", {
      timeZone: "Africa/Johannesburg",
    }),
    groups = reportPortfolios(assets),
    portfolios = Array.from(
      new Set(
        allAssets
          .filter((a) => a.assetType !== "Vehicles")
          .map((a) => a.company)
          .filter(Boolean),
      ),
    ) as string[];
  return (
    <div className="report">
      <PrintControls />
      <ReportPrintOptions
        assets={assets.map((a) => ({
          id: a.id,
          company: a.company,
          location: a.location,
        }))}
      />
      <ReportSelector
        portfolios={portfolios}
        assets={reportAssets(allAssets, owner, assetType)}
        selected={params.asset ? String(params.asset) : ""}
        owner={owner}
        assetType={assetType}
      />
      <ReportCover
        title={
          params.asset
            ? "Asset summary report"
            : owner
              ? owner + " summary report"
              : "All portfolios summary report"
        }
        subtitle={
          params.asset
            ? "Asset " + String(params.asset)
            : [
                owner || "All asset owners",
                assetType || "All asset types",
              ].join(" · ")
        }
        details={[
          { label: "Report date", value: date },
          { label: "Prepared by", value: member.displayName },
          {
            label: params.asset ? "Location" : "Assets included",
            value: params.asset
              ? assets[0]?.location || "Asset not found"
              : assets.length,
          },
          {
            label: params.asset ? "Asset owner" : "Report scope",
            value: params.asset
              ? assets[0]?.company || "Not recorded"
              : "Grouped by portfolio · Charts, assets and photographs",
          },
        ]}
      />
      <header className="report-header">
        <div className="report-mark">
          <img src="/1c-logo-dark.png" alt="1C" />
        </div>
        <div>
          <div className="eyebrow">ASSET MANAGEMENT</div>
          <h1>
            {params.asset
              ? "Asset summary report"
              : params.owner
                ? String(params.owner) + " summary report"
                : "All portfolios summary report"}
          </h1>
          <p>
            {params.asset ? "Asset " + params.asset : "Portfolio overview"} ·{" "}
            {date}
          </p>
          <p>Prepared by {member.displayName}</p>
        </div>
      </header>
      <div className="report-metrics">
        <div>
          <b>{assets.length}</b>
          <span>Assets included</span>
        </div>
        <div>
          <b>{assets.filter(isUrgent).length}</b>
          <span>P1 — Urgent</span>
        </div>
        <div>
          <b>
            {
              assets.filter((a) => ["Poor", "Very Poor"].includes(a.condition))
                .length
            }
          </b>
          <span>Poor / Very Poor</span>
        </div>
        <div>
          <b>
            {
              assets.filter((a) =>
                a.assetType === "Vehicles"
                  ? serviceStatus(a)?.overdue
                  : a.next &&
                    a.next <
                      new Date().toLocaleDateString("en-CA", {
                        timeZone: "Africa/Johannesburg",
                      }),
              ).length
            }
          </b>
          <span>Maintenance overdue</span>
        </div>
      </div>
      {!assets.length && <p>No assets were found for this report.</p>}
      {params.asset ? (
        assets.map((a) => <AssetRecord key={a.id} asset={a} photos={photos} />)
      ) : (
        <>
          <nav
            className="report-contents no-print"
            aria-label="Portfolios in this report"
          >
            <h2>Portfolios in this report</h2>
            {groups.map((g, i) => (
              <a key={g.label} href={"#portfolio-" + i}>
                {g.label}
                <span>{g.assets.length} assets</span>
              </a>
            ))}
          </nav>
          {groups.map((g, i) => (
            <section
              className="report-portfolio"
              key={g.label}
              id={"portfolio-" + i}
            >
              <header className="report-portfolio-heading">
                <div className="eyebrow">
                  {g.shared ? "SHARED FLEET" : "ASSET OWNER PORTFOLIO"}
                </div>
                <h2>{g.label}</h2>
                <p>
                  {g.assets.length} assets · {g.assets.filter(isUrgent).length}{" "}
                  P1 urgent ·{" "}
                  {g.shared
                    ? "Included once across the report; available to all portfolios."
                    : "Portfolio charts followed by its asset register and individual asset reports."}
                </p>
              </header>
              <PortfolioInfographic
                heading={g.label + " overview"}
                assets={g.assets}
                owner={g.owner}
                assetType={g.shared ? "Vehicles" : assetType}
              />
              <PortfolioRegister assets={g.assets} photos={photos} />
              {g.assets.map((a) => (
                <AssetRecord key={a.id} asset={a} photos={photos} />
              ))}
            </section>
          ))}
        </>
      )}
      <footer className="report-footer">
        1C · Asset condition and maintenance summary · {date}
      </footer>
    </div>
  );
}
