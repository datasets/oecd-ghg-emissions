// Build data/by-country.csv and data/aggregates.csv from archive/air-ghg.csv
// (see scripts/fetch.mjs).
//   node scripts/build.mjs        (no dependencies; Node 18+)
//
// One row per area and year, all values in thousand tonnes of CO2-equivalent (kt CO2e,
// AR5 GWPs per OECD's documentation), copied unchanged from OECD. Countries go to
// by-country.csv; OECD's aggregates (OECD, OECD America, OECD Europe, OECD Asia Oceania)
// and the EU27 go to aggregates.csv.
//
// Checks (the build stops on any failure):
// - every observation is annual, unit T_CO2E with unit multiplier 3, no duplicates;
// - total including LULUCF = total excluding LULUCF + LULUCF, within 0.1%;
// - for countries, the gases (excluding LULUCF) add up to the total excluding LULUCF
//   within 1%. Where they do not, OECD's per-gas values for that country-year are left
//   out (the totals are kept). The country-years where that happens are listed in
//   GAS_WITHHELD below, checked by hand against the archive on 29 Nov 2026; any change
//   stops the build. In most of them the gases add up to the total INCLUDING LULUCF,
//   so OECD's "excluding LULUCF" gas values are net of land use there.
// - EU27: the gases add up to the total including LULUCF in every year, so the per-gas
//   values are left out for the EU27 too.
// - OECD aggregates: OECD publishes CO2, CH4, N2O and HFCs only (no PFCs, SF6, NF3);
//   they must add up to no more than the total and to within 4% of it.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.length > 1);
  const idx = {};
  head.forEach((h, i) => { if (!(h in idx)) idx[h] = i; });
  return body.map((r) => new Proxy({}, { get: (_, k) => r[idx[k]] }));
}

const AGGREGATES = new Set(["OECD", "OECDA", "OECDE", "OECDSO", "EU27_2020"]);
const GASES = { CO2: "co2_kt", CH4: "ch4_kt", N2O: "n2o_kt", HFC: "hfc_kt", PFC: "pfc_kt", SF6: "sf6_kt", NF3: "nf3_kt", HFC_PFC_NSP: "hfc_pfc_unspecified_kt" };
const TOTALS = { _T: "total_excl_lulucf_kt", LULUCF: "lulucf_kt", T_LULU: "total_incl_lulucf_kt" };

// The 38 OECD member countries (2026).
const OECD = new Set("AUS AUT BEL CAN CHL COL CRI CZE DNK EST FIN FRA DEU GRC HUN ISL IRL ISR ITA JPN KOR LVA LTU LUX MEX NLD NZL NOR POL PRT SVK SVN ESP SWE CHE TUR GBR USA".split(" "));
// Countries listed in Annex I to the UNFCCC (as amended: Croatia, Czechia, Liechtenstein,
// Monaco, Slovakia and Slovenia from 1998, Malta from 2010, Cyprus from 2013). The EU is
// also an Annex I Party. UNVERIFIED: hand-coded list, not checked against an authoritative UNFCCC list. Belarus and Russia are Annex I but not in OECD's table.
const ANNEX_I = new Set("AUS AUT BLR BEL BGR CAN HRV CYP CZE DNK EST FIN FRA DEU GRC HUN ISL IRL ITA JPN LVA LIE LTU LUX MLT MCO NLD NZL NOR POL PRT ROU RUS SVK SVN ESP SWE CHE TUR UKR GBR USA".split(" "));

// Country-years whose per-gas values do not add up to the total excluding LULUCF
// (within 1%) and are left out. Hand-checked against archive/air-ghg.csv, 29 Nov 2026.
const GAS_WITHHELD = {
  BGR: "1988", POL: "1988", ROU: "1989", SVN: "1986", // pre-1990 years: gases add up to the total including LULUCF
  CRI: "1990-2021", MEX: "1990-2022", RWA: "2006-2022",
  PER: "2000 2001 2010-2021",
  SLB: "2000 2005 2010-2022",
};
const expand = (s) => s.split(" ").flatMap((p) => { const [a, b] = p.split("-").map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => String(a + i)) : [String(a)]; });
const WITHHELD = new Set(Object.entries(GAS_WITHHELD).flatMap(([c, ys]) => expand(ys).map((y) => `${c}|${y}`)));

const rows = parseCsv(readFileSync(join(ROOT, "archive", "air-ghg.csv"), "utf8"));
const names = new Map();
const table = new Map();
const seen = new Set();
let empty = 0;
for (const r of rows) {
  if (r.FREQ !== "A" || r.UNIT_MEASURE !== "T_CO2E" || r.UNIT_MULT !== "3") throw new Error(`unexpected key ${r.REF_AREA} ${r.TIME_PERIOD} ${r.MEASURE} ${r.POLLUTANT}`);
  if (!(r.MEASURE in TOTALS)) throw new Error(`unexpected measure ${r.MEASURE}`);
  if (!(r.POLLUTANT === "GHG" || r.POLLUTANT in GASES)) throw new Error(`unexpected pollutant ${r.POLLUTANT}`);
  if (!/^\d{4}$/.test(r.TIME_PERIOD)) throw new Error(`bad year ${r.TIME_PERIOD}`);
  const key = `${r.REF_AREA}|${r.TIME_PERIOD}|${r.MEASURE}|${r.POLLUTANT}`;
  if (seen.has(key)) throw new Error(`duplicate ${key}`);
  seen.add(key);
  if (r.OBS_VALUE === "") { empty++; continue; }
  const v = Number(r.OBS_VALUE);
  if (!Number.isFinite(v) || Math.abs(v) > 2e7) throw new Error(`bad value ${key}: ${r.OBS_VALUE}`);
  // Keep the GHG totals (all three measures) and the gases excluding LULUCF.
  let col;
  if (r.POLLUTANT === "GHG") col = TOTALS[r.MEASURE];
  else if (r.MEASURE === "_T") col = GASES[r.POLLUTANT];
  else continue;
  names.set(r.REF_AREA, r["Reference area"]);
  const id = `${r.REF_AREA}|${r.TIME_PERIOD}`;
  if (!table.has(id)) table.set(id, { code: r.REF_AREA, year: r.TIME_PERIOD, status: new Set() });
  const t = table.get(id);
  t[col] = r.OBS_VALUE;
  if (r.OBS_STATUS !== "A") t.status.add(r.OBS_STATUS);
}
if (empty !== 6) throw new Error(`expected 6 empty OECD Europe observations, got ${empty}`);

const gasCols = Object.values(GASES);
const n = (x) => (x === undefined ? undefined : Number(x));
const withheldSeen = new Set();
for (const t of table.values()) {
  const [ex, lu, inc] = [n(t.total_excl_lulucf_kt), n(t.lulucf_kt), n(t.total_incl_lulucf_kt)];
  if (ex !== undefined && lu !== undefined && inc !== undefined && Math.abs(ex + lu - inc) > Math.max(1, Math.abs(ex) * 0.001)) throw new Error(`incl != excl + LULUCF: ${t.code} ${t.year}`);
  const present = gasCols.filter((c) => t[c] !== undefined);
  if (!present.length || ex === undefined) continue;
  const sum = present.reduce((s, c) => s + Number(t[c]), 0);
  const id = `${t.code}|${t.year}`;
  if (t.code === "EU27_2020") {
    if (Math.abs(sum - inc) > Math.abs(inc) * 0.001) throw new Error(`EU27 gases no longer add up to incl LULUCF: ${t.year}`);
    for (const c of gasCols) delete t[c];
  } else if (AGGREGATES.has(t.code)) {
    if (present.join() !== "co2_kt,ch4_kt,n2o_kt,hfc_kt" && !(t.code === "OECDSO" && t.year === "1992")) throw new Error(`aggregate gases changed: ${id} ${present}`);
    if (t.code === "OECDSO" && t.year === "1992") { for (const c of gasCols) delete t[c]; withheldSeen.add(id); continue; }
    if (sum > ex || sum < ex * 0.96) throw new Error(`aggregate gases out of range: ${id}`);
  } else if (Math.abs(sum - ex) > Math.abs(ex) * 0.01) {
    if (!WITHHELD.has(id)) throw new Error(`gases do not add up and not in GAS_WITHHELD: ${id} (${sum} vs ${ex})`);
    withheldSeen.add(id);
    for (const c of gasCols) delete t[c];
  }
}
for (const id of WITHHELD) if (!withheldSeen.has(id)) throw new Error(`GAS_WITHHELD lists ${id} but it now adds up (or is missing)`);

const esc = (s) => (s == null ? "" : /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);
const valueCols = [...Object.values(TOTALS), ...gasCols];
const sorted = [...table.values()].sort((a, b) => a.code.localeCompare(b.code) || a.year - b.year);

const countries = sorted.filter((t) => !AGGREGATES.has(t.code));
for (const t of countries) if (t.status.size) throw new Error(`country with non-normal status: ${t.code} ${t.year}`);
const cCols = ["country_code", "country", "oecd_member", "annex_i", "year", ...valueCols];
const cLines = [cCols.join(",")];
for (const t of countries) cLines.push([t.code, names.get(t.code), OECD.has(t.code), ANNEX_I.has(t.code), t.year, ...valueCols.map((c) => t[c])].map((x) => esc(x == null ? x : String(x))).join(","));
writeFileSync(join(ROOT, "data", "by-country.csv"), cLines.join("\n") + "\n");

const aggs = sorted.filter((t) => AGGREGATES.has(t.code) && valueCols.some((c) => t[c] !== undefined));
const aCols = ["area_code", "area", "year", ...valueCols, "status"];
const aLines = [aCols.join(",")];
for (const t of aggs) aLines.push([t.code, names.get(t.code), t.year, ...valueCols.map((c) => t[c]), [...t.status].sort().join(" ")].map((x) => esc(x == null ? x : String(x))).join(","));
writeFileSync(join(ROOT, "data", "aggregates.csv"), aLines.join("\n") + "\n");

const missingOecd = [...OECD].filter((c) => !names.has(c));
if (missingOecd.length) throw new Error(`OECD members missing: ${missingOecd}`);
console.log(`data/by-country.csv: ${countries.length} rows, ${new Set(countries.map((t) => t.code)).size} countries; data/aggregates.csv: ${aggs.length} rows; per-gas values left out for ${withheldSeen.size} area-years`);
