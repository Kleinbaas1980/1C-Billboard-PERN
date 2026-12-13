"use client";
import { useEffect, useState } from "react";
import { api } from "@/services/http";
import { useAuth } from "@/contexts/auth-context";
import AssessorVisit from "../assessor-visit";
export default function QRPage() {
  const { user } = useAuth();
  const [row, setRow] = useState<{
      id: string;
      company: string;
      advertiser: string;
      next_maintenance: string | null;
      assetType?: string;
      hasMainImage: boolean;
    } | null>(null),
    [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("asset") || "";

    api
      .get("/public/assets/" + encodeURIComponent(id))
      .then((r) => setRow(r.data))
      .catch(() => setRow(null))
      .finally(() => setLoading(false));
  }, []);

  const StringDate = row?.next_maintenance?.split("T")[0];

  return (
    <main className="qr-public-page">
      <section className="qr-public-card">
        <img src="/1c-logo.png" alt="1C" />
        {loading ? (
          <p>Loading board…</p>
        ) : !row ? (
          <>
            <h1>Asset unavailable</h1>
            <p>This QR label does not link to an active board.</p>
          </>
        ) : (
          <>
            <div className="eyebrow">ASSET</div>
            <div className="qr-hero">
              <h1 className="qr-public-number">{row.id}</h1>
              {row.hasMainImage && (
                <img
                  className="qr-main-image"
                  src={
                    "/api/public/assets/" +
                    encodeURIComponent(row.id) +
                    "/main-image"
                  }
                  alt={"Billboard " + row.id}
                />
              )}
            </div>
            <dl>
              <div>
                <dt>Owner of asset</dt>
                <dd>{row.company || "Not recorded"}</dd>
              </div>
              {row.assetType !== "Vehicles" && (
                <div>
                  <dt>Advertiser</dt>
                  <dd>{row.advertiser || "Not recorded"}</dd>
                </div>
              )}
              <div>
                <dt>Next Maintenance Date</dt>
                <dd>{StringDate || "Not recorded"}</dd>
              </div>
            </dl>
            {user ? (
              <AssessorVisit key={row.id} asset={row.id} />
            ) : (
              <section className="upload-gate">
                <h2>Assessor photo uploads</h2>
                <p>
                  Sign in and enter your admin-issued upload password to add
                  photos.
                </p>
                <a
                  className="button primary"
                  href={
                    "/login?next=" + encodeURIComponent("/qr?asset=" + row.id)
                  }
                >
                  Assessor sign in
                </a>
              </section>
            )}
          </>
        )}
      </section>
    </main>
  );
}
