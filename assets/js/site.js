// Kichwa, kijachini na kujaza maudhui kutoka Supabase kwenye kurasa za umma.
(function () {
  const cfg = window.KINZUDI_CONFIG || {};
  const S = cfg.shule || {};

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const aya = (s) => esc(s).split(/\n\s*\n/).map(p => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
  const tarehe = (d) => d ? new Date(d).toLocaleDateString("sw-TZ", { day: "numeric", month: "long", year: "numeric" }) : "";
  const salamaUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "#");

  const MENYU = [
    ["index.html", "Mwanzo"], ["kuhusu.html", "Kuhusu Shule"], ["taaluma.html", "Taaluma"],
    ["udahili.html", "Udahili"], ["habari.html", "Habari"], ["nyaraka.html", "Nyaraka"],
    ["mawasiliano.html", "Mawasiliano"]
  ];
  const sasa = (location.pathname.split("/").pop() || "index.html").replace(/^$/, "index.html");

  const IK = {
    simu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    barua: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    yt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9L15.6 12z"/></svg>',
    juu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>'
  };

  function kichwa() {
    const el = document.getElementById("kichwa");
    if (!el) return;
    const kushoto = [S.anwani, S.simu && `Simu: ${S.simu}`].filter(Boolean).map(esc).join(" &nbsp;|&nbsp; ");
    el.innerHTML = `
      ${window.KZ && window.KZ.demo ? `<div class="taarifa-demo">Hali ya majaribio: habari na nyaraka zinazoonekana ni za MFANO hadi Supabase iunganishwe.</div>` : ""}
      <div class="mstari-juu"><div class="chombo"><span>${kushoto}</span><span>${S.barua ? `<a href="mailto:${esc(S.barua)}">${esc(S.barua)}</a>` : "Shule ya Sekondari ya Serikali"}</span></div></div>
      <header class="kichwa"><div class="chombo">
        <a class="nembo" href="index.html"><img src="assets/img/nembo.png" alt="Nembo ya ${esc(S.jina)}">
          <span><strong>${esc(S.jina || "Kinzudi Secondary School")}</strong><small>Dar es Salaam, Tanzania</small></span></a>
        <ul class="menyu">${MENYU.map(([h, t]) => `<li><a href="${h}" class="${h === sasa || (sasa === "habari-moja.html" && h === "habari.html") ? "hai" : ""}">${t}</a></li>`).join("")}</ul>
        <a class="kitufe kitufe-kuu" href="udahili.html">Jiunge nasi</a>
        <button class="kitufe-menyu" aria-label="Fungua menyu" aria-expanded="false">☰</button>
      </div></header>`;
    const btn = el.querySelector(".kitufe-menyu"), m = el.querySelector(".menyu");
    btn.addEventListener("click", () => { m.classList.toggle("wazi"); btn.setAttribute("aria-expanded", m.classList.contains("wazi")); });
  }

  function kijachini() {
    const el = document.getElementById("kijachini");
    if (!el) return;
    const M = S.mitandao || {};
    const mitandao = [["facebook", IK.fb, "Facebook"], ["instagram", IK.ig, "Instagram"], ["youtube", IK.yt, "YouTube"]]
      .filter(([k]) => M[k]).map(([k, ik, t]) => `<a href="${esc(M[k])}" target="_blank" rel="noopener" aria-label="${t}">${ik}</a>`).join("");
    el.innerHTML = `
      <footer class="kijachini">
        <div class="chombo safu">
          <div>
            <a class="nembo" href="index.html"><img src="assets/img/nembo.png" alt=""><span><strong>${esc(S.jina)}</strong><small>Shule ya Sekondari ya Serikali</small></span></a>
            <p>${esc(S.anwani)}</p>
            ${S.simu ? `<p>Simu: <a href="tel:${esc(S.simu.replace(/\s/g, ""))}">${esc(S.simu)}</a></p>` : ""}
            ${S.barua ? `<p><a href="mailto:${esc(S.barua)}">${esc(S.barua)}</a></p>` : ""}
          </div>
          <div><h3>Viungo vya haraka</h3><ul>${MENYU.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul></div>
          <div><h3>Kwa wazazi na wanafunzi</h3><ul>
            <li><a href="udahili.html">Kujiunga na shule</a></li>
            <li><a href="nyaraka.html">Fomu na nyaraka</a></li>
            <li><a href="taaluma.html">Matokeo ya shule</a></li>
            <li><a href="habari.html#matangazo">Matangazo</a></li>
          </ul></div>
          <div><h3>Taasisi za elimu</h3><ul>
            <li><a href="https://www.necta.go.tz" target="_blank" rel="noopener">NECTA</a></li>
            <li><a href="https://www.moe.go.tz" target="_blank" rel="noopener">Wizara ya Elimu, Sayansi na Teknolojia</a></li>
            <li><a href="https://www.tamisemi.go.tz" target="_blank" rel="noopener">OR-TAMISEMI</a></li>
            <li><a href="https://www.tie.go.tz" target="_blank" rel="noopener">Taasisi ya Elimu Tanzania (TET)</a></li>
          </ul></div>
        </div>
        <div class="chini"><div class="chombo">
          ${mitandao ? `<div class="mitandao"><span>Tufuate:</span>${mitandao}</div>` : `<span></span>`}
          <span>© ${new Date().getFullYear()} ${esc(S.jina)}. Haki zote zimehifadhiwa. · <a href="admin/" rel="nofollow">Walimu: ingia</a></span>
        </div></div>
      </footer>
      <button class="juu-kitufe" aria-label="Rudi juu ya ukurasa">${IK.juu}</button>
      ${S.whatsapp ? `<a class="whatsapp" href="https://wa.me/${esc(S.whatsapp)}" target="_blank" rel="noopener" aria-label="Wasiliana kwa WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3a2.6 2.6 0 0 0-.8 1.9c0 1.1.8 2.2.9 2.4.1.2 1.6 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg></a>` : ""}`;
    const juu = el.querySelector(".juu-kitufe");
    juu.onclick = () => window.scrollTo({ top: 0 });
    addEventListener("scroll", () => juu.classList.toggle("onekana", scrollY > 600), { passive: true });
  }

  function lebo(p) {
    return p.mfano ? `<span class="lebo lebo-mfano">Mfano</span>` : p.kind === "tangazo" ? `<span class="lebo lebo-tangazo">Tangazo</span>` : `<span class="lebo">Habari za shule</span>`;
  }
  function kadiPost(p) {
    const kiungo = `habari-moja.html?id=${encodeURIComponent(p.id)}`;
    const picha = p.image_url
      ? `<img class="picha" src="${esc(salamaUrl(p.image_url))}" alt="" loading="lazy">`
      : `<div class="picha-tupu"><img src="assets/img/nembo.png" alt=""></div>`;
    return `<article class="chapisho">${picha}<div class="ndani">
      <div class="meta">${lebo(p)}</div>
      <h3><a href="${kiungo}">${esc(p.title)}</a></h3>
      ${p.summary ? `<p>${esc(p.summary)}</p>` : ""}
      <a class="soma" href="${kiungo}"><span class="tarehe">${tarehe(p.published_at)}</span><span>Soma zaidi</span></a></div></article>`;
  }
  function kipengeleOrodha(p) {
    const d = p.published_at ? new Date(p.published_at) : null;
    const siku = d ? `<div class="siku"><b>${d.getDate()}</b><small>${d.toLocaleDateString("sw-TZ", { month: "short" })}</small></div>` : `<div></div>`;
    return `<li>${siku}<div><a href="habari-moja.html?id=${encodeURIComponent(p.id)}">${esc(p.title)}</a>${p.mfano ? ' <span class="lebo lebo-mfano">Mfano</span>' : ""}
      ${p.summary ? `<p>${esc(p.summary)}</p>` : ""}</div></li>`;
  }

  async function jaza() {
    // Taarifa za shule kutoka config.js (data-shule="simu" n.k.)
    document.querySelectorAll("[data-shule]").forEach(el => { const v = S[el.dataset.shule]; if (v) el.textContent = v; });
    if (!window.KZ) return;

    // Vipande vya maandishi vinavyohaririwa na admin (data-block="...")
    const vipande = document.querySelectorAll("[data-block]");
    if (vipande.length) {
      const b = await KZ.blocks();
      vipande.forEach(el => { const t = b[el.dataset.block]; if (t) { el.innerHTML = aya(t); el.classList.add("block"); } });
    }
    // Picha zinazobadilishwa na admin (data-picha="picha_...") — kama hakuna, mchoro wa mwanzo unabaki
    const picha = document.querySelectorAll("[data-picha]");
    if (picha.length) {
      const b = await KZ.blocks();
      picha.forEach(img => { const u = (b[img.dataset.picha] || "").trim(); if (/^https?:\/\//i.test(u)) img.src = u; });
    }

    // Orodha za habari/matangazo
    for (const el of document.querySelectorAll('[data-feed="posts"]')) {
      const orodha = await KZ.posts({ kind: el.dataset.kind || null, limit: +el.dataset.limit || 50 });
      if (!orodha.length) { el.innerHTML = el.dataset.style === "band" ? `Hakuna tangazo jipya kwa sasa.` : `<p class="tupu">Hakuna chapisho kwa sasa.</p>`; continue; }
      if (el.dataset.style === "list") {
        el.innerHTML = `<ul class="orodha-matangazo">${orodha.map(kipengeleOrodha).join("")}</ul>`;
      } else if (el.dataset.style === "band") {
        const p = orodha[0];
        el.innerHTML = `<a href="habari-moja.html?id=${encodeURIComponent(p.id)}">${esc(p.title)}</a> <span class="tarehe">${tarehe(p.published_at)}</span>`;
      } else {
        el.innerHTML = orodha.map(kadiPost).join("");
      }
    }

    // Chapisho moja
    const moja = document.querySelector('[data-feed="post"]');
    if (moja) {
      const id = new URLSearchParams(location.search).get("id");
      const p = id ? await KZ.post(id) : null;
      if (!p) { moja.innerHTML = `<h1>Chapisho halijapatikana</h1><p>Huenda limeondolewa. <a href="habari.html">Angalia habari zote</a>.</p>`; }
      else {
        document.title = `${p.title} — ${S.jina}`;
        moja.innerHTML = `<p><a href="habari.html">Rudi kwenye habari zote</a></p>
          <div class="meta">${lebo(p)}<span class="tarehe">${tarehe(p.published_at)}</span></div>
          <h1>${esc(p.title)}</h1>
          ${p.image_url ? `<img src="${esc(salamaUrl(p.image_url))}" alt="">` : ""}
          ${aya(p.body)}`;
      }
    }

    // Nyaraka
    for (const el of document.querySelectorAll('[data-feed="documents"]')) {
      const docs = await KZ.documents();
      const kundi = el.dataset.category;
      const orodha = kundi ? docs.filter(d => d.category === kundi) : docs;
      if (!orodha.length) { el.innerHTML = `<p class="tupu">Hakuna nyaraka kwa sasa.</p>`; continue; }
      el.innerHTML = `<table class="jedwali"><thead><tr><th>Jina la nyaraka</th><th>Kundi</th><th>Tarehe</th><th></th></tr></thead><tbody>
        ${orodha.map(d => `<tr><td>${esc(d.title)}${d.mfano ? ' <span class="lebo lebo-mfano">Mfano</span>' : ""}</td><td><span class="lebo">${esc(d.category)}</span></td><td>${tarehe(d.created_at)}</td>
        <td><a class="kitufe kitufe-kijani" href="${esc(salamaUrl(d.file_url))}" target="_blank" rel="noopener">Pakua</a></td></tr>`).join("")}
      </tbody></table>`;
    }
  }

  // Bango kuu: picha zinazobadilika
  function slaidi() {
    const eneo = document.querySelector(".bango-slaidi");
    if (!eneo) return;
    const picha = [...eneo.querySelectorAll(".bango-picha")];
    const vitone = eneo.querySelector(".slaidi-vitone");
    if (picha.length < 2) { eneo.querySelector(".slaidi-vitufe")?.remove(); return; }
    let sasa = 0, saa = null;
    const punguza = matchMedia("(prefers-reduced-motion: reduce)").matches;
    vitone.innerHTML = picha.map((_, i) => `<button type="button" role="tab" aria-label="Picha ya ${i + 1}" aria-selected="${i === 0}"></button>`).join("");
    const vit = [...vitone.children];
    const onyesha = (i) => {
      sasa = (i + picha.length) % picha.length;
      picha.forEach((p, k) => p.classList.toggle("hai", k === sasa));
      vit.forEach((v, k) => v.setAttribute("aria-selected", k === sasa));
    };
    const anza = () => { if (!punguza) { clearInterval(saa); saa = setInterval(() => onyesha(sasa + 1), 6000); } };
    const simama = () => clearInterval(saa);
    eneo.querySelectorAll("[data-slaidi]").forEach(b => b.onclick = () => { onyesha(sasa + +b.dataset.slaidi); anza(); });
    vit.forEach((v, k) => v.onclick = () => { onyesha(k); anza(); });
    const bango = eneo.closest(".bango") || eneo;
    bango.addEventListener("mouseenter", simama);
    bango.addEventListener("mouseleave", anza);
    bango.addEventListener("focusin", simama);
    bango.addEventListener("focusout", anza);
    document.addEventListener("visibilitychange", () => document.hidden ? simama() : anza());
    let x0 = null;
    eneo.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; simama(); }, { passive: true });
    eneo.addEventListener("touchend", e => {
      if (x0 !== null) { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) onyesha(sasa + (dx < 0 ? 1 : -1)); }
      x0 = null; anza();
    }, { passive: true });
    anza();
  }

  document.addEventListener("DOMContentLoaded", () => { kichwa(); kijachini(); slaidi(); jaza(); });
})();
