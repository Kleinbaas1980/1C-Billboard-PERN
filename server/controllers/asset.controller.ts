import { randomUUID } from "node:crypto";
import { NextFunction, type Request, type Response } from "express";
import { pool, transaction } from "../configs/database.js";
import {
  assetRow,
  assetData,
  canAccess,
  persist,
  photosFor,
} from "../models/workflow.model.js";
import { vehicleProfile } from "../domain/vehicles.js";
import { listAssets } from "../models/asset.model.js";
import { assetSchema, ratingSchema } from "../utils/validation.js";
import { HttpError } from "../utils/errors.js";
import { assetRegisterXlsx } from "../utils/asset-register-export.js";
import { env } from "../configs/env.js";
import { get } from "@vercel/blob";
import { Readable } from "node:stream";

export async function list(_req: Request, res: Response) {
  res.json(await listAssets(_req.user));
}

export async function publicAsset(req: Request, res: Response) {
  const id = String(req.params.id);
  if (!/^[A-Z0-9-]{1,40}$/.test(id))
    throw new HttpError(404, "Asset not found.");
  const { rows } = await pool.query(
    `SELECT a.id, a.company, CASE WHEN a.extra->>'assetType'='Vehicles' THEN '' ELSE a.advertiser END AS advertiser, a.extra->>'assetType' AS "assetType", a.next_maintenance,
          EXISTS (SELECT 1 FROM photos p WHERE p.asset_id = a.id AND p.is_main) AS "hasMainImage"
   FROM assets a WHERE a.id = $1 AND a.deleted_at IS NULL`,
    [id],
  );
  if (!rows[0]) throw new HttpError(404, "Asset unavailable.");
  res.json(rows[0]);
}

export async function publicMainImage(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const id = String(req.params.id);
  if (!/^[A-Z0-9-]{1,40}$/.test(id))
    throw new HttpError(404, "Image unavailable.");

  const p = (
    await pool.query(
      "SELECT p.blob_path FROM photos p JOIN assets a ON a.id=p.asset_id WHERE p.asset_id=$1 AND p.is_main AND a.deleted_at IS NULL",
      [id],
    )
  ).rows[0];
  if (!p) throw new HttpError(404, "Image unavailable.");

  const blob = await get(p.blob_path, {
    access: "private",
    token: env.BLOB_READ_WRITE_TOKEN,
  });
  if (!blob || blob.statusCode !== 200)
    throw new HttpError(404, "Image unavailable.");

  res.set({
    "Content-Type": "image/jpeg",
    "Cache-Control": "public, max-age=300",
    "X-Content-Type-Options": "nosniff",
  });
  Readable.fromWeb(blob.stream as import("node:stream/web").ReadableStream)
    .on("error", next)
    .pipe(res);
}

export async function save(req: Request, res: Response) {
  const input = assetSchema.parse(req.body);
  await transaction(async (c) => {
    const previous = (
      await c.query("SELECT * FROM assets WHERE id=$1 FOR UPDATE", [input.id])
    ).rows[0];
    if (previous?.deleted_at)
      throw new HttpError(410, "Deleted asset numbers cannot be reused.");
    if (input.mode === "create" && previous)
      throw new HttpError(409, "Asset number already exists.");
    if (input.mode === "edit" && !previous)
      throw new HttpError(404, "Asset unavailable.");
    const old = previous ? assetData(previous) : null;
    const a: any = {
      ...old,
      ...input,
      assetType:
        input.assetType ||
        old?.assetType ||
        (input.element === "Vehicles" ? "Vehicles" : "Billboards"),
    };
    if ((old && !canAccess(req.user, old)) || !canAccess(req.user, a))
      throw new HttpError(403, "Asset outside your assigned portfolios.");
    if (
      req.user!.role !== "admin" &&
      old &&
      (old.company !== a.company || old.assetType !== a.assetType)
    )
      throw new HttpError(403, "Only admins can reassign an asset.");
    if (old && old.condition !== a.condition)
      throw new HttpError(
        400,
        "Record condition changes using the Assessments tab.",
      );
    if (a.assetType === "Vehicles")
      a.vehicle = vehicleProfile(input.vehicle, old?.vehicle);
    else if (old?.vehicle?.trips?.length || old?.vehicle?.services?.length)
      throw new HttpError(409, "Vehicles with history must remain vehicles.");
    else delete a.vehicle;
    if (!previous)
      await c.query(
        "INSERT INTO assets(id,company,location,assessed_by) VALUES($1,$2,$3,$4)",
        [a.id, a.company, a.location, req.user!.id],
      );
    await persist(c, a.id, a, req.user!.id);
    await c.query(
      "INSERT INTO audit_logs(actor_id,action,entity_id) VALUES($1,$2,$3)",
      [req.user!.id, "asset." + input.mode, a.id],
    );
  });
  res.json({ ok: true });
}

export async function ratings(req: Request, res: Response) {
  const input = ratingSchema.parse(req.body);
  await transaction(async (c) => {
    const row = await assetRow(req, input.id, c, true),
      a = assetData(row),
      id = randomUUID(),
      now = new Date(),
      date = now.toLocaleDateString("en-CA", {
        timeZone: "Africa/Johannesburg",
      }),
      updated = {
        ...a,
        condition: input.condition,
        priority: input.priority,
        lastAssessmentDate: date,
        latestAssessmentId: id,
      };
    await persist(c, input.id, updated, req.user!.id);
    await c.query(
      "INSERT INTO asset_assessments(id,asset_id,assessment_date,next_due_date,recorded_by,condition,priority,snapshot) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
      [
        id,
        input.id,
        date,
        a.nextAssessmentDate || null,
        req.user!.name,
        input.condition,
        input.priority,
        JSON.stringify({
          asset: updated,
          assessmentDate: date,
          nextDueDate: a.nextAssessmentDate || "",
          recordedAt: now.toISOString(),
          recordedBy: req.user!.name,
          photos: await photosFor(input.id, c),
        }),
      ],
    );
  });
  res.json({ ok: true });
}

export async function excel(_req: Request, res: Response) {
  const assets = await listAssets(_req.user);
  const photos = assets.flatMap((a) => a.photos);
  const bytes = assetRegisterXlsx(assets, photos, env.CLIENT_ORIGIN);
  res
    .type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    .attachment("1C-Asset-Register.xlsx")
    .send(Buffer.from(bytes));
}
