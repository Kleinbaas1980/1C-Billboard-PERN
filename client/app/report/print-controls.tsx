"use client";
import { useEffect, useState } from "react";
export default function PrintControls() {
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true,
      generation = 0;
    function check() {
      const run = ++generation;
      setReady(false);
      setFailed(false);
      const images = Array.from(
        document.querySelectorAll<HTMLImageElement>(".report img"),
      ).filter((el) => !el.closest("[data-print-excluded]"));
      Promise.all(
        images.map(
          (el) =>
            new Promise<boolean>((resolve) => {
              const done = () => resolve(!!el.naturalWidth);
              if (el.complete) done();
              else {
                el.addEventListener("load", done, { once: true });
                el.addEventListener("error", done, { once: true });
              }
            }),
        ),
      ).then((results) => {
        if (active && generation === run) {
          setFailed(results.some((ok) => !ok));
          setReady(true);
        }
      });
    }
    check();
    window.addEventListener("report-print-options-changed", check);
    return () => {
      active = false;
      generation++;
      window.removeEventListener("report-print-options-changed", check);
    };
  }, []);
  return (
    <div className="report-controls no-print">
      <a className="button" href="/">
        Home
      </a>
      <a className="button" href="/workspace">
        Back to dashboard
      </a>
      <button
        className="primary"
        disabled={!ready}
        onClick={() => window.print()}
      >
        {ready ? "Print / save PDF" : "Loading report photos…"}
      </button>
      {failed && (
        <span role="alert">
          Some included photos could not load. Reload before printing.
        </span>
      )}
    </div>
  );
}
