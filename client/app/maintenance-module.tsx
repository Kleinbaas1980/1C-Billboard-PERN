"use client";
import { useState } from "react";
import { isUrgent } from "../lib/ratings";
import { serviceStatus, type VehicleData } from "../lib/vehicles";
type Asset = {
  id: string;
  company: string;
  location: string;
  assetType: string;
  priority: string;
  condition: string;
  maintenanceType: string;
  next: string;
  vehicle?: VehicleData;
};
export default function MaintenanceModule({
  assets,
  onOpen,
}: {
  assets: Asset[];
  onOpen: (id: string) => void;
}) {
  const [filter, setFilter] = useState("Attention needed");
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Johannesburg",
  });
  const items = assets
    .map((a) => {
      const service = serviceStatus(a),
        overdue = service ? service.overdue : !!a.next && a.next < today,
        soon = service
          ? service.alert
          : !!a.next &&
            a.next <=
              new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        urgent = isUrgent(a);
      return {
        asset: a,
        overdue,
        soon,
        urgent,
        label: overdue
          ? "Overdue"
          : urgent
            ? "P1 — Urgent"
            : soon
              ? "Due soon"
              : a.next ||
                  (service?.remainingKm !== null &&
                    service?.remainingKm !== undefined) ||
                  (service?.days !== null && service?.days !== undefined)
                ? "Scheduled"
                : "Not scheduled",
      };
    })
    .filter((r) =>
      filter === "All maintenance" || filter === "Vehicles"
        ? filter === "All maintenance" || r.asset.assetType === "Vehicles"
        : filter === "P1 urgent"
          ? r.urgent
          : r.overdue || r.soon || r.urgent,
    )
    .sort(
      (a, b) =>
        Number(b.overdue) - Number(a.overdue) ||
        Number(b.urgent) - Number(a.urgent),
    );
  return (
    <section className="panel module-panel">
      <div className="panel-title">
        <div>
          <h2>Maintenance schedule</h2>
          <p>
            Review priorities and service targets, then open an asset to update
            its record.
          </p>
        </div>
        <label>
          Show
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {[
              "Attention needed",
              "All maintenance",
              "P1 urgent",
              "Vehicles",
            ].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
      </div>
      {items.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Asset</th>
                <th>Owner / location</th>
                <th>Work type</th>
                <th>Due / service target</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map(({ asset: a, label }) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.id}</strong>
                    <span>
                      {a.assetType}
                      {a.vehicle ? " · " + a.vehicle.registration : ""}
                    </span>
                  </td>
                  <td>
                    {a.company}
                    <span>{a.location}</span>
                  </td>
                  <td>{a.maintenanceType}</td>
                  <td>
                    {a.vehicle
                      ? [
                          a.vehicle.nextServiceKm === undefined
                            ? ""
                            : a.vehicle.nextServiceKm.toLocaleString() + " km",
                          a.vehicle.nextServiceDate,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not set"
                      : a.next || "Not scheduled"}
                  </td>
                  <td>
                    <span
                      className={
                        "badge " +
                        (label === "Overdue" || label === "P1 — Urgent"
                          ? "priority-P1"
                          : "")
                      }
                    >
                      {label}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => onOpen(a.id)}>Open record</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">
          <h3>No matching maintenance items</h3>
          <p>
            Choose another view or set maintenance dates and vehicle service
            targets on an asset.
          </p>
        </div>
      )}
    </section>
  );
}
