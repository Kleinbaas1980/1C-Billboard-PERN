"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useState } from "react";
import { recordedTime } from "../lib/photo-stamp";
export default function ScanResponseHistory({
  asset,
  refresh = 0,
}: {
  asset: string;
  refresh?: number;
}) {
  const [rows, setRows] = useState<any[]>([]),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    apiRequest("/api/scan-submissions?asset=" + encodeURIComponent(asset))
      .then(async (r) => {
        const d: any = await r.json();
        if (!r.ok) throw Error(d.error);
        if (active) {
          setRows(d);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [asset, refresh]);
  return (
    <section className="scan-response-history">
      <h3>Completed scan forms</h3>
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : rows.length ? (
        rows.map((row) => (
          <details key={row.visit_id}>
            <summary>
              {recordedTime(row.submitted_at)} · {row.submitted_by}
            </summary>
            <p>Scanned: {recordedTime(row.scanned_at)}</p>
            <dl>
              {row.form.fields.map((f: any) => (
                <div key={f.id}>
                  <dt>{f.label}</dt>
                  <dd>
                    {typeof row.answers[f.id] === "boolean"
                      ? row.answers[f.id]
                        ? "Yes"
                        : "No"
                      : String(row.answers[f.id] ?? "Not recorded")}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        ))
      ) : (
        <p>No completed scan forms yet.</p>
      )}
    </section>
  );
}
