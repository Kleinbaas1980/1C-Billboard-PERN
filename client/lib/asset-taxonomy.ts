export const assetOwners = ["Outdoor Network", "Golf Adds", "Airports"];
export const assetTypes = [
  "Billboards",
  "TVs",
  "Ball Washers",
  "Clocks",
  "Vehicles",
];
export function assetTypeOf(asset: { assetType?: string }) {
  return asset.assetType || "Billboards";
}
export function normalizeAsset<T extends { assetType?: string }>(asset: T) {
  return { ...asset, assetType: assetTypeOf(asset) };
}
export function filterPortfolio<
  T extends { company: string; assetType?: string },
>(assets: T[], owner = "", type = "") {
  return assets.filter(
    (a) =>
      (!owner || a.company === owner || assetTypeOf(a) === "Vehicles") &&
      (!type || assetTypeOf(a) === type),
  );
}
export function ownerOptions(assets: { company: string }[]) {
  return Array.from(
    new Set([...assetOwners, ...assets.map((a) => a.company).filter(Boolean)]),
  ).sort((a, b) => {
    const x = assetOwners.indexOf(a),
      y = assetOwners.indexOf(b);
    return x >= 0 && y >= 0
      ? x - y
      : x >= 0
        ? -1
        : y >= 0
          ? 1
          : a.localeCompare(b);
  });
}
