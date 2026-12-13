"use client";
import { type ScanForm } from "../lib/scan-forms";
export default function ScanFormFields({
  form,
  answers,
  onChange,
  disabled = false,
}: {
  form: ScanForm;
  answers: Record<string, any>;
  onChange: (id: string, value: any) => void;
  disabled?: boolean;
}) {
  return (
    <div className="form-grid scan-dynamic-fields">
      {form.fields.map((f) => (
        <label
          key={f.id}
          className={f.type === "textarea" ? "full" : undefined}
        >
          {f.label}
          {f.required ? " *" : ""}
          {f.type === "textarea" ? (
            <textarea
              disabled={disabled}
              required={f.required}
              maxLength={3000}
              rows={3}
              value={answers[f.id] ?? ""}
              onChange={(e) => onChange(f.id, e.target.value)}
            />
          ) : f.type === "select" ? (
            <select
              disabled={disabled}
              required={f.required}
              value={answers[f.id] ?? ""}
              onChange={(e) => onChange(f.id, e.target.value)}
            >
              <option value="">
                {f.id === "priority" && !f.required
                  ? "Leave priority unchanged"
                  : "Select an option"}
              </option>
              {f.options?.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          ) : f.type === "checkbox" ? (
            <input
              disabled={disabled}
              type="checkbox"
              required={f.required}
              checked={!!answers[f.id]}
              onChange={(e) => onChange(f.id, e.target.checked)}
            />
          ) : (
            <input
              disabled={disabled}
              required={f.required}
              type={f.type}
              readOnly={f.id === "assessmentDate"}
              step={f.type === "number" ? "any" : undefined}
              maxLength={500}
              value={answers[f.id] ?? ""}
              onChange={(e) =>
                onChange(
                  f.id,
                  f.type === "number" && e.target.value !== ""
                    ? Number(e.target.value)
                    : e.target.value,
                )
              }
            />
          )}
          {f.id === "assessmentDate" && (
            <small>Automatic scan date (SAST). Cannot be edited.</small>
          )}
        </label>
      ))}
    </div>
  );
}
