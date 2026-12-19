import { readFileSync, writeFileSync } from "node:fs";
import { catalogSql } from "./catalog";
const path = "supabase/functions-core.sql";
const core = readFileSync(path, "utf8");
const start = core.indexOf("-- ---------- mr_is_valid_game");
const end = core.indexOf("-- ---------- mr_safe_day");
if (start < 0 || end < start) throw Error("Missing catalog boundaries");
const sql = catalogSql();
writeFileSync(
  path,
  core.slice(0, start) +
    "-- ---------- mr_is_valid_game + mr_calc_stars ----------\n" +
    sql +
    "\n" +
    core.slice(end),
);
writeFileSync("supabase/migrations/sync_game_catalog.sql", sql);
