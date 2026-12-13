"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useRef, useState } from "react";
import { recordedTime } from "../lib/photo-stamp";
import AssessorScanForm from "./assessor-scan-form";
export default function AssessorVisit({ asset }: { asset: string }) {
  const id = useRef("");
  const [visit, setVisit] = useState<{ id: string; scannedAt: string } | null>(
      null,
    ),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!id.current) id.current = crypto.randomUUID();
    let active = true;
    setError("");
    apiRequest("/api/asset-visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assetId: asset, requestId: id.current }),
    })
      .then(async (r) => {
        const d = (await r.json()) as any;
        if (!r.ok) throw Error(d.error);
        if (active) setVisit(d);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [asset, retry]);
  return (
    <>
      <section className="assessor-scan-record">
        <h2>Assessor scan record</h2>
        {visit ? (
          <>
            <strong>{recordedTime(visit.scannedAt)}</strong>
            <p>
              Recorded automatically by the server. This date and time cannot be
              edited.
            </p>
          </>
        ) : error ? (
          <>
            <p className="error" role="alert">
              {error}
            </p>
            <button onClick={() => setRetry((n) => n + 1)}>
              Retry recording scan
            </button>
          </>
        ) : (
          <p>Recording scan date and time…</p>
        )}
      </section>
      {visit && (
        <AssessorScanForm
          asset={asset}
          visitId={visit.id}
          scannedAt={visit.scannedAt}
        />
      )}
    </>
  );
}
