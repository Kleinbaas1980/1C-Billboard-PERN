"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useState } from "react";
import { conditions, priorities, maintenanceTypes } from "../lib/ratings";
import { recordedTime } from "../lib/photo-stamp";
import type { AssessmentRecord } from "../lib/assessments";
export default function AssessmentWorkspace({
  asset,
  onSaved,
  onPhotos,
}: {
  asset: {
    id: string;
    condition: string;
    priority: string;
    maintenanceType: string;
    comments: string;
    photos: any[];
    lastAssessmentDate?: string;
    nextAssessmentDate?: string;
  };
  onSaved: () => Promise<void>;
  onPhotos: () => void;
}) {
  const [history, setHistory] = useState<AssessmentRecord[]>([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [form, setForm] = useState({
      assessmentDate: new Date().toLocaleDateString("en-CA", {
        timeZone: "Africa/Johannesburg",
      }),
      nextDueDate: "",
      condition: asset.condition,
      priority: asset.priority,
      maintenanceType: asset.maintenanceType,
      notes: asset.comments,
    });
  async function load() {
    const r = await apiRequest(
      "/api/assessments?asset=" + encodeURIComponent(asset.id),
    );
    const d: any = await r.json();
    if (!r.ok) throw Error(d.error);
    setHistory(d);
  }
  useEffect(() => {
    load()
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [asset.id]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const r = await apiRequest("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetId: asset.id, ...form }),
      });
      const d: any = await r.json();
      if (!r.ok) throw Error(d.error);
      await load();
      await onSaved();
      setMessage("Assessment saved with its own historic report and photos.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="assessment-workspace">
      <div className="assessment-summary">
        <div>
          <span>Last condition assessment</span>
          <strong>
            {asset.lastAssessmentDate || "No assessment history recorded"}
          </strong>
        </div>
        <div>
          <span>Next condition assessment due</span>
          <strong>{asset.nextAssessmentDate || "Not scheduled"}</strong>
        </div>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      <form className="assessment-form no-print" onSubmit={save}>
        <h2>Record condition assessment</h2>
        <p>
          This saves a fixed record of the ratings, notes and currently uploaded
          photos. Later changes to the asset won’t change this historic report.
        </p>
        <div className="form-grid">
          <label>
            Assessment date *
            <input
              required
              type="date"
              value={form.assessmentDate}
              onChange={(e) =>
                setForm({ ...form, assessmentDate: e.target.value })
              }
            />
          </label>
          <label>
            Next assessment due *
            <input
              required
              type="date"
              min={form.assessmentDate}
              value={form.nextDueDate}
              onChange={(e) =>
                setForm({ ...form, nextDueDate: e.target.value })
              }
            />
          </label>
          {[
            [
              "condition",
              "Condition rating",
              conditions.filter((c) => c !== "Not assessed"),
            ],
            ["priority", "Priority", priorities],
            ["maintenanceType", "Maintenance type", maintenanceTypes],
          ].map(([key, label, values]) => (
            <label key={String(key)}>
              {String(label)}
              <select
                required
                value={form[key as keyof typeof form]}
                onChange={(e) =>
                  setForm({ ...form, [String(key)]: e.target.value })
                }
              >
                {key === "condition" && (
                  <option value="Not assessed">Choose condition rating</option>
                )}
                {(values as string[]).map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          ))}
          <label className="full">
            Assessment notes
            <textarea
              maxLength={10000}
              rows={4}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </label>
        </div>
        <div className="assessment-photo-note">
          <span>
            {asset.photos.length} current photo
            {asset.photos.length === 1 ? "" : "s"} will be included.
          </span>
          <button type="button" onClick={onPhotos}>
            Add or review asset photos
          </button>
        </div>
        <button className="primary" disabled={busy}>
          {busy ? "Saving…" : "Save assessment & historic report"}
        </button>
      </form>
      <section className="assessment-history">
        <h2>Assessment history</h2>
        {loading ? (
          <p>Loading history…</p>
        ) : history.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Assessment</th>
                  <th>Condition / priority</th>
                  <th>Next due</th>
                  <th>Assessor / recorded</th>
                  <th>Report & photos</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{h.assessment_date}</td>
                    <td>
                      {h.condition}
                      <span>{h.priority}</span>
                    </td>
                    <td>{h.next_due_date}</td>
                    <td>
                      {h.recorded_by}
                      <span>{recordedTime(h.recorded_at)}</span>
                    </td>
                    <td>
                      <a
                        className="button"
                        target="_blank"
                        rel="noreferrer"
                        href={"/assessments/" + h.id + "/report"}
                      >
                        Historic report · {h.photo_count} photos
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No historic assessments have been recorded for this asset yet.</p>
        )}
      </section>
    </section>
  );
}
