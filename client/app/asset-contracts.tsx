"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useState, useRef } from "react";
import { contractStatus, type AssetContract } from "../lib/contracts";
import { recordedTime } from "../lib/photo-stamp";
type Owner = {
  owner: string;
  project_manager: string;
  manager_email: string;
  manager_phone: string;
};
export default function AssetContracts({
  asset,
  owner,
}: {
  asset: string;
  owner: string;
}) {
  const [items, setItems] = useState<AssetContract[]>([]),
    [details, setDetails] = useState<Owner | null>(null),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [signed, setSigned] = useState(""),
    [expiry, setExpiry] = useState("");
  const file = useRef<HTMLInputElement>(null);
  async function load() {
    const [r, o] = await Promise.all([
      apiRequest("/api/contracts?asset=" + encodeURIComponent(asset)),
      apiRequest("/api/owners"),
    ]);
    const [a, b] = (await Promise.all([r.json(), o.json()])) as any[];
    if (!r.ok) throw Error(a.error);
    if (!o.ok) throw Error(b.error);
    setItems(a);
    setDetails(b.find((d: Owner) => d.owner === owner) || null);
  }
  useEffect(() => {
    load()
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [asset, owner]);
  async function upload(e: React.FormEvent) {
    e.preventDefault();
    const selected = file.current?.files?.[0];
    if (!selected) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const f = new FormData();
      f.set("asset", asset);
      f.set("file", selected);
      f.set("signedDate", signed);
      f.set("expiryDate", expiry);
      const r = await apiRequest("/api/contracts", { method: "POST", body: f });
      const d: any = await r.json();
      if (!r.ok) throw Error(d.error);
      await load();
      if (file.current) file.current.value = "";
      setSigned("");
      setExpiry("");
      setMessage(
        "Contract saved. Review reminder starts two calendar months before expiry.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="asset-contracts">
      <h2>Asset contracts</h2>
      <div className="contract-manager">
        <h3>Assigned project manager</h3>
        <p>
          <strong>{details?.project_manager || "Not assigned"}</strong> ·{" "}
          {owner}
        </p>
        {details?.manager_email && <p>{details.manager_email}</p>}
        {details?.manager_phone && <p>{details.manager_phone}</p>}
        {!details && (
          <p>
            An admin can assign this owner’s project manager in Manage assessors
            → Asset owner details.
          </p>
        )}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      <form className="contract-upload no-print" onSubmit={upload}>
        <h3>Upload contract</h3>
        <div className="form-grid">
          <label>
            Contract document *
            <input
              ref={file}
              required
              type="file"
              accept=".pdf,.doc,.docx"
              disabled={busy}
            />
            <small>PDF or Word · up to 10 MB</small>
          </label>
          <label>
            Signed date *
            <input
              required
              type="date"
              value={signed}
              onChange={(e) => setSigned(e.target.value)}
            />
          </label>
          <label>
            Expiry date *
            <input
              required
              type="date"
              min={signed || undefined}
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
            />
          </label>
        </div>
        {expiry && /^\d{4}-\d{2}-\d{2}$/.test(expiry) && (
          <p>
            Review notice starts:{" "}
            <strong>{contractStatus(expiry).reviewDate}</strong> · two calendar
            months before expiry.
          </p>
        )}
        <button className="primary" disabled={busy}>
          {busy ? "Uploading…" : "Save contract"}
        </button>
      </form>
      {loading ? (
        <p>Loading contracts…</p>
      ) : items.length ? (
        <div className="contract-list">
          {items.map((c) => {
            const status = contractStatus(c.expiry_date);
            return (
              <article className="contract-card" key={c.id}>
                <div className="vehicle-section-title">
                  <h3>{c.name}</h3>
                  <span
                    className={"badge " + (status.alert ? "priority-P1" : "")}
                  >
                    {status.label}
                  </span>
                </div>
                <dl>
                  <div>
                    <dt>Signed</dt>
                    <dd>{c.signed_date}</dd>
                  </div>
                  <div>
                    <dt>Expiry</dt>
                    <dd>{c.expiry_date}</dd>
                  </div>
                  <div>
                    <dt>Review from</dt>
                    <dd>{status.reviewDate}</dd>
                  </div>
                  <div>
                    <dt>Uploaded</dt>
                    <dd>
                      {recordedTime(c.uploaded_at)} · {c.uploaded_by}
                    </dd>
                  </div>
                </dl>
                <a className="button" href={"/api/contracts/" + c.id}>
                  Download contract
                </a>
              </article>
            );
          })}
        </div>
      ) : (
        <p>No contracts uploaded for this asset yet.</p>
      )}
    </section>
  );
}
