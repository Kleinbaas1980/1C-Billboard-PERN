import { conditions, maintenanceTypes } from "./ratings.js";
export type ScanField = {
  id: string;
  label: string;
  type: "text" | "textarea" | "number" | "date" | "select" | "checkbox";
  required: boolean;
  options?: string[];
};
export type ScanForm = { fields: ScanField[]; showPhotos: boolean };
export const coreFields: ScanField[] = [
  {
    id: "condition",
    label: "Condition rating",
    type: "select",
    required: true,
    options: conditions,
  },
  {
    id: "priority",
    label: "Urgent priority",
    type: "select",
    required: false,
    options: ["P1 — Urgent"],
  },
  {
    id: "maintenanceType",
    label: "Type of maintenance",
    type: "select",
    required: true,
    options: maintenanceTypes,
  },
  {
    id: "assessmentDate",
    label: "Date of assessment",
    type: "date",
    required: false,
  },
  {
    id: "comments",
    label: "General comments",
    type: "textarea",
    required: false,
  },
];
export const defaultScanForm = (): ScanForm => ({
  fields: coreFields.map((f) => ({
    ...f,
    options: f.options ? [...f.options] : undefined,
  })),
  showPhotos: true,
});
export function validateScanForm(input: any): ScanForm {
  if (
    !input ||
    !Array.isArray(input.fields) ||
    input.fields.length > 30 ||
    typeof input.showPhotos !== "boolean"
  )
    throw Error(
      "Use up to 30 fields and choose whether to show photo uploads.",
    );
  const ids = new Set<string>();
  const fields = input.fields.map((inputField: any) => {
    const f =
      inputField?.id === "nextAssessmentDate"
        ? { ...inputField, id: "assessmentDate", label: "Date of assessment" }
        : inputField;
    if (
      !f ||
      typeof f.id !== "string" ||
      !/^[a-zA-Z][a-zA-Z0-9_-]{0,79}$/.test(f.id) ||
      ids.has(f.id) ||
      typeof f.label !== "string" ||
      !f.label.trim() ||
      f.label.length > 120 ||
      !["text", "textarea", "number", "date", "select", "checkbox"].includes(
        f.type,
      ) ||
      typeof f.required !== "boolean"
    )
      throw Error("Each field needs a unique ID, label and valid type.");
    ids.add(f.id);
    const core = coreFields.find((c) => c.id === f.id);
    if (!core && !f.id.startsWith("custom_"))
      throw Error("Custom field IDs must begin with custom_.");
    if (core && core.type !== f.type)
      throw Error("Standard field types cannot change.");
    const options = core?.options || f.options;
    if (
      f.type === "select" &&
      (!Array.isArray(options) ||
        !options.length ||
        options.length > 30 ||
        options.some(
          (o: any) => typeof o !== "string" || !o.trim() || o.length > 120,
        ) ||
        new Set(options).size !== options.length)
    )
      throw Error("Dropdowns need 1–30 unique options.");
    return {
      id: f.id,
      label: f.label.trim(),
      type: f.type,
      required: f.required,
      ...(f.type === "select" && { options: [...options] }),
    };
  });
  return { fields, showPhotos: input.showPhotos };
}
export function validateScanAnswers(form: ScanForm, input: any) {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw Error("Complete the scan form.");
  const answers: Record<string, string | number | boolean> = {};
  for (const f of form.fields) {
    const value = input[f.id];
    const missing =
      value === undefined ||
      value === null ||
      value === "" ||
      (f.type === "checkbox" && value === false);
    if (missing) {
      if (f.required) throw Error(f.label + " is required.");
      continue;
    }
    if (f.type === "checkbox") {
      if (typeof value !== "boolean") throw Error("Choose a valid " + f.label);
      answers[f.id] = value;
      continue;
    }
    if (f.type === "number") {
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        Math.abs(value) > 1e12
      )
        throw Error("Enter a valid " + f.label);
      answers[f.id] = value;
      continue;
    }
    if (
      typeof value !== "string" ||
      value.length > (f.type === "textarea" ? 3000 : 500)
    )
      throw Error("Enter a valid " + f.label);
    if (f.type === "select" && !f.options?.includes(value))
      throw Error("Select a valid " + f.label);
    if (
      f.type === "date" &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        !Number.isFinite(Date.parse(value)) ||
        new Date(value).toISOString().slice(0, 10) !== value)
    )
      throw Error("Enter a valid " + f.label);
    if (f.required && !value.trim()) throw Error(f.label + " is required.");
    answers[f.id] = value.trim();
  }
  return answers;
}
