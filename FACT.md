# Fact check: oecd-ghg-emissions

Claims (README "What stands out"): OECD total emissions excluding LULUCF 6.9% lower in 2024 than in 1990, 14.42 vs 15.49 billion tonnes CO2e (OECD's total, status E: includes OECD estimates). OECD Europe -30.4%, EU27 -38.0%, OECD America +4.4%, OECD Asia Oceania +13.4%. Of the 40 countries with figures for both 1990 and 2024, largest cuts in tonnes: Ukraine -737 Mt (-76.5%), Germany -603 Mt (-48.1%), United Kingdom -409 Mt (-52.1%); largest percentage rise Türkiye +155.3%. United States: latest year 2022, 3.0% below 1990.

Also in README: 2,578 country rows, 93 countries (38 OECD, 40 Annex I, 47 neither), 175 aggregate rows, 115 country-years with per-gas values left out.

Recompute (run from the dataset root; reads only the local CSVs, no network):

```sh
node - <<'EOF'
const fs=require("fs");const rd=f=>{const L=fs.readFileSync(f,"utf8").trim().split("\n");const h=L[0].split(",");return L.slice(1).map(l=>{const v=[];let cur="",q=false;for(const ch of l){if(ch=='"'){q=!q}else if(ch==","&&!q){v.push(cur);cur=""}else cur+=ch}v.push(cur);return Object.fromEntries(h.map((k,i)=>[k,v[i]]))})};
const C=rd("data/by-country.csv"),A=rd("data/aggregates.csv");const T="total_excl_lulucf_kt";
const val=(R,k,c,y)=>{const r=R.find(r=>r[k]==c&&r.year==y);return r&&r[T]!==""?+r[T]:null};const pct=(a,b)=>+(100*(b/a-1)).toFixed(1);
const out={aggregates:{}};for(const a of ["OECD","OECDE","EU27_2020","OECDA","OECDSO"]){const x=val(A,"area_code",a,1990),y=val(A,"area_code",a,2024);out.aggregates[a]={kt1990:Math.round(x),kt2024:Math.round(y),pct:pct(x,y),status2024:A.find(r=>r.area_code==a&&r.year=="2024").status}}
const both=[...new Set(C.map(r=>r.country_code))].map(c=>({c,x:val(C,"country_code",c,1990),y:val(C,"country_code",c,2024)})).filter(r=>r.x&&r.y).map(r=>({...r,d:r.y-r.x,p:pct(r.x,r.y)}));
out.countriesWithBoth=both.length;out.largestCutsMt=[...both].sort((a,b)=>a.d-b.d).slice(0,5).map(r=>[r.c,+(r.d/1000).toFixed(0),r.p]);
out.largestPctCuts=[...both].sort((a,b)=>a.p-b.p).slice(0,5).map(r=>[r.c,r.p]);out.largestPctRise=[...both].sort((a,b)=>b.p-a.p).slice(0,3).map(r=>[r.c,r.p]);
const us=[val(C,"country_code","USA",1990),val(C,"country_code","USA",2022)];out.usa={latestYear:Math.max(...C.filter(r=>r.country_code=="USA"&&r[T]!=="").map(r=>+r.year)),kt1990:us[0],kt2022:us[1],pct:pct(...us)};
out.rows={byCountry:C.length,countries:new Set(C.map(r=>r.country_code)).size,aggregates:A.length,oecd:new Set(C.filter(r=>r.oecd_member=="true").map(r=>r.country_code)).size,annexI:new Set(C.filter(r=>r.annex_i=="true").map(r=>r.country_code)).size,other:new Set(C.filter(r=>r.oecd_member=="false"&&r.annex_i=="false").map(r=>r.country_code)).size};
out.gasWithheldCountryYears=C.filter(r=>r[T]!==""&&r.co2_kt===""&&r.ch4_kt===""&&r.total_excl_lulucf_kt!==""&&["MEX","CRI","RWA","SLB","PER","BGR","POL","ROU","SVN"].includes(r.country_code)).length;
{const o=A.find(r=>r.area_code=="OECD"&&r.year=="2024");out.oecdGasGap2024Pct=+(100*(1-["co2_kt","ch4_kt","n2o_kt","hfc_kt"].reduce((t,k)=>t+ +o[k],0)/+o[T])).toFixed(2)}
console.log(JSON.stringify(out));
EOF
```

Output (run 2026-11-29):

```
{"aggregates":{"OECD":{"kt1990":15489377,"kt2024":14418511,"pct":-6.9,"status2024":"E"},"OECDE":{"kt1990":5591320,"kt2024":3893890,"pct":-30.4,"status2024":"E"},"EU27_2020":{"kt1990":4859257,"kt2024":3013540,"pct":-38,"status2024":""},"OECDA":{"kt1990":7759180,"kt2024":8099974,"pct":4.4,"status2024":"E"},"OECDSO":{"kt1990":2138878,"kt2024":2424647,"pct":13.4,"status2024":"E"}},"countriesWithBoth":40,"largestCutsMt":[["UKR",-737,-76.5],["DEU",-603,-48.1],["GBR",-409,-52.1],["JPN",-222,-17.5],["FRA",-177,-32.3]],"largestPctCuts":[["UKR",-76.5],["EST",-74.6],["LVA",-63],["ROU",-62.5],["LTU",-61.5]],"largestPctRise":[["TUR",155.3],["CYP",58.4],["ISL",30.3]],"usa":{"latestYear":2022,"kt1990":6536914.68,"kt2022":6343209.33,"pct":-3},"rows":{"byCountry":2578,"countries":93,"aggregates":175,"oecd":38,"annexI":40,"other":47},"gasWithheldCountryYears":115,"oecdGasGap2024Pct":1.52}
```

Things to check:

- Against the archive: `archive/air-ghg.csv`, rows `POLLUTANT=GHG`, `MEASURE=_T`, `TIME_PERIOD=1990` and `2024`, for `REF_AREA` OECD, OECDE, OECDA, OECDSO, EU27_2020, UKR, DEU, GBR, TUR, and USA 2022. Values are kt CO2e (`UNIT_MEASURE=T_CO2E`, `UNIT_MULT=3`); the README divides by 1,000 (Mt) or 1,000,000 (billion tonnes).
- The OECD aggregates are all status `E` (OECD's estimates for missing countries/years are included, e.g. the US for 2023-2024, which OECD's table lacks). The EU27 values are normal (`A`). Available country sums support interpreting this as a comparison of the current 38 OECD members. However, the archive does not expose the country-level estimates needed to independently reconcile all 38 members in both 1990 and 2024.
- The 40 countries with both years comprise 39 countries flagged Annex I in this package (all 40 except the US) plus Kazakhstan. This arithmetic does not establish the causes of changes in emissions.
- GWP basis AR5: `archive/zGHG.pdf`, "Global Warming Potentials (GWP)" section.
- Per-gas withholding: pick a row from `GAS_WITHHELD` in `scripts/build.mjs` (e.g. MEX 2022) and confirm in the archive that the `_T` gases add up to the `T_LULU` GHG total, not the `_T` total. Same for EU27_2020 in any year.
- Annex I classification remains unverified: the build's hand-coded list contains 42 countries, of which 40 occur in the output, but the archive contains no authoritative membership list against which to validate it.
- Licence: CC BY 4.0 is our licensing choice based on OECD's data terms (https://www.oecd.org/en/about/terms-conditions.html, section 3); it refuses scripts, so check it in a browser.
