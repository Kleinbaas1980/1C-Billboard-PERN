"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useState } from "react";
import { recordedTime } from "../lib/photo-stamp";
export default function ScanHistory({ asset }: { asset: string }) {
  const [rows, setRows] = useState<
      { id: string; assessor_name: string; scanned_at: string }[]
    >([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    apiRequest("/api/asset-visits?asset=" + encodeURIComponent(asset))
      .then(async (r) => {
        const d = (await r.json()) as any;
        if (!r.ok) throw Error(d.error);
        setRows(d);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [asset]);
  return (
    <section className="scan-history no-print">
      <h3>Recent assessor scans</h3>
      {error ? (
        <p role="alert">{error}</p>
      ) : loading ? (
        <p>Loading scans…</p>
      ) : rows.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Assessor</th>
                <th>Automatic scan date and time</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.assessor_name}</td>
                  <td>{recordedTime(r.scanned_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No assessor scans recorded yet.</p>
      )}
    </section>
  );
}
