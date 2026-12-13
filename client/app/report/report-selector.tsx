"use client";
export default function ReportSelector({
  assets,
  selected = "",
  owner = "",
  assetType = "",
  portfolios,
}: {
  assets: { id: string; location: string; company?: string }[];
  selected?: string;
  owner?: string;
  assetType?: string;
  portfolios?: string[];
}) {
  const owners =
    portfolios ||
    Array.from(
      new Set(assets.map((a) => a.company).filter((v): v is string => !!v)),
    );
  function go(nextOwner: string, asset = "") {
    const p = new URLSearchParams();
    if (asset) p.set("asset", asset);
    if (nextOwner) p.set("owner", nextOwner);
    if (assetType) p.set("type", assetType);
    window.location.href = "/report" + (p.size ? "?" + p : "");
  }
  return (
    <div className="report-scope-selector no-print">
      <label className="report-selector">
        Portfolio report
        <select
          aria-label="Choose a portfolio report"
          value={owner}
          onChange={(e) => go(e.target.value)}
        >
          <option value="">All portfolios — grouped report</option>
          {Array.from(new Set([...owners, ...(owner ? [owner] : [])])).map(
            (o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ),
          )}
        </select>
      </label>
      <label className="report-selector">
        Asset summary report
        <select
          aria-label="Choose an asset summary report"
          value={selected}
          onChange={(e) => go(owner, e.target.value)}
        >
          <option value="">
            {owner
              ? owner + " — portfolio overview"
              : "All assets — grouped by portfolio"}
          </option>
          {assets.map((a) => (
            <option key={a.id} value={a.id}>
              {a.id} — {a.location}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
