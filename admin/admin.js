// Admin ya website ya Kinzudi — ruhusa halisi zinalindwa na database (schema.sql).
// Ukurasa huu unaficha tu vitufe ambavyo mtumiaji hana ruhusa navyo.
(function () {
  const db = window.KZ && window.KZ.db;
  const app = document.getElementById("programu");
  const juu = document.getElementById("mtumiaji");

  const ROLE = {
    super_admin: "Msimamizi Mkuu", approver: "Mkuu wa Shule", editor: "Mhariri",
    academic: "Taaluma", contributor: "Mchangiaji"
  };
  const HALI = { draft: "Rasimu", pending: "Inasubiri idhini", published: "Imechapishwa", rejected: "Imekataliwa" };
  const MAKUNDI = ["Udahili", "Taaluma", "Ratiba", "Fomu", "Nyingine"];

  const st = { user: null, me: null, tab: "machapisho", chujio: "", watu: {} };

  // ---------- Vifaa vidogo ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tarehe = (d) => d ? new Date(d).toLocaleString("sw-TZ", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
  const ni = (...roles) => !!(st.me && roles.includes(st.me.role));
  const anaidhinisha = () => ni("super_admin", "approver");
  const wafanyakazi = () => ni("super_admin", "approver", "editor");

  function ujumbe(t, kosa = false) {
    const el = document.getElementById("ujumbe");
    el.textContent = t; el.className = "ujumbe" + (kosa ? " kosa" : ""); el.hidden = false;
    clearTimeout(el._t); el._t = setTimeout(() => (el.hidden = true), kosa ? 6000 : 3000);
  }
  function kosa(e) {
    console.error(e);
    const m = e && e.message || String(e);
    ujumbe(/row-level security|permission/i.test(m) ? "Huna ruhusa ya kufanya hivyo." : m, true);
  }
  async function pakiaFaili(file, folder, ukubwaMB) {
    if (file.size > ukubwaMB * 1024 * 1024) throw new Error(`Faili ni kubwa mno (mwisho ${ukubwaMB}MB).`);
    const jina = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
    const path = `${folder}/${Date.now()}-${jina}`;
    const { error } = await db.storage.from("web-media").upload(path, file, { upsert: false });
    if (error) throw error;
    return { path, url: db.storage.from("web-media").getPublicUrl(path).data.publicUrl };
  }

  // ---------- Kuanza ----------
  async function anza() {
    if (!db) {
      app.innerHTML = `<div class="kadi kisanduku-ingia"><h2>Supabase bado haijaunganishwa</h2>
        <p>Fungua <code>assets/js/config.js</code> na uweke <b>SUPABASE_URL</b> na <b>SUPABASE_ANON_KEY</b> za mradi wako, kisha endesha <code>supabase/schema.sql</code>. Maelekezo kamili yako kwenye <code>README.md</code>.</p>
        <p><a href="../index.html">← Rudi kwenye website</a></p></div>`;
      return;
    }
    db.auth.onAuthStateChange((tukio, session) => {
      if (tukio === "PASSWORD_RECOVERY") return fomuNenosiriJipya();
      if (tukio === "SIGNED_IN" || tukio === "SIGNED_OUT" || tukio === "INITIAL_SESSION") {
        st.user = session ? session.user : null;
        setTimeout(baadaYaKuingia, 0);
      }
    });
  }

  async function baadaYaKuingia() {
    if (!st.user) { juu.innerHTML = ""; return fomuKuingia(); }
    const { data, error } = await db.from("web_staff").select("*").eq("user_id", st.user.id).maybeSingle();
    if (error) return kosa(error);
    st.me = data ? { ...data, id: data.user_id } : null;
    juu.innerHTML = `<span>${esc(st.user.email)}</span>${st.me && st.me.role ? `<span class="role">${ROLE[st.me.role]}</span>` : ""}
      <button class="kitufe-mdogo" id="toka">Toka</button>`;
    document.getElementById("toka").onclick = () => db.auth.signOut();
    if (!st.me || !st.me.role || !st.me.active) {
      app.innerHTML = `<div class="kadi kisanduku-ingia"><h2>Akaunti haina ruhusa bado</h2>
        <p>Umeingia kwa akaunti ya Teacher Hub, lakini bado hujapewa role ya kusimamia website, au imefungwa. Mwombe Msimamizi Mkuu wa website akupe role.</p></div>`;
      return;
    }
    {
      const { data: watu } = await db.from("web_staff").select("user_id,email,full_name");
      st.watu = Object.fromEntries((watu || []).map(w => [w.user_id, w.full_name || w.email]));
    }
    st.watu[st.me.id] = st.me.full_name || st.me.email;
    onyesha();
  }

  function fomuKuingia() {
    app.innerHTML = `<form class="kadi kisanduku-ingia fomu" id="ingia">
      <h2>Ingia — Walimu na Wasimamizi</h2>
      <label>Barua pepe</label><input type="email" name="email" required autocomplete="username">
      <label>Nenosiri</label><input type="password" name="password" required autocomplete="current-password">
      <div class="vitufe"><button class="kitufe kitufe-kijani" type="submit">Ingia</button>
      <button class="kitufe kitufe-kijivu" type="button" id="sahau">Umesahau nenosiri?</button></div>
      <p class="msaada">Tumia barua pepe na nenosiri lile lile la Teacher Hub. Ili kusimamia website, Msimamizi Mkuu lazima akupe role kwanza.</p></form>`;
    const f = document.getElementById("ingia");
    f.onsubmit = async (e) => {
      e.preventDefault();
      const { error } = await db.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
      if (error) ujumbe("Barua pepe au nenosiri si sahihi.", true);
    };
    document.getElementById("sahau").onclick = async () => {
      const email = f.email.value.trim();
      if (!email) return ujumbe("Andika barua pepe yako kwanza.", true);
      const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: location.href.split("#")[0] });
      error ? kosa(error) : ujumbe("Tumekutumia barua pepe ya kubadilisha nenosiri.");
    };
  }

  function fomuNenosiriJipya() {
    app.innerHTML = `<form class="kadi kisanduku-ingia fomu" id="jipya"><h2>Weka nenosiri jipya</h2>
      <label>Nenosiri jipya (angalau herufi 8)</label><input type="password" name="p" minlength="8" required autocomplete="new-password">
      <div class="vitufe"><button class="kitufe kitufe-kijani">Hifadhi</button></div></form>`;
    const f = document.getElementById("jipya");
    f.onsubmit = async (e) => {
      e.preventDefault();
      const { error } = await db.auth.updateUser({ password: f.p.value });
      if (error) return kosa(error);
      ujumbe("Nenosiri limebadilishwa."); baadaYaKuingia();
    };
  }

  // ---------- Vichupo ----------
  function vichupo() {
    const v = [["machapisho", "Habari na Matangazo", true],
      ["nyaraka", "Nyaraka", ni("super_admin", "approver", "academic")],
      ["kurasa", "Kurasa", anaidhinisha()],
      ["watumiaji", "Watumiaji", ni("super_admin")],
      ["kumbukumbu", "Kumbukumbu", anaidhinisha()]].filter(x => x[2]);
    if (!v.some(x => x[0] === st.tab)) st.tab = "machapisho";
    return `<nav class="vichupo">${v.map(([k, t]) => `<button data-tab="${k}" class="${k === st.tab ? "hai" : ""}">${t}</button>`).join("")}</nav>`;
  }
  function onyesha() {
    app.innerHTML = vichupo() + `<section id="eneo"><p class="tupu">Inapakia…</p></section>`;
    app.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { st.tab = b.dataset.tab; onyesha(); });
    ({ machapisho, nyaraka, kurasa, watumiaji, kumbukumbu })[st.tab]();
  }
  const eneo = () => document.getElementById("eneo");

  // ---------- Machapisho ----------
  const naweza = {
    hariri: (p) => wafanyakazi() || (p.author_id === st.me.id && p.status !== "published"),
    futa: (p) => anaidhinisha() || (p.author_id === st.me.id && p.status !== "published")
  };

  async function machapisho() {
    let q = db.from("web_posts").select("id,kind,title,status,author_id,updated_at,published_at,review_note").order("updated_at", { ascending: false }).limit(200);
    if (st.chujio) q = q.eq("status", st.chujio);
    const { data, error } = await q;
    if (error) return kosa(error);
    const orodha = data || [];
    const zinasubiri = anaidhinisha() ? orodha.filter(p => p.status === "pending").length : 0;
    eneo().innerHTML = `
      <div class="vichujio">
        <button class="kitufe kitufe-kijani" id="jipya">+ Chapisho jipya</button>
        <select id="chujio"><option value="">Hali zote</option>${Object.entries(HALI).map(([k, t]) => `<option value="${k}" ${st.chujio === k ? "selected" : ""}>${t}</option>`).join("")}</select>
        ${zinasubiri ? `<span class="hali hali-pending">${zinasubiri} yanasubiri idhini yako</span>` : ""}
      </div>
      ${!orodha.length ? `<p class="tupu">Hakuna machapisho.</p>` : `<table class="jedwali"><thead><tr><th>Kichwa</th><th>Aina</th><th>Hali</th><th>Mwandishi</th><th>Imebadilishwa</th><th></th></tr></thead><tbody>
      ${orodha.map(p => `<tr>
        <td>${esc(p.title)}${p.status === "rejected" && p.review_note ? `<div class="maoni">${esc(p.review_note)}</div>` : ""}</td>
        <td>${p.kind === "tangazo" ? "Tangazo" : "Habari"}</td>
        <td><span class="hali hali-${p.status}">${HALI[p.status]}</span></td>
        <td>${esc(st.watu[p.author_id] || "—")}</td>
        <td>${tarehe(p.updated_at)}</td>
        <td><div class="vitufe">
          ${naweza.hariri(p) ? `<button class="kitufe-mdogo" data-hariri="${p.id}">Hariri</button>` : ""}
          ${anaidhinisha() && p.status === "pending" ? `<button class="kitufe-mdogo kitufe-kijani" data-idhinisha="${p.id}">Chapisha</button><button class="kitufe-mdogo" data-kataa="${p.id}">Kataa</button>` : ""}
          ${anaidhinisha() && p.status === "published" ? `<button class="kitufe-mdogo" data-ondoa="${p.id}">Ondoa hewani</button>` : ""}
          ${p.status === "published" ? `<a class="kitufe-mdogo" href="../habari-moja.html?id=${p.id}" target="_blank">Tazama</a>` : ""}
          ${naweza.futa(p) ? `<button class="kitufe-mdogo kitufe-hatari" data-futa="${p.id}">Futa</button>` : ""}
        </div></td></tr>`).join("")}</tbody></table>`}`;

    document.getElementById("jipya").onclick = () => fomuChapisho(null);
    document.getElementById("chujio").onchange = (e) => { st.chujio = e.target.value; machapisho(); };
    const badilisha = async (id, mabadiliko, ok) => {
      const { error } = await db.from("web_posts").update(mabadiliko).eq("id", id);
      if (error) return kosa(error);
      ujumbe(ok); machapisho();
    };
    eneo().querySelectorAll("[data-hariri]").forEach(b => b.onclick = () => fomuChapisho(b.dataset.hariri));
    eneo().querySelectorAll("[data-idhinisha]").forEach(b => b.onclick = () => badilisha(b.dataset.idhinisha, { status: "published", review_note: null }, "Limechapishwa hadharani."));
    eneo().querySelectorAll("[data-ondoa]").forEach(b => b.onclick = () => badilisha(b.dataset.ondoa, { status: "draft" }, "Limeondolewa hewani."));
    eneo().querySelectorAll("[data-kataa]").forEach(b => b.onclick = () => {
      const sababu = prompt("Sababu ya kukataa (mwandishi ataiona):");
      if (sababu === null) return;
      badilisha(b.dataset.kataa, { status: "rejected", review_note: sababu.trim() || "Limekataliwa" }, "Limekataliwa.");
    });
    eneo().querySelectorAll("[data-futa]").forEach(b => b.onclick = async () => {
      if (!confirm("Kufuta chapisho hili kabisa?")) return;
      const { error } = await db.from("web_posts").delete().eq("id", b.dataset.futa);
      if (error) return kosa(error);
      ujumbe("Limefutwa."); machapisho();
    });
  }

  async function fomuChapisho(id) {
    let p = { kind: "habari", title: "", summary: "", body: "", image_url: "", status: "draft" };
    if (id) {
      const { data, error } = await db.from("web_posts").select("*").eq("id", id).single();
      if (error) return kosa(error);
      p = data;
    }
    eneo().innerHTML = `<form class="kadi fomu" id="fomu-post">
      <h2>${id ? "Hariri chapisho" : "Chapisho jipya"}</h2>
      ${p.status === "rejected" && p.review_note ? `<div class="maoni"><b>Sababu ya kukataliwa:</b> ${esc(p.review_note)}</div>` : ""}
      ${id && p.status === "published" && !anaidhinisha() ? `<div class="maoni">Ukihifadhi mabadiliko, chapisho hili litaondoka hewani na kusubiri idhini tena.</div>` : ""}
      <label>Aina</label><select name="kind"><option value="habari" ${p.kind === "habari" ? "selected" : ""}>Habari</option><option value="tangazo" ${p.kind === "tangazo" ? "selected" : ""}>Tangazo</option></select>
      <label>Kichwa</label><input name="title" required minlength="3" maxlength="200" value="${esc(p.title)}">
      <label>Muhtasari (sentensi 1–2)</label><input name="summary" maxlength="300" value="${esc(p.summary)}">
      <label>Maelezo kamili</label><textarea name="body" placeholder="Acha mstari mtupu kati ya aya.">${esc(p.body)}</textarea>
      <label>Picha (si lazima, mwisho 5MB)</label><input type="file" name="picha" accept="image/*">
      ${p.image_url ? `<p class="msaada">Picha iliyopo: <a href="${esc(p.image_url)}" target="_blank">tazama</a> · <label style="display:inline;font-weight:400"><input type="checkbox" name="ondoaPicha" style="width:auto"> ondoa picha</label></p>` : ""}
      <p class="msaada">Usiweke picha za wanafunzi bila ridhaa ya wazazi, wala majina kamili na namba za mitihani.</p>
      <div class="vitufe">
        <button class="kitufe kitufe-kijivu" type="button" data-hali="draft">Hifadhi rasimu</button>
        ${anaidhinisha() ? `<button class="kitufe kitufe-kijani" type="button" data-hali="published">Chapisha hadharani</button>`
                         : `<button class="kitufe kitufe-kijani" type="button" data-hali="pending">Tuma kwa idhini</button>`}
        <button class="kitufe kitufe-kijivu" type="button" id="ghairi">Ghairi</button>
      </div></form>`;
    const f = document.getElementById("fomu-post");
    document.getElementById("ghairi").onclick = machapisho;
    f.querySelectorAll("[data-hali]").forEach(b => b.onclick = async () => {
      if (!f.reportValidity()) return;
      b.disabled = true;
      try {
        const rekodi = { kind: f.kind.value, title: f.title.value.trim(), summary: f.summary.value.trim() || null, body: f.body.value, status: b.dataset.hali };
        if (f.ondoaPicha && f.ondoaPicha.checked) rekodi.image_url = null;
        if (f.picha.files[0]) rekodi.image_url = (await pakiaFaili(f.picha.files[0], "picha", 5)).url;
        if (rekodi.status === "pending") rekodi.review_note = null;
        const { error } = id ? await db.from("web_posts").update(rekodi).eq("id", id) : await db.from("web_posts").insert(rekodi);
        if (error) throw error;
        ujumbe({ draft: "Rasimu imehifadhiwa.", pending: "Limetumwa kwa idhini ya Mkuu wa Shule.", published: "Limechapishwa hadharani." }[rekodi.status]);
        machapisho();
      } catch (e) { kosa(e); b.disabled = false; }
    });
  }

  // ---------- Nyaraka ----------
  async function nyaraka() {
    const { data, error } = await db.from("web_documents").select("*").order("created_at", { ascending: false });
    if (error) return kosa(error);
    eneo().innerHTML = `
      <form class="kadi fomu" id="fomu-doc" style="margin-bottom:20px">
        <h2>Pakia nyaraka</h2>
        <div class="gridi gridi-2">
          <div><label>Jina la nyaraka</label><input name="title" required placeholder="Mfano: Joining Instructions Kidato cha Kwanza 2027"></div>
          <div><label>Kundi</label><select name="category">${MAKUNDI.map(k => `<option>${k}</option>`).join("")}</select></div>
        </div>
        <label>Faili (PDF, Word, Excel — mwisho 20MB)</label><input type="file" name="faili" required accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,image/*">
        <div class="vitufe"><button class="kitufe kitufe-kijani">Pakia</button></div>
      </form>
      ${!(data || []).length ? `<p class="tupu">Hakuna nyaraka bado.</p>` : `<table class="jedwali"><thead><tr><th>Jina</th><th>Kundi</th><th>Hali</th><th>Tarehe</th><th></th></tr></thead><tbody>
      ${data.map(d => `<tr><td><a href="${esc(d.file_url)}" target="_blank">${esc(d.title)}</a></td><td>${esc(d.category)}</td>
        <td>${d.published ? `<span class="hali hali-published">Inaonekana</span>` : `<span class="hali hali-draft">Imefichwa</span>`}</td><td>${tarehe(d.created_at)}</td>
        <td><div class="vitufe"><button class="kitufe-mdogo" data-onyesha="${d.id}" data-thamani="${!d.published}">${d.published ? "Ficha" : "Onyesha"}</button>
        <button class="kitufe-mdogo kitufe-hatari" data-futa="${d.id}" data-path="${esc(d.file_path || "")}">Futa</button></div></td></tr>`).join("")}</tbody></table>`}`;
    const f = document.getElementById("fomu-doc");
    f.onsubmit = async (e) => {
      e.preventDefault();
      const btn = f.querySelector("button"); btn.disabled = true;
      try {
        const { path, url } = await pakiaFaili(f.faili.files[0], "nyaraka", 20);
        const { error } = await db.from("web_documents").insert({ title: f.title.value.trim(), category: f.category.value, file_url: url, file_path: path });
        if (error) throw error;
        ujumbe("Nyaraka imepakiwa."); nyaraka();
      } catch (e2) { kosa(e2); btn.disabled = false; }
    };
    eneo().querySelectorAll("[data-onyesha]").forEach(b => b.onclick = async () => {
      const { error } = await db.from("web_documents").update({ published: b.dataset.thamani === "true" }).eq("id", b.dataset.onyesha);
      error ? kosa(error) : nyaraka();
    });
    eneo().querySelectorAll("[data-futa]").forEach(b => b.onclick = async () => {
      if (!confirm("Kufuta nyaraka hii kabisa?")) return;
      const { error } = await db.from("web_documents").delete().eq("id", b.dataset.futa);
      if (error) return kosa(error);
      if (b.dataset.path) await db.storage.from("web-media").remove([b.dataset.path]);
      ujumbe("Imefutwa."); nyaraka();
    });
  }

  // ---------- Kurasa ----------
  async function kurasa() {
    const { data, error } = await db.from("web_page_blocks").select("*").order("page").order("key");
    if (error) return kosa(error);
    const makundi = {};
    (data || []).forEach(b => (makundi[b.page] = makundi[b.page] || []).push(b));
    const sehemu = (b) => b.key.startsWith("picha_")
      ? `<label>${esc(b.label)}</label>
         <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
           ${b.body ? `<img src="${esc(b.body)}" alt="" style="width:120px;height:90px;object-fit:cover;border-radius:4px">` : `<span class="msaada">Mchoro wa mwanzo unatumika</span>`}
           <input type="file" accept="image/*" data-picha="${esc(b.key)}" style="max-width:280px">
           ${b.body ? `<button type="button" class="kitufe-mdogo" data-rudisha="${esc(b.key)}">Rudisha mchoro</button>` : ""}
         </div>`
      : `<label>${esc(b.label)}</label><textarea data-key="${esc(b.key)}" style="min-height:${b.key.startsWith("takwimu") || b.key === "kauli_mbiu" || b.key === "mkuu_jina" ? 50 : 110}px">${esc(b.body)}</textarea>
         <p class="msaada">${b.updated_at ? "Ilibadilishwa " + tarehe(b.updated_at) : ""}</p>`;
    const mpangilio = ["Picha", "Mwanzo", "Kuhusu", "Taaluma", "Udahili", "Mawasiliano"];
    const kurasaZote = Object.keys(makundi).sort((a, b) => (mpangilio.indexOf(a) + 99) % 99 - (mpangilio.indexOf(b) + 99) % 99);
    eneo().innerHTML = `<p class="msaada">Maandishi na picha hizi zinaonekana moja kwa moja kwenye website. Kisanduku kikiwa kitupu, maandishi au mchoro wa mwanzo unabaki. Tumia picha za mlalo (landscape), ukubwa usiozidi 5MB. Usiweke picha zinazoonyesha nyuso za wanafunzi bila ridhaa ya wazazi.</p>
      ${kurasaZote.map(ukurasa => `<div class="kadi fomu" style="margin-bottom:18px"><h2>${esc(ukurasa)}</h2>
        ${makundi[ukurasa].map(sehemu).join("")}
        ${makundi[ukurasa].some(b => !b.key.startsWith("picha_")) ? `<div class="vitufe"><button class="kitufe kitufe-kijani" data-hifadhi="${esc(ukurasa)}">Hifadhi ${esc(ukurasa)}</button></div>` : ""}</div>`).join("")}`;

    const weka = async (key, body) => {
      const { error: e } = await db.from("web_page_blocks").update({ body }).eq("key", key);
      if (e) throw e;
    };
    eneo().querySelectorAll("[data-picha]").forEach(inp => inp.onchange = async () => {
      if (!inp.files[0]) return;
      inp.disabled = true;
      try { const { url } = await pakiaFaili(inp.files[0], "kurasa", 5); await weka(inp.dataset.picha, url); ujumbe("Picha imewekwa."); kurasa(); }
      catch (e) { kosa(e); inp.disabled = false; }
    });
    eneo().querySelectorAll("[data-rudisha]").forEach(b => b.onclick = async () => {
      try { await weka(b.dataset.rudisha, ""); ujumbe("Mchoro wa mwanzo umerudishwa."); kurasa(); } catch (e) { kosa(e); }
    });
    eneo().querySelectorAll("[data-hifadhi]").forEach(btn => btn.onclick = async () => {
      btn.disabled = true;
      const kadi = btn.closest(".kadi");
      const asili = Object.fromEntries((data || []).map(b => [b.key, b.body]));
      try {
        for (const ta of kadi.querySelectorAll("textarea")) {
          if (ta.value !== asili[ta.dataset.key]) await weka(ta.dataset.key, ta.value);
        }
        ujumbe("Imehifadhiwa."); kurasa();
      } catch (e) { kosa(e); btn.disabled = false; }
    });
  }

  // ---------- Watumiaji ----------
  async function watumiaji() {
    const [{ data: wote, error: e1 }, { data: staff, error: e2 }] = await Promise.all([
      db.rpc("web_list_users"), db.from("web_staff").select("*")
    ]);
    if (e1 || e2) return kosa(e1 || e2);
    const ramani = Object.fromEntries((staff || []).map(s => [s.user_id, s]));
    const safu = (wote || []).map(u => ({ ...u, s: ramani[u.id] }))
      .sort((a, b) => (!!b.s - !!a.s) || a.email.localeCompare(b.email));
    eneo().innerHTML = `<div class="kadi" style="margin-bottom:18px"><h2>Watumiaji wa website</h2>
      <p>Orodha hii ina akaunti zote za Teacher Hub. Mpe mwalimu role ya website, kisha bofya Hifadhi. Mwalimu mpya ajisajili kwanza kwenye Teacher Hub, ndipo ataonekana hapa.</p></div>
      <table class="jedwali"><thead><tr><th>Akaunti</th><th>Jina kamili</th><th>Role ya website</th><th>Hai?</th><th></th></tr></thead><tbody>
      ${safu.map(u => { const mimi = u.id === st.me.id; const s = u.s || {}; return `<tr data-id="${u.id}" data-email="${esc(u.email)}"><td>${esc(u.email)}</td>
        <td><input class="kitufe-mdogo" name="full_name" value="${esc(s.full_name || u.full_name || "")}" style="width:100%"></td>
        <td><select name="role" class="kitufe-mdogo" ${mimi ? "disabled title='Huwezi kubadilisha role yako mwenyewe'" : ""}>
          <option value="">Hana ruhusa ya website</option>${Object.entries(ROLE).map(([k, t]) => `<option value="${k}" ${s.role === k ? "selected" : ""}>${t}</option>`).join("")}</select></td>
        <td><input type="checkbox" name="active" ${s.active !== false ? "checked" : ""} ${mimi ? "disabled" : ""}></td>
        <td><button class="kitufe-mdogo kitufe-kijani" data-hifadhi>Hifadhi</button></td></tr>`; }).join("")}</tbody></table>
      <div class="kadi" style="margin-top:18px"><h3>Ruhusa za kila role</h3><ul>
        <li><b>Msimamizi Mkuu:</b> kila kitu, pamoja na watumiaji na role.</li>
        <li><b>Mkuu wa Shule:</b> kuidhinisha au kukataa machapisho, kuhariri kurasa na picha, nyaraka, kusoma kumbukumbu.</li>
        <li><b>Mhariri:</b> kuandika na kuhariri machapisho yote; anayatuma kwa idhini.</li>
        <li><b>Taaluma:</b> kupakia na kusimamia nyaraka; kuandika rasimu za machapisho.</li>
        <li><b>Mchangiaji:</b> kuandika rasimu zake tu na kuzituma kwa idhini.</li></ul></div>`;
    eneo().querySelectorAll("[data-hifadhi]").forEach(b => b.onclick = async () => {
      const tr = b.closest("tr"), id = tr.dataset.id;
      const full_name = tr.querySelector("[name=full_name]").value.trim();
      const role = tr.querySelector("[name=role]").value;
      const active = tr.querySelector("[name=active]").checked;
      let error;
      if (id === st.me.id) ({ error } = await db.from("web_staff").update({ full_name }).eq("user_id", id));
      else if (!role) ({ error } = await db.from("web_staff").delete().eq("user_id", id));
      else ({ error } = await db.from("web_staff").upsert({ user_id: id, email: tr.dataset.email, full_name, role, active }));
      error ? kosa(error) : (ujumbe(role || id === st.me.id ? "Mtumiaji amesasishwa." : "Ruhusa ya website imeondolewa."), watumiaji());
    });
  }

  // ---------- Kumbukumbu ----------
  async function kumbukumbu() {
    const { data, error } = await db.from("web_audit_log").select("*").order("at", { ascending: false }).limit(150);
    if (error) return kosa(error);
    const tendo = { INSERT: "Ameongeza", UPDATE: "Amebadilisha", DELETE: "Amefuta" };
    const jedwali = { web_posts: "Chapisho", web_documents: "Nyaraka", web_page_blocks: "Ukurasa", web_staff: "Mtumiaji" };
    eneo().innerHTML = `<table class="jedwali"><thead><tr><th>Lini</th><th>Nani</th><th>Kitendo</th><th>Kitu</th></tr></thead><tbody>
      ${(data || []).map(a => `<tr><td>${tarehe(a.at)}</td><td>${esc(a.actor_email || "Mfumo")}</td>
        <td>${tendo[a.action] || a.action} ${jedwali[a.table_name] || a.table_name}</td>
        <td>${esc(a.details && a.details.title || "")}${a.details && a.details.status ? ` <span class="hali hali-${esc(a.details.status)}">${HALI[a.details.status] || esc(a.details.status)}</span>` : ""}${a.details && a.details.role ? ` <span class="role">${ROLE[a.details.role] || ""}</span>` : ""}</td></tr>`).join("") || `<tr><td colspan="4" class="tupu">Hakuna kumbukumbu bado.</td></tr>`}
      </tbody></table>`;
  }

  anza();
})();
