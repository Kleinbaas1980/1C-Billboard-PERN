"use client";
import { apiRequest } from "@/services/http";
import { useEffect, useRef, useState } from "react";
import { serviceStatus, localToday, type VehicleData } from "../lib/vehicles";
import { contractStatus, type AssetContract } from "../lib/contracts";
type VehicleAsset = {
  id: string;
  assetType: string;
  company: string;
  vehicle?: VehicleData;
};
export default function PortfolioReminders({
  assets,
  onOpen,
  isAdmin = false,
}: {
  isAdmin?: boolean;
  assets: VehicleAsset[];
  onOpen: (id: string, tab?: string) => void;
}) {
  const [popup, setPopup] = useState(false),
    [contracts, setContracts] = useState<AssetContract[]>([]),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0),
    [ready, setReady] = useState(false);
  const dismissed = useRef("");
  useEffect(() => {
    if (!isAdmin) {
      setContracts([]);
      setError("");
      setReady(true);
      return;
    }
    let active = true;
    setReady(false);
    apiRequest("/api/contracts")
      .then(async (r) => {
        const d = (await r.json()) as any;
        if (!r.ok) throw Error(d.error);
        if (active) {
          setContracts(d);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [retry, isAdmin]);
  const ids = new Set(assets.map((a) => a.id));
  const vehicleAlerts = assets
    .map((a) => ({ asset: a, status: serviceStatus(a) }))
    .filter((a) => a.status?.alert);
  const contractAlerts = isAdmin
    ? contracts.filter(
        (c) => ids.has(c.asset_id) && contractStatus(c.expiry_date).alert,
      )
    : [];
  const signature = vehicleAlerts
    .map(({ asset: a }) =>
      [
        a.id,
        a.vehicle?.odometerKm,
        a.vehicle?.nextServiceKm,
        a.vehicle?.nextServiceDate,
      ].join(":"),
    )
    .concat(contractAlerts.map((c) => [c.id, c.expiry_date].join(":")))
    .sort()
    .join("|");
  const daySignature = signature ? localToday() + ":" + signature : "";
  useEffect(() => {
    if (!daySignature) {
      setPopup(false);
      return;
    }
    let stored = "";
    try {
      stored = sessionStorage.getItem("asset-maintenance-reminders") || "";
    } catch {}
    if (ready && daySignature !== stored && daySignature !== dismissed.current)
      setPopup(true);
  }, [daySignature, ready]);
  function close() {
    dismissed.current = daySignature;
    try {
      sessionStorage.setItem("asset-maintenance-reminders", daySignature);
    } catch {}
    setPopup(false);
  }
  function vehicles() {
    return (
      <div className="vehicle-alert-list">
        {vehicleAlerts.map(({ asset: a, status: s }) => (
          <button
            key={a.id}
            className="vehicle-alert-row"
            onClick={() => {
              close();
              onOpen(a.id, "vehicle");
            }}
          >
            <span>
              <strong>{a.vehicle?.registration || a.id}</strong>
              <small>
                {a.id} · {a.company}
              </small>
            </span>
            <span className="vehicle-alert-target">
              <b>{s!.label}</b>
              <small>
                {s!.remainingKm === null
                  ? ""
                  : s!.remainingKm! < 0
                    ? Math.abs(s!.remainingKm!).toLocaleString() + " km overdue"
                    : s!.remainingKm!.toLocaleString() + " km remaining"}
              </small>
              <small>
                {a.vehicle?.nextServiceDate
                  ? "Due " + a.vehicle.nextServiceDate
                  : ""}
              </small>
            </span>
          </button>
        ))}
      </div>
    );
  }
  function contractRows() {
    return (
      <div className="vehicle-alert-list">
        {contractAlerts.map((c) => (
          <button
            key={c.id}
            className="vehicle-alert-row"
            onClick={() => {
              close();
              onOpen(c.asset_id, "contracts");
            }}
          >
            <span>
              <strong>
                {c.asset_id} · {c.name}
              </strong>
              <small>{c.owner}</small>
              <small>
                Project manager: {c.project_manager || "Not assigned"}
              </small>
            </span>
            <span className="vehicle-alert-target">
              <b>{contractStatus(c.expiry_date).label}</b>
              <small>Expiry: {c.expiry_date}</small>
              <small>
                Review from: {contractStatus(c.expiry_date).reviewDate}
              </small>
            </span>
          </button>
        ))}
      </div>
    );
  }
  return (
    <>
      {isAdmin && error && (
        <section className="panel no-print">
          <p className="error" role="alert">
            Contract reminders unavailable: {error}
          </p>
          <button onClick={() => setRetry((n) => n + 1)}>
            Retry reminders
          </button>
        </section>
      )}
      {vehicleAlerts.length > 0 && (
        <section className="panel vehicle-service-alerts no-print">
          <div className="panel-title">
            <div>
              <h2>
                Vehicle service alerts{" "}
                <span className="badge priority-P1">
                  {vehicleAlerts.length}
                </span>
              </h2>
              <p>
                Service due within 1,000 km, within 30 days or already overdue.
              </p>
            </div>
            <button onClick={() => setPopup(true)}>View reminders</button>
          </div>
          {vehicles()}
        </section>
      )}
      {contractAlerts.length > 0 && (
        <section className="panel vehicle-service-alerts no-print">
          <div className="panel-title">
            <div>
              <h2>
                Contract review alerts{" "}
                <span className="badge priority-P1">
                  {contractAlerts.length}
                </span>
              </h2>
              <p>
                Two calendar months’ notice before expiry, including overdue
                contracts.
              </p>
            </div>
            <button onClick={() => setPopup(true)}>View reminders</button>
          </div>
          {contractRows()}
        </section>
      )}
      {popup && signature && (
        <div className="overlay no-print">
          <section
            className="vehicle-reminder-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="asset-alert-title"
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
            }}
          >
            <div className="panel-title">
              <h2 id="asset-alert-title">Asset reminders</h2>
              <button autoFocus aria-label="Close reminders" onClick={close}>
                Close
              </button>
            </div>
            {vehicleAlerts.length > 0 && (
              <>
                <h3>Vehicle servicing</h3>
                {vehicles()}
              </>
            )}
            {contractAlerts.length > 0 && (
              <>
                <h3>Contract reviews</h3>
                {contractRows()}
              </>
            )}
            <button className="primary" onClick={close}>
              Dismiss for now
            </button>
          </section>
        </div>
      )}
    </>
  );
}
