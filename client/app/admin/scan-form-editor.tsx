"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useState } from "react";
import { assetTypes } from "../../lib/asset-taxonomy";
import {
  coreFields,
  defaultScanForm,
  type ScanForm,
  type ScanField,
} from "../../lib/scan-forms";
import ScanFormFields from "../scan-form-fields";
export default function ScanFormEditor({ asset }: { asset?: string }) {
  const [type, setType] = useState("Billboards"),
    [form, setForm] = useState<ScanForm>(defaultScanForm()),
    [source, setSource] = useState(""),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [preview, setPreview] = useState(false),
    [answers, setAnswers] = useState<Record<string, any>>({});
  const query = asset
    ? "asset=" + encodeURIComponent(asset)
    : "type=" + encodeURIComponent(type);
  async function load() {
    setLoading(true);
    setError("");
    try {
      const r = await apiRequest("/api/scan-forms?" + query),
        d: any = await r.json();
      if (!r.ok) throw Error(d.error);
      setForm(d.form);
      setSource(d.source);
      setAnswers({});
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    setMessage("");
    void load();
  }, [asset, type]);
  function change(id: string, patch: Partial<ScanField>) {
    setForm((f) => ({
      ...f,
      fields: f.fields.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    }));
  }
  async function save() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const r = await apiRequest("/api/scan-forms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...(asset ? { asset } : { type }), form }),
        }),
        d: any = await r.json();
      if (!r.ok) throw Error(d.error);
      await load();
      setMessage("Scan form saved. New scans will use these fields.");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel scan-form-editor">
      <div className="panel-title">
        <div>
          <h2>Assessor scan form</h2>
          <p>
            {asset
              ? "Customise the form for " + asset + "."
              : "Set the default form for each asset type."}{" "}
            Asset identity, scan time and assessor identity are automatic.
          </p>
        </div>
        <button disabled={loading} onClick={() => setPreview(!preview)}>
          {preview ? "Edit fields" : "Preview assessor page"}
        </button>
      </div>
      {!asset && (
        <label className="scan-type-choice">
          Asset type
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {assetTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      {loading ? (
        <p>Loading form…</p>
      ) : preview ? (
        <section className="scan-form-preview">
          <div className="eyebrow">ASSESSOR PAGE PREVIEW</div>
          <h2>{asset || "ASSET-EXAMPLE"}</h2>
          <p>Asset owner · Advertiser</p>
          <div className="assessor-scan-record">
            <h3>Scan date and time</h3>
            <p>
              Recorded automatically when an authorised assessor scans the QR
              code.
            </p>
          </div>
          <ScanFormFields
            form={form}
            answers={answers}
            onChange={(id, value) => setAnswers({ ...answers, [id]: value })}
          />
          {form.showPhotos && (
            <p className="vehicle-help">
              Photo uploads will appear here, protected by the assessor’s upload
              password.
            </p>
          )}
          <p className="vehicle-help">
            Preview only. These entries are not submitted.
          </p>
        </section>
      ) : (
        <>
          <div className="scan-field-list">
            {form.fields.map((f, i) => (
              <section key={f.id} className="scan-field-editor">
                <label>
                  Field label
                  <input
                    maxLength={120}
                    value={f.label}
                    onChange={(e) => change(f.id, { label: e.target.value })}
                  />
                </label>
                <label>
                  Field type
                  <select
                    disabled={coreFields.some((c) => c.id === f.id)}
                    value={f.type}
                    onChange={(e) =>
                      change(f.id, {
                        type: e.target.value as ScanField["type"],
                        ...(e.target.value === "select" && {
                          options: ["Option 1", "Option 2"],
                        }),
                      })
                    }
                  >
                    {[
                      "text",
                      "textarea",
                      "number",
                      "date",
                      "select",
                      "checkbox",
                    ].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="scan-check">
                  <input
                    type="checkbox"
                    checked={f.required}
                    onChange={(e) =>
                      change(f.id, { required: e.target.checked })
                    }
                  />
                  Required
                </label>
                {f.type === "select" &&
                  !coreFields.some((c) => c.id === f.id) && (
                    <label>
                      Options (one per line)
                      <textarea
                        value={f.options?.join("\n") || ""}
                        onChange={(e) =>
                          change(f.id, { options: e.target.value.split("\n") })
                        }
                      />
                    </label>
                  )}
                <div className="actions">
                  <button
                    disabled={i === 0}
                    onClick={() =>
                      setForm((current) => {
                        const fields = [...current.fields];
                        [fields[i - 1], fields[i]] = [fields[i], fields[i - 1]];
                        return { ...current, fields };
                      })
                    }
                  >
                    Move up
                  </button>
                  <button
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        fields: current.fields.filter((x) => x.id !== f.id),
                      }))
                    }
                  >
                    Remove field
                  </button>
                </div>
              </section>
            ))}
          </div>
          <div className="actions">
            <button
              disabled={form.fields.length >= 30}
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  fields: [
                    ...current.fields,
                    {
                      id: "custom_" + crypto.randomUUID().replaceAll("-", ""),
                      label: "New field",
                      type: "text",
                      required: false,
                    },
                  ],
                }))
              }
            >
              Add custom field
            </button>
            {coreFields
              .filter((f) => !form.fields.some((x) => x.id === f.id))
              .map((f) => (
                <button
                  key={f.id}
                  disabled={form.fields.length >= 30}
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      fields: [...current.fields, { ...f }],
                    }))
                  }
                >
                  Add {f.label}
                </button>
              ))}
          </div>
          <label className="scan-check">
            <input
              type="checkbox"
              checked={form.showPhotos}
              onChange={(e) =>
                setForm({ ...form, showPhotos: e.target.checked })
              }
            />
            Show photo upload section
          </label>
          <p className="role-help">
            Removing a field affects new submissions only. Previous answers keep
            their original field labels and values.
          </p>
        </>
      )}
      <div className="form-footer">
        <button
          className="primary"
          disabled={busy || loading}
          onClick={() => void save()}
        >
          {busy ? "Saving…" : "Save scan form"}
        </button>
        {asset && source === "asset:" + asset && (
          <button
            disabled={busy}
            onClick={async () => {
              if (
                !confirm(
                  "Use the asset-type default form again? Existing answers will be kept.",
                )
              )
                return;
              setBusy(true);
              try {
                const r = await apiRequest("/api/scan-forms", {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ asset }),
                  }),
                  d: any = await r.json();
                if (!r.ok) throw Error(d.error);
                await load();
                setMessage("Using the asset-type default form.");
              } catch (e: any) {
                setError(e.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            Use type default
          </button>
        )}
      </div>
    </section>
  );
}
