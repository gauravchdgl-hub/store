// Price maths shared by the server and the browser (so both show exactly the same numbers).
export const taxRateOf = (ctx, taxClass) => (taxClass === 'zero' ? 0 : taxClass === 'reduced' ? ctx.taxReduced : ctx.taxRate);
export function roundCur(v, ctx) {
  const f = 10 ** ctx.decimals;
  let x = Math.round(v * f) / f;
  if (ctx.rounding === '0.99' && x > 1) x = Math.ceil(x) - 0.01;
  else if (ctx.rounding === 'whole') x = Math.round(x);
  return Math.round(x * f) / f;
}
/** base-currency net price → the price the visitor sees (their currency, tax included where that is the rule) */
export function showPrice(base, ctx, taxClass = 'standard', mult = 1) {
  if (base == null || base === '') return null;
  const r = ctx.taxIncluded ? 1 + taxRateOf(ctx, taxClass) / 100 : 1;
  return roundCur(Number(base) * (ctx.adj || 1) * (Number(mult) || 1) * r * ctx.fx, ctx);
}
/** plain amount in base currency (shipping fee, thresholds) → visitor currency */
export const convert = (base, ctx) => roundCur(Number(base) * ctx.fx, ctx);
export function money(v, ctx) {
  const n = Number(v || 0);
  const neg = n < 0 ? '-' : '';
  const s = Math.abs(n).toFixed(ctx.decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${neg}${ctx.symbol}${s}`;
}
