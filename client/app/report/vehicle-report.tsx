import { serviceStatus, type VehicleData } from "../../lib/vehicles";
export default function VehicleReport({ vehicle }: { vehicle: VehicleData }) {
  const s = serviceStatus({ assetType: "Vehicles", vehicle });
  return (
    <section className="vehicle-report">
      <h3>Vehicle logbook and servicing</h3>
      <div className="report-details">
        {[
          ["Vehicle type", vehicle.vehicleType],
          ["Registration", vehicle.registration],
          ["Current odometer", vehicle.odometerKm.toLocaleString() + " km"],
          [
            "Service interval",
            [
              vehicle.serviceIntervalKm
                ? vehicle.serviceIntervalKm.toLocaleString() + " km"
                : "",
              vehicle.serviceIntervalMonths
                ? vehicle.serviceIntervalMonths + " months"
                : "",
            ]
              .filter(Boolean)
              .join(" / "),
          ],
          [
            "Next service odometer",
            vehicle.nextServiceKm === undefined
              ? "Not set"
              : vehicle.nextServiceKm.toLocaleString() + " km",
          ],
          ["Next service date", vehicle.nextServiceDate],
          ["Service status", s?.label],
        ].map(([k, v]) => (
          <div key={k}>
            <span>{k}</span>
            <b>{v || "Not set"}</b>
          </div>
        ))}
      </div>
      <h3>Trip history</h3>
      {vehicle.trips.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Start</th>
                <th>Finish</th>
                <th>Start km</th>
                <th>End km / distance</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              {vehicle.trips.map((t) => (
                <tr key={t.id}>
                  <td>
                    {new Date(t.startTime).toLocaleString("en-ZA", {
                      timeZone: "Africa/Johannesburg",
                    })}
                  </td>
                  <td>
                    {t.endTime
                      ? new Date(t.endTime).toLocaleString("en-ZA", {
                          timeZone: "Africa/Johannesburg",
                        })
                      : "In progress"}
                  </td>
                  <td>{t.startKm.toLocaleString()}</td>
                  <td>
                    {t.endKm === undefined
                      ? "—"
                      : t.endKm.toLocaleString() +
                        " / " +
                        (t.endKm - t.startKm).toLocaleString() +
                        " km"}
                  </td>
                  <td>{t.purpose || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No trips recorded.</p>
      )}
      <h3>Service history</h3>
      {vehicle.services.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Odometer</th>
                <th>Provider / notes</th>
                <th>Next service</th>
              </tr>
            </thead>
            <tbody>
              {vehicle.services.map((e) => (
                <tr key={e.id}>
                  <td>{e.date}</td>
                  <td>{e.type}</td>
                  <td>{e.odometerKm.toLocaleString()} km</td>
                  <td>
                    {e.provider}
                    <p>{e.notes}</p>
                  </td>
                  <td>
                    {e.nextServiceKm === undefined
                      ? "—"
                      : e.nextServiceKm.toLocaleString() + " km"}
                    <p>{e.nextServiceDate}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No services recorded.</p>
      )}
    </section>
  );
}
