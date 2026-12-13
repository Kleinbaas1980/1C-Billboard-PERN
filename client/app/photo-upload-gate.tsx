"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useState } from "react";
import { recordedTime } from "../lib/photo-stamp";
type PendingPhoto = { id: string; file: File; comment: string };
type UploadedPhoto = {
  id: string;
  name: string;
  uploaded_at: string;
  uploaded_by: string;
  comment: string;
  scanned_at?: string | null;
};
export default function PhotoUploadGate({
  asset,
  onUploaded,
  visitId,
  showRecent = false,
}: {
  asset: string;
  onUploaded?: () => Promise<void>;
  visitId?: string;
  showRecent?: boolean;
}) {
  const [unlocked, setUnlocked] = useState(false),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [pending, setPending] = useState<PendingPhoto[]>([]),
    [uploaded, setUploaded] = useState<UploadedPhoto[]>([]);
  useEffect(() => {
    setUnlocked(false);
    setPending([]);
    setUploaded([]);
    apiRequest("/api/upload-unlock?asset=" + encodeURIComponent(asset))
      .then((r) => r.json())
      .then((d: any) => setUnlocked(!!d.unlocked))
      .catch(() => {});
    if (visitId)
      apiRequest(
        "/api/photos?" + new URLSearchParams({ asset, visit: visitId }),
      )
        .then(async (r) => {
          if (!r.ok) return;
          const rows: any = await r.json();
          setUploaded(rows);
        })
        .catch(() => {});
  }, [asset, visitId]);
  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const r = await apiRequest("/api/upload-unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ asset, password }),
      });
      const d: any = await r.json();
      if (!r.ok) throw Error(d.error);
      setPassword("");
      setUnlocked(true);
    } catch (e: any) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  function choose(files: FileList | null) {
    if (!files) return;
    const valid: PendingPhoto[] = [];
    let rejected = 0;
    for (const file of Array.from(files)) {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 10 * 1024 * 1024 ||
        !file.size
      ) {
        rejected++;
        continue;
      }
      valid.push({ id: crypto.randomUUID(), file, comment: "" });
    }
    const remaining = visitId
      ? Math.max(0, 4 - uploaded.length - pending.length)
      : valid.length;
    const chosen = valid.slice(0, remaining);
    setPending((p) => [...p, ...chosen]);
    setMessage(
      valid.length > remaining
        ? "You can upload up to 4 photos for this scan."
        : rejected
          ? `${rejected} file(s) could not be added. Use JPG, PNG or WebP up to 10 MB.`
          : "Add a comment to each photo, then upload.",
    );
  }
  async function upload() {
    if (!pending.length) return;
    setBusy(true);
    setMessage("");
    let count = 0;
    const completed: string[] = [];
    try {
      for (const item of pending) {
        const f = new FormData();
        f.set("asset", asset);
        f.set("file", item.file);
        f.set("comment", item.comment);
        if (visitId) f.set("visitId", visitId);
        const r = await apiRequest("/api/photos", { method: "POST", body: f });
        const d: any = await r.json();
        if (!r.ok) {
          if (r.status === 403) setUnlocked(false);
          throw Error(d.error);
        }
        completed.push(item.id);
        setUploaded((p) => [d.photo, ...p]);
        count++;
      }
      setMessage(
        `${count} photo${count === 1 ? "" : "s"} uploaded with automatic server timestamps.`,
      );
    } catch (e: any) {
      setMessage((count ? `${count} uploaded. ` : "") + e.message);
    } finally {
      setPending((p) => p.filter((i) => !completed.includes(i.id)));
      if (count) {
        try {
          await onUploaded?.();
        } catch {
          setMessage(
            "Photos uploaded. Refresh the asset to see the updated gallery.",
          );
        }
      }
      setBusy(false);
    }
  }
  return (
    <section className="upload-gate">
      <h2>
        Assessor photo uploads{visitId ? " · " + uploaded.length + " / 4" : ""}
      </h2>
      {visitId && (
        <p>
          Take or select up to four photos for this assessment. Add a comment to
          each photo.
        </p>
      )}
      <p className="photo-timestamp-help">
        The server records the upload date and time in SAST. Stamps and scan
        times are read-only. The upload timestamp records when the photo was
        received, rather than the camera’s original capture time.
      </p>
      {!unlocked ? (
        <form onSubmit={unlock}>
          <p>
            Enter your admin-issued upload password. Upload access lasts 30
            minutes for this asset.
          </p>
          <label>
            Upload password
            <input
              type="password"
              autoComplete="current-password"
              required
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button className="primary" disabled={busy}>
            {busy ? "Checking…" : "Unlock photo uploads"}
          </button>
        </form>
      ) : (
        <>
          <div className="photo-actions">
            <label className="photo-choice">
              <b>Take photo</b>
              <span>Use your camera</span>
              <input
                disabled={
                  busy || (!!visitId && uploaded.length + pending.length >= 4)
                }
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={(e) => {
                  choose(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
            <label className="photo-choice">
              <b>Add photos</b>
              <span>Select multiple JPG, PNG or WebP photos · 10 MB each</span>
              <input
                disabled={
                  busy || (!!visitId && uploaded.length + pending.length >= 4)
                }
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => {
                  choose(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          {pending.length > 0 && (
            <div className="pending-photos">
              <h3>Photos ready to upload · {pending.length}</h3>
              {pending.map((item) => (
                <div className="pending-photo" key={item.id}>
                  <strong>{item.file.name}</strong>
                  <label>
                    Assessor comments
                    <textarea
                      disabled={busy}
                      maxLength={3000}
                      rows={3}
                      value={item.comment}
                      onChange={(e) =>
                        setPending((p) =>
                          p.map((i) =>
                            i.id === item.id
                              ? { ...i, comment: e.target.value }
                              : i,
                          ),
                        )
                      }
                      placeholder="Condition, work completed or site observations for this photo"
                    />
                  </label>
                  <button
                    disabled={busy}
                    onClick={() =>
                      setPending((p) => p.filter((i) => i.id !== item.id))
                    }
                  >
                    Remove from upload
                  </button>
                </div>
              ))}
              <button
                className="primary"
                disabled={busy}
                onClick={() => void upload()}
              >
                {busy ? "Uploading…" : "Upload photos with timestamps"}
              </button>
            </div>
          )}
        </>
      )}
      {message && <p role="status">{message}</p>}
      {showRecent && uploaded.length > 0 && (
        <div className="scan-uploaded-photos">
          <h3>Uploaded photos</h3>
          {uploaded.map((p) => (
            <figure key={p.id}>
              <a href={"/api/photos/" + p.id} target="_blank" rel="noreferrer">
                <img src={"/api/photos/" + p.id} alt={p.name} />
              </a>
              <figcaption>
                <strong>{p.name}</strong>
                <span>Uploaded: {recordedTime(p.uploaded_at)}</span>
                {p.scanned_at && (
                  <span>Scanned: {recordedTime(p.scanned_at)}</span>
                )}
                <span>Assessor: {p.uploaded_by}</span>
                {p.comment && <p>{p.comment}</p>}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
