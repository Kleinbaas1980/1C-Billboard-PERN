import { Router } from "express";
import multer from "multer";
import * as c from "../controllers/workflow.controller.js";
import * as d from "../controllers/document.controller.js";
import { roles } from "../middleware/auth.js";
import { historicPhoto } from "../controllers/photo.controller.js";
import { demos } from "../controllers/demo.controller.js";
const r = Router(),
  file = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 20 * 1024 * 1024, files: 1, fields: 6 },
  }).single("file");
r.post("/demo-assets", roles("admin"), demos);
r.delete("/demo-assets", roles("admin"), demos);
r.post("/vehicles", c.vehicle);
r.get("/asset-visits", c.visits);
r.post("/asset-visits", c.visits);
r.get("/assessments", c.assessments);
r.post("/assessments", c.assessments);
r.get("/assessments/:id", c.historic);
r.get("/assessments/:id/photos/:photoId", historicPhoto);
r.get("/scan-forms", c.scanForms);
r.post("/scan-forms", roles("admin"), c.scanForms);
r.delete("/scan-forms", roles("admin"), c.scanForms);
r.get("/scan-submissions", c.submissions);
r.post("/scan-submissions", c.submissions);
r.get("/owners", c.owners);
r.post("/owners", roles("admin"), c.owners);
r.get("/contracts", roles("admin"), d.contracts);
r.post("/contracts", roles("admin"), file, d.contracts);
r.get("/contracts/:id", roles("admin"), d.readDocument);
r.get("/asset-documents", d.documents);
r.post("/asset-documents", file, d.documents);
r.patch("/asset-documents", d.documents);
r.get("/asset-documents/:id", d.readDocument);
export default r;
