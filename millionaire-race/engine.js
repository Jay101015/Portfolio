/*
 * Race to £1M — route-search engine.
 *
 * Simulates many possible futures (Monte Carlo) for every combination of
 * career path, business type, commitment level and place to keep the money,
 * then picks the best route for each of three risk personas.
 *
 * Everything is in today's pounds (returns and pay rises are after inflation)
 * and uses UK tax rules for 2026/27 (England, Wales, NI), assumed to track
 * inflation afterwards.
 *
 * Works in Node (require) and in the browser (window.RaceEngine).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RaceEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------------------------------------------------------------- inputs

  const DEFAULTS = {
    startCapital: 5000,
    target: 1000000,
    horizonYears: 40,
    sims: 1500,
    seed: 2026,
    startSalary: 38000, // roughly UK median full-time pay
    livingCosts: 1850, // per month, everything included
    lifestyleCreep: 0.3, // share of every extra £ of take-home that gets spent
    countPension: true,
    pensionEmployee: 0.05,
    pensionEmployer: 0.03,
    businessOptimism: 1.0, // scales business success odds and size
    equityHaircut: 0.7, // business value counted at 70% of an estimated sale price
  };

  // Career paths. Growth is per year, above inflation.
  const JOBS = {
    steady: { label: "Stay in the current job", growth: 0.015 },
    climber: {
      label: "Push for promotions and switch employers",
      growth: 0.06, capMedian: 75000, capSigma: 0.3,
    },
    retrain: {
      label: "Retrain into a high-pay field",
      cost: 3000, months: 12, success: 0.55, jumpTo: 50000,
      growth: 0.09, capMedian: 105000, capSigma: 0.35,
    },
  };

  // Business types. Profits are monthly, before the owner's tax.
  // These numbers are judgement calls, not measured data.
  const BUSINESSES = {
    freelance: {
      label: "Freelancing or contracting",
      startCost: 500, burn: 100, traction: 0.8, window: 6,
      firstProfit: 1500, ceilingMedian: 5500, ceilingSigma: 0.45,
      growth: 0.12, failPerYear: 0.06, saleMultiple: 0,
    },
    agency: {
      label: "Service business with staff",
      startCost: 1500, burn: 300, traction: 0.55, window: 12,
      firstProfit: 1500, ceilingMedian: 11000, ceilingSigma: 1.0,
      growth: 0.07, failPerYear: 0.1, saleMultiple: 2.5,
    },
    ecommerce: {
      label: "Online shop or product brand",
      startCost: 4000, burn: 400, traction: 0.3, window: 12,
      firstProfit: 800, ceilingMedian: 6000, ceilingSigma: 1.2,
      growth: 0.07, failPerYear: 0.16, saleMultiple: 3,
    },
    software: {
      label: "Software product or app",
      startCost: 1500, burn: 250, traction: 0.15, window: 18,
      firstProfit: 500, ceilingMedian: 9000, ceilingSigma: 1.7,
      growth: 0.06, failPerYear: 0.12, saleMultiple: 4.5,
    },
    content: {
      label: "Audience business (video, newsletter)",
      startCost: 800, burn: 100, traction: 0.12, window: 24,
      firstProfit: 500, ceilingMedian: 4000, ceilingSigma: 1.5,
      growth: 0.05, failPerYear: 0.08, saleMultiple: 2,
    },
  };

  const COMMITMENTS = {
    side: { label: "alongside the job, never quitting" },
    sideQuit: { label: "alongside the job, quitting once it pays more than the job" },
    runway: { label: "full-time after saving 9 months of living costs" },
    allIn: { label: "full-time from day one" },
  };

  const STORES = {
    index: { label: "Global index funds (ISA first)" },
    property: { label: "Index funds, then leveraged rental property" },
    spec30: { label: "Index funds with 30% in speculative bets" },
    spec100: { label: "Speculative bets only (crypto, single stocks, trading)" },
  };

  // Yearly return (mean, volatility), after inflation.
  const ASSETS = {
    index: { mean: 0.05, vol: 0.16 },
    property: { mean: 0.08, vol: 0.2 }, // return on equity with a mortgage, after tax
    spec: { mean: 0.04, vol: 0.7 } // below the index on average: fees, spreads, and most retail traders lose,
  };
  const PROPERTY_MIN = 60000; // index savings needed before buying
  const PROPERTY_CHUNK = 45000; // moved into each purchase
  const PROPERTY_ENTRY_COST = 0.2; // stamp duty surcharge and fees, share of the chunk
  const ISA_ALLOWANCE = 20000;
  const TAXABLE_DRAG = 0.008; // yearly tax cost on investments outside an ISA
  const MAX_ATTEMPTS = 3;
  const COOL_OFF_MONTHS = 6;
  const EXIT_TAX = 0.18; // Business Asset Disposal Relief rate from April 2026

  // ------------------------------------------------------------------- tax

  const PA = 12570, BASIC_BAND = 37700, ADDITIONAL_FROM = 125140;

  /** Income tax + employee NI on a salary plus dividends, 2026/27. */
  function personalTax(salary, dividends) {
    const income = salary + dividends;
    const allowance = Math.max(0, PA - Math.max(0, income - 100000) / 2);
    const salaryTaxable = Math.max(0, salary - allowance);
    const allowanceLeft = Math.max(0, allowance - salary);
    const divTaxable = Math.max(0, dividends - allowanceLeft);
    const higherBand = ADDITIONAL_FROM - BASIC_BAND - allowance; // width of the 40% band

    function split(from, amount) { // how much of `amount` falls in each band
      const basic = Math.max(0, Math.min(amount, BASIC_BAND - from));
      const higher = Math.max(0, Math.min(amount - basic, BASIC_BAND + higherBand - Math.max(from, BASIC_BAND)));
      return [basic, higher, amount - basic - higher];
    }
    const s = split(0, salaryTaxable);
    let tax = s[0] * 0.2 + s[1] * 0.4 + s[2] * 0.45;
    const d = split(salaryTaxable, divTaxable);
    // £500 dividend allowance, taken off the lowest band used.
    let free = 500;
    for (let i = 0; i < 3; i++) { const cut = Math.min(free, d[i]); d[i] -= cut; free -= cut; }
    tax += d[0] * 0.1075 + d[1] * 0.3575 + d[2] * 0.3935;

    const ni = Math.max(0, Math.min(salary, 50270) - PA) * 0.08 + Math.max(0, salary - 50270) * 0.02;
    return tax + ni;
  }

  function corporationTax(profit) {
    if (profit <= 0) return 0;
    if (profit <= 50000) return profit * 0.19;
    if (profit >= 250000) return profit * 0.25;
    return profit * 0.25 - 0.015 * (250000 - profit);
  }

  /** Yearly money in the owner's pocket from a job salary and company profit. */
  function netIncome(jobSalary, businessProfit) {
    let salary = jobSalary, dividends = 0;
    if (businessProfit > 0) {
      // With no job, the owner takes a small salary first, then dividends.
      const ownSalary = jobSalary > 0 ? 0 : Math.min(businessProfit, PA);
      const companyProfit = businessProfit - ownSalary;
      salary += ownSalary;
      dividends = companyProfit - corporationTax(companyProfit);
    }
    return salary + dividends - personalTax(salary, dividends) + Math.min(0, businessProfit);
  }

  // ---------------------------------------------------------------- random

  function makeRng(seed) {
    let a = seed >>> 0, spare = null;
    function uniform() {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    function normal() {
      if (spare !== null) { const v = spare; spare = null; return v; }
      let u = 0; while (u === 0) u = uniform();
      const r = Math.sqrt(-2 * Math.log(u)), th = 2 * Math.PI * uniform();
      spare = r * Math.sin(th);
      return r * Math.cos(th);
    }
    return { uniform, normal, logNormal: (median, sigma) => median * Math.exp(sigma * normal()) };
  }

  // monthly growth factor for an asset with the given yearly mean and volatility
  function monthlyFactor(asset, z) {
    if (asset.mu === undefined) {
      asset.mu = (Math.log(1 + asset.mean) - (asset.vol * asset.vol) / 2) / 12;
      asset.sd = asset.vol / Math.sqrt(12);
    }
    return Math.exp(asset.mu + asset.sd * z);
  }

  // ------------------------------------------------------------ simulation

  /**
   * One possible future for one route.
   * Returns { months: months to target or Infinity, wiped: ran out of cash,
   *           path: yearly net worth (only when wantPath) }.
   */
  function simulateOnce(route, cfg, rng, wantPath) {
    const jobDef = JOBS[route.job];
    const bizDef = route.business ? BUSINESSES[route.business] : null;
    const opt = cfg.businessOptimism;
    const months = cfg.horizonYears * 12;

    // money
    let isa = cfg.startCapital, taxable = 0, spec = 0, property = 0, pension = 0;
    let isaUsed = 0;
    // job
    let employed = !(bizDef && route.commitment === "allIn");
    let salary = cfg.startSalary;
    let growth = jobDef.growth;
    let cap = jobDef.capMedian ? rng.logNormal(jobDef.capMedian, jobDef.capSigma) : Infinity;
    let retraining = route.job === "retrain" && employed ? jobDef.months : 0;
    if (route.job === "retrain") {
      if (employed) { isa -= jobDef.cost; growth = JOBS.climber.growth; cap = rng.logNormal(JOBS.climber.capMedian, JOBS.climber.capSigma); }
      else { growth = JOBS.climber.growth; cap = rng.logNormal(JOBS.climber.capMedian, JOBS.climber.capSigma); }
    }
    // business
    let biz = null; // { stage: 'building'|'running', profit, ceiling, rate, age, fullTime, hazard }
    let attempts = 0, coolOff = 0, wiped = false, aboveJob = 0;
    const baseNet = netIncome(cfg.startSalary * (1 - cfg.pensionEmployee), 0) / 12;
    const path = wantPath ? [] : null;

    function liquid() { return isa + taxable + spec; }
    function withdraw(amount) { // index money first, speculative pot last
      let need = amount;
      const fromTaxable = Math.min(taxable, need); taxable -= fromTaxable; need -= fromTaxable;
      const fromIsa = Math.min(isa, need); isa -= fromIsa; need -= fromIsa;
      spec -= need; // may go negative: caller checks for wipe-out
    }
    function startBusiness(fullTime) {
      attempts++;
      withdraw(bizDef.startCost);
      const learn = Math.pow(1.15, attempts - 1);
      const p = Math.min(0.95, bizDef.traction * opt * learn * (fullTime ? 1 : 0.75));
      biz = {
        stage: "building", age: 0, fullTime, profit: 0,
        hazard: 1 - Math.pow(1 - p, 1 / bizDef.window),
        ceiling: rng.logNormal(bizDef.ceilingMedian * opt, bizDef.ceilingSigma),
        rate: bizDef.growth * Math.exp(0.3 * rng.normal()),
      };
    }
    function closeBusiness() {
      biz = null; coolOff = COOL_OFF_MONTHS; aboveJob = 0;
      if (!employed) { employed = true; } // back to a job at the old salary
    }

    if (bizDef && route.commitment !== "runway") startBusiness(route.commitment === "allIn");

    for (let m = 1; m <= months; m++) {
      // --- job
      let gross = 0;
      if (employed) {
        const g = salary < cap ? growth * (biz && !biz.fullTime ? 0.6 : 1) : 0.01;
        salary *= Math.pow(1 + g, 1 / 12);
        if (retraining > 0 && --retraining === 0) {
          if (rng.uniform() < jobDef.success) {
            salary = Math.max(salary, jobDef.jumpTo);
            growth = jobDef.growth;
            cap = rng.logNormal(jobDef.capMedian, jobDef.capSigma);
          }
        }
        gross = salary;
        if (cfg.countPension) pension += (salary * (cfg.pensionEmployee + cfg.pensionEmployer)) / 12;
      }

      // --- business
      let profit = 0;
      if (biz) {
        biz.age++;
        const sideScale = biz.fullTime ? 1 : 0.45;
        if (biz.stage === "building") {
          profit = -bizDef.burn;
          if (rng.uniform() < biz.hazard) {
            biz.stage = "running"; biz.age = 0;
            biz.profit = rng.logNormal(bizDef.firstProfit, 0.5) * (biz.fullTime ? 1 : 0.6);
          } else if (biz.age >= bizDef.window) closeBusiness();
        } else {
          const k = biz.ceiling * sideScale;
          const r = biz.rate * (biz.fullTime ? 1 : 0.6);
          biz.profit += r * biz.profit * (1 - biz.profit / k) + biz.profit * 0.08 * rng.normal();
          if (biz.profit < 50) biz.profit = 50;
          profit = biz.profit;
          const dies = rng.uniform() < 1 - Math.pow(1 - bizDef.failPerYear, 1 / 12);
          const stuck = biz.fullTime
            ? biz.age > 18 && profit < 0.8 * cfg.livingCosts
            : biz.age > 24 && profit < 300;
          if (dies || stuck) { closeBusiness(); }
          else if (!biz.fullTime && route.commitment === "sideQuit") {
            aboveJob = profit > salary / 12 ? aboveJob + 1 : 0;
            if (aboveJob >= 3) { biz.fullTime = true; employed = false; }
          }
        }
      } else if (bizDef && attempts < MAX_ATTEMPTS) {
        if (coolOff > 0) coolOff--;
        else {
          const fullTime = route.commitment === "runway" || route.commitment === "allIn";
          const runwayMonths = route.commitment === "runway" ? 9 : route.commitment === "allIn" ? 3 : 0;
          if (liquid() >= bizDef.startCost + runwayMonths * cfg.livingCosts) {
            if (fullTime) employed = false;
            startBusiness(fullTime);
          }
        }
      }

      // --- money in, money out
      const jobTaxable = employed ? gross * (1 - (cfg.countPension ? cfg.pensionEmployee : 0)) : 0;
      const net = netIncome(jobTaxable, profit * 12) / 12;
      const spend = cfg.livingCosts + cfg.lifestyleCreep * Math.max(0, net - baseNet);
      const saving = net - spend;

      if ((m - 1) % 12 === 0) isaUsed = 0;
      if (saving >= 0) {
        let toSpec = route.store === "spec100" ? saving : route.store === "spec30" ? saving * 0.3 : 0;
        spec += toSpec;
        const rest = saving - toSpec;
        const toIsa = Math.min(rest, ISA_ALLOWANCE - isaUsed);
        isa += toIsa; isaUsed += toIsa; taxable += rest - toIsa;
      } else {
        withdraw(-saving);
        if (liquid() < 0) { // out of cash: the business goes, back to a job
          wiped = true; isa = 0; taxable = 0; spec = 0;
          if (biz) closeBusiness(); else employed = true;
        }
      }
      if (route.store === "spec100" && isa + taxable > 0 && m === 1) { spec += isa + taxable; isa = 0; taxable = 0; }
      if (route.store === "property" && isa + taxable >= PROPERTY_MIN) {
        withdraw(PROPERTY_CHUNK);
        property += PROPERTY_CHUNK * (1 - PROPERTY_ENTRY_COST);
      }

      // --- investment returns
      const fi = monthlyFactor(ASSETS.index, rng.normal());
      isa *= fi; pension *= fi;
      taxable *= fi * (1 - TAXABLE_DRAG / 12);
      if (spec > 0) spec *= monthlyFactor(ASSETS.spec, rng.normal());
      if (property > 0) property *= monthlyFactor(ASSETS.property, rng.normal());

      // --- net worth
      let equity = 0;
      if (biz && biz.stage === "running" && biz.age >= 12) {
        equity = bizDef.saleMultiple * 12 * biz.profit * (1 - EXIT_TAX) * cfg.equityHaircut;
      }
      const worth = isa + taxable + spec + property + (cfg.countPension ? pension : 0) + equity;
      if (path && m % 12 === 0) path.push(worth);
      if (worth >= cfg.target) {
        if (path) while (path.length < cfg.horizonYears) path.push(worth);
        return { months: m, wiped, path };
      }
    }
    return { months: Infinity, wiped, path };
  }

  function quantile(sorted, q) { // sorted ascending, may contain Infinity
    return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
  }

  function hashRoute(route) {
    const s = [route.job, route.business, route.commitment, route.store].join("|");
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  /** Run one route many times and summarise. */
  function evaluateRoute(route, cfg, wantPaths) {
    const rng = makeRng((cfg.seed ^ hashRoute(route)) >>> 0);
    const times = new Array(cfg.sims);
    let wiped = 0;
    const paths = wantPaths ? [] : null;
    for (let i = 0; i < cfg.sims; i++) {
      const r = simulateOnce(route, cfg, rng, wantPaths);
      times[i] = r.months;
      if (r.wiped) wiped++;
      if (paths) paths.push(r.path);
    }
    const sorted = times.slice().sort((a, b) => a - b);
    const within = (years) => sorted.filter((t) => t <= years * 12).length / cfg.sims;
    const out = {
      route,
      times,
      p10: quantile(sorted, 0.1) / 12, p25: quantile(sorted, 0.25) / 12,
      p50: quantile(sorted, 0.5) / 12, p75: quantile(sorted, 0.75) / 12,
      p90: quantile(sorted, 0.9) / 12,
      within10: within(10), within15: within(15), within20: within(20),
      reach: within(cfg.horizonYears),
      wipeOut: wiped / cfg.sims,
    };
    if (paths) {
      out.yearly = [];
      for (let y = 0; y < cfg.horizonYears; y++) {
        const col = paths.map((p) => p[y]).sort((a, b) => a - b);
        out.yearly.push({ year: y + 1, p10: quantile(col, 0.1), p50: quantile(col, 0.5), p90: quantile(col, 0.9) });
      }
    }
    return out;
  }

  function allRoutes() {
    const routes = [];
    for (const job of Object.keys(JOBS)) {
      for (const store of Object.keys(STORES)) {
        routes.push({ job, business: null, commitment: null, store });
        for (const business of Object.keys(BUSINESSES)) {
          for (const commitment of Object.keys(COMMITMENTS)) {
            routes.push({ job, business, commitment, store });
          }
        }
      }
    }
    return routes;
  }

  // ---------------------------------------------------------------- personas

  /*
   * Each persona judges a route by a different point in its range of outcomes:
   * the cautious one by a bad-luck result, the bold one by a good-luck result.
   * `maxWipeOut` is the highest chance of running out of cash they accept.
   */
  const PERSONAS = [
    { key: "cautious", name: "Cautious", metric: "p90", luck: "with bad luck (9 in 10 futures are faster)", maxWipeOut: 0.02 },
    { key: "balanced", name: "Balanced", metric: "p50", luck: "in the typical future", maxWipeOut: 0.15 },
    { key: "bold", name: "Bold", metric: "p25", luck: "with good luck (1 in 4 futures is at least this fast)", maxWipeOut: 1 },
  ];

  function pickRoute(results, persona) {
    const ok = results.filter((r) => r.wipeOut <= persona.maxWipeOut);
    ok.sort((a, b) =>
      a[persona.metric] - b[persona.metric] || b.reach - a.reach || a.p50 - b.p50 || b.within20 - a.within20);
    // If nothing reaches the target at this persona's luck level, fall back to the best odds.
    if (!isFinite(ok[0][persona.metric])) ok.sort((a, b) => b.reach - a.reach || b.within20 - a.within20);
    return ok[0];
  }

  function describe(route) {
    const steps = [JOBS[route.job].label];
    if (route.business) {
      steps.push(BUSINESSES[route.business].label + ", " + COMMITMENTS[route.commitment].label);
    }
    steps.push(STORES[route.store].label);
    return steps;
  }

  /** Chance that route a reaches the target before route b (independent futures). */
  function beats(a, b) {
    const n = Math.min(a.times.length, b.times.length);
    let wins = 0, count = 0;
    for (let i = 0; i < n; i++) {
      const j = (i * 7919 + 13) % n; // pair different futures
      if (a.times[i] === Infinity && b.times[j] === Infinity) continue;
      count++;
      if (a.times[i] < b.times[j]) wins++;
    }
    return count ? wins / count : 0;
  }

  /**
   * Full search. `onProgress(done, total)` is optional.
   * `step` lets the browser run it in slices: call the returned function
   * repeatedly until it returns a result object.
   */
  function createSearch(userCfg) {
    const cfg = Object.assign({}, DEFAULTS, userCfg || {});
    const routes = allRoutes();
    const results = [];
    let i = 0;
    return {
      total: routes.length,
      step(count) {
        for (let n = 0; n < count && i < routes.length; n++, i++) results.push(evaluateRoute(routes[i], cfg, false));
        if (i < routes.length) return null;
        const picks = PERSONAS.map((persona) => {
          const best = pickRoute(results, persona);
          const detail = evaluateRoute(best.route, cfg, true);
          return { persona, result: detail, steps: describe(best.route) };
        });
        const order = picks.slice().sort((a, b) => a.result.p50 - b.result.p50 || b.result.reach - a.result.reach);
        return { cfg, picks, winner: order[0], results };
      },
      get done() { return i; },
    };
  }

  function search(userCfg) {
    const s = createSearch(userCfg);
    let out = null;
    while (!out) out = s.step(50);
    return out;
  }

  /** Compact, serialisable version of a search result, for display. */
  function summarise(out) {
    const H = out.cfg.horizonYears;
    const stats = (r) => ({
      p10: r.p10, p25: r.p25, p50: r.p50, p75: r.p75, p90: r.p90,
      within10: r.within10, within15: r.within15, within20: r.within20,
      reach: r.reach, wipeOut: r.wipeOut,
    });
    const num = (v) => (isFinite(v) ? Math.round(v * 10) / 10 : null);
    const clean = (o) => { for (const k in o) if (/^p\d/.test(k)) o[k] = num(o[k]); return o; };
    const picks = out.picks.map((p) => {
      const curve = [];
      for (let y = 0; y <= H; y++) curve.push(p.result.times.filter((t) => t <= y * 12).length / out.cfg.sims);
      return {
        key: p.persona.key, name: p.persona.name, luck: p.persona.luck, metric: p.persona.metric,
        steps: p.steps, stats: clean(stats(p.result)), curve,
        worth: p.result.yearly.map((y) => Math.round(y.p50)),
      };
    });
    const duels = [];
    for (let i = 0; i < out.picks.length; i++) for (let j = i + 1; j < out.picks.length; j++) {
      const a = out.picks[i], b = out.picks[j];
      const same = a.steps.join() === b.steps.join();
      duels.push({ a: a.persona.name, b: b.persona.name, same, aWins: same ? 0.5 : beats(a.result, b.result) });
    }
    const top = out.results.slice()
      .sort((a, b) => a.p50 - b.p50 || b.reach - a.reach).slice(0, 12)
      .map((r) => ({ steps: describe(r.route), stats: clean(stats(r)) }));
    const baseline = out.results.find((r) => r.route.job === "steady" && !r.route.business && r.route.store === "index");
    return {
      cfg: out.cfg, routes: out.results.length, winner: out.winner.persona.key,
      picks, duels, top, baseline: clean(stats(baseline)),
    };
  }

  return {
    summarise,
    DEFAULTS, JOBS, BUSINESSES, COMMITMENTS, STORES, ASSETS, PERSONAS,
    personalTax, corporationTax, netIncome,
    allRoutes, evaluateRoute, createSearch, search, describe, beats,
  };
});
