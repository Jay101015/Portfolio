// The figures of "£100,000 in Cash vs £100,000 Invested: 10 Years Later".
// Source of every number here: video-pipeline/docs/research/cash-vs-invested.md (pulled 2 January 2027 from the
// MSCI World (GBP, net) factsheet, the Bank of England's quoted instant-access rate and Bank Rate, and ONS CPI).
// Pounds, at the end of each year; "2026" is 30 November 2026. Nothing here goes on screen unless the voice says it,
// printed the way it is said: see README.md.

export const START = 100000;
export type Year = 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026;
export const YEARS: Year[] = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

/** the invested pot: a global index in pounds, dividends left in, before any charge */
export const INVESTED: Record<Year, number> = {2017: 111800, 2018: 108401, 2019: 133052, 2020: 149444, 2021: 183726, 2022: 169340, 2023: 197806, 2024: 238930, 2025: 269394, 2026: 298677};
/** the cash pot: the average instant-access account, each month's rate applied for that month */
export const CASH: Record<Year, number> = {2017: 100148, 2018: 100376, 2019: 100801, 2020: 100996, 2021: 101080, 2022: 101570, 2023: 103733, 2024: 106607, 2025: 109156, 2026: 111282};
/** the sharp saver: Bank Rate the whole way */
export const SHARP: Record<Year, number> = {2017: 100292, 2018: 100900, 2019: 101659, 2020: 101871, 2021: 101986, 2022: 103569, 2023: 108574, 2024: 114247, 2025: 119174, 2026: 123361};
/** what £100,000 had to become to buy the same as at the start */
export const KEEP_UP: Record<Year, number> = {2017: 102944, 2018: 105103, 2019: 106477, 2020: 107164, 2021: 112954, 2022: 124828, 2023: 129735, 2024: 133072, 2025: 137488, 2026: 141806};

/** spring 2020: the invested pot at its low, roughly (said as "about a hundred and twelve") */
export const INVESTED_2020_LOW = 112000;
/** the invested pot after a tracker fund's charge of about a fifth of one percent a year ("call it 293,000") */
export const INVESTED_AFTER_FEE = 292806;
export const FUND_FEE = INVESTED[2026] - INVESTED_AFTER_FEE;

/** prices over the ten years: up 41.8% ("nearly forty-two percent") */
export const PRICES_UP = 0.418;
/** what each finishing pot buys, in the pounds of the start */
export const REAL = {cash: 78475, sharp: 86993, invested: 210624};

/** since the end of 2000 the same index did 7.81% a year; ten years of that on £100,000 */
export const LONG_RUN_RATE = 0.0781;
export const LONG_RUN_TEN_YEARS = 212124;
/** £100,000 invested at the end of January 2001 was worth about this on 12 March 2003 */
export const FROM_2001_LOW = 53340;

/** the gap at the end, after the fund charge ("about a hundred and eighty grand") */
export const GAP = INVESTED_AFTER_FEE - CASH[2026];

/** bundles of £10,000 in a number of pounds (one bundle = £10,000, fractions are a thinner sliver) */
export const bundles = (pounds: number) => pounds / 10000;
