export function contractReviewDate(expiry: string) {
  const d = new Date(expiry + "T12:00:00Z"),
    target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 2, 1, 12));
  const last = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  target.setUTCDate(Math.min(d.getUTCDate(), last));
  return target.toISOString().slice(0, 10);
}
export function contractStatus(
  expiry: string,
  today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Johannesburg",
  }),
) {
  const reviewDate = contractReviewDate(expiry);
  return {
    reviewDate,
    alert: today >= reviewDate,
    expired: today > expiry,
    label:
      today > expiry
        ? "Contract expired"
        : today === expiry
          ? "Expires today"
          : today >= reviewDate
            ? "Contract review due"
            : "Contract active",
  };
}
export function validContractDates(signed: unknown, expiry: unknown) {
  function valid(v: unknown): v is string {
    return (
      typeof v === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(v) &&
      Number.isFinite(Date.parse(v)) &&
      new Date(v).toISOString().slice(0, 10) === v
    );
  }
  return valid(signed) && valid(expiry) && expiry > signed;
}
export type AssetContract = {
  id: string;
  asset_id: string;
  name: string;
  signed_date: string;
  expiry_date: string;
  uploaded_at: string;
  uploaded_by: string;
  owner: string;
  project_manager?: string;
  manager_email?: string;
  manager_phone?: string;
};
