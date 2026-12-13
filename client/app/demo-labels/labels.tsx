"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
export default function Labels({ assets }: { assets: any[] }) {
  const [codes, setCodes] = useState<Record<string, string>>({}),
    [error, setError] = useState("");
  useEffect(() => {
    Promise.all(
      assets.map(async (a) => [
        a.id,
        await QRCode.toDataURL(
          location.origin + "/qr?asset=" + encodeURIComponent(a.id),
          { width: 900, margin: 4, errorCorrectionLevel: "M" },
        ),
      ]),
    )
      .then((entries) => setCodes(Object.fromEntries(entries)))
      .catch(() => setError("Unable to generate QR labels. Reload to retry."));
  }, [assets]);
  return (
    <>
      <div className="demo-label-toolbar no-print">
        <a href="/workspace">Back to dashboard</a>
        <h1>Demo asset QR labels</h1>
        <p>
          Fictional training assets. Each code opens its own public asset card.
        </p>
        <button
          className="primary"
          disabled={
            Object.keys(codes).length !== assets.length || !assets.length
          }
          onClick={() => window.print()}
        >
          Print all labels / save PDF
        </button>
        {error && <p role="alert">{error}</p>}
        {!assets.length && <p>All demo assets have been deleted.</p>}
      </div>
      <div className="demo-label-grid">
        {assets.map((a) => (
          <article className="demo-qr-label" key={a.id}>
            <img className="demo-label-logo" src="/1c-logo.png" alt="1C" />
            <small>DEMO / TRAINING ASSET</small>
            <h2>{a.id}</h2>
            {codes[a.id] ? (
              <img
                className="demo-code"
                src={codes[a.id]}
                alt={"QR code for " + a.id}
              />
            ) : (
              <p>Generating QR…</p>
            )}
            <strong>{a.company}</strong>
            <p>{a.location}</p>
            <p>{a.advertiser}</p>
            <a
              className="button no-print"
              download={a.id + "-QR.png"}
              href={codes[a.id]}
              aria-disabled={!codes[a.id]}
              onClick={(e) => {
                if (!codes[a.id]) e.preventDefault();
              }}
            >
              Download QR PNG
            </a>
          </article>
        ))}
      </div>
    </>
  );
}
