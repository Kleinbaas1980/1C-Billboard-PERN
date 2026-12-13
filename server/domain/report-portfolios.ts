export type ReportAsset = { id: string; company: string; assetType?: string };
export function reportAssets<T extends ReportAsset>(
  assets: T[],
  owner = "",
  type = "",
) {
  return assets.filter(
    (a) =>
      (!type || (a.assetType || "Billboards") === type) &&
      (!owner || a.company === owner || a.assetType === "Vehicles"),
  );
}
export function reportPortfolios<T extends ReportAsset>(assets: T[]) {
  const groups = new Map<string, T[]>(),
    vehicles: T[] = [];
  for (const asset of assets) {
    if (asset.assetType === "Vehicles") {
      vehicles.push(asset);
      continue;
    }
    const name = asset.company || "Unassigned owner";
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(asset);
  }
  const order = ["Outdoor Network", "Golf Adds", "Airports"];
  const result = Array.from(groups, ([label, items]) => ({
    label,
    owner: label,
    assets: items,
    shared: false,
  })).sort((a, b) => {
    const x = order.indexOf(a.label),
      y = order.indexOf(b.label);
    return (
      (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || a.label.localeCompare(b.label)
    );
  });
  if (vehicles.length)
    result.push({
      label: "Shared vehicles",
      owner: "",
      assets: vehicles,
      shared: true,
    });
  return result;
}
