import { serviceStatus, type VehicleData } from "./vehicles.js";
export function maintenanceStatus(a: {
  assetType?: string;
  vehicle?: VehicleData;
  next?: string;
}) {
  const today = () =>
    new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Johannesburg" });
  const service = serviceStatus(a);
  if (service) {
    if (service.alert) return service.overdue ? "Overdue" : "Due soon";
    if (service.remainingKm !== null || service.days !== null)
      return "Scheduled";
  }
  if (!a.next) return "Not scheduled";
  if (a.next < today()) return "Overdue";
  if (a.next <= new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10))
    return "Due soon";
  return "Scheduled";
}
