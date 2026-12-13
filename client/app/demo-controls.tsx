"use client";
import { apiRequest } from "@/services/http";
import { useState } from "react";
export default function DemoControls({ assetId }: { assetId?: string }) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  return (
    <div className="demo-controls no-print">
      {!assetId && (
        <button
          disabled={busy}
          onClick={async () => {
            if (!confirm("Create fictional demo assets, photos and contracts?"))
              return;
            setBusy(true);
            try {
              const r = await apiRequest("/api/demo-assets", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: "{}",
                }),
                d = await r.json();
              if (!r.ok) throw Error(d.error);
              window.dispatchEvent(new Event("assets-updated"));
              setMessage(d.created + " demo assets created.");
            } catch (e: any) {
              setMessage(e.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          Add demo pack
        </button>
      )}
      <span>
        DEMO DATA ·{" "}
        {assetId || "Fictional training assets, photos and renewal contracts"}
      </span>
      {!assetId && (
        <a className="button" href="/demo-labels">
          Print / download demo QR codes
        </a>
      )}
      <button
        disabled={busy}
        onClick={async () => {
          if (
            !confirm(
              assetId
                ? "Delete this demo asset?"
                : "Delete all remaining demo assets? Real assets will be kept.",
            )
          )
            return;
          setBusy(true);
          try {
            const r = await apiRequest("/api/demo-assets", {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ assetId }),
            });
            const d: any = await r.json();
            if (!r.ok) throw Error(d.error);
            if (assetId) window.location.assign("/workspace");
            else {
              window.dispatchEvent(new Event("assets-updated"));
              setMessage(`${d.removed} demo assets deleted.`);
            }
          } catch (e: any) {
            setMessage(e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy
          ? "Deleting…"
          : assetId
            ? "Delete demo asset"
            : "Delete all demo assets"}
      </button>
      {message && <span role="status">{message}</span>}
    </div>
  );
}
