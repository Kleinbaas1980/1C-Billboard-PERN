"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useState } from "react";
import { contractStatus, type AssetContract } from "../lib/contracts";
export default function ContractRegister({
  assetIds,
  onOpen,
}: {
  assetIds: string[];
  onOpen: (id: string) => void;
}) {
  const [items, setItems] = useState<AssetContract[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [filter, setFilter] = useState("All contracts");
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("review") === "due")
      setFilter("Review due");
    apiRequest("/api/contracts")
      .then(async (r) => {
        const d = (await r.json()) as any;
        if (!r.ok) throw Error(d.error);
        setItems(d);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  const ids = new Set(assetIds),
    rows = items.filter(
      (c) =>
        ids.has(c.asset_id) &&
        (filter === "All contracts" || contractStatus(c.expiry_date).alert),
    );
  return (
    <section className="panel module-panel">
      <div className="panel-title">
        <div>
          <a className="text-button" href="/workspace">
            Back to portfolio overview
          </a>
          <h2>
            {filter === "Review due"
              ? "Contract renewals"
              : "Contract register"}
          </h2>
          <p>
            Admin access · signed documents, expiry dates and two-month review
            notices.
          </p>
        </div>
        <label>
          Show
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All contracts</option>
            <option>Review due</option>
          </select>
        </label>
      </div>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : loading ? (
        <p className="empty">Loading contracts…</p>
      ) : rows.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Asset / document</th>
                <th>Owner / project manager</th>
                <th>Signed</th>
                <th>Expires</th>
                <th>Review from</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.asset_id}</strong>
                    <span>{c.name}</span>
                  </td>
                  <td>
                    {c.owner}
                    <span>{c.project_manager || "Manager not assigned"}</span>
                  </td>
                  <td>{c.signed_date}</td>
                  <td>
                    {c.expiry_date}
                    <span
                      className={
                        "badge " +
                        (contractStatus(c.expiry_date).alert
                          ? "priority-P1"
                          : "")
                      }
                    >
                      {contractStatus(c.expiry_date).label}
                    </span>
                  </td>
                  <td>{contractStatus(c.expiry_date).reviewDate}</td>
                  <td>
                    <button onClick={() => onOpen(c.asset_id)}>
                      Manage contract
                    </button>
                    <a
                      className="contract-download-link"
                      href={"/api/contracts/" + c.id}
                    >
                      Download
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">
          <h3>
            {filter === "Review due"
              ? "No contracts due for renewal"
              : "No contracts in this view"}
          </h3>
          <p>
            Open an asset and choose its Contracts tab to upload a signed
            document and set its expiry date.
          </p>
        </div>
      )}
    </section>
  );
}
