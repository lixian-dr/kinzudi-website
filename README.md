# Website ya Kinzudi Secondary School

Website ya HTML/CSS/JavaScript. Haihitaji XAMPP. Habari, matangazo, nyaraka na maandishi ya kurasa yanahifadhiwa kwenye **Supabase**, na yanasimamiwa kupitia ukurasa wa admin (`/admin/`) wenye role 5.

## Mafaili

| Faili | Kazi |
|---|---|
| `index.html`, `kuhusu.html`, `taaluma.html`, `udahili.html`, `habari.html`, `habari-moja.html`, `nyaraka.html`, `mawasiliano.html` | Kurasa za umma |
| `admin/` | Ukurasa wa kuingia na kusimamia website |
| `assets/js/config.js` | **Mipangilio pekee unayohitaji kubadilisha**: Supabase, simu, barua pepe, WhatsApp, mitandao ya kijamii |
| `assets/css/style.css` | Muonekano na rangi za shule (`--navy`, `--njano`, `--buluu`) |
| `assets/img/nembo.svg` | Nembo ya muda. Ibadilishe na nembo halisi ya shule |
| `assets/img/picha/` | Michoro ya mwanzo (jengo, maabara, maktaba, michezo, mahafali, Mkuu wa Shule) |
| `assets/fonts/` | Fonti ya website (Figtree). Iko ndani ya website, kwa hiyo haihitaji intaneti |
| `supabase/schema.sql` | Database, role na ulinzi wote |

## Kuijaribu kwenye kompyuta (bila Supabase)

Fungua `index.html` kwenye Chrome. Itaonyesha maudhui ya **MFANO** na ujumbe wa njano juu.
(Ukitaka kuendesha kama server: `python -m http.server` ndani ya folda hii, kisha fungua `http://localhost:8000`.)

## Supabase (tayari imeunganishwa)

Website inatumia mradi wa Supabase wa **Teacher Hub (lab-ledgers)**. Kila kitu chake kina kiambishi `web_` (`web_staff`, `web_posts`, `web_documents`, `web_page_blocks`, `web_audit_log`, na bucket `web-media`), kwa hiyo hakigusi data ya STS, Matokeo, Lab Ledgers wala Mapokezi F1.

- `assets/js/config.js` tayari ina URL na publishable key ya mradi. Key hii ni salama kuwa hadharani.
- **Kuingia:** walimu wanatumia barua pepe na nenosiri lile lile la Teacher Hub.
- **Msimamizi Mkuu wa kwanza:** rlyebu05@gmail.com.
- **Mwalimu mpya:** ajisajili kwanza kwenye Teacher Hub. Kisha Msimamizi Mkuu anampa role ya website kwenye `/admin/` → **Watumiaji**.
- **Ukiendesha `supabase/schema.sql` tena,** ni salama. Hakifuti data yoyote.
- **Website ikishakuwa mtandaoni,** ongeza anwani yake (mfano `https://kinzudi.vercel.app/admin/`) kwenye Supabase → Authentication → URL Configuration → **Redirect URLs**, ili kiungo cha "Umesahau nenosiri?" kirudi kwenye admin ya website.

## Kuiweka mtandaoni (GitHub + Vercel)

1. Pakia folda hii kwenye repository mpya ya GitHub (mfano `kinzudi-website`).
2. Vercel → **Add New → Project** → chagua repo → **Deploy**. Haihitaji build command.
3. Kikoa cha shule (`.sc.tz`): kikishapatikana, kiongeze kwenye Vercel → Project → **Domains**.

## Picha za website

Picha sita zimetengenezwa kwenye Canva yako. Zipakue kutoka Canva kwa ubora kamili (**Download → JPG**), zibadilishe majina kama ilivyo hapa chini, kisha uziweke kwenye folda `assets/img/picha/`:

| Jina la faili | Inatumika wapi | Kiungo cha Canva |
|---|---|---|
| `bango.jpg` | Bango kuu la Mwanzo, Udahili | https://www.canva.com/M/MAHdrhoxobI |
| `shule.jpg` | Kuhusu shule, vichwa vya kurasa | https://www.canva.com/M/MAHdrvEF8bY |
| `maabara.jpg` | Maisha shuleni, Taaluma | https://www.canva.com/M/MAHdrno_M44 |
| `maktaba.jpg` | Maisha shuleni, Nyaraka | https://www.canva.com/M/MAHdrpyfQ0Y |
| `michezo.jpg` | Maisha shuleni | https://www.canva.com/M/MAHdrsctyQI |
| `mahafali.jpg` | Maisha shuleni, Habari | https://www.canva.com/M/MAHdrtAM6A4 |
| `mkuu.jpg` | Picha ya Mkuu wa Shule (weka picha yake halisi) | — |

Picha ikikosekana, website inaonyesha mchoro wa muda badala yake, kwa hiyo haivunjiki.

**Muhimu:** picha hizi zimetengenezwa na AI. Hazionyeshi Kinzudi wala wanafunzi wake halisi. Zitumike kwa muda tu, na zibadilishwe na picha halisi za shule mapema iwezekanavyo. Baada ya Supabase kuunganishwa, picha zinaweza pia kubadilishwa bila kugusa mafaili: **admin → Kurasa → Picha**.
Kwa picha halisi zenye wanafunzi, pata ridhaa ya wazazi kwanza.

## Role na ruhusa

| Role | Anaweza |
|---|---|
| **Msimamizi Mkuu** (`super_admin`) | Kila kitu; kuwapa watumiaji role au kuwafungia |
| **Mkuu wa Shule** (`approver`) | Kuchapisha, kukataa au kuondoa machapisho; kuhariri kurasa; nyaraka; kusoma kumbukumbu |
| **Mhariri** (`editor`) | Kuandika na kuhariri machapisho yote, kisha kuyatuma kwa idhini |
| **Taaluma** (`academic`) | Kupakia na kusimamia nyaraka; kuandika rasimu za machapisho yake |
| **Mchangiaji** (`contributor`) | Kuandika rasimu zake tu na kuzituma kwa idhini |

Kanuni hizi zinalindwa na **database yenyewe** (Row Level Security na triggers), si na ukurasa wa admin tu:
- Hakuna chapisho linaloonekana hadharani bila idhini ya Mkuu wa Shule au Msimamizi Mkuu.
- Mhariri akibadilisha chapisho lililo hewani, linarudi kusubiri idhini.
- Hakuna anayeweza kujipa role mwenyewe.
- Kila badiliko linaandikwa kwenye **Kumbukumbu** (nani, nini, lini).

**Kumbuka:** walimu wanaoongezwa huanza bila role na hawawezi kufanya chochote hadi Msimamizi Mkuu awape role kwenye kichupo cha **Watumiaji**.

## Faragha ya wanafunzi

Usiweke picha za wanafunzi bila ridhaa ya wazazi, majina kamili pamoja na namba za mitihani, wala matokeo ya mwanafunzi mmoja mmoja. Kwenye matokeo, weka muhtasari wa shule tu.
