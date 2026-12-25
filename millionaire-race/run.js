#!/usr/bin/env node
// Command-line run: node millionaire-race/run.js [--sims 3000] [--all]
const E = require("./engine.js");

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf("--" + name); return i >= 0 ? args[i + 1] : undefined; };
const cfg = {};
if (flag("sims")) cfg.sims = Number(flag("sims"));
if (flag("seed")) cfg.seed = Number(flag("seed"));
if (flag("optimism")) cfg.businessOptimism = Number(flag("optimism"));

const yrs = (v) => (isFinite(v) ? v.toFixed(1) + "y" : "never");
const pct = (v) => (v * 100).toFixed(0) + "%";

const t0 = Date.now();
const out = E.search(cfg);
console.log(`Searched ${out.results.length} routes x ${out.cfg.sims} futures in ${((Date.now() - t0) / 1000).toFixed(1)}s\n`);

for (const p of out.picks) {
  const r = p.result;
  console.log(`${p.persona.name.toUpperCase()}  (judged ${p.persona.luck})`);
  p.steps.forEach((s, i) => console.log(`  ${i + 1}. ${s}`));
  console.log(`  lucky ${yrs(r.p10)} | typical ${yrs(r.p50)} | unlucky ${yrs(r.p90)}`);
  console.log(`  £1M within 10y ${pct(r.within10)}, 15y ${pct(r.within15)}, 20y ${pct(r.within20)}, ever ${pct(r.reach)}; runs out of cash ${pct(r.wipeOut)}\n`);
}
console.log(`Typical-case winner: ${out.winner.persona.name} (${yrs(out.winner.result.p50)})`);
for (const a of out.picks) for (const b of out.picks) {
  if (a !== b && a.persona.key < b.persona.key) {
    console.log(`  ${a.persona.name} beats ${b.persona.name} in ${pct(E.beats(a.result, b.result))} of futures`);
  }
}

if (args.includes("--all")) {
  console.log("\nAll routes, fastest typical case first:");
  out.results.slice().sort((a, b) => a.p50 - b.p50 || b.reach - a.reach).forEach((r) => {
    console.log(`  ${yrs(r.p25).padStart(6)} ${yrs(r.p50).padStart(6)} ${yrs(r.p90).padStart(6)}  10y ${pct(r.within10).padStart(4)}  wipe ${pct(r.wipeOut).padStart(4)}  ${E.describe(r.route).join(" + ")}`);
  });
}
