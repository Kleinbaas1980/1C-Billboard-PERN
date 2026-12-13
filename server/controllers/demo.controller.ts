import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { put, del } from "@vercel/blob";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pool, transaction } from "../configs/database.js";
import { env } from "../configs/env.js";
import { demoPack, demoPhotoPath, isKnownDemoId } from "../domain/demo-pack.js";
import { demoDocumentPdf } from "../domain/demo-document.js";
import { persist } from "../models/workflow.model.js";
import { HttpError } from "../utils/errors.js";
async function sampleFile(name: string) {
  for (const root of ["client/public", "../client/public"])
    try {
      return await readFile(path.resolve(root, name.replace(/^\//, "")));
    } catch {}
  const r = await fetch(new URL(name, env.CLIENT_ORIGIN));
  if (!r.ok) throw new HttpError(503, "Demo images unavailable.");
  return Buffer.from(await r.arrayBuffer());
}
export async function demos(req: Request, res: Response) {
  if (req.method === "DELETE") {
    const id = req.body.assetId;
    if (id && !isKnownDemoId(id))
      throw new HttpError(400, "Choose a demo asset.");
    const rows = (
      await pool.query(
        "UPDATE assets SET deleted_at=now(),updated_at=now() WHERE deleted_at IS NULL AND extra->>'demo'='true'" +
          (id ? " AND id=$1" : "") +
          " RETURNING id",
        id ? [id] : [],
      )
    ).rows;
    res.json({ removed: rows.length });
    return;
  }
  let created = 0;
  const pack = demoPack(new Date(), randomUUID());
  for (const item of pack) {
    const a: any = item.asset;
    if (req.body.scope === "vehicles" && a.assetType !== "Vehicles") continue;
    if (
      (await pool.query("SELECT id FROM assets WHERE id=$1", [a.id])).rowCount
    )
      continue;
    const uploaded: {
      url: string;
      pathname: string;
      id: string;
      name: string;
      type: string;
      comment: string;
    }[] = [];
    let contract: any;
    const documents: any[] = [];
    try {
      for (const photo of item.photos.slice(0, 2)) {
        const source = demoPhotoPath(photo.id);
        if (!source) continue;
        const blob = await put(
          "demo/" + a.id + "/" + randomUUID(),
          await sampleFile(source),
          {
            access: "private",
            contentType: photo.type,
            token: env.BLOB_READ_WRITE_TOKEN,
          },
        );
        uploaded.push({
          ...blob,
          id: randomUUID(),
          name: photo.name,
          type: photo.type,
          comment: photo.comment,
        });
      }
      const expiry = new Date(Date.now() + (5 + (created % 5) * 7) * 86400000)
          .toISOString()
          .slice(0, 10),
        signed = new Date(Date.now() - 365 * 86400000)
          .toISOString()
          .slice(0, 10);
      contract = await put(
        "demo/" + a.id + "/contract-" + randomUUID() + ".pdf",
        Buffer.from(
          demoDocumentPdf([
            "1C GROUP - FICTIONAL DEMO CONTRACT",
            "NOT A VALID AGREEMENT",
            a.id,
            a.company,
            "Expiry: " + expiry,
          ]),
        ),
        {
          access: "private",
          contentType: "application/pdf",
          token: env.BLOB_READ_WRITE_TOKEN,
        },
      );
      if (a.assetType === "Billboards")
        for (const category of ["drawing", "council"]) {
          const id = randomUUID(),
            b = await put(
              "demo/" + a.id + "/" + category + "-" + id + ".pdf",
              Buffer.from(
                demoDocumentPdf([
                  "FICTIONAL DEMO " + category.toUpperCase(),
                  "NOT FOR CONSTRUCTION OR LEGAL USE",
                  a.id,
                ]),
              ),
              {
                access: "private",
                contentType: "application/pdf",
                token: env.BLOB_READ_WRITE_TOKEN,
              },
            );
          documents.push({ ...b, id, category });
        }
      await transaction(async (c) => {
        const r = await c.query(
          "INSERT INTO assets(id,company,location,assessed_by) VALUES($1,$2,$3,$4) ON CONFLICT(id) DO NOTHING RETURNING id",
          [a.id, a.company, a.location, req.user!.id],
        );
        if (!r.rowCount)
          throw new HttpError(
            409,
            "Demo asset was created concurrently. Retry.",
          );
        await persist(c, a.id, { ...a, demo: true }, req.user!.id);
        for (const p of uploaded)
          await c.query(
            "INSERT INTO photos(id,asset_id,name,blob_url,blob_path,content_type,size_bytes,uploaded_by,comment) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)",
            [
              p.id,
              a.id,
              p.name,
              p.url,
              p.pathname,
              p.type,
              1,
              req.user!.id,
              p.comment,
            ],
          );
        for (const assessment of item.assessments) {
          const snapshot = JSON.parse(assessment.snapshot);
          snapshot.photos = uploaded.map((p) => ({
            ...p,
            asset_id: a.id,
            blob_path: p.pathname,
            uploaded_at: new Date().toISOString(),
            uploaded_by: "Demo assessor",
          }));
          await c.query(
            "INSERT INTO asset_assessments(id,asset_id,assessment_date,next_due_date,recorded_by,condition,priority,snapshot) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
            [
              randomUUID(),
              a.id,
              assessment.assessment_date,
              assessment.next_due_date || null,
              assessment.recorded_by,
              assessment.condition,
              assessment.priority,
              JSON.stringify(snapshot),
            ],
          );
        }
        for (const doc of documents)
          await c.query(
            "INSERT INTO asset_files(id,asset_id,category,name,content_type,blob_url,blob_path,uploaded_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
            [
              doc.id,
              a.id,
              doc.category,
              "DEMO - " + doc.category + ".pdf",
              "application/pdf",
              doc.url,
              doc.pathname,
              req.user!.name,
            ],
          );
        if (a.assetType === "Billboards")
          await c.query(
            "INSERT INTO billboard_approvals(asset_id,data,updated_by) VALUES($1,$2,$3)",
            [
              a.id,
              JSON.stringify({
                status: "Submitted",
                reference: "DEMO-" + a.id,
                submitted_date: new Date().toISOString().slice(0, 10),
                approved_date: "",
                expiry_date: "",
                comments: "FICTIONAL training status, not council approval.",
              }),
              req.user!.name,
            ],
          );
        await c.query(
          "INSERT INTO asset_files(id,asset_id,category,name,content_type,blob_url,blob_path,signed_date,expiry_date,uploaded_by) VALUES($1,$2,'contract',$3,'application/pdf',$4,$5,$6,$7,$8)",
          [
            randomUUID(),
            a.id,
            "DEMO - fictional contract.pdf",
            contract.url,
            contract.pathname,
            signed,
            expiry,
            req.user!.name,
          ],
        );
      });
      created++;
    } catch (e) {
      await Promise.all(
        [...uploaded, ...documents, ...(contract ? [contract] : [])].map((x) =>
          del(x.url, { token: env.BLOB_READ_WRITE_TOKEN }).catch(() => {}),
        ),
      );
      throw e;
    }
  }
  res.status(201).json({ created });
}
