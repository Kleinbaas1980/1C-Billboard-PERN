"use client";
import { useEffect, useState } from "react";
type PrintAsset = { id: string; company: string; location: string };
export default function ReportPrintOptions({
  assets,
}: {
  assets: PrintAsset[];
}) {
  const [selected, setSelected] = useState(
    () => new Set(assets.map((a) => a.id)),
  );
  useEffect(() => {
    document
      .querySelectorAll<HTMLElement>(".report [data-report-asset]")
      .forEach((el) =>
        el.toggleAttribute(
          "data-print-excluded",
          !selected.has(el.dataset.reportAsset || ""),
        ),
      );
    window.dispatchEvent(new Event("report-print-options-changed"));
  }, [selected]);
  return (
    <section className="report-print-options no-print">
      <details className="breakdown-dropdown">
        <summary>
          Asset breakdowns{" "}
          <strong>
            {selected.size} / {assets.length} selected
          </strong>
        </summary>
        <div className="breakdown-options">
          <div className="breakdown-bulk">
            <button
              type="button"
              onClick={() => setSelected(new Set(assets.map((a) => a.id)))}
            >
              Select all
            </button>
            <button type="button" onClick={() => setSelected(new Set())}>
              Deselect all
            </button>
          </div>
          <div className="breakdown-choice-list">
            {assets.map((a) => (
              <label key={a.id}>
                <input
                  type="checkbox"
                  checked={selected.has(a.id)}
                  onChange={(e) =>
                    setSelected((current) => {
                      const next = new Set(current);
                      if (e.target.checked) next.add(a.id);
                      else next.delete(a.id);
                      return next;
                    })
                  }
                />
                <span>
                  <b>{a.id}</b>
                  <small>
                    {a.company} · {a.location}
                  </small>
                </span>
              </label>
            ))}
          </div>
        </div>
      </details>
      <p>
        {selected.size === 0
          ? "Summary-only report."
          : selected.size +
            " asset breakdown" +
            (selected.size === 1 ? "" : "s") +
            " included."}{" "}
        Portfolio summaries, charts and asset registers remain included.
        Deselected breakdowns and their photos are hidden from the preview and
        printout.
      </p>
    </section>
  );
}
