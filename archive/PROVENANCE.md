# Provenance

Retrieved 2026-11-29 by `scripts/fetch.mjs` from the OECD Data Explorer SDMX API (https://sdmx.oecd.org/public/rest/). No key is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`; no personal details.

## What was fetched

The script lists the versions of the dataflow and uses the highest (1.0 on 2026-11-29), then downloads the data as SDMX-CSV with codes and labels, the structure (dataflow, data structure, codelists, `references=all`) and OECD's documentation PDF linked from the dataflow description.

| File | What | Query | Observations |
|---|---|---|---|
| `air-ghg.csv` | `OECD.ENV.EPI:DSD_AIR_GHG@DF_AIR_GHG` v1.0, "Air emissions - Greenhouse gas emissions Inventories" (OECD Environment Statistics) | `.A.._T+LULUCF+T_LULU.T_CO2E` (all areas; annual; all gases; total excluding LULUCF, LULUCF, total including LULUCF; tonnes of CO2-equivalent) | 42,069 |
| `air-ghg-structure.xml` | the same, structure | `references=all` | |
| `zGHG.pdf` | OECD, Environment Statistics Database, "GHG emissions" documentation | https://webfs-env.oecd.org/files/zGHG.pdf | |

`sources.json` records each URL, size, sha256 and the retrieval date. Files are stored as downloaded.

Every observation has unit `T_CO2E` ("Tonnes of CO2-equivalent") with unit multiplier `3` ("Thousands"), so values are thousand tonnes of CO2-equivalent. Six observations (OECD Europe, 1988-1989, the GHG totals) have no value. Observation status is `A` (normal) except for the four OECD aggregates, where all 980 observations are `E` (estimated).

OECD's dataflow description (from `air-ghg-structure.xml`): "This dataset presents trends in man-made emissions of major greenhouse gases and emissions by gas. Data refer to total emissions of CO2 (emissions from energy use and industrial processes, e.g. cement production), CH4 (methane emissions from solid waste, livestock, mining of hard coal and lignite, rice paddies, agriculture and leaks from natural gas pipelines), nitrous oxide (N2O), hydrofluorocarbons (HFCs), perfluorocarbons (PFCs), sulphur hexafluoride (SF6) and nitrogen trifluoride (NF3). Data exclude indirect CO2. For UNCCCC Annex I countries, data follow the IPCC 2006 guidelines. Territories' coverage are as those defined in the Kyoto Protocol. Data source(s): National Inventory Submissions 2026 to the United Nations Framework Convention on Climate Change (UNFCCC, CRT tables) [...]. Data for Indonesia, Israel and Korea were derived from Annual Quality Assurance (AQA) questionnaires submitted to the OECD. [...] Dataset release date: July 2026".

OECD's documentation (`zGHG.pdf`), on the GWP basis: "When converting the data from tonnes to CO2 equivalents calculations were based on defaults from Assessment Report 5 (AR5)." Country note for the OECD total: "The OECD average includes estimates for countries and for years with missing data."

## UNFCCC

The bead asked for the UNFCCC's own data. On 2026-11-29 every unfccc.int and di.unfccc.int URL tried (the terms-of-use page, robots.txt, the GHG data interface and its `/api/parties/annexOne` endpoint, and the Annex I inventory submissions page) returned a 212-byte Imperva/Incapsula JavaScript challenge to the scripted request, not the content. Under the house rules (no workarounds for blocks) nothing was fetched from UNFCCC and its terms could not be read by script. OECD's table is used instead; OECD names the UNFCCC 2026 submissions as its source for Annex I countries. Kyoto base-year values and commitment targets are not in OECD's table and are not included.

## What the build does

`scripts/build.mjs` reads the code columns by name and writes one row per area and year: the three GHG totals and, for the gases, the values excluding LULUCF (`MEASURE=_T`). Per-gas values including LULUCF and per-gas LULUCF values are in the archive but not in the output. Values are copied unchanged. Countries go to `data/by-country.csv`; OECD, OECDA, OECDE, OECDSO and EU27_2020 go to `data/aggregates.csv`. `oecd_member` and `annex_i` are set from lists written in the build (the 38 OECD members; the countries in Annex I to the UNFCCC as amended).

It stops if a key is unexpected, an observation is duplicated, a value is not a number, the total including LULUCF differs from the total excluding LULUCF plus LULUCF by more than 0.1%, or an OECD member is missing. For countries it checks that the gases add up to the total excluding LULUCF within 1%; in 115 country-years they do not and the per-gas values are left out (listed in `GAS_WITHHELD` in the build and in the README; the build stops if the list changes). For the EU27, the gases add up to the total including LULUCF in every year, and the per-gas columns are left out. For the OECD aggregates, OECD gives CO2, CH4, N2O and HFCs only; the build checks they add up to no more than the total and within 4% of it (OECD Asia Oceania 1992 is the exception: its gases add up to the total including LULUCF, and they are left out).

## Licence

Package licence: Creative Commons Attribution 4.0 International (CC BY 4.0). Our understanding is that OECD's data terms permit redistribution and adaptation with attribution: https://www.oecd.org/en/about/terms-conditions.html. CC BY 4.0 is our licensing choice for this package, not a quotation of an explicit licence designation for this source table. The OECD Data Explorer links to that page from its copyright notice ("OECD Terms & conditions").

The terms page refuses scripted requests (a Cloudflare challenge), so it is not archived. A fact check for the earlier DataHub dataset `oecd-personal-income-tax` (29 Nov 2026) read it: section 1 discusses CC BY 4.0 for written content, and section 3 gives separate data reuse terms permitting adaptation and commercial redistribution with attribution, subject to exceptions; it does not explicitly label tables CC BY 4.0. The figures themselves (emissions estimates) are facts. Credit: OECD Environment Statistics, from national inventory submissions to the UNFCCC.
