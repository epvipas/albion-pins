(function () {
  "use strict";
  const D = window.REHAB;
  const EX = Object.fromEntries(D.exercises.map(e => [e.id, e]));
  const KEY = "shoulderRehab.v1";
  const $view = document.getElementById("view");

  // ---------------- state ----------------
  const defaults = () => ({
    startDate: todayStr(),
    strengthDays: [1, 3, 5], // Mon, Wed, Fri (0 = Sun)
    preferShirtless: true,
    videoChoice: {},
    logs: {},        // "YYYY-MM-DD": { done:{exId:true}, painBefore, painAfter, morningWorse, nightPain, notes }
    milestones: {},  // "YYYY-MM-DD": { coat: 0-4, ... }
    ackDisclaimer: false,
  });
  let S = load();
  function load() {
    try { return Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch (e) { return defaults(); }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

  // ---------------- helpers ----------------
  function todayStr(d) { d = d || new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function parseDate(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
  function addDays(s, n) { const d = parseDate(s); d.setDate(d.getDate() + n); return todayStr(d); }
  function daysBetween(a, b) { return Math.round((parseDate(b) - parseDate(a)) / 86400000); }
  function fmtDate(s, opts) { return parseDate(s).toLocaleDateString("en-GB", opts || { weekday: "short", day: "numeric", month: "short" }); }
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const h = (strings, ...vals) => strings.reduce((a, s, i) => a + s + (i < vals.length ? (Array.isArray(vals[i]) ? vals[i].join("") : vals[i]) : ""), "");
  const DAYN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const LOOK = { ai: "Callum (AI demo)", shirtless: "Shirtless male", male: "Male", female: "Female", mixed: "Mixed / presenter" };
  const thumb = v => v.poster || `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/mqdefault.jpg`;
  function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 1800); }

  function weekNo(date) { return Math.floor(daysBetween(S.startDate, date || todayStr()) / 7) + 1; }
  function phaseFor(week) {
    if (week < 1) return D.phases[0];
    return D.phases.find(p => week >= p.weeks[0] && week <= p.weeks[1]) || D.phases[D.phases.length - 1];
  }
  function isStrengthDay(date) { return S.strengthDays.includes(parseDate(date).getDay()); }
  function plannedFor(date) {
    const p = phaseFor(weekNo(date));
    return { phase: p, mobility: p.mobility, strength: isStrengthDay(date) ? p.strength : [] };
  }
  const perDay = id => EX[id].perDay || 1;
  // done[id]: true (single session) or an array of per-session flags, e.g. [1, 0] = AM done, PM not.
  const slots = (L, id) => { const v = ((L || {}).done || {})[id]; return Array.isArray(v) ? v.map(Boolean) : Array.from({ length: +v === v ? v : v ? 1 : 0 }, () => true); };
  const cnt = (L, id) => slots(L, id).filter(Boolean).length;
  const SLOT = ["AM", "PM", "3rd", "4th"];
  function dayTotals(date) {
    const p = plannedFor(date), L = S.logs[date] || {}, ids = [...p.mobility, ...p.strength];
    return { done: ids.reduce((a, id) => a + Math.min(cnt(L, id), perDay(id)), 0), total: ids.reduce((a, id) => a + perDay(id), 0) };
  }
  function streak() {
    const t = todayStr(); let d = t, n = 0;
    const full = x => { const r = dayTotals(x); return r.total && r.done >= r.total; };
    if (!full(t)) d = addDays(t, -1);           // today still in progress: count from yesterday
    while (daysBetween(S.startDate, d) >= 0 && full(d)) { n++; d = addDays(d, -1); }
    return n;
  }
  function log(date) { return S.logs[date] || (S.logs[date] = { done: {} }); }
  function chosenVideo(ex) {
    const pick = S.videoChoice[ex.id];
    if (pick && ex.videos.some(v => v.id === pick)) return ex.videos.find(v => v.id === pick);
    const ai = ex.videos.find(v => v.look === "ai"); if (ai) return ai;
    if (S.preferShirtless) { const sh = ex.videos.find(v => v.look === "shirtless"); if (sh) return sh; }
    return ex.videos[0];
  }

  // ---------------- offline clips ----------------
  const MEDIA_CACHE = "srr-media";
  const absUrl = p => new URL(p, location.href).href;
  async function mediaStatus() {
    if (!("caches" in window) || !D.mediaFiles.length) return { saved: 0, total: D.mediaFiles.length, bytes: 0 };
    const c = await caches.open(MEDIA_CACHE);
    let saved = 0, bytes = 0;
    for (const f of D.mediaFiles) {
      const r = await c.match(absUrl(f));
      if (r) { saved++; bytes += +(r.headers.get("Content-Length") || 0) || (await r.clone().blob()).size; }
    }
    return { saved, total: D.mediaFiles.length, bytes };
  }
  async function downloadMedia(onProgress) {
    const c = await caches.open(MEDIA_CACHE);
    if (navigator.storage && navigator.storage.persist) { try { await navigator.storage.persist(); } catch (e) {} }
    let done = 0, failed = 0;
    for (const f of D.mediaFiles) {
      const url = absUrl(f);
      if (!(await c.match(url))) {
        try {
          const res = await fetch(url, { cache: "reload" });
          if (!res.ok || res.status !== 200) throw new Error(res.status);
          await c.put(url, res);
        } catch (e) { failed++; }
      }
      onProgress(++done, D.mediaFiles.length);
    }
    return failed;
  }
  async function removeMedia() { if ("caches" in window) await caches.delete(MEDIA_CACHE); }
  const mb = n => (n / 1048576).toFixed(1) + " MB";

  // ---------------- video component ----------------
  function videoBlock(v) {
    if (v.src) return h`<div class="video"><video src="${esc(v.src)}" poster="${esc(v.poster || "")}" controls playsinline loop ${v.sound ? "" : "muted autoplay"} preload="metadata"></video></div>
      <div class="row between wrap"><small><b>${esc(v.title)}</b><br>${esc(v.channel)}</small><span class="pill look-ai">AI-generated</span></div>`;
    return h`<div class="video" data-vid="${esc(v.id)}">
      <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy">
      <button type="button" aria-label="Play video: ${esc(v.title)}"><span class="play"></span></button>
    </div>
    <div class="row between wrap">
      <small><b>${esc(v.title)}</b><br>${esc(v.channel)}</small>
      <a class="btn ghost small" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">Open in YouTube ↗</a>
    </div>`;
  }
  document.addEventListener("click", e => {
    const b = e.target.closest(".video button");
    if (!b) return;
    const box = b.parentElement, id = box.dataset.vid;
    if (!navigator.onLine) { toast("Videos need an internet connection"); return; }
    box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1&modestbranding=1" title="Exercise video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  });

  // ---------------- views ----------------
  function painClass(n) { return n >= 7 ? "vhi" : n >= 4 ? "hi" : ""; }
  function scale(name, val) {
    let out = `<div class="scale" role="group" data-scale="${name}">`;
    for (let i = 0; i <= 10; i++) out += `<button type="button" data-v="${i}" class="${val === i ? "sel " + painClass(i) : ""}" aria-pressed="${val === i}">${i}</button>`;
    return out + "</div>";
  }

  function viewToday() {
    const t = todayStr(), wk = weekNo(t), plan = plannedFor(t), L = log(t);
    const { done, total } = dayTotals(t);
    const pct = total ? Math.round(done / total * 100) : 0;
    const st = streak();
    const flare = L.morningWorse === "yes";
    const before = wk < 1;

    const item = id => {
      const ex = EX[id], v = chosenVideo(ex);
      const n = cnt(L, id), per = perDay(id), sl = slots(L, id);
      const ticks = per === 1
        ? `<input type="checkbox" class="check" data-done="${id}" data-n="0" ${n ? "checked" : ""} aria-label="Mark ${esc(ex.name)} done">`
        : `<div class="ticks">${Array.from({ length: per }, (_, i) => `<label class="tick"><input type="checkbox" class="check" data-done="${id}" data-n="${i}" ${sl[i] ? "checked" : ""} aria-label="${esc(ex.name)}: ${SLOT[i]} session done"><small>${SLOT[i]}</small></label>`).join("")}</div>`;
      return h`<div class="excard ${n >= per ? "done" : ""}">
        ${ticks}
        <a href="#/exercise/${id}" class="meta" style="color:inherit;text-decoration:none">
          <b>${esc(ex.name)}</b><small>${esc(ex.dose)}</small>
        </a>
        <a href="#/exercise/${id}" aria-label="Open ${esc(ex.name)}"><img class="thumb" src="${thumb(v)}" alt="" loading="lazy"></a>
      </div>`;
    };

    $view.innerHTML = h`
      <div class="card hero">
        <div class="row between wrap">
          <span class="pill amber">Provisional diagnosis</span>
          <span class="pill ghost">${fmtDate(t, { weekday: "long", day: "numeric", month: "long" })}</span>
        </div>
        <h1 style="margin-top:8px">Right shoulder: likely rotator cuff-related pain</h1>
        <p class="muted" style="margin:0">Working idea: supraspinatus tendinopathy ± subacromial bursitis. <b>Not confirmed</b>. Please get it examined by a physio or clinician, as symptoms have lasted 3–6 months. <a href="#/clinical">Why?</a></p>
      </div>

      ${D.intro && !S.introSeen ? h`<div class="card"><h3>Meet your demonstrator</h3>${videoBlock(D.intro)}<button class="btn ghost small" id="introDone">Hide</button></div>` : ""}

      ${flare ? `<div class="card warn"><b>Worse this morning?</b> Reduce today's range, resistance or reps. Keep mobility gentle. If it keeps happening, get a clinical review.</div>` : ""}

      <div class="card">
        <div class="row between"><h2 style="margin:0">${before ? "Programme starts " + fmtDate(S.startDate) : "Week " + Math.min(wk, 8) + (wk > 8 ? "+" : "") + " · " + esc(plan.phase.name)}</h2></div>
        <div class="week">${Array.from({ length: 8 }, (_, i) => `<span class="${i + 1 < wk ? "past" : i + 1 === wk ? "now" : ""}"></span>`)}</div>
        <p class="muted" style="margin:.2rem 0 .6rem">${esc(plan.phase.goal)}</p>
        <div class="row between"><small>${done}/${total} done today${st ? ` · <b style="color:var(--teal-400)">${st}-day streak</b>` : ""}</small><small>${isStrengthDay(t) ? "Strength day" : "Mobility-only day"}</small></div>
        <div class="progressbar" style="margin-top:6px"><span style="width:${pct}%"></span></div>
      </div>

      <h2>Mobility <small class="muted">· daily</small></h2>
      <div class="exlist">${plan.mobility.map(item)}</div>

      ${plan.strength.length ? h`<h2>Strength <small class="muted">· ${S.strengthDays.map(d => DAYN[d]).join("/")}</small></h2><div class="exlist">${plan.strength.map(item)}</div>`
        : `<div class="card" style="margin-top:14px"><b>Rest day for strength work.</b> <span class="muted">Next strength day: ${nextStrengthDay(t)}.</span></div>`}

      <h2>How is it today?</h2>
      <div class="card">
        <label class="field"><span>Pain before exercise (0–10)</span>${scale("painBefore", L.painBefore)}</label>
        <label class="field"><span>Pain after exercise (0–10)</span>${scale("painAfter", L.painAfter)}</label>
        <label class="field"><span>Was it worse this morning than yesterday morning?</span>
          <div class="seg" data-seg="morningWorse">${["no", "same", "yes"].map(o => `<button type="button" data-v="${o}" class="${L.morningWorse === o ? "sel" : ""}">${{ no: "Better", same: "Same", yes: "Worse" }[o]}</button>`)}</div></label>
        <label class="field"><span>Night pain last night?</span>
          <div class="seg" data-seg="nightPain">${["none", "some", "bad"].map(o => `<button type="button" data-v="${o}" class="${L.nightPain === o ? "sel" : ""}">${{ none: "None", some: "Some", bad: "Woke me" }[o]}</button>`)}</div></label>
        <label class="field"><span>Notes</span><textarea data-notes placeholder="e.g. band colour, what aggravated it…">${esc(L.notes || "")}</textarea></label>
        <small class="muted">Aim for pain ≤ 3/10 during exercise that settles afterwards and isn't worse next morning.</small>
      </div>

      <div class="card danger">
        <b>Get prompt medical help</b> if you suddenly can't lift the arm, have major weakness after an injury, a hot, red or swollen shoulder (especially with fever), or new numbness or weakness.
        <b>Call 999</b> for shoulder pain with chest discomfort, breathlessness, sweating or faintness. <a href="#/clinical">Details</a>
      </div>`;

    // wiring
    $view.querySelectorAll("[data-done]").forEach(cb => cb.addEventListener("change", () => {
      const id = cb.dataset.done, i = +cb.dataset.n;
      if (perDay(id) === 1) { if (cb.checked) L.done[id] = true; else delete L.done[id]; }
      else {
        const sl = slots(L, id); while (sl.length < perDay(id)) sl.push(false);
        sl[i] = cb.checked;
        if (sl.some(Boolean)) L.done[id] = sl.map(x => x ? 1 : 0); else delete L.done[id];
      }
      const tt = dayTotals(t); if (cb.checked && tt.done >= tt.total) toast("All done for today. Nice work!");
      save(); viewToday();
    }));
    $view.querySelectorAll("[data-scale]").forEach(g => g.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const k = g.dataset.scale, v = +b.dataset.v; L[k] = L[k] === v ? undefined : v; save(); viewToday();
    }));
    $view.querySelectorAll("[data-seg]").forEach(g => g.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const k = g.dataset.seg; L[k] = L[k] === b.dataset.v ? undefined : b.dataset.v; save(); viewToday();
    }));
    const idn = document.getElementById("introDone"); if (idn) idn.onclick = () => { S.introSeen = true; save(); viewToday(); };
    const ta = $view.querySelector("[data-notes]");
    ta.addEventListener("input", () => { L.notes = ta.value; save(); });
  }
  function nextStrengthDay(from) {
    for (let i = 1; i <= 7; i++) { const d = addDays(from, i); if (isStrengthDay(d)) return fmtDate(d, { weekday: "long" }); }
    return "none set";
  }

  function viewExercises() {
    const sect = type => D.exercises.filter(e => e.type === type).map(ex => {
      const v = chosenVideo(ex);
      return h`<a class="excard" href="#/exercise/${ex.id}">
        <img class="thumb" src="${thumb(v)}" alt="" loading="lazy">
        <div class="meta"><b>${esc(ex.name)}</b><small>${esc(ex.dose)}</small>
          <small>${ex.videos.length} video option${ex.videos.length > 1 ? "s" : ""}${ex.videos.some(x => x.look === "shirtless") ? " · includes shirtless demo" : ""}</small></div>
        <span class="chev">›</span></a>`;
    });
    $view.innerHTML = h`
      <h1>Exercise library</h1>
      ${D.mediaFiles.length ? `<p class="muted"><a href="#/settings">Download Callum's clips</a> to watch them offline at the gym.</p>` : ""}
      <p class="muted">Tap an exercise for instructions and demo videos. Each exercise has a choice of videos; pick the one you like and it's remembered.</p>
      <h2>Mobility</h2><div class="exlist">${sect("mobility")}</div>
      <h2>Strengthening</h2><div class="exlist">${sect("strength")}</div>`;
  }

  function viewExercise(id) {
    const ex = EX[id];
    if (!ex) return viewExercises();
    const v = chosenVideo(ex);
    $view.innerHTML = h`
      <a class="back" href="#/exercises">‹ Exercises</a>
      <span class="pill ${ex.type === "mobility" ? "teal" : ""}">${ex.type === "mobility" ? "Mobility" : "Strength"}</span>
      <h1>${esc(ex.name)}</h1>
      <div class="dose">${esc(ex.dose)}</div>
      <p class="muted">${esc(ex.summary)}</p>

      ${videoBlock(v)}

      <div class="card">
        <h3>Starting position</h3><p>${esc(ex.start)}</p>
        <h3>Movement</h3><ol class="steps">${ex.steps.map(s => `<li>${esc(s)}</li>`)}</ol>
      </div>
      <div class="grid2">
        <div class="card"><h3>Common errors</h3><ul>${ex.errors.map(s => `<li>${esc(s)}</li>`)}</ul></div>
        <div class="card warn"><h3>Precautions</h3><ul>${ex.cautions.map(s => `<li>${esc(s)}</li>`)}</ul></div>
      </div>

      <h2>Video options</h2>
      <p class="muted" style="margin-top:0">The demonstrator labels describe what the video's frames show.</p>
      <div class="vopts">${ex.videos.map(o => h`
        <button type="button" class="vopt ${o.id === v.id ? "sel" : ""}" data-pick="${esc(o.id)}">
          <img src="${thumb(o)}" alt="" loading="lazy">
          <span><b>${esc(o.title)}</b><small class="muted">${esc(o.channel)}</small>
          <span class="pill look-${o.look}">${LOOK[o.look]}</span>${o.id === v.id ? '<span class="pill teal">Showing</span>' : ""}
          <small>${esc(o.note)}</small></span>
        </button>`)}</div>
      <p class="muted" style="margin-top:14px"><small>Pain rule: 0–3/10 during, settles afterwards, no worse next morning. If not, reduce range, resistance or reps.</small></p>`;
    $view.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
      S.videoChoice[ex.id] = b.dataset.pick; save(); viewExercise(id); window.scrollTo({ top: 0, behavior: "smooth" });
    }));
  }

  function viewProgramme() {
    const wk = weekNo();
    const list = ids => ids.map(i => `<li><a href="#/exercise/${i}">${esc(EX[i].name)}</a> <small class="muted">${esc(EX[i].dose)}</small></li>`).join("");
    $view.innerHTML = h`
      <h1>6–8 week programme</h1>
      <div class="card warn"><b>A guide, not a prescription.</b> Progress depends on your symptoms and on what a clinical assessment finds. Don't follow this plan if a significant tear, marked weakness, steadily worsening stiffness or another diagnosis is identified. Follow your clinician's pathway instead.</div>

      <div class="card">
        <h3>Weekly rhythm</h3>
        <table>
          <tr><th>Mobility</th><td>Daily (pendulums twice daily)</td></tr>
          <tr><th>Strength</th><td>3× per week with a rest day between: <b>${S.strengthDays.map(d => DAYN[d]).join(", ")}</b> <a href="#/settings">change</a></td></tr>
          <tr><th>Sets/reps</th><td>Isometrics 8–10 × 5–10 s · Bands 2 × 10–12 · Scaption & wall push-up plus 2 × 10</td></tr>
          <tr><th>Rest</th><td>~60 s between sets; 1 day between strength sessions</td></tr>
        </table>
      </div>

      ${D.phases.map(p => h`
        <details ${wk >= p.weeks[0] && wk <= p.weeks[1] || (wk > 8 && p.weeks[1] === 8) || (wk < 1 && p.weeks[0] === 1) ? "open" : ""}>
          <summary>Weeks ${p.weeks[0]}–${p.weeks[1]} · ${esc(p.name.replace(/^Phase \d: /, ""))} ${wk >= p.weeks[0] && wk <= p.weeks[1] ? '<span class="pill teal">Now</span>' : ""}</summary>
          <p>${esc(p.goal)}</p>
          <div class="grid2">
            <div><h3>Mobility (daily)</h3><ul>${list(p.mobility)}</ul></div>
            <div><h3>Strength (3×/week)</h3><ul>${list(p.strength)}</ul></div>
          </div>
          <ul class="muted">${p.notes.map(n => `<li>${esc(n)}</li>`)}</ul>
        </details>`)}

      <div class="card">
        <h3>Progression rules</h3>
        <ul>
          <li>Start with a comfortable range and low resistance.</li>
          <li>Once you can do <b>2 × 12</b> without next-day worsening, increase resistance slightly.</li>
          <li>Progress <b>one exercise at a time</b>, not all at once.</li>
          <li>Pain up to about <b>3/10</b> during exercise is acceptable if it settles afterwards.</li>
          <li>Worse next morning? Step back on range, resistance or reps.</li>
          <li>Don't force painful end-range stretches, particularly if stiffness is increasing.</li>
        </ul>
      </div>`;
  }

  // ---------- progress / tracker ----------
  function viewProgress() {
    const t = todayStr();
    const days = 56, from = addDays(t, -(days - 1));
    const series = [];
    for (let i = 0; i < days; i++) { const d = addDays(from, i), L = S.logs[d] || {}; series.push({ d, b: L.painBefore, a: L.painAfter, mw: L.morningWorse, done: Object.keys(L.done || {}).length }); }

    // weekly averages (programme weeks)
    const weeks = [];
    for (let w = 0; w < 8; w++) {
      const ws = addDays(S.startDate, w * 7); const vals = [], aft = []; let sessions = 0, worse = 0;
      for (let i = 0; i < 7; i++) {
        const L = S.logs[addDays(ws, i)]; if (!L) continue;
        if (L.painBefore != null) vals.push(L.painBefore);
        if (L.painAfter != null) aft.push(L.painAfter);
        if (Object.keys(L.done || {}).length) sessions++;
        if (L.morningWorse === "yes") worse++;
      }
      const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length) : null;
      weeks.push({ w: w + 1, start: ws, b: avg(vals), a: avg(aft), sessions, worse });
    }

    const msDates = Object.keys(S.milestones).sort();
    const lastMs = msDates.length ? S.milestones[msDates[msDates.length - 1]] : {};
    const firstMs = msDates.length ? S.milestones[msDates[0]] : {};
    const todayMs = S.milestones[t] || {};

    $view.innerHTML = h`
      <h1>Progress</h1>
      <div class="card chart">
        <h3>Daily pain: last 8 weeks</h3>
        ${lineChart(series)}
        <div class="legend"><span><i style="background:#3fd0c2"></i>Before exercise</span><span><i style="background:#f4b740"></i>After exercise</span><span><i style="background:#e5484d;height:8px;width:8px;border-radius:50%"></i>Worse morning</span></div>
      </div>

      <div class="card">
        <h3>Weekly summary (programme weeks)</h3>
        <table>
          <tr><th>Week</th><th>Avg pain before</th><th>Avg after</th><th>Days exercised</th><th>Worse mornings</th></tr>
          ${weeks.map(w => `<tr><td>${w.w} <small class="muted">${fmtDate(w.start, { day: "numeric", month: "short" })}</small></td><td>${w.b == null ? "–" : w.b.toFixed(1)}</td><td>${w.a == null ? "–" : w.a.toFixed(1)}</td><td>${w.sessions}</td><td>${w.worse || "–"}</td></tr>`)}
        </table>
        ${barChart(weeks)}
      </div>

      <h2>Functional milestones</h2>
      <div class="card">
        <p class="muted" style="margin-top:0">Rate how each task feels today. A weekly check-in is plenty.</p>
        ${D.milestones.map(m => h`
          <label class="field"><span>${esc(m.label)}
            ${firstMs[m.id] != null && lastMs[m.id] != null && msDates.length > 1 ? `<small class="muted"> · first: ${D.milestoneScale[firstMs[m.id]]} → latest: ${D.milestoneScale[lastMs[m.id]]}</small>` : ""}</span>
            <div class="seg" data-ms="${m.id}">${D.milestoneScale.map((lab, i) => `<button type="button" data-v="${i}" class="${todayMs[m.id] === i ? "sel" : ""}">${lab}</button>`)}</div>
          </label>`)}
      </div>

      ${msDates.length ? h`<details><summary>Milestone history (${msDates.length})</summary>
        <table><tr><th>Date</th>${D.milestones.map(m => `<th>${esc(m.label.split(" ")[0])}…</th>`)}</tr>
        ${msDates.slice().reverse().map(d => `<tr><td>${fmtDate(d, { day: "numeric", month: "short" })}</td>${D.milestones.map(m => `<td>${S.milestones[d][m.id] == null ? "–" : D.milestoneScale[S.milestones[d][m.id]]}</td>`).join("")}</tr>`)}
        </table></details>` : ""}

      <details><summary>Daily log history</summary>
        <table><tr><th>Date</th><th>Before</th><th>After</th><th>Morning</th><th>Done</th></tr>
        ${Object.keys(S.logs).sort().reverse().slice(0, 90).map(d => { const L = S.logs[d]; return `<tr><td>${fmtDate(d)}</td><td>${L.painBefore ?? "–"}</td><td>${L.painAfter ?? "–"}</td><td>${{ yes: "Worse", no: "Better", same: "Same" }[L.morningWorse] || "–"}</td><td>${Object.keys(L.done || {}).length}</td></tr>`; }).join("")}
        </table></details>

      <div class="card">
        <h3>Your data</h3>
        <p class="muted">Everything is stored only on this device, in this browser. It can be lost if you clear site data, use private browsing, or change phone. Export a backup now and then.</p>
        <div class="row wrap">
          <button class="btn secondary small" id="exJson">Export JSON backup</button>
          <button class="btn secondary small" id="exCsv">Export CSV (logs)</button>
          <label class="btn ghost small">Import JSON<input type="file" accept="application/json,.json" id="imJson" class="sr"></label>
        </div>
      </div>`;

    $view.querySelectorAll("[data-ms]").forEach(g => g.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const rec = S.milestones[t] || (S.milestones[t] = {});
      const v = +b.dataset.v; if (rec[g.dataset.ms] === v) delete rec[g.dataset.ms]; else rec[g.dataset.ms] = v;
      if (!Object.keys(rec).length) delete S.milestones[t];
      save(); viewProgress();
    }));
    document.getElementById("exJson").onclick = () => download(`shoulder-rehab-backup-${t}.json`, JSON.stringify(S, null, 2), "application/json");
    document.getElementById("exCsv").onclick = () => download(`shoulder-rehab-log-${t}.csv`, toCSV(), "text/csv");
    document.getElementById("imJson").onchange = e => importFile(e.target.files[0]);
  }

  function lineChart(series) {
    const W = 400, H = 230, pl = 24, pr = 8, pt = 10, pb = 26, n = series.length;
    const x = i => pl + (W - pl - pr) * (i / (n - 1)), y = v => pt + (H - pt - pb) * (1 - v / 10);
    let grid = "";
    for (let v = 0; v <= 10; v += 2) grid += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="#22415f" stroke-width="1"/><text x="${pl - 6}" y="${y(v) + 4}" fill="#9db2c6" font-size="12" text-anchor="end">${v}</text>`;
    grid += `<rect x="${pl}" y="${y(10)}" width="${W - pl - pr}" height="${y(3) - y(10)}" fill="#e5484d" opacity=".05"/><line x1="${pl}" x2="${W - pr}" y1="${y(3)}" y2="${y(3)}" stroke="#30a46c" stroke-dasharray="4 4"/>`;
    for (let i = 0; i < n; i += 14) grid += `<text x="${x(i)}" y="${H - 8}" fill="#9db2c6" font-size="12" text-anchor="middle">${fmtDate(series[i].d, { day: "numeric", month: "short" })}</text>`;
    const path = (k, col) => {
      let d = "", pen = false, dots = "";
      series.forEach((p, i) => { if (p[k] == null) { pen = false; return; } d += (pen ? "L" : "M") + x(i).toFixed(1) + " " + y(p[k]).toFixed(1); pen = true; dots += `<circle cx="${x(i)}" cy="${y(p[k])}" r="2.6" fill="${col}"/>`; });
      return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"/>` + dots;
    };
    let flags = ""; series.forEach((p, i) => { if (p.mw === "yes") flags += `<circle cx="${x(i)}" cy="${y(10) + 4}" r="4" fill="#e5484d"/>`; });
    const any = series.some(p => p.a != null || p.b != null);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily pain chart">${grid}${path("b", "#3fd0c2")}${path("a", "#f4b740")}${flags}${any ? "" : `<text x="${W / 2}" y="${H / 2}" fill="#9db2c6" text-anchor="middle" font-size="13">Log pain on the Today tab to see your trend</text>`}</svg>`;
  }
  function barChart(weeks) {
    const W = 400, H = 110, pl = 4, bw = (W - pl * 2) / 8;
    let s = "";
    weeks.forEach((w, i) => {
      const x0 = pl + i * bw;
      if (w.b != null) { const hh = (H - 30) * w.b / 10; s += `<rect x="${x0 + bw * .15}" y="${H - 20 - hh}" width="${bw * .32}" height="${hh}" rx="3" fill="#3fd0c2"/>`; }
      if (w.a != null) { const hh = (H - 30) * w.a / 10; s += `<rect x="${x0 + bw * .53}" y="${H - 20 - hh}" width="${bw * .32}" height="${hh}" rx="3" fill="#f4b740"/>`; }
      s += `<text x="${x0 + bw / 2}" y="${H - 5}" fill="#9db2c6" font-size="12" text-anchor="middle">${w.w}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" style="margin-top:10px" role="img" aria-label="Weekly average pain">${s}</svg>`;
  }
  function download(name, text, type) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function toCSV() {
    const ids = D.exercises.map(e => e.id);
    const rows = [["date", "week", "pain_before", "pain_after", "morning", "night_pain", ...ids.map(i => "done_" + i), ...D.milestones.map(m => "ms_" + m.id), "notes"]];
    const dates = Array.from(new Set([...Object.keys(S.logs), ...Object.keys(S.milestones)])).sort();
    dates.forEach(d => {
      const L = S.logs[d] || { done: {} }, M = S.milestones[d] || {};
      rows.push([d, weekNo(d), L.painBefore ?? "", L.painAfter ?? "", L.morningWorse || "", L.nightPain || "", ...ids.map(i => cnt(L, i) || ""), ...D.milestones.map(m => M[m.id] == null ? "" : D.milestoneScale[M[m.id]]), L.notes || ""]);
    });
    return rows.map(r => r.map(c => { c = String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(",")).join("\n");
  }
  function importFile(f) {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (typeof data !== "object" || !data.logs) throw new Error("Not a Shoulder Rehab backup");
        if (!confirm("Replace the data on this device with the backup?")) return;
        S = Object.assign(defaults(), data); save(); toast("Backup imported"); route();
      } catch (e) { alert("Couldn't import: " + e.message); }
    };
    r.readAsText(f);
  }

  // ---------- More / gym / clinical / settings ----------
  function viewMore() {
    $view.innerHTML = h`
      <h1>More</h1>
      <div class="card menu">
        <a href="#/gym"><span><b>Gym guidance</b><br><small class="muted">Temporary changes & graded return</small></span><span>›</span></a>
        <a href="#/clinical"><span><b>Clinical guide</b><br><small class="muted">Diagnosis, imaging, injection, red flags</small></span><span>›</span></a>
        <a href="#/sleep"><span><b>Sleep & daily life</b><br><small class="muted">Positions to ease night pain</small></span><span>›</span></a>
        <a href="#/settings"><span><b>Settings & data</b><br><small class="muted">Start date, strength days, video preference, backup</small></span><span>›</span></a>
        <a href="#/about"><span><b>About & disclaimer</b></span><span>›</span></a>
      </div>`;
  }

  function videoList(list) {
    return list.map(v => h`<div class="card">${videoBlock(v)}<span class="pill look-${v.look}">${LOOK[v.look]}</span> <small class="muted">${esc(v.note)}</small></div>`).join("");
  }

  function viewGym() {
    $view.innerHTML = h`
      <a class="back" href="#/more">‹ More</a>
      <h1>Gym guidance</h1>
      <p class="muted">For about 3–4 weeks, or until symptoms allow. These aren't permanent bans. The aim is to cut aggravating load and then bring movements back gradually.</p>
      <div class="card">
        <table>
          <tr><th>Movement</th><th>For now</th></tr>
          <tr><td>Overhead shoulder press</td><td><span class="pill amber">Pause</span> if painful</td></tr>
          <tr><td>Lateral raises</td><td><span class="pill amber">Pause</span> if painful (scaption is the rehab substitute)</td></tr>
          <tr><td>Upright rows</td><td><span class="pill red">Avoid</span></td></tr>
          <tr><td>Deep dumbbell flyes</td><td><span class="pill red">Avoid</span></td></tr>
          <tr><td>Behind-the-neck pulldowns / press</td><td><span class="pill red">Avoid</span></td></tr>
          <tr><td>Bench press</td><td><span class="pill amber">Reduce</span> load and range substantially, or pause if provocative</td></tr>
          <tr><td>Light seated rows</td><td><span class="pill teal">Continue</span> if comfortable</td></tr>
          <tr><td>Biceps curls</td><td><span class="pill teal">Continue</span> if comfortable</td></tr>
          <tr><td>Lower body</td><td><span class="pill teal">Continue</span> if bar/dumbbell position doesn't aggravate (e.g. use a safety-bar or goblet squat if back squat hurts)</td></tr>
        </table>
      </div>
      <h2>Graded return (from ~week 5, if symptoms allow)</h2>
      <div class="card">
        <ol>
          <li><b>One lift at a time.</b> Start the one you miss most at about 40–50% of your previous working weight.</li>
          <li><b>Reduced range first.</b> E.g. floor press or board press before full bench; landmine or half-kneeling single-arm press before barbell overhead press.</li>
          <li><b>Neutral grip</b> (palms facing) and elbows about 30–45° from the body are usually better tolerated.</li>
          <li>Keep to the pain rule: ≤ 3/10 during, settles within hours, no worse next morning.</li>
          <li>If the session passes the next-morning test, add about 5–10% load or a set the following week.</li>
          <li>Keep cuff work (band rotations, scaption) going 2× per week as maintenance.</li>
        </ol>
      </div>
      <h2>Videos</h2>
      <p class="muted" style="margin-top:0">These come from a fitness channel run by a physical therapist. They're more gym-focused and energetic than clinical videos, and useful for the lifting side.</p>
      ${videoList(D.gymVideos)}`;
  }

  function viewSleep() {
    $view.innerHTML = h`
      <a class="back" href="#/more">‹ More</a>
      <h1>Sleep & daily life</h1>
      <div class="card">
        <h3>At night</h3>
        <ul>
          <li>Avoid lying directly on the right shoulder.</li>
          <li><b>Left side:</b> hug a pillow so the right arm rests on it, not falling across your chest.</li>
          <li><b>On your back:</b> put a small pillow under the right elbow so the arm is slightly forward of your body.</li>
        </ul>
        <h3>Day to day</h3>
        <ul>
          <li>Coats and tops: put the <b>right arm in first</b>, and take it out last.</li>
          <li>Keep frequently used items between waist and shoulder height for now.</li>
          <li>Reach for things behind you (e.g. the car seatbelt) by turning your body rather than the arm.</li>
          <li>Avoid prolonged complete rest; comfortable everyday movement is helpful.</li>
        </ul>
      </div>`;
  }

  function viewClinical() {
    $view.innerHTML = h`
      <a class="back" href="#/more">‹ More</a>
      <h1>Clinical guide</h1>
      <div class="card warn"><b>Provisional, not confirmed.</b> This is a summary of a discussion, not an examination. With symptoms lasting 3–6 months, arrange a <b>GP or physiotherapy assessment now</b>. Don't wait for another full programme cycle.</div>

      <details open><summary>Your history (summary)</summary>
        <ul>
          <li>Right shoulder, age 40–50. Started after gym work (pressing, shoulder exercises), 3–6 months ago.</li>
          <li>Soreness at the deltoid insertion (outer upper arm), now harder to put on a coat or reach up or out.</li>
          <li>Pain mainly above shoulder height. Active external rotation somewhat restricted; <b>passive</b> almost equal to the left.</li>
          <li>Painful but reasonably strong. Reaching behind the back is painful. Night pain lying on the right.</li>
          <li>No neck pain, tingling or numbness. Prediabetes.</li>
        </ul>
        <small class="muted">Not systematically excluded: trauma, sudden weakness, fever, hot or swollen joint, chest symptoms.</small>
      </details>

      <details open><summary>Working differential</summary>
        <ol>
          <li><b>Rotator cuff-related shoulder pain</b>, especially supraspinatus tendinopathy. <span class="pill teal">Leading</span><br><small class="muted">Outer-arm (referred) pain, onset after training, painful overhead or out to the side, night pain, strength preserved.</small></li>
          <li><b>Subacromial bursitis</b>: may coexist.</li>
          <li><b>Partial-thickness cuff tear</b>: still possible; good strength doesn't rule it out.</li>
          <li><b>Early frozen shoulder (adhesive capsulitis)</b>: less likely because passive external rotation is near normal. <b>Watch for passive range steadily shrinking.</b></li>
          <li><b>Long-head biceps tendinopathy</b>: if pain is at the front of the shoulder (bicipital groove).</li>
          <li>Less likely: AC joint problems, glenohumeral osteoarthritis, cervical radiculopathy.</li>
        </ol>
      </details>

      <details><summary>What an examination might include</summary>
        <ul>
          <li>Active vs passive flexion and abduction; painful arc.</li>
          <li>Passive external rotation with the elbow at the side, compared with the left.</li>
          <li>Resisted supraspinatus (e.g. Jobe/empty-can) and resisted external rotation.</li>
          <li>Drop-arm test if appropriate; biceps groove and biceps loading tests.</li>
          <li>AC joint tenderness and cross-body adduction.</li>
          <li>Neck and neurological screen.</li>
        </ul>
        <small class="muted">No single test is definitive. Marked weakness, especially being unable to lift the arm actively when it moves well passively, needs earlier assessment for a significant tear.</small>
      </details>

      <details><summary>Imaging: when it might help</summary>
        <p>Imaging isn't automatically needed. It depends on the examination and your local NHS/MSK pathway.</p>
        <ul>
          <li><b>X-ray</b>: persistent symptoms, restricted movement, suspected arthritis, calcific tendinopathy or bony problems.</li>
          <li><b>Ultrasound</b>: often a practical first soft-tissue test if a cuff tear or tendon problem is suspected and the result would change management.</li>
          <li><b>MRI</b>: generally not first-line. Consider it if ultrasound is inconclusive, complex pathology or significant weakness is suspected, or surgery is being planned.</li>
        </ul>
        <small class="muted">Tendon changes are common in people with no symptoms, so scans need matching to the examination.</small>
      </details>

      <details><summary>Corticosteroid injection</summary>
        <ul>
          <li>Worth discussing if pain is stopping effective rehab, or stays troublesome despite good conservative care.</li>
          <li>Confirmed subacromial or cuff-related pain → <b>subacromial</b> injection may give short-term relief.</li>
          <li>Confirmed frozen shoulder → <b>glenohumeral (intra-articular)</b> injection may suit better.</li>
          <li>Don't assume the site without an examination. It isn't a tendon repair; it's a window to rehab better.</li>
          <li>Repeat injections need caution because of possible effects on tendon tissue.</li>
        </ul>
      </details>

      <details open><summary>Prediabetes: why it matters here</summary>
        <ul>
          <li><b>Tell the clinician before any steroid injection</b>. Local steroid can raise blood glucose for a few days. Agree whether extra glucose monitoring is sensible.</li>
          <li>Diabetes is linked to a higher risk of frozen shoulder. Prediabetes isn't the same as diabetes and doesn't establish that diagnosis, but it's worth watching passive range.</li>
          <li>Improving metabolic health (activity, diet, weight, sleep) is worthwhile for general health.</li>
        </ul>
      </details>

      <div class="card danger">
        <h3>Red flags: stop self-directed exercise and get seen promptly if…</h3>
        <ul>
          <li>Sudden marked loss of strength, or you can't raise the arm.</li>
          <li>A significant injury followed by loss of function.</li>
          <li>The shoulder becomes hot, red or swollen, especially with fever or feeling unwell.</li>
          <li>New neurological symptoms: significant numbness, pins and needles or weakness.</li>
          <li>Pain becomes much worse, or unexplained and persistent.</li>
        </ul>
        <p><b>Call 999 / emergency services</b> for shoulder pain with chest discomfort, breathlessness, sweating, faintness or feeling very unwell. These can be signs of a heart problem.</p>
      </div>

      <h2>Background videos</h2>
      ${videoList(D.clinicalVideos)}`;
  }

  function viewSettings() {
    $view.innerHTML = h`
      <a class="back" href="#/more">‹ More</a>
      <h1>Settings</h1>
      <div class="card">
        <label class="field"><span>Programme start date (week 1, day 1)</span><input type="date" id="start" value="${esc(S.startDate)}"></label>
        <small class="muted">Currently week ${Math.max(weekNo(), 0)}.</small>
        <label class="field"><span>Strength days (aim for 3 with rest days between)</span>
          <div class="daypick">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button type="button" data-day="${d}" class="${S.strengthDays.includes(d) ? "sel" : ""}">${DAYN[d]}</button>`).join("")}</div></label>
      </div>
      <div class="card">
        <h3>Demonstration videos</h3>
        <label class="row" style="gap:12px;margin:8px 0"><input type="checkbox" class="check" id="shirt" ${S.preferShirtless ? "checked" : ""}><span>Show a shirtless male demonstrator first where one is available</span></label>
        <small class="muted">Your choice on each exercise page always overrides this.</small>
        <div style="margin-top:10px"><button class="btn ghost small" id="resetVids">Reset per-exercise video choices</button></div>
      </div>
      <div class="card">
        <h3>App updates</h3>
        <p class="muted" id="updStatus">Version: checking…</p>
        <div class="row wrap"><button class="btn small" id="updCheck">Check for updates</button><button class="btn small" id="updApply" hidden>Update now</button></div>
        <small class="muted">The app also checks by itself when you open it and shows a banner if there's a new version. Updating keeps your logs, settings and downloaded clips.</small>
      </div>
      <div class="card" id="offlineCard">
        <h3>Offline videos</h3>
        ${D.mediaFiles.length ? `<p class="muted" id="offStatus">Checking…</p>
        <div class="progressbar" id="offBarWrap" hidden><span id="offBar" style="width:0%"></span></div>
        <div class="row wrap" style="margin-top:10px">
          <button class="btn small" id="offDl">Download Callum clips</button>
          <button class="btn ghost small" id="offRm" hidden>Remove downloads</button>
        </div>
        <small class="muted">Use Wi-Fi. YouTube alternatives always need internet.</small>`
        : `<p class="muted">Callum's demo clips aren't in the app yet. Once they're added, you can download them here to play offline, e.g. at the gym. YouTube videos always need internet.</p>`}
      </div>
      <div class="card">
        <h3>Data</h3>
        <p class="muted">Data stays on this device only. Use Progress → Export to back it up.</p>
        <button class="btn ghost small" id="wipe" style="border-color:#7a2427;color:#ffb4b6">Erase all data</button>
      </div>`;
    document.getElementById("start").onchange = e => { if (e.target.value) { S.startDate = e.target.value; save(); toast("Start date saved"); viewSettings(); } };
    $view.querySelectorAll("[data-day]").forEach(b => b.onclick = () => {
      const d = +b.dataset.day; S.strengthDays = S.strengthDays.includes(d) ? S.strengthDays.filter(x => x !== d) : [...S.strengthDays, d].sort((a, c) => ((a + 6) % 7) - ((c + 6) % 7));
      save(); viewSettings();
    });
    document.getElementById("shirt").onchange = e => { S.preferShirtless = e.target.checked; save(); toast("Saved"); };
    document.getElementById("resetVids").onclick = () => { S.videoChoice = {}; save(); toast("Video choices reset"); };
    (async () => {
      const us = document.getElementById("updStatus"), uc = document.getElementById("updCheck"), ua = document.getElementById("updApply");
      const U = window.SRR_UPDATE;
      const v = await U.currentVersion();
      const base = v ? `Version ${v}` : "Version: unknown";
      const show = msg => { us.textContent = msg ? `${base} · ${msg}` : base; };
      if (!U.supported() && !v) { show("updates aren't available in this browser view"); uc.hidden = true; return; }
      show(U.has() ? "an update is ready" : ""); ua.hidden = !U.has();
      ua.onclick = () => U.applyUpdate();
      uc.onclick = async () => {
        if (!navigator.onLine) { toast("Connect to the internet to check"); return; }
        uc.disabled = true; show("checking…");
        const r = await U.checkForUpdate();
        uc.disabled = false;
        if (r === "update") { show("an update is ready"); ua.hidden = false; }
        else if (r === "none") { show("you're up to date"); toast("You're up to date"); }
        else show("couldn't check, try again later");
      };
      window.addEventListener("srr-update", () => { if (document.body.contains(us)) { show("an update is ready"); ua.hidden = false; } }, { once: true });
    })();
    if (D.mediaFiles.length) {
      const st = document.getElementById("offStatus"), dl = document.getElementById("offDl"), rm = document.getElementById("offRm");
      const bar = document.getElementById("offBar"), wrap = document.getElementById("offBarWrap");
      const clips = D.mediaFiles.length / 2;
      const refresh = async () => {
        const m = await mediaStatus();
        const all = m.saved === m.total;
        st.textContent = m.saved === 0 ? `${clips} clip${clips > 1 ? "s" : ""} available, none saved on this device.`
          : all ? `All ${clips} clips saved on this device (${mb(m.bytes)}). They'll play without internet.`
          : `Partly saved (${m.saved} of ${m.total} files, ${mb(m.bytes)}). Download again to finish.`;
        dl.hidden = all; rm.hidden = m.saved === 0;
        dl.textContent = m.saved ? "Finish download" : "Download Callum clips";
      };
      if (!("caches" in window)) { st.textContent = "This browser can't save clips for offline use."; dl.hidden = true; }
      else refresh();
      dl.onclick = async () => {
        if (!navigator.onLine) { toast("Connect to the internet first"); return; }
        dl.disabled = true; wrap.hidden = false;
        const failed = await downloadMedia((n, t) => { bar.style.width = Math.round(n / t * 100) + "%"; st.textContent = `Downloading… ${n} of ${t} files`; });
        dl.disabled = false; wrap.hidden = true;
        toast(failed ? `${failed} file${failed > 1 ? "s" : ""} failed. Try again.` : "Clips saved for offline");
        refresh();
      };
      rm.onclick = async () => { if (confirm("Remove the downloaded clips from this device?")) { await removeMedia(); toast("Downloads removed"); refresh(); } };
    }
    document.getElementById("wipe").onclick = () => { if (confirm("Erase all logs, milestones and settings on this device? This can't be undone.")) { localStorage.removeItem(KEY); S = load(); route(); toast("Erased"); } };
  }

  function disclaimerHTML() {
    return h`<h2>Please read</h2>
      <p>This app is a <b>personal educational reference</b>, based on a conversation summary. It does <b>not</b> replace an examination by a physiotherapist or clinician.</p>
      <ul>
        <li>The diagnosis is <b>provisional</b>: likely rotator cuff-related pain, not confirmed.</li>
        <li>Symptoms have lasted 3–6 months, so please arrange a clinical assessment.</li>
        <li>Stop and seek help if red-flag symptoms appear (see Clinical guide).</li>
        <li>Your logs stay on this device only. Nothing is uploaded. Videos play from YouTube when online.</li>
      </ul>`;
  }
  function viewAbout() {
    $view.innerHTML = h`<a class="back" href="#/more">‹ More</a><div class="card">${disclaimerHTML()}
      <h3>Video sources</h3><p class="muted">The demo videos are third-party YouTube content from physiotherapy, rehab and fitness channels. Each one was checked on 3 Dec 2026 to confirm it exists, can be embedded and shows the exercise named. Channels can remove videos at any time. If one stops working, choose another option on that exercise.</p>
      <p class="muted"><small>To update, go to <a href="#/settings">Settings → App updates</a>.</small></p></div>`;
  }
  function showDisclaimer() {
    const back = document.createElement("div");
    back.className = "modal-back";
    back.innerHTML = `<div class="card modal">${disclaimerHTML()}<button class="btn block" id="ack">I understand</button></div>`;
    document.body.appendChild(back);
    back.querySelector("#ack").onclick = () => { S.ackDisclaimer = true; save(); back.remove(); };
  }

  // ---------------- router ----------------
  function route() {
    const hash = location.hash.replace(/^#\/?/, "") || "today";
    const [p, arg] = hash.split("/");
    const tab = { today: "today", exercises: "exercises", exercise: "exercises", programme: "programme", progress: "progress" }[p] || "more";
    document.querySelectorAll(".tabbar a").forEach(a => a.classList.toggle("active", a.dataset.tab === tab));
    ({ today: viewToday, exercises: viewExercises, exercise: () => viewExercise(arg), programme: viewProgramme, progress: viewProgress,
       more: viewMore, gym: viewGym, clinical: viewClinical, sleep: viewSleep, settings: viewSettings, about: viewAbout }[p] || viewToday)();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  // Re-render Today at midnight / when returning to the app
  document.addEventListener("visibilitychange", () => { if (!document.hidden && /today|^#?$/.test(location.hash || "today")) route(); });

  // ---------------- updates ----------------
  let swReg = null, reloading = false;
  function waitingWorker() { return swReg && swReg.waiting; }
  function showUpdateBanner() {
    if (document.getElementById("updBanner") || !waitingWorker()) return;
    const b = document.createElement("div");
    b.id = "updBanner"; b.className = "updbar";
    b.innerHTML = `<span><b>Update available.</b> Your logs are kept.</span><button class="btn small" id="updNow">Update now</button><button class="iconbtn" id="updLater" aria-label="Later">✕</button>`;
    document.body.appendChild(b);
    b.querySelector("#updNow").onclick = applyUpdate;
    b.querySelector("#updLater").onclick = () => b.remove();
  }
  function applyUpdate() {
    const w = waitingWorker();
    if (!w) { location.reload(); return; }
    w.postMessage({ type: "SKIP_WAITING" }); // controllerchange → reload
  }
  function trackInstalling(w) {
    if (!w) return;
    w.addEventListener("statechange", () => {
      if (w.state === "installed" && navigator.serviceWorker.controller) { showUpdateBanner(); window.dispatchEvent(new Event("srr-update")); }
    });
  }
  // Ask the browser to look for a new version. Resolves to "update", "none" or "error".
  async function checkForUpdate() {
    if (!swReg) return "error";
    try { await swReg.update(); } catch (e) { return "error"; }
    if (swReg.waiting) { showUpdateBanner(); return "update"; }
    if (swReg.installing) {
      return new Promise(res => {
        const w = swReg.installing;
        w.addEventListener("statechange", () => {
          if (w.state === "installed") { showUpdateBanner(); res("update"); }
          if (w.state === "redundant") res("error");
        });
      });
    }
    return "none";
  }
  function currentVersion() {
    return new Promise(res => {
      const c = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (!c) return res(null);
      const ch = new MessageChannel();
      ch.port1.onmessage = e => res(String(e.data).replace(/^srr-v/, ""));
      c.postMessage({ type: "VERSION" }, [ch.port2]);
      setTimeout(() => res(null), 1500);
    });
  }
  window.SRR_UPDATE = { checkForUpdate, applyUpdate, currentVersion, has: () => !!waitingWorker(), supported: () => !!swReg };

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (!reloading) { reloading = true; location.reload(); } });
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").then(reg => {
      swReg = reg;
      if (reg.waiting && navigator.serviceWorker.controller) showUpdateBanner();
      reg.addEventListener("updatefound", () => trackInstalling(reg.installing));
      // Look for updates whenever the app is reopened (at most every 30 minutes).
      let last = Date.now();
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && navigator.onLine && Date.now() - last > 30 * 60 * 1000) { last = Date.now(); reg.update().catch(() => {}); }
      });
    }).catch(() => {}));
  }

  route();
  if (!S.ackDisclaimer) showDisclaimer();
})();
