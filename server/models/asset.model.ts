import { pool } from "../configs/database.js";
import { assetData, photosFor, canAccess } from "./workflow.model.js";
export async function listAssets(user?: any) {
  const rows = (
    await pool.query(
      'SELECT a.*,u.name AS assessor,u.email AS "assessorEmail" FROM assets a JOIN users u ON u.id=a.assessed_by WHERE a.deleted_at IS NULL ORDER BY a.updated_at DESC',
    )
  ).rows;
  const result = [];
  for (const r of rows) {
    const a = assetData(r);
    if (user && !canAccess(user, a)) continue;
    result.push({ ...a, photos: await photosFor(r.id) });
  }
  return result;
}
