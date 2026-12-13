import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { pool, transaction } from "../configs/database.js";
import { HttpError } from "../utils/errors.js";
import {
  assetRow,
  assetData,
  photosFor,
  persist,
  day,
  instant,
} from "../models/workflow.model.js";
import { applyVehicleAction } from "../domain/vehicles.js";
import { assessmentInput } from "../domain/assessments.js";
import {
  defaultScanForm,
  validateScanForm,
  validateScanAnswers,
} from "../domain/scan-forms.js";
import { assetTypes } from "../domain/asset-taxonomy.js";
export async function vehicle(req: Request, res: Response) {
  await transaction(async (c) => {
    const r = await assetRow(req, req.body.assetId, c, true),
      a = assetData(r);
    if (a.assetType !== "Vehicles" || !a.vehicle)
      throw new HttpError(400, "Configure this asset as a vehicle first.");
    try {
      a.vehicle = applyVehicleAction(
        a.vehicle,
        req.body,
        req.user!.name,
        randomUUID(),
      );
    } catch (e) {
      throw new HttpError(400, (e as Error).message);
    }
    await persist(c, r.id, a, req.user!.id);
  });
  res.json({ ok: true });
}
export async function visits(req: Request, res: Response) {
  const id = String(req.method === "GET" ? req.query.asset : req.body.assetId);
  await assetRow(req, id);
  if (req.method === "GET") {
    const r = await pool.query(
      "SELECT v.id,u.name AS assessor_name,v.scanned_at FROM asset_visits v JOIN users u ON u.id=v.assessor_id WHERE asset_id=$1 ORDER BY scanned_at DESC LIMIT 20",
      [id],
    );
    res.json(r.rows.map((x) => ({ ...x, scanned_at: instant(x.scanned_at) })));
    return;
  }
  const requestId = z.uuid().parse(req.body.requestId);
  await pool.query(
    "INSERT INTO asset_visits(id,asset_id,assessor_id) VALUES($1,$2,$3) ON CONFLICT(id) DO NOTHING",
    [requestId, id, req.user!.id],
  );
  const v = (
    await pool.query("SELECT * FROM asset_visits WHERE id=$1", [requestId])
  ).rows[0];
  if (v.asset_id !== id || v.assessor_id !== req.user!.id)
    throw new HttpError(409, "Scan request mismatch.");
  res.json({ id: v.id, scannedAt: instant(v.scanned_at) });
}
export async function assessments(req: Request, res: Response) {
  if (req.method === "GET") {
    const id = String(req.query.asset);
    await assetRow(req, id);
    const r = await pool.query(
      `SELECT id,to_char(assessment_date,'YYYY-MM-DD') AS assessment_date,COALESCE(to_char(next_due_date,'YYYY-MM-DD'),'') AS next_due_date,recorded_at,recorded_by,condition,priority,jsonb_array_length(snapshot->'photos') AS photo_count FROM asset_assessments WHERE asset_id=$1 ORDER BY recorded_at DESC`,
      [id],
    );
    res.json(
      r.rows.map((x) => ({ ...x, recorded_at: instant(x.recorded_at) })),
    );
    return;
  }
  let a;
  try {
    a = assessmentInput(req.body);
  } catch (e) {
    throw new HttpError(400, (e as Error).message);
  }
  const id = randomUUID();
  await transaction(async (c) => {
    const row = await assetRow(req, a.assetId, c, true),
      old = assetData(row),
      updated = {
        ...old,
        condition: a.condition,
        priority: a.priority,
        maintenanceType: a.maintenanceType,
        comments: a.notes,
        lastAssessmentDate: a.assessmentDate,
        nextAssessmentDate: a.nextDueDate,
        latestAssessmentId: id,
      };
    await persist(c, a.assetId, updated, req.user!.id);
    await c.query(
      "INSERT INTO asset_assessments(id,asset_id,assessment_date,next_due_date,recorded_by,condition,priority,snapshot) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
      [
        id,
        a.assetId,
        a.assessmentDate,
        a.nextDueDate,
        req.user!.name,
        a.condition,
        a.priority,
        JSON.stringify({
          asset: updated,
          assessmentDate: a.assessmentDate,
          nextDueDate: a.nextDueDate,
          recordedAt: new Date().toISOString(),
          recordedBy: req.user!.name,
          photos: await photosFor(a.assetId, c),
        }),
      ],
    );
  });
  res.status(201).json({ ok: true, id });
}
export async function historic(req: Request, res: Response) {
  const r = (
    await pool.query(
      "SELECT asset_id,snapshot FROM asset_assessments WHERE id=$1",
      [z.uuid().parse(req.params.id)],
    )
  ).rows[0];
  if (!r) throw new HttpError(404, "Assessment unavailable.");
  await assetRow(req, r.asset_id);
  res.json(r.snapshot);
}
async function formFor(asset: string, type: string, c: any = pool) {
  const r = (
    await c.query(
      "SELECT * FROM scan_forms WHERE scope=$1 OR scope=$2 ORDER BY CASE WHEN scope=$1 THEN 0 ELSE 1 END LIMIT 1",
      ["asset:" + asset, "type:" + type],
    )
  ).rows[0];
  return {
    form: r ? validateScanForm(r.data) : defaultScanForm(),
    version: r ? r.scope + ":" + r.version : "default-v1",
    source: r?.scope || "default",
  };
}
export async function scanForms(req: Request, res: Response) {
  const input = req.method === "GET" ? req.query : req.body;
  const asset = typeof input.asset === "string" ? input.asset : "";
  const type = typeof input.type === "string" ? input.type : "";
  let scope: string;
  if (asset) {
    const a = assetData(await assetRow(req, asset));
    scope = "asset:" + asset;
    if (req.method === "GET") {
      res.json(await formFor(asset, a.assetType));
      return;
    }
  } else {
    if (req.user!.role !== "admin")
      throw new HttpError(403, "Admin access required.");
    if (!assetTypes.includes(type))
      throw new HttpError(400, "Choose an asset type.");
    scope = "type:" + type;
    if (req.method === "GET") {
      res.json(await formFor("", type));
      return;
    }
  }
  if (req.user!.role !== "admin")
    throw new HttpError(403, "Admin access required.");
  if (req.method === "DELETE") {
    if (!asset) throw new HttpError(400, "Choose an asset override.");
    await pool.query("DELETE FROM scan_forms WHERE scope=$1", [scope]);
  } else {
    let form;
    try {
      form = validateScanForm(input.form);
    } catch (e) {
      throw new HttpError(400, (e as Error).message);
    }
    await pool.query(
      "INSERT INTO scan_forms(scope,data,version,updated_by) VALUES($1,$2,$3,$4) ON CONFLICT(scope) DO UPDATE SET data=excluded.data,version=excluded.version,updated_at=now(),updated_by=excluded.updated_by",
      [scope, JSON.stringify(form), randomUUID(), req.user!.name],
    );
  }
  res.json({ ok: true });
}
export async function submissions(req: Request, res: Response) {
  const id = String(req.method === "GET" ? req.query.asset : req.body.asset);
  await assetRow(req, id);
  if (req.method === "GET") {
    const rows = (
      await pool.query(
        "SELECT * FROM scan_submissions WHERE asset_id=$1 ORDER BY submitted_at DESC LIMIT 30",
        [id],
      )
    ).rows;
    res.json(
      rows.map((x) => ({
        ...x,
        submitted_at: instant(x.submitted_at),
        scanned_at: instant(x.scanned_at),
      })),
    );
    return;
  }
  const visitId = z.uuid().parse(req.body.visitId);
  let at = "";
  await transaction(async (c) => {
    const row = await assetRow(req, id, c, true),
      a = assetData(row),
      visit = (
        await c.query(
          "SELECT * FROM asset_visits WHERE id=$1 AND asset_id=$2 AND assessor_id=$3",
          [visitId, id, req.user!.id],
        )
      ).rows[0];
    if (!visit) throw new HttpError(403, "Use your own recorded scan.");
    if (
      (
        await c.query("SELECT 1 FROM scan_submissions WHERE visit_id=$1", [
          visitId,
        ])
      ).rowCount
    )
      throw new HttpError(409, "This scan has already been submitted.");
    const config = await formFor(id, a.assetType, c);
    if (config.version !== req.body.version)
      throw new HttpError(
        409,
        "Admin changed this form. Reload before submitting.",
      );
    const date = new Date(visit.scanned_at).toLocaleDateString("en-CA", {
      timeZone: "Africa/Johannesburg",
    });
    let answers;
    try {
      answers = validateScanAnswers(config.form, {
        ...req.body.answers,
        assessmentDate: date,
      });
      answers.assessmentDate = date;
    } catch (e) {
      throw new HttpError(400, (e as Error).message);
    }
    at = new Date().toISOString();
    const assessmentId = randomUUID(),
      updated = {
        ...a,
        ...Object.fromEntries(
          Object.entries(answers).filter(([k]) =>
            ["condition", "priority", "maintenanceType", "comments"].includes(
              k,
            ),
          ),
        ),
        lastAssessmentDate: date,
        latestAssessmentId: assessmentId,
      };
    await persist(c, id, updated, req.user!.id);
    await c.query(
      "INSERT INTO scan_submissions(visit_id,asset_id,form_version,form,answers,submitted_by,scanned_at) VALUES($1,$2,$3,$4,$5,$6,$7)",
      [
        visitId,
        id,
        config.version,
        JSON.stringify(config.form),
        JSON.stringify(answers),
        req.user!.name,
        visit.scanned_at,
      ],
    );
    await c.query(
      "INSERT INTO asset_assessments(id,asset_id,assessment_date,next_due_date,recorded_by,condition,priority,snapshot) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
      [
        assessmentId,
        id,
        date,
        updated.nextAssessmentDate || null,
        req.user!.name,
        updated.condition,
        updated.priority,
        JSON.stringify({
          asset: updated,
          assessmentDate: date,
          nextDueDate: updated.nextAssessmentDate || "",
          recordedAt: at,
          recordedBy: req.user!.name,
          photos: await photosFor(id, c),
          scanForm: { form: config.form, answers },
        }),
      ],
    );
  });
  res.status(201).json({ ok: true, submittedAt: at });
}
export async function owners(req: Request, res: Response) {
  if (req.method === "GET") {
    const rows = (
      await pool.query("SELECT * FROM owner_details ORDER BY owner")
    ).rows;
    res.json(
      rows.filter(
        (o) =>
          req.user!.role === "admin" ||
          req.user!.assignedOwners.includes(o.owner),
      ),
    );
    return;
  }
  if (req.user!.role !== "admin")
    throw new HttpError(403, "Admin access required.");
  const a = z
    .object({
      owner: z.string().min(1).max(200),
      project_manager: z.string().trim().min(1).max(200),
      manager_email: z.union([z.literal(""), z.email()]),
      manager_phone: z.string().max(60),
    })
    .parse(req.body);
  await pool.query(
    "INSERT INTO owner_details(owner,project_manager,manager_email,manager_phone) VALUES($1,$2,$3,$4) ON CONFLICT(owner) DO UPDATE SET project_manager=excluded.project_manager,manager_email=excluded.manager_email,manager_phone=excluded.manager_phone,updated_at=now()",
    [a.owner, a.project_manager, a.manager_email, a.manager_phone],
  );
  res.json({ ok: true });
}
