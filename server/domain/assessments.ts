import { conditions, priorities, maintenanceTypes } from "./ratings.js";
export type AssessmentRecord = {
  id: string;
  assessment_date: string;
  next_due_date: string;
  recorded_at: string;
  recorded_by: string;
  condition: string;
  priority: string;
  photo_count: number;
};
export function validDay(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}
export function assessmentInput(
  a: Record<string, unknown>,
  today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Johannesburg",
  }),
) {
  if (typeof a.assetId !== "string" || !/^[A-Z0-9-]{1,40}$/.test(a.assetId))
    throw Error("Choose an asset.");
  if (!validDay(a.assessmentDate) || a.assessmentDate > today)
    throw Error("Enter a valid assessment date that is not in the future.");
  if (!validDay(a.nextDueDate) || a.nextDueDate <= a.assessmentDate)
    throw Error("Next assessment due date must be after the assessment date.");
  if (
    typeof a.condition !== "string" ||
    !conditions.includes(a.condition) ||
    a.condition === "Not assessed"
  )
    throw Error("Choose a completed condition rating.");
  if (
    typeof a.priority !== "string" ||
    !priorities.includes(a.priority) ||
    typeof a.maintenanceType !== "string" ||
    !maintenanceTypes.includes(a.maintenanceType)
  )
    throw Error("Choose valid priority and maintenance types.");
  if (typeof a.notes !== "string" || a.notes.length > 10000)
    throw Error("Assessment notes must be 10,000 characters or less.");
  return {
    assetId: a.assetId,
    assessmentDate: a.assessmentDate,
    nextDueDate: a.nextDueDate,
    condition: a.condition,
    priority: a.priority,
    maintenanceType: a.maintenanceType,
    notes: a.notes.trim(),
  };
}
export function assessmentDue(
  asset: { nextAssessmentDate?: string },
  today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Johannesburg",
  }),
) {
  if (!asset.nextAssessmentDate) return null;
  const days = Math.round(
    (Date.parse(asset.nextAssessmentDate) - Date.parse(today)) / 86400000,
  );
  return {
    days,
    alert: days <= 30,
    label:
      days < 0
        ? "Assessment overdue"
        : days === 0
          ? "Assessment due today"
          : days <= 30
            ? "Assessment due soon"
            : "Assessment scheduled",
  };
}
