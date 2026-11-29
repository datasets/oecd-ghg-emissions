// Download national greenhouse gas emissions inventories from the OECD Data Explorer
// SDMX API (https://sdmx.oecd.org/public/rest/, no key) into archive/.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// Dataflow OECD.ENV.EPI:DSD_AIR_GHG@DF_AIR_GHG, "Air emissions - Greenhouse gas
// emissions Inventories" (OECD Environment Statistics). OECD builds it from the 2026
// National Inventory Submissions to the UNFCCC (CRT tables); for Indonesia, Israel and
// Korea from OECD questionnaires. Query: annual, all areas, all gases, three measures
// (_T total excluding LULUCF, LULUCF, T_LULU total including LULUCF), unit T_CO2E
// (tonnes of CO2-equivalent; OECD's unit multiplier 3, so thousand tonnes).
//
// Writes archive/air-ghg.csv (SDMX-CSV with labels), archive/air-ghg-structure.xml,
// archive/zGHG.pdf (OECD's database documentation, linked from the dataflow) and
// archive/sources.json (URL, bytes, sha256, date).
// Requests carry an identified User-Agent with a project contact; no personal details.

import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const API = "https://sdmx.oecd.org/public/rest";
const AGENCY = "OECD.ENV.EPI";
const FLOW = "DSD_AIR_GHG@DF_AIR_GHG";
// REF_AREA.FREQ.POLLUTANT.MEASURE.UNIT_MEASURE
const KEY = ".A.._T+LULUCF+T_LULU.T_CO2E";
const DOC = "https://webfs-env.oecd.org/files/zGHG.pdf";

const sha = (b) => createHash("sha256").update(b).digest("hex");

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (attempt >= 5) throw new Error(`${url}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 15000 * attempt));
    }
  }
}

async function latestVersion(agency, id) {
  const xml = (await get(`${API}/dataflow/${agency}/${id}/all`)).toString("utf8");
  const versions = [...xml.matchAll(/<structure:Dataflow [^>]*version="([^"]+)"/g)].map((m) => m[1]);
  if (!versions.length) throw new Error(`no versions listed for ${id}`);
  const n = (v) => v.split(".").map(Number);
  versions.sort((a, b) => { const [x, y] = [n(a), n(b)]; for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; });
  return versions.at(-1);
}

const files = [];
const save = (name, buf, url, extra = {}) => {
  writeFileSync(join(ARCHIVE, name), buf);
  files.push({ name, url, bytes: buf.length, sha256: sha(buf), ...extra });
};

const version = await latestVersion(AGENCY, FLOW);
const structureUrl = `${API}/dataflow/${AGENCY}/${FLOW}/${version}?references=all`;
const dataUrl = `${API}/data/${AGENCY},${FLOW},${version}/${KEY}?dimensionAtObservation=AllDimensions&format=csvfilewithlabels`;
const data = await get(dataUrl);
const text = data.toString("utf8");
if (!/^(STRUCTURE|DATAFLOW),/.test(text)) throw new Error(`not SDMX-CSV: ${text.slice(0, 120)}`);
const rows = text.trim().split("\n").length - 1;
save("air-ghg.csv", data, dataUrl, { dataflow: `${AGENCY}:${FLOW}(${version})`, rows });
save("air-ghg-structure.xml", await get(structureUrl), structureUrl, { dataflow: `${AGENCY}:${FLOW}(${version})` });
save("zGHG.pdf", await get(DOC), DOC);
console.log(`${FLOW} v${version}: ${rows} observations`);

writeFileSync(
  join(ARCHIVE, "sources.json"),
  JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), userAgent: UA, files }, null, 2) + "\n",
);
