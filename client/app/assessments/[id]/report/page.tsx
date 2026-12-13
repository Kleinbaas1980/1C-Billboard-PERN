"use client";
import { useEffect, useState } from "react";
import { useAuth, RequireAuth } from "@/contexts/auth-context";
import { apiRequest } from "@/services/http";
import ReportCover from "../../../report/report-cover";
import { recordedTime } from "../../../../lib/photo-stamp";
import PrintControls from "../../../report/print-controls";

export default function HistoricReport() {
  const { user } = useAuth();
  const [s, setSnapshot] = useState<any>(null),
    [error, setError] = useState("");
  const [id, setId] = useState("");
  useEffect(() => {
    const key = window.location.pathname.split("/")[2];
    setId(key);
    if (user)
      apiRequest("/api/assessments/" + encodeURIComponent(key))
        .then(async (r) => {
          const d = await r.json();
          if (!r.ok) throw Error(d.error);
          setSnapshot(d);
        })
        .catch((e) => setError(e.message));
  }, [user]);
  if (!user)
    return (
      <RequireAuth>
        <span />
      </RequireAuth>
    );
  if (error) return <p role="alert">{error}</p>;
  if (!s) return <p>Loading assessment…</p>;
  const a = s.asset;
  return (
    <main className="report historic-report">
      <PrintControls />
      <a
        className="button no-print"
        href={
          "/workspace?asset=" + encodeURIComponent(a.id) + "&tab=assessments"
        }
      >
        Back to asset assessment history
      </a>
      <ReportCover
        historic
        title="Historic condition assessment"
        subtitle={a.id + " · " + a.company + " · " + a.assetType}
        details={[
          { label: "Assessment date", value: s.assessmentDate },
          { label: "Next assessment due", value: s.nextDueDate },
          { label: "Assessed by", value: s.recordedBy },
          {
            label: "Recorded automatically",
            value: recordedTime(s.recordedAt),
          },
        ]}
      />
      <article className="report-asset">
        <header>
          <h2>
            {a.id} · {s.assessmentDate}
          </h2>
          <span
            className={"badge condition-" + a.condition.replaceAll(" ", "-")}
          >
            {a.condition}
          </span>
          <span className={"badge priority-" + a.priority.slice(0, 2)}>
            {a.priority}
          </span>
        </header>
        <div className="report-details">
          {[
            ["Asset owner", a.company],
            ["Asset type", a.assetType],
            ["Location", a.location],
            ["GPS", a.gps],
            ["Advertiser", a.advertiser],
            ["Maintenance type", a.maintenanceType],
            ["Assessment date", s.assessmentDate],
            ["Next assessment due", s.nextDueDate],
            ["Assessor", s.recordedBy],
            ["Recorded automatically", recordedTime(s.recordedAt)],
          ].map(([key, value]) => (
            <div key={key}>
              <span>{key}</span>
              <b>{value || "Not recorded"}</b>
            </div>
          ))}
        </div>
        <section className="report-comments">
          <h3>Assessment notes</h3>
          <p>{a.comments || "No notes recorded."}</p>
        </section>
        <section>
          {s.scanForm && (
            <>
              <h3>Scan form answers</h3>
              <div className="report-details">
                {s.scanForm.form.fields.map((f: any) => (
                  <div key={f.id}>
                    <span>{f.label}</span>
                    <b>
                      {typeof s.scanForm.answers[f.id] === "boolean"
                        ? s.scanForm.answers[f.id]
                          ? "Yes"
                          : "No"
                        : String(s.scanForm.answers[f.id] ?? "Not recorded")}
                    </b>
                  </div>
                ))}
              </div>
            </>
          )}
          <h3>Assessment photographs</h3>
          {s.photos.length ? (
            <div className="report-photos">
              {s.photos.map((p: any, i: number) => (
                <figure key={p.id}>
                  <img
                    src={"/api/assessments/" + id + "/photos/" + p.id}
                    alt={"Assessment photo " + (i + 1) + " for " + a.id}
                  />
                  <figcaption>
                    {p.name}
                    <br />
                    Uploaded: {recordedTime(p.uploaded_at)}
                    {p.comment && <p>{p.comment}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p>No photos were attached when this assessment was saved.</p>
          )}
        </section>
      </article>
      <footer className="report-footer">
        Saved assessment snapshot · {s.assessmentDate} · {a.id}
      </footer>
    </main>
  );
}
