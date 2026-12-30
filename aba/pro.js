/* ABA Pro tools (public page). Loaded after ui.js. Uses only what ui.js shares in window.__aba.
   Pro: PDF and Word, versions and scenario comparison, guided monthly review, industry templates. */
(() => {
"use strict";
const X = window.__aba, A = window.ABA, $ = id => document.getElementById(id);
const L = {
  en: { pro: "Pro", tools: "Pro tools", pdf: "Save as PDF", word: "Download for Word", proNote: "Pro adds PDF and Word, versions and scenario comparison, a guided monthly review and industry templates.",
    versions: "Versions", saveV: "Save this version", none: "No versions yet. ABA saves one each time a stage is finished.", compare: "Compare", with: "with", now: "Now",
    rows: { d: "Date", n: "Stages done", dir: "Direction", verdict: "Verdict", price: "Price", cust: "Customers in month 12", be: "First month with profit", low: "Lowest cash" },
    scen: "Scenarios of this plan", bear: "Bad", base: "Normal", bull: "Good", never: "Not in 36 months",
    review: "Monthly review", reviewP: "Once a month, write your real numbers. ABA compares them with your plan.", month: "Month of the business", custNew: "New customers this month", custAll: "Paying customers now", income: "Income this month", costs: "Costs this month", hours: "Hours a week", go: "Compare with my plan",
    plan: "Plan", real: "Real", ok: "On track", behind: "Behind plan", ahead: "Ahead of plan", costHigh: "Higher than plan", costLow: "Lower than plan", watch: "What to watch", kpis: "Your goals", past: "Past reviews",
    tpl: "Start from a template", tpls: [
      ["Restaurant or food", "vague", "A small food business: a restaurant, bakery, food truck or home kitchen. I want to know what to sell, to whom and at what price."],
      ["Online store", "vague", "An online store that sells physical products. I want to choose the products, the customers and how to reach them."],
      ["Services or consulting", "clear", "I offer a professional service based on my experience. I want to package it, price it and find my first paying clients."],
      ["App or software", "vague", "A simple app or software tool that solves a repeated problem for a specific group of people."],
      ["Beauty and wellness", "vague", "A beauty, barber, spa or wellness business. I want to define the services, the customers and the prices."],
      ["Repairs and construction", "clear", "I do repairs, installations or small construction jobs. I want steady clients instead of one-off calls."],
      ["Classes and tutoring", "vague", "Classes, tutoring or training, in person or online, on a subject I know well."],
      ["Tourism and experiences", "vague", "Tours, stays or local experiences for visitors in my area."] ] },
  es: { pro: "Pro", tools: "Herramientas Pro", pdf: "Guardar como PDF", word: "Descargar para Word", proNote: "Pro agrega PDF y Word, versiones y comparación de escenarios, revisión mensual guiada y plantillas por industria.",
    versions: "Versiones", saveV: "Guardar esta versión", none: "Aún no hay versiones. ABA guarda una cada vez que termina una etapa.", compare: "Comparar", with: "con", now: "Ahora",
    rows: { d: "Fecha", n: "Etapas listas", dir: "Dirección", verdict: "Veredicto", price: "Precio", cust: "Clientes en el mes 12", be: "Primer mes con ganancia", low: "Caja más baja" },
    scen: "Escenarios de este plan", bear: "Malo", base: "Normal", bull: "Bueno", never: "No en 36 meses",
    review: "Revisión mensual", reviewP: "Una vez al mes, escribe tus números reales. ABA los compara con tu plan.", month: "Mes del negocio", custNew: "Clientes nuevos este mes", custAll: "Clientes que pagan hoy", income: "Ingresos del mes", costs: "Costos del mes", hours: "Horas a la semana", go: "Comparar con mi plan",
    plan: "Plan", real: "Real", ok: "Vas bien", behind: "Por debajo del plan", ahead: "Por encima del plan", costHigh: "Más altos que el plan", costLow: "Más bajos que el plan", watch: "Qué vigilar", kpis: "Tus metas", past: "Revisiones anteriores",
    tpl: "Empezar con una plantilla", tpls: [
      ["Restaurante o comida", "vague", "Un negocio pequeño de comida: restaurante, panadería, food truck o cocina en casa. Quiero saber qué vender, a quién y a qué precio."],
      ["Tienda en línea", "vague", "Una tienda en línea que vende productos físicos. Quiero elegir los productos, los clientes y cómo llegar a ellos."],
      ["Servicios o consultoría", "clear", "Ofrezco un servicio profesional basado en mi experiencia. Quiero empaquetarlo, ponerle precio y conseguir mis primeros clientes que paguen."],
      ["App o software", "vague", "Una app o herramienta de software sencilla que resuelve un problema repetido de un grupo específico de personas."],
      ["Belleza y bienestar", "vague", "Un negocio de belleza, barbería, spa o bienestar. Quiero definir los servicios, los clientes y los precios."],
      ["Reparaciones y construcción", "clear", "Hago reparaciones, instalaciones o trabajos pequeños de construcción. Quiero clientes fijos en vez de llamadas sueltas."],
      ["Clases y tutorías", "vague", "Clases, tutorías o capacitación, en persona o en línea, sobre un tema que conozco bien."],
      ["Turismo y experiencias", "vague", "Tours, hospedaje o experiencias locales para visitantes en mi zona."] ] },
};
const w = () => L[X.S.lang] || L.en, esc = X.esc, isPro = () => !!X.S.lic?.features?.history;
const histKey = id => "aba.hist." + id;
const hist = id => { try { return JSON.parse(localStorage.getItem(histKey(id)) || "[]"); } catch { return []; } };
const putHist = (id, h) => { try { localStorage.setItem(histKey(id), JSON.stringify(h.slice(-30))); } catch { /* full */ } };
const money = (n, p) => X.money(n, p.finance?.currency || p.cur);

function summary(p) {
  const c = A.chosen(p), s = p.finance?.scenarios?.base, r = s ? A.simulate(A.cleanInputs(s, p.finance.model)) : null;
  return { d: new Date().toISOString(), n: A.finished(p).size, dir: c?.title || "", verdict: p.premortem?.verdict || "", price: s ? (s.price_month || s.price_once) : null,
    cust: r ? Math.round(r.rows[11].active) : null, be: r ? r.breakEven || 0 : null, low: r ? Math.round(r.low) : null, cur: p.finance?.currency || p.cur, base: s || null };
}
function autoSnap(p) { if (!isPro() || p.sample) return; const h = hist(p.id), n = A.finished(p).size; if (n && (!h.length || h[h.length - 1].n !== n)) { h.push(summary(p)); putHist(p.id, h); } }
const cell = (k, v, p) => v === null || v === undefined || v === "" ? "—" : k === "verdict" ? esc((window.ABA_WORDS[X.S.lang] || window.ABA_WORDS.en).verdict?.[v] || v) : k === "d" ? X.day(v.slice(0, 10)) : k === "price" || k === "low" ? money(v, p) : k === "be" ? (v ? String(v) : w().never) : esc(String(v));
function versionsTable(p, a, b) {
  const h = hist(p.id), now = summary(p), va = a === "now" ? now : h[+a], vb = b === "now" ? now : h[+b]; if (!va || !vb) return "";
  return `<table><thead><tr><th></th><th>${esc(a === "now" ? w().now : "#" + (+a + 1))}</th><th>${esc(b === "now" ? w().now : "#" + (+b + 1))}</th></tr></thead><tbody>${Object.entries(w().rows).map(([k, label]) => `<tr><th>${esc(label)}</th><td>${cell(k, va[k], p)}</td><td>${cell(k, vb[k], p)}</td></tr>`).join("")}</tbody></table>`;
}
function scenarios(p) {
  const sc = p.finance?.scenarios; if (!sc) return ""; const W = w();
  const r = Object.fromEntries(["bear", "base", "bull"].map(k => [k, A.simulate(A.cleanInputs(sc[k], p.finance.model))]));
  const row = (label, f) => `<tr><th>${esc(label)}</th>${["bear", "base", "bull"].map(k => `<td>${f(r[k], sc[k])}</td>`).join("")}</tr>`;
  return `<h4>${esc(W.scen)}</h4><table><thead><tr><th></th><th>${esc(W.bear)}</th><th>${esc(W.base)}</th><th>${esc(W.bull)}</th></tr></thead><tbody>
  ${row(W.rows.price, (_, s) => money(s.price_month || s.price_once, p))}${row(W.rows.cust, x => String(Math.round(x.rows[11].active)))}${row(W.rows.be, x => x.breakEven ? String(x.breakEven) : esc(W.never))}${row(W.rows.low, x => money(Math.round(x.low), p))}</tbody></table>`;
}
function reviewBox(p) {
  const W = w(), rv = p.reviews || [], last = rv[rv.length - 1];
  const f = (k, label) => `<div><label for="rv_${k}">${esc(label)}</label><input id="rv_${k}" inputmode="decimal" maxlength="14"></div>`;
  return `<h4>${esc(W.review)}</h4><p class="mute small">${esc(W.reviewP)}</p>
  <div class="fields">${f("m", W.month)}${f("fresh", W.custNew)}${f("active", W.custAll)}${f("income", W.income)}${f("costs", W.costs)}${f("hours", W.hours)}</div>
  <div class="row"><button class="btn" type="button" data-pro="review">${esc(W.go)}</button></div><div id="rvOut">${last ? reviewResult(p, last) : ""}</div>
  ${rv.length > 1 ? `<details><summary>${esc(W.past)} (${rv.length - 1})</summary>${rv.slice(0, -1).reverse().map(x => reviewResult(p, x)).join("")}</details>` : ""}`;
}
function reviewResult(p, v) {
  const W = w(), s = p.finance?.scenarios?.base; if (!s) return ""; const row = A.simulate(A.cleanInputs(s, p.finance.model)).rows[Math.min(35, Math.max(0, v.m - 1))];
  const planCosts = row.income * (s.variable_pct / 100) + row.fresh * s.cac + s.fixed_month;
  const judge = (real, plan, cost) => { if (!plan) return ""; const r = real / plan; if (cost) return r > 1.1 ? W.costHigh : r < 0.9 ? W.costLow : W.ok; return r > 1.1 ? W.ahead : r >= 0.9 ? W.ok : W.behind; };
  const line = (label, real, plan, fmt, low) => `<tr><th>${esc(label)}</th><td>${fmt(plan)}</td><td>${fmt(real)}</td><td>${esc(judge(real, plan, low))}</td></tr>`;
  const m = n => money(Math.round(n), p), c = n => String(Math.round(n));
  const watch = [...(p.premortem?.failures || []).map(x => x?.early_sign).filter(Boolean)].slice(0, 3);
  return `<div class="box stack-s"><p class="small mute">${esc(X.day(v.d))} · ${esc(W.month)} ${v.m}</p><table><thead><tr><th></th><th>${esc(W.plan)}</th><th>${esc(W.real)}</th><th></th></tr></thead><tbody>
  ${line(W.custNew, v.fresh, row.fresh, c)}${line(W.custAll, v.active, row.active, c)}${line(W.income, v.income, row.income, m)}${line(W.costs, v.costs, planCosts, m, true)}</tbody></table>
  ${watch.length ? `<p class="small"><span class="mute">${esc(W.watch)}:</span> ${watch.map(esc).join(" · ")}</p>` : ""}
  ${p.launch?.kpis?.length ? `<p class="small"><span class="mute">${esc(W.kpis)}:</span> ${p.launch.kpis.slice(0, 4).map(k => esc(k.kpi + " → " + k.target)).join(" · ")}</p>` : ""}</div>`;
}
function exportPdf(p) { const win = window.open("", "_blank"); if (!win) return; win.document.write(X.planFile(p).replace("</body>", "<script>setTimeout(()=>print(),400)<\/script></body>")); win.document.close(); }
function exportWord(p) { const slug = (p.name || "plan").normalize("NFD").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "plan";
  const html = X.planFile(p).replace("<html", '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"');
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + html], { type: "application/msword" })); a.download = `ABA-${slug}.doc`; document.body.appendChild(a); a.click(); a.remove(); }

function after() {
  const v = $("view"), p = X.P(); if (!v || !X.S.lic || X.S.ended) return;
  if (!p) { // home: templates for Pro
    const form = $("start"); if (!form || form.querySelector(".tpl")) return;
    form.insertAdjacentHTML("afterbegin", isPro() ? `<div class="tpl stack-s"><span class="lab center">${esc(w().tpl)}</span><div class="chips" style="justify-content:center">${w().tpls.map(([n], i) => `<button type="button" class="chip" data-pro="tpl" data-i="${i}">${esc(n)}</button>`).join("")}</div></div>` : `<p class="tpl mute small center">${esc(w().proNote)}</p>`);
    return;
  }
  if (p.sample || v.querySelector(".protools") || !p.finance) return;
  autoSnap(p); const W = w();
  if (!isPro()) { v.insertAdjacentHTML("beforeend", `<p class="protools mute small center" style="margin-top:24px">${esc(W.proNote)}</p>`); return; }
  const h = hist(p.id), opts = sel => [...h.map((x, i) => `<option value="${i}" ${sel === String(i) ? "selected" : ""}>#${i + 1} · ${esc(X.day(x.d.slice(0, 10)))} · ${x.n}/16</option>`), `<option value="now" ${sel === "now" ? "selected" : ""}>${esc(W.now)}</option>`].join("");
  v.insertAdjacentHTML("beforeend", `<section class="protools form stack-m" style="margin-top:28px"><h2 class="center">${esc(W.tools)}</h2>
  <div class="row"><button class="btn ghost" type="button" data-pro="pdf">${esc(W.pdf)}</button><button class="btn ghost" type="button" data-pro="word">${esc(W.word)}</button></div>
  <div class="stack-s"><h4>${esc(W.versions)}</h4>${h.length ? `<div class="row"><select id="vA" aria-label="${esc(W.compare)}">${opts(String(Math.max(0, h.length - 2)))}</select><span class="mute">${esc(W.with)}</span><select id="vB" aria-label="${esc(W.with)}">${opts("now")}</select></div><div id="vOut">${versionsTable(p, String(Math.max(0, h.length - 2)), "now")}</div>` : `<p class="mute small">${esc(W.none)}</p>`}
  <div class="row"><button class="btn plain" type="button" data-pro="snap">${esc(W.saveV)}</button></div></div>
  <div class="stack-s">${scenarios(p)}</div><div class="stack-s">${reviewBox(p)}</div></section>`);
}
const num = id => { const x = parseFloat(String($(id)?.value || "").replace(/[^0-9.\-]/g, "")); return Number.isFinite(x) ? x : 0; };
document.addEventListener("click", e => {
  const b = e.target.closest("[data-pro]"); if (!b) return; const p = X.P(), k = b.dataset.pro;
  if (k === "tpl") { const [, said, text] = w().tpls[+b.dataset.i]; Object.assign(X.S.draft, { said, text }); X.render(); return; }
  if (!p || !isPro()) return;
  if (k === "pdf") exportPdf(p); else if (k === "word") exportWord(p);
  else if (k === "snap") { const h = hist(p.id); h.push(summary(p)); putHist(p.id, h); X.render(); }
  else if (k === "review") { const m = Math.round(num("rv_m")); if (m < 1 || m > 36) return $("rv_m").focus(); (p.reviews ||= []).push({ d: new Date().toISOString().slice(0, 10), m, fresh: num("rv_fresh"), active: num("rv_active"), income: num("rv_income"), costs: num("rv_costs"), hours: num("rv_hours") }); X.save(p); X.render(); }
});
document.addEventListener("change", e => { if (e.target.id === "vA" || e.target.id === "vB") { const p = X.P(); $("vOut").innerHTML = versionsTable(p, $("vA").value, $("vB").value); } });
window.ABA_PRO = { after, hist };
})();
