import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import supertest from "supertest";
import serverless from "serverless-http";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import { hashPassword } from "../utils/crypto.js";
// PGlite runs the PostgreSQL engine only in tests. The production API always uses pg/Neon.
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "postgresql://unused/test";
process.env.CLIENT_ORIGIN = "http://localhost:3000";
process.env.JWT_SECRET = "test-only-jwt-secret-".repeat(5);
process.env.CSRF_SECRET = "different-test-only-csrf-secret-".repeat(4);
process.env.BLOB_READ_WRITE_TOKEN = "not-used-by-these-tests";
const { pool } = await import("../configs/database.js");
const { app } = await import("../src/app.js");
test("real SQL and HTTP auth, role checks, public privacy, approval and revocation", async () => {
  const external = process.env.TEST_DATABASE_URL;
  if (external && !new URL(external).pathname.endsWith("_1c_test"))
    throw Error(
      "TEST_DATABASE_URL database name must end in _1c_test and be disposable.",
    );
  const db = external ? new Pool({ connectionString: external }) : new PGlite();
  const query = async (sql: string, values?: unknown[]) => {
    if (db instanceof Pool) return db.query(sql, values);
    const result = await db.query(sql, values);
    return {
      rows: result.rows,
      rowCount: result.rows.length || result.affectedRows || 0,
    };
  };
  if (db instanceof Pool) {
    pool.query = db.query.bind(db) as typeof pool.query;
    pool.connect = db.connect.bind(db) as typeof pool.connect;
  } else {
    pool.query = query as typeof pool.query;
    pool.connect = (async () => ({
      query,
      release() {},
    })) as unknown as typeof pool.connect;
  }
  try {
    const schema = await readFile(
      new URL("../sql/001_schema.sql", import.meta.url),
      "utf8",
    );
    if (db instanceof PGlite) await db.exec(schema);
    else await db.query(schema);
    const workflowSchema = await readFile(
      new URL("../sql/002_asset_workflows.sql", import.meta.url),
      "utf8",
    );
    if (db instanceof PGlite) await db.exec(workflowSchema);
    else await db.query(workflowSchema);
    const owner = randomUUID();
    await query(
      "INSERT INTO users(id,email,name,role,password_hash,is_owner) VALUES($1,$2,$3,$4,$5,true)",
      [
        owner,
        "owner@test.example",
        "Test Owner",
        "admin",
        await hashPassword("Testing!Password123"),
      ],
    );
    const bridge = serverless(app);
    const bridgeReply:any = await bridge({httpMethod:'GET',path:'/api/auth/csrf',headers:{},body:null,requestContext:{identity:{sourceIp:'127.0.0.1'}}},{});
    assert.equal(bridgeReply.statusCode,200);
    assert.ok(JSON.parse(bridgeReply.body).token);
    assert.ok(JSON.stringify(bridgeReply).includes('bc_csrf'));
    const anonymous = supertest(app);
    assert.equal((await anonymous.get("/api/assets")).status, 401);
    assert.equal(
      (
        await anonymous.post("/api/auth/login").send({
          email: "owner@test.example",
          password: "Testing!Password123",
        })
      ).status,
      403,
    );
    const admin = supertest.agent(app);
    const adminCsrf = (await admin.get("/api/auth/csrf")).body.token;
    const sendAdmin = (
      path: string,
      body: object,
      method: "post" | "patch" | "delete" = "post",
    ) =>
      admin[method](path)
        .set("Origin", "http://localhost:3000")
        .set("x-csrf-token", adminCsrf)
        .send(body);
    assert.equal(
      (
        await sendAdmin("/api/auth/login", {
          email: "owner@test.example",
          password: "wrong",
        })
      ).status,
      401,
    );
    const login = await sendAdmin("/api/auth/login", {
      email: "owner@test.example",
      password: "Testing!Password123",
    });
    assert.equal(login.status, 200);
    const accessCookie = (login.headers["set-cookie"] as unknown as string[])
      .find((c) => c.startsWith("bc_access="))!
      .split(";")[0];
    assert.equal(login.body.user.id, owner);
    assert.equal((await admin.get("/api/auth/me")).body.user.role, "admin");
    assert.equal(
      (
        await sendAdmin("/api/members", {
          assignedOwners: ["Test owner"],
          name: "Test Assessor",
          email: "assessor@test.example",
          role: "assessor",
          password: "Testing!Password123",
        })
      ).status,
      200,
    );
    assert.equal(
      (
        await sendAdmin("/api/assets", {
          id: "TEST-001",
          location: "Test location",
          company: "Test owner",
          advertiser: "Test advertiser",
          contact: "Private contact",
          comments: "Private notes",
          mode: "create",
          userId: "spoofed",
        })
      ).status,
      200,
    );
    const listing = await admin.get("/api/assets");
    assert.equal(listing.body[0].assessorEmail, "owner@test.example");
    const publicCard = await anonymous.get("/api/public/assets/TEST-001");
    assert.deepEqual(
      Object.keys(publicCard.body).sort(),
      [
        "advertiser",
        "company",
        "id",
        "assetType",
        "hasMainImage",
        "next_maintenance",
      ].sort(),
    );
    const assessor = supertest.agent(app);
    const assessorCsrf = (await assessor.get("/api/auth/csrf")).body.token;
    const sendAssessor = (
      path: string,
      body: object,
      method: "post" | "patch" = "post",
    ) =>
      assessor[method](path)
        .set("Origin", "http://localhost:3000")
        .set("x-csrf-token", assessorCsrf)
        .send(body);
    assert.equal(
      (
        await sendAssessor("/api/auth/login", {
          email: "assessor@test.example",
          password: "Testing!Password123",
        })
      ).status,
      200,
    );
    assert.equal((await assessor.get("/api/members")).status, 403);
    assert.equal((await assessor.get("/api/assets/export")).status, 403);
    assert.equal(
      (
        await sendAssessor(
          "/api/assets",
          { id: "TEST-001", condition: "Poor", priority: "P1 — Urgent" },
          "patch",
        )
      ).status,
      200,
    );

    assert.equal(
      (
        await sendAdmin("/api/upload-password", {
          email: "assessor@test.example",
          password: "Upload!Password123",
        })
      ).status,
      200,
    );
    assert.equal(
      (
        await sendAssessor("/api/upload-unlock", {
          asset: "TEST-001",
          password: "wrong",
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await sendAssessor("/api/upload-unlock", {
          asset: "TEST-001",
          password: "Upload!Password123",
        })
      ).status,
      200,
    );
    assert.equal(
      (await assessor.get("/api/upload-unlock?asset=TEST-001")).body.unlocked,
      true,
    );
    assert.equal(
      (await assessor.get("/api/upload-unlock?asset=OTHER")).body.unlocked,
      false,
    );
    assert.equal(
      (
        await sendAdmin("/api/upload-password", {
          email: "assessor@test.example",
          password: "Changed!Password123",
        })
      ).status,
      200,
    );
    assert.equal(
      (await assessor.get("/api/upload-unlock?asset=TEST-001")).body.unlocked,
      false,
    );
    // Scope is checked server-side, including direct IDs and protected files.
    assert.equal(
      (
        await sendAdmin("/api/assets", {
          id: "OTHER-001",
          location: "Other",
          company: "Other owner",
          mode: "create",
        })
      ).status,
      200,
    );
    assert.equal(
      (await assessor.get("/api/assets")).body.some(
        (a: any) => a.id === "OTHER-001",
      ),
      false,
    );
    assert.equal(
      (await assessor.get("/api/assessments?asset=OTHER-001")).status,
      404,
    );
    assert.equal((await assessor.get("/api/contracts")).status, 403);
    assert.equal(
      (await assessor.get("/api/contracts/" + randomUUID())).status,
      403,
    );
    assert.equal(
      (
        await sendAdmin("/api/assets", {
          id: "VEH-001",
          location: "Depot",
          company: "Other owner",
          assetType: "Vehicles",
          vehicle: {
            vehicleType: "Bakkie",
            registration: "CA-123",
            odometerKm: 100,
            serviceIntervalKm: 15000,
          },
          mode: "create",
        })
      ).status,
      200,
    );
    assert.equal(
      (await assessor.get("/api/assets")).body.some(
        (a: any) => a.id === "VEH-001",
      ),
      true,
    );
    const start = await sendAssessor("/api/vehicles", {
      assetId: "VEH-001",
      action: "startTrip",
      startKm: 100,
      purpose: "Inspection",
      startTime: "2000-01-01T00:00:00Z",
    });
    assert.equal(start.status, 200, JSON.stringify(start.body));
    assert.equal(
      (
        await sendAssessor("/api/vehicles", {
          assetId: "VEH-001",
          action: "startTrip",
          startKm: 100,
        })
      ).status,
      400,
    );
    const current = (await assessor.get("/api/assets")).body.find(
      (a: any) => a.id === "VEH-001",
    );
    assert.notEqual(current.vehicle.trips[0].startTime, "2000-01-01T00:00:00Z");
    assert.equal(
      (
        await sendAssessor("/api/vehicles", {
          assetId: "VEH-001",
          action: "finishTrip",
          tripId: current.vehicle.trips[0].id,
          endKm: 120,
        })
      ).status,
      200,
    );
    const scan = await sendAssessor("/api/asset-visits", {
      assetId: "TEST-001",
      requestId: randomUUID(),
      scannedAt: "2000-01-01",
    });
    assert.equal(scan.status, 200);
    assert.notEqual(scan.body.scannedAt, "2000-01-01");
    const config = (await assessor.get("/api/scan-forms?asset=TEST-001")).body;
    const answers: any = {
      assessmentDate: "2000-01-01",
      condition: "Poor",
      priority: "P1 — Urgent",
      maintenanceType: "Inspection",
      comments: "Test assessment",
    };
    for (const f of config.form.fields)
      if (f.required && !(f.id in answers))
        answers[f.id] =
          f.type === "checkbox"
            ? true
            : f.type === "number"
              ? 1
              : f.type === "select"
                ? f.options[0]
                : "test";
    const submit = await sendAssessor("/api/scan-submissions", {
      asset: "TEST-001",
      visitId: scan.body.id,
      version: config.version,
      answers,
    });
    assert.equal(submit.status, 201, JSON.stringify(submit.body));
    assert.equal(
      (
        await sendAssessor("/api/scan-submissions", {
          asset: "TEST-001",
          visitId: scan.body.id,
          version: config.version,
          answers,
        })
      ).status,
      409,
    );
    const assessed = (await assessor.get("/api/assets")).body.find(
      (a: any) => a.id === "TEST-001",
    );
    assert.equal(assessed.priority, "P1 — Urgent");
    assert.equal(
      assessed.lastAssessmentDate,
      new Date(scan.body.scannedAt).toLocaleDateString("en-CA", {
        timeZone: "Africa/Johannesburg",
      }),
    );
    const history = (await assessor.get("/api/assessments?asset=TEST-001"))
      .body;
    assert.equal(history.length, 2);
    assert.equal(
      (await assessor.get("/api/assessments/" + history[0].id)).body.scanForm
        .answers.priority,
      "P1 — Urgent",
    );
    assert.equal(
      (
        await sendAssessor("/api/scan-forms", {
          asset: "TEST-001",
          form: config.form,
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await sendAdmin("/api/scan-forms", {
          asset: "TEST-001",
          form: config.form,
        })
      ).status,
      200,
    );
    const scan2 = await sendAssessor("/api/asset-visits", {
      assetId: "TEST-001",
      requestId: randomUUID(),
    });
    assert.equal(
      (
        await sendAssessor("/api/scan-submissions", {
          asset: "TEST-001",
          visitId: scan2.body.id,
          version: config.version,
          answers,
        })
      ).status,
      409,
    );
    const excel = await admin.get("/api/assets/export");
    assert.equal(excel.status, 200);
    assert.match(excel.headers["content-type"], /spreadsheetml/);
    assert.equal(
      (
        await sendAssessor("/api/deletion-requests", {
          assetId: "TEST-001",
          reason: "Test approval",
        })
      ).status,
      201,
    );
    assert.equal(
      (await anonymous.get("/api/public/assets/TEST-001")).status,
      200,
    );
    const requests = (await admin.get("/api/deletion-requests")).body;
    assert.equal(
      (
        await sendAssessor(
          "/api/deletion-requests",
          { id: requests[0].id, decision: "approved" },
          "patch",
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await sendAdmin(
          "/api/deletion-requests",
          { id: requests[0].id, decision: "approved" },
          "patch",
        )
      ).status,
      200,
    );
    assert.equal(
      (await anonymous.get("/api/public/assets/TEST-001")).status,
      404,
    );
    assert.equal(
      (await admin.get("/api/assets")).body.some(
        (a: any) => a.id === "TEST-001",
      ),
      false,
    );
    assert.equal(
      (
        await sendAdmin(
          "/api/deletion-requests",
          { id: requests[0].id, decision: "approved" },
          "patch",
        )
      ).status,
      409,
    );
    assert.equal((await sendAdmin("/api/auth/refresh", {})).status, 200);
    assert.equal((await sendAdmin("/api/auth/logout", {})).status, 200);
    assert.equal(
      (await anonymous.get("/api/assets").set("Cookie", accessCookie)).status,
      401,
    );
  } finally {
    if (db instanceof Pool) await db.end();
    else await db.close();
    await pool.end();
  }
});
