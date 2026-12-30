/* ABA engine: the method (PROMPTU AI Autonomous Business Architect v3.0) as code.
   No screen code here. PUBLIC VIEW COPY built by site/build.mjs: no prompts. The method runs on the ABA server. */
window.ABA = (() => {
"use strict";

/* ---------- small helpers ---------- */
const str = (v, max = 900) => (v === null || v === undefined || typeof v === "object" ? "" : String(v)).trim().slice(0, max);
const list = (v, max = 12) => (Array.isArray(v) ? v : v ? [v] : []).slice(0, max);
const strs = (v, max = 12, len = 400) => list(v, max).map(x => str(x, len)).filter(Boolean);
const num = (v, lo, hi, dflt) => { const n = typeof v === "number" ? v : parseFloat(String(v ?? "").replace(/[^0-9.\-]/g, "")); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt; };
const oneOf = (v, set, dflt) => { const u = str(v, 40).toUpperCase(); return set.find(s => s.toUpperCase() === u) || dflt; };
const httpsUrl = v => { try { const u = new URL(str(v, 600)); return u.protocol === "https:" ? u.href : ""; } catch { return ""; } };
const norm = s => str(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const STATUS = ["VERIFIED", "INFERRED", "ASSUMED", "UNKNOWN", "SIMULATED"];
const BAND = ["HIGH", "MEDIUM", "LOW", "UNKNOWN"];
class ShapeError extends Error {}
const need = (ok, what) => { if (!ok) throw new ShapeError("missing: " + what); };

/* Reads one JSON value out of an answer, with or without text around it. */
function parseAnswer(text) {
  const t = String(text || ""), tries = [t.trim()];
  for (const m of t.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) tries.push(m[1].trim());
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a >= 0 && b > a) tries.push(t.slice(a, b + 1));
  for (const x of tries) { try { const j = JSON.parse(x); if (j && typeof j === "object") return j; } catch { /* next */ } }
  throw new ShapeError("no JSON in the answer");
}

const cur = p => /^[A-Z]{3}$/.test(p.cur || "") ? p.cur : "USD";

const chosen = p => p.board?.cards?.[p.final];
const J = o => JSON.stringify(o, null, 1).replace(/</g, "\\u003c");

/* Steps without prompts: the server keeps them. */
const steps = {"read":{"stages":[0,1]},"profile":{"stages":[1]},"batch":{"stages":[2]},"board":{"stages":[2,3]},"evidence":{"stages":[4]},"compare":{"stages":[5]},"market":{"stages":[6,7]},"design":{"stages":[8]},"finance":{"stages":[9]},"premortem":{"stages":[10]},"product":{"stages":[11]},"launch":{"stages":[12,13]},"autonomy":{"stages":[14]},"scale":{"stages":[15]}};

function risks(v) { return list(v, 7).map(r => ({ risk: str(r?.risk), probability: oneOf(r?.probability, BAND, "UNKNOWN"), impact: oneOf(r?.impact, BAND, "UNKNOWN"), early_sign: str(r?.early_sign), mitigation: str(r?.mitigation) })).filter(r => r.risk); }

/* All batches together, without repeats. */
function opportunities(p) {
  const seen = new Set(), out = [];
  for (const b of p.batches || []) for (const o of b?.items || []) { const k = norm(o.t); if (k && !seen.has(k)) { seen.add(k); out.push(o); } }
  return out;
}

/* ---------- arithmetic: done here, never by the AI ---------- */
function cleanInputs(s, model) {
  const o = { price_month: num(s.price_month, 0, 1e7, 0), price_once: num(s.price_once, 0, 1e8, 0), new_month1: num(s.new_month1, 0, 1e6, 0), growth_pct: num(s.growth_pct, -50, 100, 0), max_new: num(s.max_new, 0, 1e6, 0), churn_pct: num(s.churn_pct, 0, 100, 0), variable_pct: num(s.variable_pct, 0, 100, 0), cac: num(s.cac, 0, 1e6, 0), fixed_month: num(s.fixed_month, 0, 1e8, 0), startup: num(s.startup, 0, 1e9, 0) };
  if (model === "one_time") { o.price_once += o.price_month; o.price_month = 0; o.churn_pct = 100; }
  if (o.max_new < o.new_month1) o.max_new = o.new_month1;
  return o;
}
function simulate(s, months = 36) {
  let active = 0, cash = -s.startup, low = cash, lowAt = 0, breakEven = 0, recovered = 0; const rows = [];
  for (let m = 1; m <= months; m++) {
    const fresh = Math.min(s.max_new || Infinity, s.new_month1 * Math.pow(1 + s.growth_pct / 100, m - 1));
    active = active * (1 - s.churn_pct / 100) + fresh;
    const income = active * s.price_month + fresh * s.price_once;
    const result = income * (1 - s.variable_pct / 100) - fresh * s.cac - s.fixed_month;
    cash += result; if (cash < low) { low = cash; lowAt = m; }
    if (!breakEven && result > 0) breakEven = m; if (breakEven && result <= 0) breakEven = 0;
    if (!recovered && cash >= 0) recovered = m; if (recovered && cash < 0) recovered = 0;
    rows.push({ m, fresh, active, income, result, cash });
  }
  const gross = s.price_month * (1 - s.variable_pct / 100);
  const once = s.price_once * (1 - s.variable_pct / 100);
  const payback = once >= s.cac ? 0 : gross > 0 ? (s.cac - once) / gross : null;
  return { rows, low, lowAt, breakEven, recovered, margin: 100 - s.variable_pct, payback };
}
/* How far one number can move before month 12 stops earning. */
function breakPoints(s) {
  const at = q => simulate(q, 12).rows[11].result, now = at(s), out = [];
  for (const [k, dir] of [["price", -1], ["new_month1", -1], ["churn_pct", 1], ["variable_pct", 1], ["cac", 1], ["fixed_month", 1]]) {
    const apply = f => { const q = { ...s }; if (k === "price") { q.price_month *= f; q.price_once *= f; } else if (k === "new_month1") { q.new_month1 *= f; q.max_new *= f; } else if (k === "churn_pct" || k === "variable_pct") q[k] = Math.min(100, q[k] * f); else q[k] *= f; return q; };
    const base = k === "price" ? s.price_month || s.price_once : s[k];
    if (now <= 0 || !base) { out.push({ k, base, limit: null }); continue; }
    let lo = 1, hi = dir < 0 ? 0 : 50;
    if (at(apply(hi)) > 0) { out.push({ k, base, limit: null, safe: true }); continue; }
    for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (at(apply(mid)) > 0) lo = mid; else hi = mid; }
    const v = k === "churn_pct" || k === "variable_pct" ? Math.min(100, base * lo) : base * lo;
    out.push({ k, base, limit: v, change: (lo - 1) * 100 });
  }
  return { now, out };
}
const cashNumber = v => { const m = str(v).replace(/[,\s]/g, "").match(/\d+(\.\d+)?(k)?/i); return m ? parseFloat(m[0]) * (m[2] ? 1000 : 1) : null; };
function sameMoney(c, p) { const x = str(c, 8).toUpperCase(); if (x && x !== cur(p)) throw new ShapeError("wrong currency: every amount must be in " + cur(p)); }
/* The plan against the founder's own limits. */
function checks(p) {
  const f = p.finance; if (!f) return []; const out = [], has = cashNumber(p.cash), base = simulate(f.scenarios.base), bear = simulate(f.scenarios.bear), c = f.capacity || {}, week = cashNumber(p.hours);
  if (has !== null) { out.push({ k: "cash", bad: -base.low > has, a: Math.max(0, -base.low), b: has }); if (-bear.low > has) { const at = bear.rows.find(r => -r.cash > has); out.push({ k: "cashBear", bad: true, warn: true, a: -bear.low, b: has, m: at ? at.m : 0 }); } }
  if (c.reachable) { const a = Math.round(base.rows.reduce((n, r) => n + r.fresh, 0)); out.push({ k: "reach", bad: a > c.reachable, a, b: c.reachable }); }
  if (week && (c.hours_new || c.hours_month)) { const load = r => (r.fresh * c.hours_new + r.active * c.hours_month) / 4.33, y = base.rows, a = Math.max(...y.map(load)), at = y.find(r => load(r) > week); out.push({ k: "hours", bad: a > week, a: Math.round(a), b: week, m: at ? at.m : 0 }); }
  return out;
}
const CHECK = { cash: x => `normal case needs ${Math.round(x.a)} of cash, the founder can risk ${x.b}`, cashBear: x => `bad case needs ${Math.round(x.a)} of cash, the founder can risk ${x.b}, limit passed in month ${x.m}`, reach: x => `normal case needs ${x.a} different customers in 3 years, about ${x.b} are within reach (an estimate, not a fact)`, hours: x => `normal case needs up to ${x.a} founder hours a week at its busiest in 3 years, the founder has ${x.b}` };
function financeBrief(f, p) {
  const o = { currency: f.currency, founder_money_at_risk: p.cash || "UNKNOWN", limits_checked_by_ABA: checks(p).map(x => `${x.bad ? "FAILS" : "OK"}: ${CHECK[x.k](x)}`), not_included: "pay for the founder's own hours, and taxes" };
  for (const k of ["bear", "base", "bull"]) { const r = simulate(f.scenarios[k]), at = m => ({ customers: Math.round(r.rows[m - 1].active), income: Math.round(r.rows[m - 1].income), monthly_result: Math.round(r.rows[m - 1].result), cash: Math.round(r.rows[m - 1].cash) }); o[k] = { inputs: f.scenarios[k], month_3: at(3), month_6: at(6), month_12: at(12), month_36: at(36), lowest_cash: Math.round(r.low), first_month_earning: r.breakEven || "never in 36 months" }; }
  return o;
}

/* ---------- real-world results: fixed rules, no AI ---------- */
function readField(p) {
  const f = p.field || {}, t = p.market?.thresholds; const c = +f.conversations || 0;
  if (!t || !c) return { state: "none" };
  const pain = Math.round(100 * (+f.pain || 0) / c), spend = Math.round(100 * (+f.spending || 0) / c), paid = +f.paid || 0;
  const r = { pain, spend, paid, c };
  if (paid >= t.paid_commitments && c >= Math.min(5, t.conversations)) return { ...r, state: "proceed" };
  if (c < t.conversations) return { ...r, state: "more" };
  if (pain < t.recent_pain_pct / 2 && !paid) return { ...r, state: "stop" };
  return { ...r, state: "modify", fix: pain < t.recent_pain_pct ? "problem" : spend < t.already_spending_pct ? "buyer" : "offer" };
}

/* ---------- order of work: one place decides what comes next ---------- */
function next(p) {
  if (!p.read) return { run: [["read"]] };
  if (p.read.blocked) return { gate: "blocked" };
  if (!p.answered) return { gate: "questions" };
  if (p.paused) return { gate: "paused" };
  if (!p.profile) return { run: [["profile"]] };
  const n = p.read.level === "none" ? 4 : p.read.level === "vague" ? 1 : 0;
  const missing = []; for (let i = 0; i < n; i++) if (!p.batches?.[i]) missing.push(["batch", i]);
  if (missing.length) return { run: missing.slice(0, 2) };
  if (!p.board) return { run: [["board"]] };
  if (!p.picks?.length) return { gate: "pick" };
  const ev = p.picks.filter(i => !p.evidence?.[i]).map(i => ["evidence", i]);
  if (ev.length) return { run: ev.slice(0, 2) };
  if (!p.compare) return { run: [["compare"]] };
  if (p.final === null || p.final === undefined) return { gate: "final" };
  for (const s of ["market", "design", "finance", "premortem"]) if (!p[s]) return { run: [[s]] };
  if (!p.authorized) return { gate: "authorize" };
  for (const s of ["product", "launch", "autonomy", "scale"]) if (!p[s]) return { run: [[s]] };
  return { done: true };
}

/* Stages finished so far, 0 to 15. */
function finished(p) {
  const d = new Set(), add = (...a) => a.forEach(x => d.add(x));
  if (p.read) add(0); if (p.profile) add(1); if (p.board) add(2); if (p.picks?.length) add(3);
  if (p.picks?.length && p.picks.every(i => p.evidence?.[i])) add(4); if (p.compare) add(5); if (p.market) add(6, 7); if (p.design) add(8); if (p.finance) add(9); if (p.premortem) add(10);
  if (p.product) add(11); if (p.launch) add(12, 13); if (p.autonomy) add(14); if (p.scale) add(15);
  return d;
}

/* Going back clears only what depended on the old choice. */
function reset(p, from) {
  const order = ["read", "answers", "profile", "discover", "pick", "final", "market", "design", "finance", "premortem", "build"];
  const at = order.indexOf(from), clear = { read: () => { p.read = null; }, answers: () => { p.answered = false; p.answers = []; }, profile: () => { p.profile = null; }, discover: () => { p.batches = []; p.board = null; }, pick: () => { p.picks = []; p.evidence = {}; p.compare = null; }, final: () => { p.final = null; }, market: () => { p.market = null; p.field = {}; }, design: () => { p.design = null; }, finance: () => { p.finance = null; }, premortem: () => { p.premortem = null; }, build: () => { p.authorized = false; p.product = p.launch = p.autonomy = p.scale = null; } };
  order.slice(at).forEach(k => clear[k]());
}

const blank = lang => ({ v: 2, id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), created: Date.now(), updated: Date.now(), lang, entity: "ind", said: "", text: "", files: [], country: "", cash: "", hours: "", cur: "USD", read: null, answers: [], answered: false, profile: null, batches: [], board: null, rejected: [], fails: 0, paused: false, picks: [], evidence: {}, compare: null, final: null, market: null, field: {}, design: null, finance: null, premortem: null, authorized: false, product: null, launch: null, autonomy: null, scale: null, log: [] });

return { steps, next, finished, reset, blank, opportunities, parseAnswer, simulate, checks, breakPoints, readField, cashNumber, cleanInputs, chosen, ShapeError, STATUS };
})();
