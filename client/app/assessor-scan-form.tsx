"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useState } from "react";
import { type ScanForm } from "../lib/scan-forms";
import ScanFormFields from "./scan-form-fields";
import PhotoUploadGate from "./photo-upload-gate";
import ScanResponseHistory from "./scan-response-history";
import { recordedTime } from "../lib/photo-stamp";
export default function AssessorScanForm({
  asset,
  visitId,
  scannedAt,
}: {
  asset: string;
  visitId: string;
  scannedAt: string;
}) {
  const [config, setConfig] = useState<{
      form: ScanForm;
      version: string;
    } | null>(null),
    [answers, setAnswers] = useState<Record<string, any>>({}),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [saved, setSaved] = useState(""),
    [refresh, setRefresh] = useState(0);
  async function load() {
    setError("");
    try {
      const r = await apiRequest(
          "/api/scan-forms?asset=" + encodeURIComponent(asset),
        ),
        d: any = await r.json();
      if (!r.ok) throw Error(d.error);
      setConfig(d);
      setAnswers((current) => ({
        ...current,
        assessmentDate: new Date(scannedAt).toLocaleDateString("en-CA", {
          timeZone: "Africa/Johannesburg",
        }),
      }));
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => {
    void load();
  }, [asset, scannedAt]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!config) return;
    setBusy(true);
    setError("");
    try {
      const r = await apiRequest("/api/scan-submissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            asset,
            visitId,
            version: config.version,
            answers,
          }),
        }),
        d: any = await r.json();
      if (!r.ok) throw Error(d.error);
      setSaved(d.submittedAt);
      window.dispatchEvent(new Event("assets-updated"));
      try {
        localStorage.setItem("asset-portfolio-updated", String(Date.now()));
      } catch {}
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel("asset-portfolio-updates");
        channel.postMessage({ asset });
        channel.close();
      }
      setRefresh((n) => n + 1);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {config?.form.showPhotos && (
        <PhotoUploadGate asset={asset} visitId={visitId} showRecent />
      )}
      <section className="assessor-completion-form">
        <h2>Complete site assessment</h2>
        <p>
          Upload any site photographs before submitting to include them in the
          assessment record.
        </p>
        {error && (
          <p className="error" role="alert">
            {error}{" "}
            <button disabled={busy} onClick={() => void load()}>
              Reload form
            </button>
          </p>
        )}
        {config ? (
          <form onSubmit={submit}>
            <ScanFormFields
              form={config.form}
              answers={answers}
              onChange={(id, value) => setAnswers({ ...answers, [id]: value })}
              disabled={busy || !!saved}
            />
            {saved ? (
              <p role="status">
                Submitted {recordedTime(saved)}.{" "}
                {answers.priority === "P1 — Urgent"
                  ? "P1 urgent priority is saved and will appear on the portfolio overview."
                  : "This record is saved in the asset’s scan history."}
              </p>
            ) : (
              <button className="primary" disabled={busy}>
                {busy ? "Submitting…" : "Submit assessment"}
              </button>
            )}
          </form>
        ) : (
          !error && <p>Loading assessment form…</p>
        )}
      </section>
      <ScanResponseHistory asset={asset} refresh={refresh} />
    </>
  );
}
