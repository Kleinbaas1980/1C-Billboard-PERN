"use client";
import { apiRequest } from "@/services/http";
import { useState } from "react";
import {
  emptyVehicle,
  vehicleTypes,
  serviceStatus,
  type VehicleData,
} from "../lib/vehicles";
const numberValue = (v: string) => (v === "" ? undefined : Number(v));
function formatTime(value?: string) {
  return value
    ? new Date(value).toLocaleString("en-ZA", {
        timeZone: "Africa/Johannesburg",
        timeZoneName: "short",
      })
    : "In progress";
}
export function VehicleProfileFields({
  value,
  onChange,
}: {
  value?: VehicleData;
  onChange: (v: VehicleData) => void;
}) {
  const v = value || emptyVehicle();
  function change(key: keyof VehicleData, newValue: unknown) {
    onChange({ ...v, [key]: newValue });
  }
  return (
    <fieldset className="vehicle-profile full">
      <legend>Vehicle details and service intervals</legend>
      <div className="form-grid">
        <label>
          Type of vehicle *
          <input
            required
            list="vehicle-type-options"
            maxLength={100}
            value={v.vehicleType}
            onChange={(e) => change("vehicleType", e.target.value)}
            placeholder="e.g. Bakkie / pickup"
          />
          <datalist id="vehicle-type-options">
            {vehicleTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </datalist>
        </label>
        <label>
          Registration *
          <input
            required
            maxLength={40}
            value={v.registration}
            onChange={(e) =>
              change("registration", e.target.value.toUpperCase())
            }
            placeholder="Registration number"
          />
        </label>
        <label>
          Current odometer (km) *
          <input
            type="number"
            min={0}
            max={10000000}
            step={1}
            required
            value={v.odometerKm}
            onChange={(e) => change("odometerKm", numberValue(e.target.value))}
          />
        </label>
        <label>
          Service interval (km)
          <input
            type="number"
            min={1}
            max={1000000}
            step={1}
            value={v.serviceIntervalKm ?? ""}
            onChange={(e) =>
              change("serviceIntervalKm", numberValue(e.target.value))
            }
            placeholder="e.g. 15000"
          />
        </label>
        <label>
          Service interval (months)
          <input
            type="number"
            min={1}
            max={120}
            step={1}
            value={v.serviceIntervalMonths ?? ""}
            onChange={(e) =>
              change("serviceIntervalMonths", numberValue(e.target.value))
            }
            placeholder="e.g. 12"
          />
        </label>
        <label>
          Next service at odometer (km)
          <input
            type="number"
            min={0}
            max={10000000}
            step={1}
            value={v.nextServiceKm ?? ""}
            onChange={(e) =>
              change("nextServiceKm", numberValue(e.target.value))
            }
          />
        </label>
        <label>
          Next service due date
          <input
            type="date"
            value={v.nextServiceDate || ""}
            onChange={(e) => change("nextServiceDate", e.target.value)}
          />
        </label>
      </div>
      <p className="vehicle-help">
        Set the next service kilometre reading or date to activate reminders. A
        kilometre reminder appears with 1,000 km or less remaining; date
        reminders appear within 30 days. Logging a service calculates the next
        targets from these intervals unless you enter specific targets.
      </p>
    </fieldset>
  );
}
export default function VehicleWorkspace({
  asset,
  onSaved,
}: {
  asset: { id: string; vehicle: VehicleData };
  onSaved: () => Promise<void>;
}) {
  const v = asset.vehicle,
    active = v.trips.find((t) => !t.endTime),
    status = serviceStatus({ assetType: "Vehicles", vehicle: v });
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [serviceOpen, setServiceOpen] = useState(false),
    [customOpen, setCustomOpen] = useState(false),
    [customType, setCustomType] = useState("");
  const [trip, setTrip] = useState({ km: String(v.odometerKm), purpose: "" });
  const [finish, setFinish] = useState({ km: String(v.odometerKm) });
  const [service, setService] = useState({
    date: new Date().toLocaleDateString("en-CA", {
      timeZone: "Africa/Johannesburg",
    }),
    odometerKm: String(v.odometerKm),
    type: v.serviceTypes[0] || "",
    provider: "",
    notes: "",
    nextServiceKm: "",
    nextServiceDate: "",
  });
  async function action(data: Record<string, unknown>, success: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const r = await apiRequest("/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetId: asset.id, ...data }),
      });
      const body: any = await r.json();
      if (!r.ok) throw Error(body.error);
      await onSaved();
      setMessage(success);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="vehicle-workspace">
      <div className="vehicle-section-title">
        <div>
          <h2>Vehicle logbook</h2>
          <p>
            {v.registration} · {v.vehicleType}
          </p>
        </div>
        <span className={"badge " + (status?.alert ? "priority-P1" : "")}>
          {status?.label || "Set a service target"}
        </span>
      </div>
      <div className="vehicle-metrics">
        <div>
          <span>Current odometer</span>
          <strong>{v.odometerKm.toLocaleString()} km</strong>
        </div>
        <div>
          <span>Next service</span>
          <strong>
            {v.nextServiceKm === undefined
              ? "Not set"
              : v.nextServiceKm.toLocaleString() + " km"}
          </strong>
          <small>
            {status?.remainingKm === null
              ? ""
              : status?.remainingKm !== undefined && status.remainingKm < 0
                ? Math.abs(status.remainingKm).toLocaleString() + " km overdue"
                : status?.remainingKm?.toLocaleString() + " km remaining"}
          </small>
        </div>
        <div>
          <span>Next service date</span>
          <strong>{v.nextServiceDate || "Not set"}</strong>
        </div>
        <div>
          <span>Service intervals</span>
          <strong>
            {v.serviceIntervalKm
              ? v.serviceIntervalKm.toLocaleString() + " km"
              : "Not set"}
          </strong>
          <small>
            {v.serviceIntervalMonths ? v.serviceIntervalMonths + " months" : ""}
          </small>
        </div>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="rating-success" role="status">
          {message}
        </p>
      )}
      <section className="vehicle-block no-print">
        <h3>{active ? "Finish active trip" : "Start a trip"}</h3>
        {active ? (
          <>
            <p className="active-trip-notice">
              Trip in progress. You can log out and return to this vehicle to
              finish it. A new trip cannot start until this one is closed.
            </p>
            <p>
              Started {formatTime(active.startTime)} at{" "}
              {active.startKm.toLocaleString()} km ·{" "}
              {active.purpose || "No purpose recorded"}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void action(
                  {
                    action: "finishTrip",
                    tripId: active.id,
                    endKm: numberValue(finish.km),
                  },
                  "Trip finished. Odometer and service reminders updated.",
                );
              }}
            >
              <div className="form-grid">
                <label>
                  Ending odometer (km) *
                  <input
                    required
                    type="number"
                    min={active.startKm}
                    max={10000000}
                    step={1}
                    value={finish.km}
                    onChange={(e) =>
                      setFinish({ ...finish, km: e.target.value })
                    }
                  />
                </label>
                <label>
                  Finish date and time
                  <input
                    readOnly
                    value="Recorded automatically when you finish"
                    aria-label="Finish time recorded automatically"
                  />
                </label>
              </div>
              <button className="primary" disabled={busy}>
                {busy ? "Saving…" : "Finish trip"}
              </button>
            </form>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void action(
                {
                  action: "startTrip",
                  startKm: numberValue(trip.km),
                  purpose: trip.purpose,
                },
                "Trip started. Finish the trip to record the ending reading.",
              );
            }}
          >
            <div className="form-grid">
              <label>
                Starting odometer (km) *
                <input
                  required
                  type="number"
                  min={v.odometerKm}
                  max={10000000}
                  step={1}
                  value={trip.km}
                  onChange={(e) => setTrip({ ...trip, km: e.target.value })}
                />
              </label>
              <label>
                Start date and time
                <input
                  readOnly
                  value="Recorded automatically when you start"
                  aria-label="Start time recorded automatically"
                />
              </label>
              <label>
                Trip purpose / destination
                <input
                  maxLength={1000}
                  value={trip.purpose}
                  onChange={(e) =>
                    setTrip({ ...trip, purpose: e.target.value })
                  }
                />
              </label>
            </div>
            <p className="vehicle-help">
              The server records the start and finish date and time
              automatically. Trip times cannot be edited.
            </p>
            <button className="primary" disabled={busy}>
              {busy ? "Saving…" : "Start trip"}
            </button>
          </form>
        )}
      </section>
      <section className="vehicle-block">
        <h3>Starting and ending log</h3>
        {v.trips.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Start time</th>
                  <th>Finish time</th>
                  <th>Start km</th>
                  <th>End km</th>
                  <th>Distance</th>
                  <th>Purpose</th>
                  <th>Recorded by</th>
                </tr>
              </thead>
              <tbody>
                {[...v.trips].reverse().map((t) => (
                  <tr key={t.id}>
                    <td>{formatTime(t.startTime)}</td>
                    <td>{formatTime(t.endTime)}</td>
                    <td>{t.startKm.toLocaleString()}</td>
                    <td>{t.endKm?.toLocaleString() ?? "—"}</td>
                    <td>
                      {t.endKm === undefined
                        ? "—"
                        : (t.endKm - t.startKm).toLocaleString() + " km"}
                    </td>
                    <td>{t.purpose || "—"}</td>
                    <td>
                      {t.recordedBy}
                      {t.closedBy && t.closedBy !== t.recordedBy
                        ? " / " + t.closedBy
                        : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No trips recorded yet.</p>
        )}
      </section>
      <section className="vehicle-block">
        <div className="vehicle-section-title">
          <h3>Service history</h3>
          <button
            className="primary no-print"
            onClick={() => setServiceOpen(!serviceOpen)}
          >
            {serviceOpen ? "Close service form" : "Add service"}
          </button>
        </div>
        {serviceOpen && (
          <form
            className="no-print"
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await action(
                  {
                    action: "addService",
                    ...service,
                    odometerKm: numberValue(service.odometerKm),
                    nextServiceKm: numberValue(service.nextServiceKm),
                  },
                  "Service added. Next service targets updated.",
                )
              )
                setServiceOpen(false);
            }}
          >
            <div className="form-grid">
              <label>
                Service date *
                <input
                  required
                  type="date"
                  value={service.date}
                  onChange={(e) =>
                    setService({ ...service, date: e.target.value })
                  }
                />
              </label>
              <label>
                Odometer at service (km) *
                <input
                  required
                  type="number"
                  min={0}
                  max={10000000}
                  step={1}
                  value={service.odometerKm}
                  onChange={(e) =>
                    setService({ ...service, odometerKm: e.target.value })
                  }
                />
              </label>
              <label>
                Type of service *
                <select
                  required
                  value={service.type}
                  onChange={(e) =>
                    setService({ ...service, type: e.target.value })
                  }
                >
                  {v.serviceTypes.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                Service provider
                <input
                  maxLength={200}
                  value={service.provider}
                  onChange={(e) =>
                    setService({ ...service, provider: e.target.value })
                  }
                />
              </label>
              <label>
                Next service at odometer (optional override)
                <input
                  type="number"
                  min={0}
                  max={10000000}
                  step={1}
                  placeholder="Calculated from service interval"
                  value={service.nextServiceKm}
                  onChange={(e) =>
                    setService({ ...service, nextServiceKm: e.target.value })
                  }
                />
              </label>
              <label>
                Next service date (optional override)
                <input
                  type="date"
                  value={service.nextServiceDate}
                  onChange={(e) =>
                    setService({ ...service, nextServiceDate: e.target.value })
                  }
                />
              </label>
              <label className="full">
                Service notes
                <textarea
                  maxLength={3000}
                  rows={3}
                  value={service.notes}
                  onChange={(e) =>
                    setService({ ...service, notes: e.target.value })
                  }
                />
              </label>
            </div>
            <button disabled={busy} className="primary">
              Save service
            </button>
          </form>
        )}
        <div className="no-print vehicle-custom-type">
          <button onClick={() => setCustomOpen(!customOpen)}>
            {customOpen ? "Cancel new service type" : "+ Add service type"}
          </button>
          {customOpen && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await action(
                    { action: "addServiceType", type: customType },
                    "Service type added.",
                  )
                ) {
                  setService({ ...service, type: customType.trim() });
                  setCustomType("");
                  setCustomOpen(false);
                }
              }}
            >
              <label>
                New service type
                <input
                  required
                  maxLength={100}
                  value={customType}
                  onChange={(e) => setCustomType(e.target.value)}
                />
              </label>
              <button disabled={busy}>Add type</button>
            </form>
          )}
        </div>
        {v.services.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Service type</th>
                  <th>Odometer</th>
                  <th>Provider / notes</th>
                  <th>Next service</th>
                  <th>Recorded by</th>
                </tr>
              </thead>
              <tbody>
                {[...v.services].reverse().map((s) => (
                  <tr key={s.id}>
                    <td>{s.date}</td>
                    <td>{s.type}</td>
                    <td>{s.odometerKm.toLocaleString()} km</td>
                    <td>
                      {s.provider || "—"}
                      <p>{s.notes}</p>
                    </td>
                    <td>
                      {s.nextServiceKm === undefined
                        ? "—"
                        : s.nextServiceKm.toLocaleString() + " km"}
                      <p>{s.nextServiceDate}</p>
                    </td>
                    <td>{s.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No services recorded yet.</p>
        )}
      </section>
    </section>
  );
}
