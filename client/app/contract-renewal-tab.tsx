"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useState } from "react";
import { Files } from "lucide-react";
import { contractStatus, type AssetContract } from "../lib/contracts";
export default function ContractRenewalTab({
  assetIds,
  owner,
  assetType,
  isAdmin = false,
}: {
  assetIds: string[];
  owner: string;
  assetType: string;
  isAdmin?: boolean;
}) {
  const [contracts, setContracts] = useState<AssetContract[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!isAdmin) {
      setContracts([]);
      setError("");
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    apiRequest("/api/contracts", { cache: "no-store" })
      .then(async (r) => {
        const d: any = await r.json();
        if (!r.ok) throw Error(d.error || "Unable to load contract renewals.");
        if (active) setContracts(d);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [retry, isAdmin]);
  const ids = new Set(assetIds),
    due = contracts.filter(
      (c) => ids.has(c.asset_id) && contractStatus(c.expiry_date).alert,
    ),
    expired = due.filter((c) => contractStatus(c.expiry_date).expired).length;
  const href =
    "/workspace?" +
    new URLSearchParams({
      view: "contracts",
      review: "due",
      ...(owner && { owner }),
      ...(assetType && { type: assetType }),
    }).toString();
  if (!isAdmin) return null;
  return (
    <section
      className="portfolio-renewal-tab no-print"
      aria-label="Contract renewal overview"
    >
      {error ? (
        <>
          <p className="error" role="alert">
            {error}
          </p>
          <button onClick={() => setRetry((n) => n + 1)}>
            Retry contract renewals
          </button>
        </>
      ) : (
        <a href={href} className={due.length ? "renewals-due" : ""}>
          <span className="renewal-icon">
            <Files size={25} />
          </span>
          <span className="renewal-copy">
            <strong>
              Contract renewals{" "}
              <span className="renewal-count">
                {loading ? "…" : due.length}
              </span>
            </strong>
            <small>
              {loading
                ? "Checking portfolio contracts…"
                : due.length
                  ? `${expired} expired · ${due.length - expired} due for review`
                  : "No contracts currently due for renewal"}{" "}
              · Two months’ notice
            </small>
          </span>
          <span className="renewal-action">View renewals</span>
        </a>
      )}
    </section>
  );
}
