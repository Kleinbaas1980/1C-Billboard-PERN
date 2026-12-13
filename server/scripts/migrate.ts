import { readFile, readdir } from "node:fs/promises";
import { pool } from "../configs/database.js";
// Each migration is idempotent; never runs automatically during an HTTP request.
try {
  for (const name of (await readdir(new URL("../sql/", import.meta.url)))
    .filter((n) => /^\d+.*\.sql$/.test(n))
    .sort()) {
    await pool.query(
      await readFile(new URL("../sql/" + name, import.meta.url), "utf8"),
    );
    console.log("Applied " + name);
  }
} finally {
  await pool.end();
}
