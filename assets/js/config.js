// =========================================================
//  MIPANGILIO YA WEBSITE — badilisha hapa tu
// =========================================================
// 1. Weka URL na "anon public key" za mradi wako wa Supabase
//    (Supabase → Project Settings → API). Imeunganishwa na mradi wa Teacher Hub (lab-ledgers).
//    Zikiwa tupu, website inaonyesha maudhui ya MFANO tu.
// 2. Anon key ni salama kuwekwa hapa; ulinzi uko kwenye RLS (schema.sql).
//    KAMWE usiweke "service_role key" hapa.
window.KINZUDI_CONFIG = {
  SUPABASE_URL: "https://fdfezzqqzdqoxbkweffo.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_NSudMNbnzP_QavZ-icmQaw_oZcrDGGP",

  // Taarifa za shule zinazoonekana kwenye kila ukurasa
  shule: {
    jina: "Kinzudi Secondary School",
    jinaFupi: "Kinzudi Sekondari",
    anwani: "S.L.P 60053, Dar es Salaam",
    simu: "",          // mfano: "+255 7XX XXX XXX"
    barua: "",         // mfano: "info@kinzudi.sc.tz"
    whatsapp: "",      // namba bila + wala nafasi, mfano: "2557XXXXXXXX"
    // Kurasa za mitandao ya kijamii (acha tupu kama hakuna)
    mitandao: { facebook: "", instagram: "", youtube: "" }
  }
};
