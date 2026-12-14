// Safu ya data: inasoma kutoka Supabase, au maudhui ya MFANO kama Supabase haijawekwa.
(function () {
  const cfg = window.KINZUDI_CONFIG || {};
  const tayari = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const db = tayari ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;

  const leo = new Date();
  const siku = (n) => new Date(leo.getTime() - n * 864e5).toISOString();

  const MFANO_POSTS = [
    { id: "mfano-1", kind: "tangazo", title: "Mfano: Ratiba ya kufungua shule muhula ujao",
      summary: "Hili ni tangazo la mfano. Matangazo halisi yataonekana hapa baada ya kuunganisha Supabase.",
      body: "Hili ni tangazo la mfano.\n\nBaada ya kuunganisha Supabase, Mhariri ataandika matangazo kupitia ukurasa wa admin, na Mkuu wa Shule atayaidhinisha kabla hayajaonekana hapa.",
      image_url: null, published_at: siku(1), mfano: true },
    { id: "mfano-2", kind: "habari", title: "Mfano: Siku ya michezo shuleni",
      summary: "Habari ya mfano kuonyesha jinsi habari za matukio zitakavyoonekana.",
      body: "Hii ni habari ya mfano.\n\nHabari halisi zitaandikwa na walimu kupitia ukurasa wa admin.",
      image_url: null, published_at: siku(4), mfano: true },
    { id: "mfano-3", kind: "habari", title: "Mfano: Wanafunzi watembelea maabara",
      summary: "Habari ya mfano. Unaweza kuweka picha moja kwa kila habari.",
      body: "Hii ni habari ya mfano.", image_url: null, published_at: siku(9), mfano: true }
  ];
  const MFANO_DOCS = [
    { id: "d1", title: "Mfano: Joining Instructions — Kidato cha Kwanza", category: "Udahili", file_url: "#", created_at: siku(3), mfano: true },
    { id: "d2", title: "Mfano: Kalenda ya Masomo", category: "Taaluma", file_url: "#", created_at: siku(10), mfano: true }
  ];

  async function posts({ kind = null, limit = 50 } = {}) {
    if (!db) return MFANO_POSTS.filter(p => !kind || p.kind === kind).slice(0, limit);
    let q = db.from("web_posts").select("id,kind,title,summary,body,image_url,published_at")
      .eq("status", "published").order("published_at", { ascending: false }).limit(limit);
    if (kind) q = q.eq("kind", kind);
    const { data, error } = await q;
    if (error) { console.error(error); return []; }
    return data;
  }

  async function post(id) {
    if (!db) return MFANO_POSTS.find(p => p.id === id) || null;
    const { data, error } = await db.from("web_posts").select("*").eq("id", id).eq("status", "published").maybeSingle();
    if (error) { console.error(error); return null; }
    return data;
  }

  async function documents() {
    if (!db) return MFANO_DOCS;
    const { data, error } = await db.from("web_documents").select("id,title,category,file_url,created_at")
      .eq("published", true).order("created_at", { ascending: false });
    if (error) { console.error(error); return []; }
    return data;
  }

  let blocksCache = null;
  function blocks() { return blocksCache || (blocksCache = pakiaBlocks()); }
  async function pakiaBlocks() {
    if (!db) return {};
    const { data, error } = await db.from("web_page_blocks").select("key,body");
    if (error) { console.error(error); return {}; }
    const ramani = {};
    (data || []).forEach(b => { if (b.body && b.body.trim()) ramani[b.key] = b.body; });
    return ramani;
  }

  window.KZ = { db, demo: !db, posts, post, documents, blocks };
})();
