import type { PoolClient } from "pg";
import type { Request } from "express";
import { pool } from "../configs/database.js";
import { HttpError } from "../utils/errors.js";
export const day = (d: any) =>
  d ? new Date(d).toISOString().slice(0, 10) : "";
export const instant = (d: any) => (d ? new Date(d).toISOString() : null);
export function assetData(r: any) {
  return {
    ...r.extra,
    id: r.id,
    company: r.company,
    location: r.location,
    advertiser: r.advertiser,
    contact: r.contact,
    email: r.email,
    phone: r.phone,
    gps: r.gps,
    last: day(r.last_maintenance),
    next: day(r.next_maintenance),
    comments: r.comments,
    condition: r.condition,
    priority: r.priority,
    maintenanceType: r.maintenance_type,
    element: r.element,
    serial_number: r.serial_number,
    assetType:
      r.extra?.assetType ||
      (r.element === "Vehicles"
        ? "Vehicles"
        : r.element === "TV"
          ? "TVs"
          : r.element === "Clock"
            ? "Clocks"
            : r.element === "Ball washer"
              ? "Ball Washers"
              : "Billboards"),
    assessor: r.assessor,
    assessorEmail: r.assessorEmail,
  };
}
export function canAccess(user: any, a: any) {
  return (
    user.role === "admin" ||
    a.assetType === "Vehicles" ||
    (user.assignedOwners || []).includes(a.company)
  );
}
export async function assetRow(
  req: Request,
  id: string,
  c: any = pool,
  lock = false,
) {
  if (!/^[A-Z0-9-]{1,40}$/.test(id || ""))
    throw new HttpError(400, "Choose a valid asset.");
  const r = (
    await c.query(
      "SELECT * FROM assets WHERE id=$1 AND deleted_at IS NULL" +
        (lock ? " FOR UPDATE" : ""),
      [id],
    )
  ).rows[0];
  if (!r || !canAccess(req.user, assetData(r)))
    throw new HttpError(
      404,
      "Asset unavailable or outside your assigned portfolios.",
    );
  return r;
}
export async function photosFor(id: string, c: any = pool) {
  return (
    await c.query(
      `SELECT p.id,p.asset_id,p.name,p.content_type AS type,p.is_main AS "isMain",p.comment,p.visit_id,p.blob_path,p.created_at AS uploaded_at,u.name AS uploaded_by,v.scanned_at FROM photos p JOIN users u ON u.id=p.uploaded_by LEFT JOIN asset_visits v ON v.id=p.visit_id WHERE p.asset_id=$1 AND p.deleted_at IS NULL ORDER BY p.created_at`,
      [id],
    )
  ).rows.map((p: any) => ({
    ...p,
    uploaded_at: instant(p.uploaded_at),
    scanned_at: instant(p.scanned_at),
  }));
}
export async function persist(c: PoolClient, id: string, a: any, user: string) {
  const extra = {
    assetType: a.assetType,
    vehicle: a.vehicle,
    lastAssessmentDate: a.lastAssessmentDate,
    nextAssessmentDate: a.nextAssessmentDate,
    latestAssessmentId: a.latestAssessmentId,
    demo: a.demo,
  };
  await c.query(
    "UPDATE assets SET company=$2,location=$3,advertiser=$4,contact=$5,email=$6,phone=$7,gps=$8,last_maintenance=$9,next_maintenance=$10,comments=$11,condition=$12,priority=$13,maintenance_type=$14,assessed_by=$15,element=$16,serial_number=$17,extra=$18,updated_at=now() WHERE id=$1",
    [
      id,
      a.company,
      a.location,
      a.advertiser || "",
      a.contact || "",
      a.email || "",
      a.phone || "",
      a.gps || "",
      a.last || null,
      a.next || null,
      a.comments || "",
      a.condition,
      a.priority,
      a.maintenanceType,
      user,
      a.element || "",
      a.serial_number || "",
      JSON.stringify(extra),
    ],
  );
}
