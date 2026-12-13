import type { Request, Response, NextFunction } from "express";
import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { get, put, del } from "@vercel/blob";
import { z } from "zod";
import { pool } from "../configs/database.js";
import { env } from "../configs/env.js";
import { HttpError } from "../utils/errors.js";
import { assetRow, assetData, instant, day } from "../models/workflow.model.js";
import { validContractDates } from "../domain/contracts.js";
import { validDay } from "../domain/assessments.js";
export async function contracts(req: Request, res: Response) {
  if (req.user!.role !== "admin")
    throw new HttpError(403, "Admin access required.");
  if (req.method === "GET") {
    const asset = String(req.query.asset || "");
    const rows = (
      await pool.query(
        `SELECT f.*,a.company AS owner,COALESCE(o.project_manager,CASE WHEN a.extra->>'demo'='true' THEN 'DEMO portfolio manager' END) AS project_manager,o.manager_email,o.manager_phone FROM asset_files f JOIN assets a ON a.id=f.asset_id LEFT JOIN owner_details o ON o.owner=a.company WHERE f.category='contract' AND a.deleted_at IS NULL${asset ? " AND f.asset_id=$1" : ""} ORDER BY f.expiry_date`,
        asset ? [asset] : [],
      )
    ).rows;
    res.json(
      rows.map(({ blob_url, blob_path, ...r }: any) => ({
        ...r,
        signed_date: day(r.signed_date),
        expiry_date: day(r.expiry_date),
        uploaded_at: instant(r.uploaded_at),
      })),
    );
    return;
  }
  await uploadFile(req, res, "contract");
}
export async function documents(req: Request, res: Response) {
  const id = String(req.method === "GET" ? req.query.asset : req.body.asset),
    a = assetData(await assetRow(req, id));
  if (a.assetType !== "Billboards")
    throw new HttpError(400, "These documents are available for billboards.");
  if (req.method === "GET") {
    const documents = (
      await pool.query(
        "SELECT id,category,name,uploaded_at,uploaded_by FROM asset_files WHERE asset_id=$1 AND category!='contract' ORDER BY uploaded_at DESC",
        [id],
      )
    ).rows.map((r) => ({ ...r, uploaded_at: instant(r.uploaded_at) }));
    const approval =
      (
        await pool.query(
          "SELECT data FROM billboard_approvals WHERE asset_id=$1",
          [id],
        )
      ).rows[0]?.data || null;
    res.json({ documents, approval });
    return;
  }
  if (req.method === "PATCH") {
    const a = z
      .object({
        status: z.enum([
          "Not submitted",
          "Submitted",
          "Approved",
          "Rejected",
          "Not required",
        ]),
        reference: z.string().max(200),
        submittedDate: z.string(),
        approvedDate: z.string(),
        expiryDate: z.string(),
        comments: z.string().max(3000),
      })
      .parse(req.body);
    if (
      [a.submittedDate, a.approvedDate, a.expiryDate].some(
        (d) => d && !validDay(d),
      ) ||
      (a.status === "Approved" && !a.approvedDate) ||
      (a.submittedDate && a.approvedDate && a.approvedDate < a.submittedDate) ||
      (a.expiryDate && a.approvedDate && a.expiryDate < a.approvedDate)
    )
      throw new HttpError(400, "Enter valid council approval dates.");
    const data = {
      ...a,
      submitted_date: a.submittedDate,
      approved_date: a.approvedDate,
      expiry_date: a.expiryDate,
    };
    await pool.query(
      "INSERT INTO billboard_approvals(asset_id,data,updated_by) VALUES($1,$2,$3) ON CONFLICT(asset_id) DO UPDATE SET data=excluded.data,updated_at=now(),updated_by=excluded.updated_by",
      [id, JSON.stringify(data), req.user!.name],
    );
    res.json({ ok: true });
    return;
  }
  await uploadFile(req, res, String(req.body.category));
}
async function uploadFile(req: Request, res: Response, category: string) {
  const id = String(req.body.asset || "");
  await assetRow(req, id);
  const file = req.file;
  if (!file || !["contract", "drawing", "council"].includes(category))
    throw new HttpError(400, "Choose a document and category.");
  const ext = file.originalname.split(".").pop()?.toLowerCase() || "",
    types: Record<string, string> = {
      pdf: "application/pdf",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      webp: "image/webp",
      dwg: "application/octet-stream",
      dxf: "application/octet-stream",
    };
  if (
    !types[ext] ||
    (category === "contract" && !["pdf", "doc", "docx"].includes(ext)) ||
    (category === "council" &&
      !["pdf", "png", "jpg", "jpeg", "webp"].includes(ext))
  )
    throw new HttpError(400, "Unsupported document format.");
  if (
    category === "contract" &&
    (!validContractDates(req.body.signedDate, req.body.expiryDate) ||
      file.size > 10 * 1024 * 1024)
  )
    throw new HttpError(
      400,
      "Enter valid signed and expiry dates and a file up to 10 MB.",
    );
  if (
    (ext === "pdf" && file.buffer.subarray(0, 5).toString() !== "%PDF-") ||
    (ext === "docx" && file.buffer.subarray(0, 2).toString() !== "PK")
  )
    throw new HttpError(400, "File does not match its format.");
  const key = randomUUID(),
    blob = await put("documents/" + id + "/" + key + "." + ext, file.buffer, {
      access: "private",
      contentType: types[ext],
      token: env.BLOB_READ_WRITE_TOKEN,
      addRandomSuffix: false,
    });
  try {
    await pool.query(
      "INSERT INTO asset_files(id,asset_id,category,name,content_type,blob_url,blob_path,signed_date,expiry_date,uploaded_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
      [
        key,
        id,
        category,
        file.originalname.slice(0, 200),
        types[ext],
        blob.url,
        blob.pathname,
        category === "contract" ? req.body.signedDate : null,
        category === "contract" ? req.body.expiryDate : null,
        req.user!.name,
      ],
    );
  } catch (e) {
    await del(blob.url, { token: env.BLOB_READ_WRITE_TOKEN }).catch(() => {});
    throw e;
  }
  res.status(201).json({ ok: true, id: key });
}
export async function readDocument(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const row = (
    await pool.query("SELECT * FROM asset_files WHERE id=$1", [
      z.uuid().parse(req.params.id),
    ])
  ).rows[0];
  if (!row) throw new HttpError(404, "Document unavailable.");
  if (row.category === "contract" && req.user!.role !== "admin")
    throw new HttpError(403, "Admin access required.");
  if (req.path.startsWith("/contracts/") && row.category !== "contract")
    throw new HttpError(404, "Contract unavailable.");
  await assetRow(req, row.asset_id);
  const blob = await get(row.blob_path, {
    access: "private",
    token: env.BLOB_READ_WRITE_TOKEN,
  });
  if (!blob || blob.statusCode !== 200)
    throw new HttpError(404, "Document unavailable.");
  res.set({
    "Content-Type": row.content_type,
    "Content-Disposition": `attachment; filename="${row.name.replace(/[^a-zA-Z0-9._ -]/g, "_")}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  Readable.fromWeb(blob.stream as import("node:stream/web").ReadableStream)
    .on("error", next)
    .pipe(res);
}
