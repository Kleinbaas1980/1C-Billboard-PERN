// Support both the existing PERN element field and category-based imports.
export function isVehicleAsset(asset: {
  element?: string;
  assetType?: string;
}) {
  return [asset.assetType, asset.element].some((value) =>
    /^(vehicle|vehicles)$/i.test(value?.trim() || ""),
  );
}
export const vehicleHiddenFields = [
  "advertiser",
  "contact",
  "email",
  "phone",
  "gps",
];
export const vehicleHiddenLabels = [
  "Advertiser",
  "Contact person",
  "Email",
  "Phone",
  "GPS coordinates",
];
