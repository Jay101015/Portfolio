# Race to £1M

A simulation that searches for the fastest feasible route from a small starting sum
(default £5,000) to a £1 million net worth in the UK, for three risk personas.

- `engine.js` – the model: UK 2026/27 tax, careers, business types, investments,
  the route search and the persona selection. All assumptions sit at the top of the file.
- `index.html` – interactive page. Open it in a browser (it loads `engine.js` and
  `default-results.js` from the same folder).
- `run.js` – command line: `node millionaire-race/run.js [--sims 3000] [--optimism 1.4] [--all]`
- `build-default.js` – regenerates `default-results.js` (the results shown on first load)
  after assumptions change.

It compares routes; it is not a forecast or financial advice. Business success rates,
pay growth after retraining and investment returns are judgement calls.
