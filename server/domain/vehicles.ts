export interface VehicleTrip {
  id: string;
  startKm: number;
  startTime: string;
  endKm?: number;
  endTime?: string;
  purpose: string;
  recordedBy: string;
  closedBy?: string;
}
export interface VehicleService {
  id: string;
  date: string;
  odometerKm: number;
  type: string;
  provider: string;
  notes: string;
  nextServiceKm?: number;
  nextServiceDate?: string;
  recordedBy: string;
}
export interface VehicleData {
  vehicleType: string;
  registration: string;
  odometerKm: number;
  serviceIntervalKm?: number;
  serviceIntervalMonths?: number;
  nextServiceKm?: number;
  nextServiceDate?: string;
  serviceTypes: string[];
  trips: VehicleTrip[];
  services: VehicleService[];
}
export const vehicleTypes = [
  "Car",
  "Bakkie / pickup",
  "Van",
  "Truck",
  "Bus",
  "Motorcycle",
  "Other",
];
export const defaultServiceTypes = [
  "Minor service",
  "Major service",
  "Oil and filter change",
  "Tyres and alignment",
  "Brake service",
  "Inspection",
  "Repairs",
  "Other",
];
export const emptyVehicle = (): VehicleData => ({
  vehicleType: "",
  registration: "",
  odometerKm: 0,
  serviceTypes: [...defaultServiceTypes],
  trips: [],
  services: [],
});
export class VehicleValidationError extends Error {}
function fail(message: string): never {
  throw new VehicleValidationError(message);
}
function text(value: unknown, max: number, label: string, required = false) {
  if (typeof value !== "string")
    return required ? fail(label + " is required.") : "";
  const s = value.trim();
  if (s.length > max || (required && !s))
    fail("Enter a valid " + label.toLowerCase() + ".");
  return s;
}
function km(
  value: unknown,
  label: string,
  optional = false,
): number | undefined {
  if (optional && (value === "" || value === undefined || value === null))
    return undefined;
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > 10000000
  )
    fail(label + " must be a whole number from 0 to 10,000,000.");
  return value;
}
function positive(value: unknown, label: string, max: number) {
  if (value === "" || value === undefined || value === null) return undefined;
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > max
  )
    fail("Enter a valid " + label.toLowerCase() + ".");
  return value;
}
function date(value: unknown, label: string) {
  if (!value) return undefined;
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !Number.isFinite(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 10) !== value
  )
    fail("Enter a valid " + label.toLowerCase() + ".");
  return value;
}
export const localToday = (now = new Date()) =>
  now.toLocaleDateString("en-CA", { timeZone: "Africa/Johannesburg" });
export function vehicleProfile(
  input: unknown,
  previous?: VehicleData,
): VehicleData {
  if (!input || typeof input !== "object")
    fail("Enter vehicle type, registration and current odometer.");
  const a = input as Record<string, unknown>;
  const vehicleType = text(a.vehicleType, 100, "Vehicle type", true),
    registration = text(a.registration, 40, "Registration", true).toUpperCase(),
    odometerKm = km(a.odometerKm, "Current odometer")!;
  if (previous && odometerKm < previous.odometerKm)
    fail("Current odometer cannot decrease.");
  if (
    previous?.trips.some((t) => !t.endTime) &&
    odometerKm !== previous.odometerKm
  )
    fail("Finish the active trip before changing the odometer.");
  return {
    ...emptyVehicle(),
    ...previous,
    vehicleType,
    registration,
    odometerKm,
    serviceIntervalKm: positive(
      a.serviceIntervalKm,
      "Service interval kilometres",
      1000000,
    ),
    serviceIntervalMonths: positive(
      a.serviceIntervalMonths,
      "Service interval months",
      120,
    ),
    nextServiceKm: km(a.nextServiceKm, "Next service odometer", true),
    nextServiceDate: date(a.nextServiceDate, "Next service date"),
  };
}
function addMonths(day: string, months: number) {
  const d = new Date(day + "T12:00:00Z");
  const target = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1, 12),
  );
  const last = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  target.setUTCDate(Math.min(d.getUTCDate(), last));
  return target.toISOString().slice(0, 10);
}
export function applyVehicleAction(
  previous: VehicleData,
  input: Record<string, unknown>,
  actor: string,
  id: string,
  now = new Date(),
): VehicleData {
  const v: VehicleData = {
    ...previous,
    trips: [...previous.trips],
    services: [...previous.services],
    serviceTypes: [...previous.serviceTypes],
  };
  switch (input.action) {
    case "startTrip": {
      if (v.trips.some((t) => !t.endTime))
        fail("Finish the active trip first.");
      const startKm = km(input.startKm, "Starting odometer")!,
        startTime = now.toISOString();
      if (startKm < v.odometerKm)
        fail("Starting odometer cannot be below the current reading.");
      const last = v.trips[v.trips.length - 1];
      if (last?.endTime && startTime < last.endTime)
        fail("The new trip must start after the previous trip finished.");
      v.odometerKm = startKm;
      v.trips.push({
        id,
        startKm,
        startTime,
        purpose: text(input.purpose, 1000, "Trip purpose"),
        recordedBy: actor,
      });
      return v;
    }
    case "finishTrip": {
      const index = v.trips.findIndex((t) => !t.endTime);
      if (index < 0 || v.trips[index].id !== input.tripId)
        fail("This trip is no longer active. Refresh the asset.");
      const t = v.trips[index],
        endKm = km(input.endKm, "Ending odometer")!,
        endTime = now.toISOString();
      if (endKm < t.startKm || endKm < v.odometerKm)
        fail(
          "Ending odometer cannot be below the starting or current reading.",
        );
      if (endTime < t.startTime)
        fail("Finish time cannot be before start time.");
      v.trips[index] = { ...t, endKm, endTime, closedBy: actor };
      v.odometerKm = endKm;
      return v;
    }
    case "addServiceType": {
      const type = text(input.type, 100, "Service type", true);
      if (v.serviceTypes.some((t) => t.toLowerCase() === type.toLowerCase()))
        fail("This service type already exists.");
      if (v.serviceTypes.length >= 100)
        fail("A vehicle may have up to 100 service types.");
      v.serviceTypes.push(type);
      return v;
    }
    case "addService": {
      const serviceDate = date(input.date, "Service date");
      if (!serviceDate || serviceDate > localToday(now))
        fail("Service date is required and cannot be in the future.");
      const odometerKm = km(input.odometerKm, "Service odometer")!,
        type = text(input.type, 100, "Service type", true);
      if (!v.serviceTypes.includes(type))
        fail("Choose a service type or add it first.");
      if (v.trips.some((t) => !t.endTime))
        fail("Finish the active trip before recording a service.");
      const last = v.services[v.services.length - 1];
      if (last && (serviceDate < last.date || odometerKm < last.odometerKm))
        fail("Record services in date and odometer order.");
      const nextServiceKm =
        km(input.nextServiceKm, "Next service odometer", true) ??
        (v.serviceIntervalKm ? odometerKm + v.serviceIntervalKm : undefined);
      const nextServiceDate =
        date(input.nextServiceDate, "Next service date") ??
        (v.serviceIntervalMonths
          ? addMonths(serviceDate, v.serviceIntervalMonths)
          : undefined);
      if (nextServiceKm !== undefined && nextServiceKm <= odometerKm)
        fail("Next service odometer must be greater than the service reading.");
      if (nextServiceDate && nextServiceDate <= serviceDate)
        fail("Next service date must be after the service date.");
      if (nextServiceKm === undefined && !nextServiceDate)
        fail("Set a service interval or a next service target.");
      v.services.push({
        id,
        date: serviceDate,
        odometerKm,
        type,
        provider: text(input.provider, 200, "Service provider"),
        notes: text(input.notes, 3000, "Service notes"),
        nextServiceKm,
        nextServiceDate,
        recordedBy: actor,
      });
      v.odometerKm = Math.max(v.odometerKm, odometerKm);
      v.nextServiceKm = nextServiceKm;
      v.nextServiceDate = nextServiceDate;
      return v;
    }
    default:
      fail("Choose a valid vehicle action.");
  }
}
export function serviceStatus(
  asset: { assetType?: string; vehicle?: VehicleData },
  now = new Date(),
) {
  if (asset.assetType !== "Vehicles" || !asset.vehicle) return null;
  const v = asset.vehicle,
    remainingKm =
      v.nextServiceKm === undefined ? null : v.nextServiceKm - v.odometerKm;
  const days = v.nextServiceDate
    ? Math.round(
        (Date.parse(v.nextServiceDate) - Date.parse(localToday(now))) /
          86400000,
      )
    : null;
  const overdue =
    (remainingKm !== null && remainingKm < 0) || (days !== null && days < 0);
  const alert =
    overdue ||
    (remainingKm !== null && remainingKm <= 1000) ||
    (days !== null && days <= 30);
  return {
    remainingKm,
    days,
    overdue,
    alert,
    label:
      remainingKm === null && days === null
        ? "No service target"
        : overdue
          ? "Service overdue"
          : remainingKm === 0 || days === 0
            ? "Service due now"
            : alert
              ? "Service due soon"
              : "Service scheduled",
  };
}
