"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useState } from "react";
import { assetOwners, ownerOptions } from "../../lib/asset-taxonomy";
type Owner = {
  owner: string;
  project_manager: string;
  manager_email: string;
  manager_phone: string;
};
const blank = (owner = assetOwners[0]): Owner => ({
  owner,
  project_manager: "",
  manager_email: "",
  manager_phone: "",
});
export default function OwnerDetails() {
  const [rows, setRows] = useState<Owner[]>([]),
    [options, setOptions] = useState(assetOwners),
    [form, setForm] = useState<Owner>(blank()),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  async function load() {
    const [r, a] = await Promise.all([
      apiRequest("/api/owners"),
      apiRequest("/api/assets"),
    ]);
    const [d, assets] = (await Promise.all([r.json(), a.json()])) as any[];
    if (!r.ok) throw Error(d.error);
    if (!a.ok) throw Error(assets.error);
    setRows(d);
    setOptions(ownerOptions(assets));
    return d as Owner[];
  }
  useEffect(() => {
    load()
      .then((d) =>
        setForm(d.find((r) => r.owner === assetOwners[0]) || blank()),
      )
      .catch((e) => setError(e.message));
  }, []);
  return (
    <section id="owner-details" className="panel owner-details">
      <h2>Asset owner details</h2>
      <p>
        Assign a project manager for each owner. These details appear on every
        asset’s Contracts tab and contract review reminders.
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          setMessage("");
          try {
            const r = await apiRequest("/api/owners", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(form),
            });
            const d: any = await r.json();
            if (!r.ok) throw Error(d.error);
            await load();
            setMessage("Owner details and project manager saved.");
          } catch (e) {
            setError(e instanceof Error ? e.message : "Unable to save.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="form-grid">
          <label>
            Asset owner
            <select
              value={form.owner}
              onChange={(e) => {
                setForm(
                  rows.find((r) => r.owner === e.target.value) ||
                    blank(e.target.value),
                );
                setMessage("");
              }}
            >
              {options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label>
            Assigned project manager *
            <input
              required
              maxLength={200}
              value={form.project_manager}
              onChange={(e) =>
                setForm({ ...form, project_manager: e.target.value })
              }
            />
          </label>
          <label>
            Project manager email
            <input
              type="email"
              maxLength={254}
              value={form.manager_email}
              onChange={(e) =>
                setForm({ ...form, manager_email: e.target.value })
              }
            />
          </label>
          <label>
            Project manager phone
            <input
              type="tel"
              maxLength={60}
              value={form.manager_phone}
              onChange={(e) =>
                setForm({ ...form, manager_phone: e.target.value })
              }
            />
          </label>
        </div>
        <div className="form-footer">
          <p role="status">{message}</p>
          <button className="primary" disabled={busy}>
            {busy ? "Saving…" : "Save owner details"}
          </button>
        </div>
      </form>
    </section>
  );
}
