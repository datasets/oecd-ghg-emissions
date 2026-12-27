Rich countries emit only 7% less greenhouse gas than in 1990: OECD members in Europe have cut their emissions by 30%, while those in the Americas and Asia-Pacific still emit more than in 1990, though less than at their peaks in 2007 and 2013. Official national emissions inventories by country and gas since 1990, for 93 countries, from the OECD.

## Coverage and sources

Official national greenhouse gas inventories, by country and year: total emissions excluding and including land use, land-use change and forestry (LULUCF), net LULUCF, and emissions by gas (CO2, methane, nitrous oxide and the F-gases), in thousand tonnes of CO2-equivalent. These are the figures countries report to the UN climate convention (UNFCCC), as compiled and republished by the OECD. OECD identifies the 2026 UNFCCC national inventory submissions as its source for Annex I countries and OECD Annual Quality Assurance questionnaires for Indonesia, Israel and Korea. They cover all 38 OECD members and 40 of the 42 countries in Annex I to the convention, most of them for 1990-2024, plus 47 other countries with series of varying lengths and completeness. Two tidy tables: one by country, and one for the OECD, its three regions and the EU27. Source: OECD, compiled from UNFCCC national inventories and OECD questionnaires. Package licence: CC BY 4.0; see Source and licence.

This is a snapshot of OECD's table as retrieved on 29 November 2026 (OECD release of July 2026); updated quarterly (see Upkeep).

## What stands out

OECD countries together emitted 6.9% less in 2024 than in 1990, excluding land use: 14.42 billion tonnes of CO2-equivalent against 15.49 billion (OECD's own total, which includes OECD estimates for countries and years with no reported figure). The fall was all in Europe: OECD Europe was down 30.4% and the EU27 38.0%, while OECD America was up 4.4% and OECD Asia Oceania up 13.4%. The OECD total peaked in 2007, at 17.36 billion tonnes, and has fallen 17% since. Available country sums support interpreting this as a comparison of the current 38 OECD members. However, the archive does not expose the country-level estimates needed to independently reconcile all 38 members in both 1990 and 2024.

Among all 40 countries in this file (not just OECD members) with a figure for both 1990 and 2024, the largest cuts in tonnes were Ukraine (down 737 million tonnes, -76.5%), Germany (603 million, -48.1%) and the United Kingdom (409 million, -52.1%). The largest rise in percentage terms was Türkiye, up 155.3%. The United States is not in that comparison: OECD's table ends in 2022 for the US, when its emissions were 3.0% below 1990.

## Data

All values are in thousand tonnes (kilotonnes) of CO2-equivalent (kt CO2e), converted by OECD from tonnes of each gas using the 100-year global warming potentials of the IPCC Fifth Assessment Report (AR5). Divide by 1,000 for million tonnes. Values are copied unchanged from OECD, at the precision OECD's API returns (OECD displays two decimals).

### data/by-country.csv

One row per country and year (93 countries, 2,578 rows).

- `country_code`, `country`: ISO 3166-1 alpha-3 code and OECD's name.
- `oecd_member`: `true` for the 38 OECD member countries.
- `annex_i`: `true` for the countries listed in Annex I to the UNFCCC (as amended). These are the developed countries that submit a full inventory every year in the common reporting tables (CRT). Kazakhstan is not in Annex I but its series also runs 1990-2024. This flag uses a hand-coded country list. Its membership, and the resulting Annex I coverage counts, have not been independently verified against a complete authoritative list.
- `year`: calendar year of the emissions.
- `total_excl_lulucf_kt`: total greenhouse gas emissions excluding LULUCF. This is the usual headline figure.
- `lulucf_kt`: net emissions (+) or removals (-) from land use, land-use change and forestry, all gases. Negative means forests and soils absorbed more than land use emitted.
- `total_incl_lulucf_kt`: total including LULUCF, so `total_excl_lulucf_kt + lulucf_kt` (checked at build, within 0.1%).
- `co2_kt`, `ch4_kt`, `n2o_kt`: carbon dioxide (excluding indirect CO2), methane and nitrous oxide, excluding LULUCF.
- `hfc_kt`, `pfc_kt`, `sf6_kt`, `nf3_kt`, `hfc_pfc_unspecified_kt`: the F-gases: hydrofluorocarbons, perfluorocarbons, sulphur hexafluoride, nitrogen trifluoride, and an unspecified mix of HFCs and PFCs that some countries report. Add them for total F-gases.

A cell is empty where OECD has no figure or where this package deliberately withholds per-gas values that do not reconcile with the stated total; see Coverage and caveats.

### data/aggregates.csv

One row per area and year (175 rows): `OECD` (published OECD total, including estimates; see the constant-membership caveat above), `OECDA` (OECD America), `OECDE` (OECD Europe), `OECDSO` (OECD Asia Oceania) and `EU27_2020` (European Union, 27 countries), with the same value columns plus `status`. `status` is `E` for every value of the four OECD aggregates: OECD notes that its totals include "estimates for countries and for years with missing data". For these aggregates OECD gives CO2, methane, nitrous oxide and HFCs but not PFCs, SF6 or NF3, so the published gas columns sum to 1.52% less than the OECD total in 2024, with gaps varying by year and region. For the EU27, the per-gas columns are empty (see caveats).

## What this is, and how it differs from ghg-emissions-by-country

- **Official national inventories.** Each country estimates its own emissions and reports them to the UNFCCC. For Annex I countries, OECD states that the data follow IPCC 2006 guidelines. For Annex I countries OECD takes the figures from the 2026 submissions (CRT tables), whose latest year is 2024; for Indonesia, Israel and Korea from OECD questionnaires; for other countries from their less frequent national reports. Territories are as defined for the Kyoto Protocol.
- **Not the same as [ghg-emissions-by-country](https://datahub.io/core/ghg-emissions-by-country).** Consult that dataset's documentation for its sources, methods and latest coverage. This one is what governments themselves report, includes LULUCF, and has annual coverage over 1990-2024 for most Annex I countries, while other countries have series of varying lengths and completeness; some countries outside OECD and Annex I also have uninterrupted annual series. The two will not match exactly.
- **Not exactly Annex I.** OECD's table has 40 of the 42 Annex I countries: Belarus and Russia are not in OECD's table, and neither is the EU as a Party in its own right (the EU27 aggregate is in `aggregates.csv`). It also includes OECD members outside Annex I (Chile, Colombia, Costa Rica, Israel, Korea, Mexico) and 47 other countries with series of varying lengths and completeness. Annex I Parties' figures run 1990-2024 except the United States, which ends in 2022.
- **No Kyoto base years or targets.** Kyoto Protocol base-year values and commitment targets are not in OECD's table and are not included here. UNFCCC's own data interface could not be used: it refused scripted access on 29 November 2026. A few economies in transition have figures for years before 1990 (Bulgaria 1988-1989, Hungary 1985-1989, Poland 1988-1989, Romania 1985-1989, Slovenia 1986-1989); they are kept as OECD publishes them, but this dataset does not say which year is a country's base year.

## Coverage and caveats

- **Per-gas values left out where they do not add up.** For countries, the build checks that the gases add up to the total excluding LULUCF, within 1%. In 115 country-years they do not, and the per-gas values are left empty there (the totals are kept): Mexico (all years, 1990-2022), Costa Rica (1990-2021), Rwanda (2006-2022), Solomon Islands (15 years), Peru (14 years) and single pre-1990 years for Bulgaria (1988), Poland (1988), Romania (1989) and Slovenia (1986). In most of these, OECD's "excluding LULUCF" gas values add up to the total including LULUCF instead, so they appear to be net of land use. The same is true of the EU27 in every year, so its per-gas columns are empty too; so are OECD Asia Oceania's for 1992. The list is fixed in `scripts/build.mjs`, which stops if it changes.
- **Latest year varies.** Annex I countries mostly run to 2024 (the United States to 2022). Other OECD members end earlier: Korea 2023, Chile and Mexico 2022, Colombia and Costa Rica 2021. Coverage outside OECD and Annex I varies: Kazakhstan has every year from 1990 through 2024, while China has only three years: 2005, 2020 and 2021.
- **Revisions.** Countries recalculate their whole time series with each submission, so figures for 1990 can change from one year's release to the next. This snapshot is OECD's July 2026 release.
- **No arithmetic by us.** Nothing in the CSVs is derived; the comparisons in "What stands out" are computed for this README from the CSVs (the command is in the repository's fact-check file).

## Source and licence

Source: OECD, Environment Statistics, "Air emissions - Greenhouse gas emissions Inventories", retrieved from the OECD Data Explorer API (dataflow `OECD.ENV.EPI:DSD_AIR_GHG@DF_AIR_GHG`, version 1.0), and OECD's documentation, https://webfs-env.oecd.org/files/zGHG.pdf. OECD's stated source for Annex I countries is the UNFCCC National Inventory Submissions 2026, https://unfccc.int/ghg-inventories-annex-i-parties/2026. The same table can be browsed at https://data-explorer.oecd.org/. `archive/PROVENANCE.md` lists the requests and checksums.

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0) is our licensing choice for this package, not a quotation of an explicit licence designation for this table. Our assessment is that OECD's data terms permit redistribution and adaptation with attribution: https://www.oecd.org/en/about/terms-conditions.html. Please cite: OECD (2026), Air emissions - Greenhouse gas emissions Inventories, based on national inventory submissions to the UNFCCC, https://data-explorer.oecd.org/ (accessed 2026-11-29). This dataset is a reformatting of OECD's table and is not an official OECD or UNFCCC product.

## Upkeep

Living: a GitHub Actions workflow (`.github/workflows/update.yml`) re-fetches the source every quarter (13th to 18th of January, April, July and October) and rebuilds `data/`. Source endpoint: dataflow `OECD.ENV.EPI:DSD_AIR_GHG@DF_AIR_GHG` on the OECD Data Explorer SDMX API (no key). The fetch uses curl, waits 15 seconds between requests and retries when OECD answers 429 or 500. If the data changed and pass the checks, the workflow commits them to main and opens an issue so that the figures quoted in this README and the view descriptions can be updated. The build stops if the structure or the numbers stop making sense. To refresh by hand, run `node scripts/fetch.mjs` and `node scripts/build.mjs`.
