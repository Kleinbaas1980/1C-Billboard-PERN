"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useState } from "react";
import { recordedTime } from "../lib/photo-stamp";
const empty = {
  status: "Not submitted",
  reference: "",
  submittedDate: "",
  approvedDate: "",
  expiryDate: "",
  comments: "",
};
export default function BillboardDocuments({ asset }: { asset: string }) {
  const [docs, setDocs] = useState<any[]>([]),
    [approval, setApproval] = useState(empty),
    [category, setCategory] = useState("drawing"),
    [file, setFile] = useState<File | null>(null),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  async function load() {
    const r = await apiRequest(
      "/api/asset-documents?asset=" + encodeURIComponent(asset),
    );
    const d: any = await r.json();
    if (!r.ok) throw Error(d.error);
    setDocs(d.documents);
    if (d.approval)
      setApproval({
        status: d.approval.status,
        reference: d.approval.reference,
        submittedDate: d.approval.submitted_date,
        approvedDate: d.approval.approved_date,
        expiryDate: d.approval.expiry_date,
        comments: d.approval.comments,
      });
    setLoading(false);
  }
  useEffect(() => {
    load().catch((e) => {
      setError(e.message);
      setLoading(false);
    });
  }, [asset]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const r = await apiRequest("/api/asset-documents", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ asset, ...approval }),
      });
      const d: any = await r.json();
      if (!r.ok) throw Error(d.error);
      await load();
      setNotice("Council approval details saved.");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) return;
    const form = e.currentTarget;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const f = new FormData();
      f.set("asset", asset);
      f.set("category", category);
      f.set("file", file);
      const r = await apiRequest("/api/asset-documents", {
        method: "POST",
        body: f,
      });
      const d: any = await r.json();
      if (!r.ok) throw Error(d.error);
      await load();
      setFile(null);
      form.reset();
      setNotice("Document uploaded.");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="billboard-documents">
      <h2>Drawings &amp; council approval</h2>
      <p className="role-help">
        Keep drawings and council approval records linked to {asset}. Documents
        are visible to admins and assessors assigned to this portfolio.
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      {loading ? (
        <p>Loading documents…</p>
      ) : (
        <>
          <form onSubmit={save}>
            <h3>Council approval details</h3>
            <div className="form-grid">
              <label>
                Approval status
                <select
                  value={approval.status}
                  onChange={(e) =>
                    setApproval({ ...approval, status: e.target.value })
                  }
                >
                  {[
                    "Not submitted",
                    "Submitted",
                    "Approved",
                    "Rejected",
                    "Not required",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Council / application reference
                <input
                  maxLength={200}
                  value={approval.reference}
                  onChange={(e) =>
                    setApproval({ ...approval, reference: e.target.value })
                  }
                />
              </label>
              {(
                [
                  ["submittedDate", "Submission date"],
                  ["approvedDate", "Approval date"],
                  ["expiryDate", "Approval expiry date"],
                ] as const
              ).map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    type="date"
                    required={
                      key === "approvedDate" && approval.status === "Approved"
                    }
                    value={approval[key]}
                    onChange={(e) =>
                      setApproval({ ...approval, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
              <label className="full">
                Council comments
                <textarea
                  maxLength={3000}
                  rows={3}
                  value={approval.comments}
                  onChange={(e) =>
                    setApproval({ ...approval, comments: e.target.value })
                  }
                />
              </label>
            </div>
            <div className="form-footer">
              <button className="primary" disabled={busy}>
                Save approval details
              </button>
            </div>
          </form>
          <form onSubmit={upload}>
            <h3>Upload document</h3>
            <div className="form-grid">
              <label>
                Document category
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setFile(null);
                  }}
                >
                  <option value="drawing">Drawing</option>
                  <option value="council">Council approval document</option>
                </select>
              </label>
              <label>
                File · up to 20 MB
                <input
                  key={category}
                  type="file"
                  required
                  accept={
                    category === "drawing"
                      ? ".pdf,.png,.jpg,.jpeg,.webp,.dwg,.dxf"
                      : ".pdf,.png,.jpg,.jpeg,.webp"
                  }
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <div className="form-footer">
              <p>
                Drawings: PDF, images, DWG or DXF. Council documents: PDF or
                images. Uploading a document does not change the approval
                status.
              </p>
              <button className="primary" disabled={busy || !file}>
                {busy ? "Saving…" : "Upload document"}
              </button>
            </div>
          </form>
          {(["drawing", "council"] as const).map((c) => (
            <section key={c}>
              <h3>
                {c === "drawing" ? "Drawings" : "Council approval documents"}
              </h3>
              {docs.filter((d) => d.category === c).length ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>DOCUMENT</th>
                        <th>UPLOADED</th>
                        <th>UPLOADED BY</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {docs
                        .filter((d) => d.category === c)
                        .map((d) => (
                          <tr key={d.id}>
                            <td>{d.name}</td>
                            <td>{recordedTime(d.uploaded_at)}</td>
                            <td>{d.uploaded_by}</td>
                            <td>
                              <a
                                className="button"
                                href={"/api/asset-documents/" + d.id}
                              >
                                Download
                              </a>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No documents uploaded yet.</p>
              )}
            </section>
          ))}
        </>
      )}
    </div>
  );
}
