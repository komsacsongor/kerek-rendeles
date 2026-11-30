# KEREK – Történeti referencia és részletes ROADMAP

> Ez egy **opcionális** olvasmány az AI számára. Csak akkor kell, ha:
> - Konkrét döntési indokra van szükség ("miért így csináltuk?")
> - Egy nehéz bug-pattern reprodukálásához kell referencia
> - Részletes feature-tervezés kell (M0-S6 backlog)
>
> Az aktív session-kontextus → `KEREK_SKILL.md`. Félbeszakadt állapot → `KEREK_ATADAS.md`.

---

## 1. Verzió-történet milestones

A részletes commit-történet `git log` segítségével mindig elérhető. Itt csak a **döntésekre érdemes** milestone-okat sorolom.

| Verzió | Dátum | Mit hozott |
|---|---|---|
| **v1.x** | 2025 | Alapok: rendelési tábla, Supabase integráció |
| **v2.0-2.10** | 2025-2026 elejei | Receptúra modul: FIFO készlet, levain, gyártás, önköltség |
| **v2.11-2.20** | | Stabilitás: 14 audit hiba javítása, soft delete, rate limiting |
| **v2.21** | | Vevő önregisztráció: `[PENDING]`/`[DELETED]` prefix, email UNIQUE, 3 belépési mód |
| **v2.22** | | PWA + mobiloptimalizáció: manifest, SW, kategória tab-ok |
| **v2.30-2.34** | | Web Push VAPID, admin_secrets RLS, malom/feldolgozás v2 |
| **v2.35-2.36** | | ingredient_families, központi `kerek-styles.css`, anti-spread helper |
| **v2.38.0** ⭐ | 2026-05 | **KRITIKUS**: Supabase Realtime `postgres_changes` config — eddig SOSEM küldött DB-change eseményeket |
| **v2.39.0-2** | 2026-05-26..31 | Bevásárló lista v2, alapanyag UX (collapsible kategória, suppliers backfill) |
| **v2.40.0** | | Beszállítók CRUD (romániai számlázási mezők + benchmark) |
| **v2.41.0** ⭐ | 2026-06 | **INFRA**: Staging environment subpath-tal, dual-branch deploy, sync workflow, Edge Function deploy |
| **v2.41.x** | | Szerkeszthető vevő fejléc, üres recept ⚠️ warning, Adat-audit view |
| **v2.42.x** | 2026-06-11 | Mobil hamburger drawer + touch targets |
| **v2.43.x** | 2026-06-11 | 2 PWA app (vevő + admin), KEREK saját jelszó-tárolás, mobil UX finomítás |
| **v2.44.x** | 2026-06-11 | Vevő "Maradj bejelentkezve", sidebar pending-badge fix |
| **v2.45.x** | 2026-06-12 | Admin push (új rendelés/reg), adat-audit camelCase fix, tooltip tap-toggle, confirmSingleOrder vevő-push |
| **v2.46.0** ⭐ | 2026-06-12 | **Auto-zárás 18:00**: `auto-confirm-orders` EF + vevő-push, `auto-confirm-cron.yml` (`0 16 * * *` UTC) |
| **v2.47.x** | 2026-06-12 | **P1 sütési log**: per-recept rendelt vs sütött (`production_logs` order/extra/experimental), 📒 napló + per-rendelő checklist; recept-leírás dropdown az Üzemi nézetben |
| **v2.48.x** ⭐ | 2026-06-12 | **Modul-jelszó kezelő**: admin UI + `admin-set-password` EF + `admin-auth` modul-param, receptúra biztonságos login; admin jelszó-bugfix (settings→admin_secrets); edge-deploy auto-felismerés; P1 önellenőrzés fixek (PostgREST AND, helyi dátum) |
| **v2.49-2.52** | 2026-07..08 | M0 mértékegység (unit/alt_unit/alt_factor), AI recept-import robusztus párosító (`_matchIngredientByName`), termékcsalád (kiszerelés- vs gyártási-variáns), batch-alapú gyártás alapok — részletek `git log` |
| **v2.53.x** ⭐ | 2026-09 | **Gyártás 4-fázisú napi flow** (`receptura-gyartas.js`: Mit sütök ma? → Előkészítés+levain+batch → Sütés vezetett → Lezárás+selejt), Üzemi/PC nézet, KEREK-arculat; **admin-jogú vevő** (`clients.is_admin`, 18:00 zárás bypass mindkét nézetben); 3-szintű statisztika |
| **v2.54.0** | 2026-09-25 | **Számla-bevételező AI operátor** (`receptura-invoice.js`) — bundle-ből pusholva stagingre 2026-09-26 |
| **v2.54.1** ⭐ | 2026-09-29 | **Audit-javítások (A+B)**: auto-confirm lapozás + fulfilled-védelem; gyártás-flow „Nap lezárása" FIFO-levonással + fulfilled + dupla-lezárás védelem; közös sütés-lezárási segédek; vevő „összes törlése" csak módosítható napokra; polling-leképezés egységesítve; számla-operátor javítások; SQL-ek a `db/`-be; `CLAUDE.md` |
| **v2.55.0** ⭐ | 2026-10-01 | **C1 biztonság**: vevő-belépés a szerveren (`vevo-auth` EF: kód / e-mail+PIN, aláírt token), saját adatok `vevo-data` EF-en át (szerver-oldali határidő), kötelező PIN-pop-up a meglévő vevőknek, biztonsági kérdéses helyreállítás, admin PIN-kezelés + biztonságos előnézet |
| **v2.55.1** | 2026-10-08 | C1 javítás a teszt alapján: e-mail + 4 jegyű PIN (kód megszűnt belépési adatként), ideiglenes PIN az adminban, görgetés/visszatörlés/hibaüzenet javítások, regisztráció-visszavonás sikertelen PIN-mentésnél; DB-ellenőrző workflow |
| **v2.55.2** | 2026-10-20 | Számla-operátor: több fotó + lekicsinyítés, külön számlás / utólagos szállítási költség (raktáron lévő mennyiségre), vegyes szétosztás-hiba javítva; staging SQL-automatika (db-staging.yml) |
| **v2.55.3** | 2026-10-20 | Számla-operátor e2e teszt (vrac-magazin rendelés): beszállító-választó + hasonló név („vrac-magazin.ro” ≈ „Vrac Magazin SRL”, eddig dupla cég lett), szerkeszthető szám/dátum, szám nélküli duplikátum-védelem, hasonló nevű párosítás = ellenőrizendő, összesítő-ellenőrzés, új alapanyag egysége a kiszerelésből (eddig „1 buc × 3 kg” → db), telefonos kártyanézet; belépés dupla-hívás javítva (receptúra + admin) |
| **v2.55.4** | 2026-10-20 | Groq kivezette a llama-4-scout vision-modellt (404) → alapértelmezés qwen/qwen3.8-27b, és ha a modell nem létezik, a fiók modell-listájából automatikusan képes modellt választ és megjegyzi; `<think>` blokk szűrése; a mentett vision-modell eddig be sem töltődött (javítva) |
| **v2.56.0** | 2026-10-20 | Számla-operátor átdolgozás (Csongor tesztje: a Qwen „drazsir”-nak, „miel”-nek fordította a hajdinát/kölest): párosítás tanult → RO/EN–HU szótár → AI a saját alapanyag-listából → hasonló név; mennyiség a tételnévből; szöveg beillesztése; nettó/bruttó felismerés összesítőből + ÁFA-fizető cég → nettó bekerülés; Gemini kulcs a számlákhoz (automatikus modellválasztás); a számla-bevételezés az Alapanyagok & Készlet alá került; `ingredient_aliases` tábla |
| **v2.56.1** | 2026-10-21 | AI-kulcsok közösen a Beállítások → AI integráció alatt: kulcs szolgáltatónként, külön szolgáltató a receptekhez és a számlákhoz (`recipe_ai_settings`: keys, invoiceProvider, invoiceModel); ÁFA-fizető cég a Pénzügyi beállításokban. Javítva: új settings-sort az RLS nem enged (42501) → csak meglévő sorba mentünk; a pénzügyi mentés eddig az AI-kulcsot is bemásolta, és betöltéskor felülírhatta a frisset |
| **v2.56.2** | 2026-10-21 | **Beállítás-mentés javítva**: a `settings` táblán csak anon OLVASÁSI policy van (`settings_anon_select`) → a böngészőből minden írás elveszett (meglévő sor: 0 sor frissült, hiba nélkül; új sor: 42501). `sb.setSetting` belépett modulból (admin / receptúra) az `admin-data` EF-en át ír; EF-whitelist: settings GET/POST/PATCH |
| **v2.53.94-hotfix** (PROD) | 2026-10-21 | PROD-on is csak anon SELECT policy volt a `settings`-en → kurált hotfix a main-re két lépésben: 1) admin-data EF settings-whitelist, 2) `sb.setSetting` az EF-en át. Más nem változott |
| **v2.56.3** | 2026-10-21 | **Önköltség egységesítés**: `calcRecipeMaterial` — ugyanaz a szorzó (`calcScaleFactor`) és összetevő-lista, mint a gyártás levonásánál (eddig a költség a sütési veszteséggel még egyszer felszorzott ~+19%, és kihagyta az egyéb száraz / levain-típusú sorokat); levain ára a „Kész levain” készletárból, ennek híján a képletből (barnarizs liszt + víz, név szerint — nem rögzített ID); a napi levain-rögzítés ezzel az árral (eddig 0) és DB-ID-val kerül készletre; Önköltség elemzés a `calcRecipeCost`-tal és a Beállítások értékeivel (eddig nem létező `financialSettings` → alapértékek) + hiányzó adatok listája |
| **v2.56.4** | 2026-10-21 | Számla-bevételezés (Csongor staging-tesztje, Gemini fotó): dupla kattintásra két párhuzamos bevételezés futott (10 sorból 15 tétel, 2 dupla alapanyag) — a zár eddig csak az ellenőrző lekérdezések után kapcsolt be → azonnal; új alapanyag előtt pontos név-ellenőrzés (helyben + DB), nem jön létre dupla; szótár-párosításnál a „tartalmazza” találat nem lehet más formájú termék („Hajdina” ≠ „Világos hajdina liszt”); szótár: „orez pentru sushi” → Sushi rizs |
| **v2.56.5** | 2026-10-21 | Vevő belépő felület: PIN-átállási tájékoztató (határidő előtt: e-mail + üres PIN → beállítás; utána: ideiglenes PIN a pékségtől); határidő 2026-11-30 (`VEVO_PIN_DEADLINE` kliens + `LEGACY_EMAIL_UNTIL` vevo-auth EF) |
| **PROD v2.56.5** ⭐ | 2026-10-22 | **PROD PROMÓCIÓ** v2.53.94 → v2.56.5: PROD SQL (1 fájl, 4/4) → EF-ek → web; gyártás flow, számla-operátor, C1 vevő PIN, közös AI-beállítás, egységes önköltség, beállítás-mentés EF-en át |
| **v2.56.6** | 2026-11-30 | Admin: a `closeModal` a v2.53.112-ben véletlenül kikerült az `admin-ui.js`-ből → a termék / vevő / előnézet ablak ✕ és Mégse gombja nem működött, mentés után sem zárult (ReferenceError); visszaállítva (előnézetnél az iframe is ürül) |
| **v2.56.7** | 2026-11-30 | Admin + receptúra: az ablakon kívüli kattintás nem zárja be az űrlapot (eddig elveszett a félig kitöltött adat); csak ✕ / Mégse / Mentés; kívülre kattintásra megrezzen. Kivétel: vevő-előnézet |
| **v2.56.8** | 2026-11-30 | **Évléptető** (◀ év ▶) az admin minden hónap-sorában (közös `selYear`: dashboard, sütési lista, rendelések, kínálat, sütési tervezés, kimutatások, exportok) és a vevő rendelő / összesítő hónap-során; decemberben „Jan {következő év} →” gomb. Eddig az év fixen az aktuális volt — a 2027 januári kínálat / rendelés nem volt elérhető. Közös segéd: `yearStepperHtml` (kerek-constants) |

A 25+ régi bug javítva (v2.36-v2.39 időszak) — részletek `git log --oneline`-ban.

---

## 2. Kulcsdöntések és indoklásuk

### Vanilla JS keretrendszer nélkül
**Miért**: Nincs build step, nincs bundle, GitHub Pages elegendő. Egy kisüzemi pékség számára optimális egyensúly a komplexitás és karbantarthatóság között.

### `[PENDING]`/`[DELETED]` prefix az `active` boolean helyett
**Miért**: Supabase schema cache lassan frissül, `ALTER TABLE ADD COLUMN` nem mindig tükröződik azonnal a PostgREST-en. A prefix megkerüli ezt, és egyetlen oszlopon (`name`) átláthatóvá teszi a soft delete-et.

### FIFO önköltség átlagár helyett
**Miért**: A legrégebbi alapanyag árazása adja a legpontosabb valós önköltséget — egy pékségben az alapanyag-árak változnak az évszakkal, és az FIFO ezt visszatükrözi.

### 0-indexed hónap admin-ban, fordított paraméter sorrend vevőnél
**Miért**: Örökölt technikai adósság. Dokumentálva van, megváltoztatni nagy kockázattal jár az összes kulcs-generálás miatt (`mk()`, `getKey()`, `ok()`). A két konvenció DOKUMENTÁLVA marad inkább, NEM összevontuk.

### 2 különálló PWA (Vevő + Admin) — NEM 1 közös
**Miért**: A vevők NE lássák az admin felületet. A vevő-modul start_url `vevo.html`-en marad, a tulajdonos (Csongor) külön telepítheti az admin appot az `index.html`-ről. A `manifest.id` mezővel a Chrome megkülönbözteti őket (W3C spec).

**Kompromisszum**: ha csak az admin app van telepítve, a Chrome scope-konfliktus miatt a vevő-URL is az admin appban nyílik. Megoldás: telepítsd mindkét appot — akkor a manifest URL alapján a megfelelő aktiválódik.

### KEREK saját jelszó-tárolás (NEM Chrome credentials.store)
**Miért**: PWA standalone módban a Chrome / Samsung Pass / Google Password Manager nem ajánl mentést megbízhatóan. Plus: a `navigator.credentials.store()` data-breach figyelmeztetést kap gyenge jelszóra (pl. `admin`), és a "Close" gomb NEM ment.

**Megoldás**: `localStorage` + `btoa(jelszó)` saját storage. NEM titkosított, base64 csak álbiztonság. Saját tulajdonosi eszközön elfogadható kompromisszum.

### Staging-first workflow (v2.41.0+)
**Miért**: v2.42.0-ban a mobil-feature `git checkout staging` lépés kihagyásával egy `sidebar-overlay HTML-bug` élesbe került. A staging-first workflow ezt megakadályozta volna. Most KÖTELEZŐ szabály.

### Konverzációs fejlesztés Claude AI-val
**Miért**: Iteráció gyorsabb mint klasszikus fejlesztéssel. **De**: nagyobb fegyelmet igényel push előtti verifikációban (lásd Claude-specifikus tanulságok az aktív SKILL.md-ben).

### Gyártás-modul architektúra (v2.47+, tervezés)
**Receptúra = tervezés** (recept-mesterek, alapanyag/beszállító/készlet, teszt-sütés előkészítés). **Gyártás = végrehajtás** (napi munka, tabletre, csak végrehajt+rögzít).

A gyártás-nap egységes **„production run" 3 forrásból** — minden ami sül, ide fut be:
- **rendelés** — auto a jóváhagyott rendelésekből,
- **teszt** — a receptúrában előkészítve, betolva a megfelelő nap gyártásába,
- **extra** — a gyártásvezető ad-hoc +1-e (pl. kollégáknak), **indoklással naplózva** (így nem kontrollálatlan, hanem követett).

A **mise-en-place + levain-előkészítés a gyártás modulba** tartozik (végrehajtási artefaktum, nem recept-tervezés). A recept-leírás **dropdown** az Üzemi nézetben — új kolléga lássa a folyamatot, ha kell.

- **P1 (kész, staging):** sütési log — per-recept rendelt vs sütött (`production_logs`: order/extra/experimental), per-rendelő checklist (a **jövőbeli kiszállítás alapja**). NINCS DB-séma változás (meglévő mezők + a checklist a rendelésekből származik).
- **P2 (megvalósult másképp, v2.53):** a különálló tablet-app helyett a napi 4-fázisú vezetett flow a `receptura.html`-ben (`receptura-gyartas.js`), Üzemi/PC nézet-váltóval.

**Benchmark (Cybake ISB)** igazolta a víziót: kollégáknak „mit kell ma sütni" + lépés-checklist gyártási tételenként; zárt mesteradatok; a bizonyíték a munka melléktermékeként rögzül (minimal-click capture).

### Számla-bevételező operátor (v2.54.0, tervezés)
**Miért FIFO rétegek + tétel-visszakövethetőség**: gluténmentes termék → allergén/visszahívás miatt kell tudni, melyik beszállítói tétel ment melyik sütésbe (a fogyasztás `batch_id`-vel rögzít). **Landed cost súly szerint, érték-fallback**: a szállítás/járulékos költség a nyersanyag-árba épül (IAS 2 / román OMFP: a beszerzési ár tartalmazza a szállítást), súly-arányosan, ahol nincs súly ott érték szerint. **Nettó árak** (ÁFA levonható). **Deviza BNR** hivatalos árfolyammal, automata lekéréssel (a batch ára lejben). **Kérdezési UX**: nem chat, hanem áttekintő képernyő státuszokkal (✅ biztos / 🆕 új / ❓ hiányos) + inline javítás — a felhasználó csak a bizonytalanokat rendezi, egy véglegesítés.

---

## 3. Anti-pattern megtörtént esetek (referencia)

### A) Schema-mismatch — `desc` vs `description` (Bug #1)
- Tünet: `PGRST204 column 'desc' not found`
- Ok: kliens-oldalon a `desc` rövidített név volt, DB-ben `description`
- Spread `{...obj}` az `sb.upsert`-ben az extra mezőt is elküldte
- Fix: `sb.updateFields(table, {description, ...}, where)` named field-ekkel

### B) CSS-regresszió — modal width / form-group
- Tünet: visszatérő layout-bug ugyanott (modal kilóg)
- Ok: új CSS-szabály felülír egy korábbi nested layout-ot, vagy inline style küzd a központi szabállyal
- Fix: `kerek-styles.css`-be központosítva, `> direct child` scope, `DO NOT CHANGE` komment a kényes szabályoknál, iOS safe-area-inset

### C) State-sync — Realtime sosem küldött eseményt (v2.38.0 felfedezés!)
- Tünet: admin változás nem látszik vevőben (stale adat)
- Ok: `phx_join` payload-ban hiányzott a `postgres_changes` config
- Fix: WS open event-ben explicit config küldés, `ALTER PUBLICATION supabase_realtime ADD TABLE` minden táblára
- **Ez volt a 2026-05 session legfontosabb felfedezése** — sok jövőbeli feature alapja

### C2) State-sync — `loadAllData` ReferenceError (Bug #11)
- Tünet: néma `ReferenceError` Realtime callback-ekben
- Ok: a callback `loadAllData()`-t hívott, de receptúra modulban nincs window scope-ban
- Fix: `reloadReceptData()` helper a callback-ekben

### C3) State-sync — `monthlyActive` vs `monthlyActiveProducts` (Bug #24)
- Tünet: hiányos termék-lista a vevő modulban
- Ok: `reloadVevoData` `appData.monthlyActive` névvel tárolta, a render `monthlyActiveProducts`-ot vár
- Fix: field-name konzisztencia loadAllData ↔ reload*Data között

### D) Init flow gap — pending-badge nem inicializál login után
- Tünet: a sárga badge csak akkor jelenik meg, ha a felhasználó rákattint a nav-itemekre
- Fix: post-login `initIndicators()` helper minden frissítendő UI elemmel

### E) Field-name / NaN inkonzisztencia — `ing.suppliers` object-array (v2.39.0-1)
- Tünet: undefined érték a UI-on
- Ok: a kód object-array-nek kezelte, de a tényleges formátum string-array volt
- Fix: KONVENCIÓ 13.2 — `Number(x) || 0`, `loadAllData` autoritatív field-mapping

### F) Workflow-megsértés — sidebar-overlay HTML-bug élesben (v2.42.0)
- Tünet: a mobil hamburger menü nem nyílott rendesen
- Ok: a `git checkout staging` lépés kihagyásával közvetlen main-be került
- Fix: STAGING-FIRST szabály bevezetése

### Regex check definíció ↔ hívás összemosás (v2.43.12-13)
- Tünet: 4-körös regex-bug — a `kerekSaveRememberedPassword(pw)` HÍVÁST eltávolította a kód, de a check szerint "már létezik"
- Ok: a check a `'kerekSaveRememberedPassword(pw)' in code` lookup-t használta, ami a függvény-definícióra is illeszkedik (`function kerekSaveRememberedPassword(pw) {`)
- Fix: ellenőrzéskor előbb távolítsd el a függvény-definíciókat regex-szel, csak akkor számold a hívásokat

### PWA scope `./vevo` Chrome strict path-szegmens INVALID (v2.44.2-3)
- Tünet: a vevő manifest "Telepítés" gomb eltűnt
- Ok: `scope: ./vevo` → `/kerek-rendeles/vevo` partial filename, NEM directory-szegmens. Chrome strict spec szerint a `start_url: ./vevo.html` NEM esik a scope alá path-szegmens szerint
- Fix: `scope: ./` visszaállítás, a scope-konfliktust NEM scope-szűkítéssel kezeljük, hanem mindkét app telepítésével

### Badge default-status pattern (v2.44.4)
- Tünet: a sidebar `orders-badge` 0-t mutatott, hiába volt új rendelés
- Ok: `updatePendingBadge` csak az `D.orderStatus`-ban LÉTEZŐ rekordokat iterálta. Az új rendelés default-pending (nincs explicit rekord)
- Fix: iteráld a `D.orders`-t, és az `orderStatus`-t mint felülírást használd

### Edge Function deploy hardkódolt lista (v2.48.0-1)
- Tünet: az új `admin-set-password` hívása némán elhalt (nincs toast), a jelszó-módosítás nem hatott
- Ok: a `deploy-edge-functions.yml` HARDKÓDOLT listával deployolt (`admin-auth auto-confirm-orders dynamic-service`) → az új függvény ki sem került → 404 → a fetch CORS-hibaként dőlt el
- Fix: auto-felismerés `for dir in supabase/functions/*/`. Új EF-nél MINDIG ellenőrizd, hogy deployol-e.

### Jelszó write/read forrás-eltérés (v2.48.0-1)
- Tünet: az admin jelszó-módosítás SOSEM hatott
- Ok: a `changePassword` a `settings` táblába írt (`setSetting('admin_password')`), de az `admin-auth` az `admin_secrets`-ből olvas
- Fix: minden jelszó-művelet az `admin_secrets`-en át (write: `admin-set-password` EF, read/validate: `admin-auth`). Tanulság: írás és olvasás ugyanabból a forrásból.

### PostgREST compound szűrő + UTC dátum (v2.48.2, P1 önellenőrzés)
- Tünet: a per-rendelő checklist hibázott / minden rendelést hozott; a sütési log éjfél környékén téves napra esett
- Ok: `and(year.eq.X,...)` rossz szintaxis (helyes: implicit AND `year=eq.X&month=eq.Y`); `toISOString().slice(0,10)` UTC dátumot ad
- Fix: implicit AND szűrő; `_prodLocalDate()` helyi dátum a `production_logs.date`-hez (a napló-szűrő és a beszúrás formátuma egyezzen)

### Chrome data breach blokk a `credentials.store()`-on (v2.43.10-12)
- Tünet: Chrome figyelmeztetés "The password you just used was found in a data breach", Close gomb NEM ment
- Ok: a `admin` jelszó Have I Been Pwned-ban szerepel, Chrome ezért megtagadja a mentést
- Fix: `navigator.credentials.store()` hívás eltávolítása, KEREK saját localStorage marad

---

### PostgREST ~1000 sor / kérés (v2.54.1 audit)
- Tünet: az `auto-confirm-orders` EF egy `select()`-tel olvasta az ÖSSZES rendelést — 1000 sor fölött a többi sosem záródott le
- Fix: év/hónap-szűkítés + `.range()` lapozás stabil rendezéssel. **Tanulság**: EF-ben/nagy táblán soha ne „egy lekérés = minden”.

### Két párhuzamos folyamat szétcsúszása (v2.54.1 audit)
- Tünet: az új gyártás-flow „Nap lezárása" nem vont le készletet, nem állított fulfilled-et, önköltség 0 — a régi „Sütés elvégezve" igen
- Ok: az új flow saját kóddal épült, a régi logikát nem hívta
- Fix: KÖZÖS segédek (`addRecipeNeeds`, `fifoDeductNeeds`, `hasStockDeductionForDate`, `markDaysFulfilled`), mindkét belépési pont ezeket hívja; napi 1 'customer' log = dupla-levonás védelem

### Polling más leképezéssel, mint az első betöltés (v2.54.1 audit)
- Tünet: 30 mp után eltűnt a csomagméret/bruttó ár, 2000 tétel fölött csonka készlet
- Fix: egy `mapBatchRow` + `recomputeIngredientStock`, ugyanaz a lekérés (limit, rendezés)

### Állapot-mutáció megerősítés ELŐTT (v2.54.1 audit)
- Tünet: „Mégse" után újrakattintva az extra sütés alapanyaga duplán vonódott le
- Ok: a `window._lastProductionNeeds` objektumot a megerősítő ablak előtt módosította
- Fix: másolaton dolgozik. **Tanulság**: megerősítés előtt csak lokális másolatot építs.

### Titok a publikus repóban (2026-09-29)
- Egy GitHub PAT a `package.json` repository URL-jében volt (és a git-történetben marad) → eltávolítva, visszavonandó. **Tanulság**: publikus repóba soha semmilyen titok.

---

### Belépés a böngészőben (v2.55.0 C1 előtt)
- Tünet: a vevő-login előtt a teljes vevőlista (név, e-mail, telefon, kód) a böngészőbe töltődött; `vevo.html?preview=ID` jelszó nélkül beléptetett
- Ok: kliens-oldali azonosítás, nyilvános anon kulcs
- Fix: szerver-oldali belépés + aláírt token + szűkített adat-proxy; PIN/válasz külön RLS-zárt táblában, PBKDF2-vel. **Tanulság**: publikus kulcs mellett a böngésző csak azt kaphatja meg, amit bárki láthat.

---

### Csendben elnyelt második írás (v2.55.0 → v2.55.1)
- Tünet: a regisztráció „sikeres” volt, de a PIN/kérdések nem mentődtek („Még nincsenek biztonsági kérdéseid”)
- Ok: a client_auth tábla nem létezett (SQL nem futott), és a register a második írás hibáját nem ellenőrizte
- Fix: hiba esetén a vevő-sor törlése + hibaüzenet; DB-ellenőrző workflow. **Tanulság**: többlépéses írásnál minden lépés hibáját ellenőrizd, és ne jelezz sikert részleges mentésnél; SQL-futtatást ellenőrizz (db-check.yml), ne feltételezz.

---

## 4. DB takarítási történet

- **2026-06-01**: `ingredient_processing` DROP (deprecated v2.34.0 előtti rendszer, 0 kódhivatkozás)
- **2026-06-01**: `invitations` DROP (deprecated feature — "regisztráció token nélkül működik")
- `[DELETED]` prefix-szel megjelölt clients: tartjuk audit-céllal

### Realtime publikációban
`messages, orders, order_status, products, monthly_active_products, baking_calendar, recipes, recipe_ingredients, ingredients, ingredient_batches, processing_batches`

Új tábla hozzáadásánál mindig: `ALTER PUBLICATION supabase_realtime ADD TABLE <table>;`

### Üres, de létező táblák (kód várja)
```
ingredient_families:        (v2.35.0) id, name, common_unit, description
ingredient_milling_profile: (v2.34.0) id, ingredient_id, yield_ratio_typical, processing_loss_pct
processing_batches:         (v2.34.0) operation_type, recipe_id, processing_date, status
processing_inputs:          (v2.34.0) batch_id, ingredient_id, qty_g, source_batch_id
processing_outputs:         (v2.34.0) batch_id, ingredient_id, qty_g, target_batch_id
stock_corrections:          (ritka use case)
```
Ezek **léteznek de üresek** — a kód képes velük dolgozni, NE töröld őket.

---

## 5. Részletes ROADMAP

Prioritás: **M0/M1** (must-have) → **S2-S6** (új session) → **B1-B6** (backlog) → **L1-L8** (long-term)

### 🟡 M1 — Bevásárló lista folytatás

- **M1.1** Persistent shopping overrides — `shopping_overrides` tábla, page reload után megmaradnak, "💾 Mentés" gomb
- **M1.2** Beszállító-kiosztás wizard — gyors beállítás a 22 orphan alapanyaghoz egy modal-on
- **M1.3** History-alapú min/max gomb shopping view-ban (meglévő `calcAutoMinMax()`)
- **M1.4** Akció/promóció — `ingredient_promotions` tábla, "+20% boost" jelölés
- **M1.5** Multi-format export — CSV, PDF, WhatsApp deep-link, mailto

**Üzleti érték**: a bevásárlás gyors és teljes legyen — ne maradjon „gazdátlan" alapanyag, és a lista egy kattintással a beszállítóhoz továbbítható. Kevesebb manuális gépelés, kevesebb kifelejtett tétel.

> ✅ **M0 mértékegység — KÉSZ** (v2.49-2.52, `unit`/`alt_unit`/`alt_factor`).

### 🟢 S2 — Bevásárló lista v3 (EOQ + MOQ)

- **EOQ**: `EOQ = sqrt(2 * D * S / H)` képlet — az a rendelési méret, ami minimálja a rendelési (S) + tárolási (H) költséget adott kereslet (D) mellett
- **MOQ** beszállítónként (minimum rendelési mennyiség)
- **Multi-supplier**: új tábla `ingredient_supplier (priority, moq, lead_days, price_per_unit, last_purchase_date)`
- Beszerzési költség-kalkulátor (lej/kg rangsorolás)

**Üzleti érték**: nem *mit*, hanem *mennyit és kitől* optimálisan — kevesebb lekötött tőke a raktárban, kevesebb kifogyás, a legjobb forrás automatikus ajánlása.

### 🟢 S4 — Malom fermentáció state machine

- Folyamat: `pending` → `in_progress` → `completed` → `dried`
- Dashboard widget: "Folyamatban lévő fermentációk" (mi érik most, mikorra kész)
- Auto-learning yield refinement (a tényleges input→output arányból finomítja a hozamot)
- Recipe-specific yield: +66% nyersanyag bevásárló listán ha yield 60%

**Üzleti érték**: a saját malom/kovász-fermentáció követhetővé válik — tudod, mikor kész egy tétel és mennyi nyersanyag kell valójában (a hozam beépül a bevásárlásba). Stratégiailag fontos a saját malom miatt.

### 🟢 S5-S6 — Kísérleti sütés v2 (verziókezelés)

- `recipes.parent_recipe_id`, `recipes.status` (draft|experimental|active|archived)
- `recipe_feedback` tábla (sütésenkénti értékelés 1-5)
- Side-by-side recept diff
- Lineage map (fa-szerkezet)
- Promote workflow: experimental → active csak ≥3 sütés + ≥4 csillag átlag

**Üzleti érték**: rendszeres, adatolt receptfejlesztés — variánsokat próbálsz, értékeled, a nyertest élesíted, a történet (leszármazás) megmarad. A fejlesztés nem fejben zajlik.

### 🟢 Kiszállítás / Átvétel (a sütési logból)

**Állapot**: az alap KÉSZ — a gyártás Lezárás (Phase 4) már összeállítja a **per-rendelő checklistet** (ki mit rendelt a sütési napra, mennyi sült). Csak a cselekvés-réteg hiányzik.

**Amit hozzáad**: a napi listából **rendelőnkénti átadó-lista** összekészítve, **státusszal** (rendelt → sütött → **átadva/kiszállítva**). Elemei: átvétel vs kiszállítás jelölés; kiszállításnál útvonal-sorrend; „átadva" pipa rendelőnként; kapcsolat a **fizetési állapottal** (U4) — az átadás a természetes fizetési pont.

**Üzleti érték**: ez a **hiányzó utolsó láncszem**. A kör most `rendelés → gyártás → fulfilled (sütött)`-nél véget ér; a kiszállítás/átvétel zárná be `→ átadva → fizetve`-ig. Az alap megvan, ezért olcsó ráépíteni — **a legérettebb következő lépés**.

### 🟢 B1-B6 — Backlog

- **B1** Recept szezonalitás (`active_months INTEGER[]`)
- **B2** Recept trendelés dashboard
- **B3** Recept önköltség-trend figyelmeztetés (>10% növekedés → admin push)
- **B4** Reverse lookup "Mire kell ez az alapanyag?"
- **B5** Beszállító teljesítmény tracking
- **B6** Vevő önkiszolgáló profil — profil-szerkesztés, jelszó-cserénél email-megerősítés

### 🟢 Long-term (L)

- **L6** Playwright e2e tesztek
- **L7** i18n (Magyar + Román fordítás)
- **L8** Accessibility (WCAG 2.1 AA)

### Egyéb tervezett

| Feladat | Prioritás |
|---|---|
| U4 Fizetési állapot tracking (a Kiszállítással összeér) | Közepes |
| U3 Napi kapacitás limit | Közepes |
| DB reset demo-vevők (élesítés előtt) | ⏳ Felhasználói |
| Valódi e-mail értesítés (reg. kód) | Középtáv |

**✅ Kész (korábban roadmapen):** Hibrid auto-confirm cron 18:00 (v2.46) · Admin+vevő Web Push (v2.45-46) · SC3 admin.html→12 modul (M7) · Termék soft-delete (v2.36/38) · P1 sütési log (v2.47) · Modul-jelszó kezelő (v2.48) · M0 mértékegység (v2.49-52) · Gyártás napi flow (v2.53) · Admin-jogú vevő (v2.53) · Számla-operátor (v2.54, unpushed)

---

## 6. PWA + Mobil session részletes tanulságai (v2.42-2.44)

### Logo render fix
A `logo_teal_vert.png` (2017x2791) és `logo_white_horiz.png` (4864x1886) CSS-rendereléskor az alsó pixel-ek aliasing miatt levágódhatnak.

```css
display:block; margin:0 auto; padding-bottom:4px
```
Plus height-emelés: 80→84px (admin/receptura), 72→76px (vevő), 100→104px (index).

### Deploy concurrency (v2.45 óta JAVÍTVA)
Korábban a staging branch push **failure**-t adott a védett Pages environment-ben. A `deploy.yml` javítva: `branches:[main]` + `if: github.ref=='refs/heads/main' || workflow_dispatch` → a staging push már nem fail-el. A `/staging/` tartalom frissítéséhez viszont továbbra is dispatch kell staging push UTÁN:
```bash
curl -X POST -H "Authorization: token $TOKEN" \
  -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/komsacsongor/kerek-rendeles/actions/workflows/deploy.yml/dispatches" \
  -d '{"ref":"main"}'
```

A workflow_dispatch a main-en fut, DE az `actions/checkout@v4 ref:staging` a staging tartalmat is felteszi `/staging/` alá. **Tehát a staging URL frissül, csak közvetett módon.**

### Baking-list 🔴 Hiány vs ⚠️ — különálló helyzetek

A felhasználói tapasztalat alapján zavarkeltő:

| Jelzés | Forrás | Helyzet |
|---|---|---|
| 🔴 **Hiány** piros | `stockBadge` (admin-baking.js:68) | Van recept, de a raktárban kevesebb alapanyag van mint kell |
| ⚠️ narancs háromszög | `!hasIngredientRecipe(p.id)` (admin-baking.js:157, 326, 345) | NINCS recept feltöltve → nem lehet kiszámolni az igényt |

A kettő **EGYÜTT is megjelenhet** ha a recept létezik de üres.

**Jövőbeli feladat**: tooltip-magyarázat az ⚠️-ra, hogy a felhasználó tudja a különbséget.

### Vevő login UX: 3-mód recovery beépítve

A vevő login mező **3 értéket** fogad el (Supabase lookup a doLogin-ban):
1. Belépési kód (`KER-XXXX-XXXX`)
2. Email cím
3. Teljes név

A v2.44.1-ben hozzáadtunk egy `<details>` toggle-t: "🔑 Elfelejtetted a kódot?" — kinyitva részletes magyarázat. **NEM kell külön email-küldő recovery flow** (Edge Function + Resend), mert a 3 alternatíva már önmagában recovery.

A v2.44.2 hint-lookup feature (email + telefon → kitakart adatok) **felesleges volt** — visszavontuk v2.44.3-ban. Indok: ha a vevő tudja az email-jét, akkor azzal közvetlenül beléphet.

---

## 7. Session-specifikus csapdák (tanulságok más AI-knak)

### v2.39.2 session-compactation csapda
Új session-induláskor nem ellenőriztem a git history-t, és tervezetet írtam egy már megcsinált feature-re (alapanyag UX javítások). A kód már létezett, csak a deploy hiányzott. **Megelőzés**: első parancs `git log --oneline | head -20`, plus `grep -rn` a remélt új function-névre.

### v2.43.x 4-körös regex-bug
A `navigator.credentials.store` blokk eltávolításakor a regex pattern túl szigorú volt: véletlenül törölte a `kerekSaveRememberedPassword(pw)` hívást is. A check szerint "már létezik" — mert a függvény-definíció szövege azonos. **Megelőzés**: a check előtt távolítsd el a definíciókat regex-szel.

### v2.42.0 STAGING-FIRST megsértés
A mobil-feature kódolásánál a `git checkout staging` lépést kihagytam, ami `sidebar-overlay HTML-bug`-ot élesbe juttatott. **Megelőzés**: ELSŐ KÖTELEZŐ szabály mostantól `git checkout staging` minden new feature előtt.

### v2.45.0 Admin push — fenntartott client_id
A `push_subscriptions.client_id` NEM FK a `clients`-re → fenntartott ID (`'ADMIN'`) használható az admin-feliratkozáshoz, séma-változás nélkül. Trigger **vevő-oldalról** (sikeres `saveOrder` / regisztráció) a meglévő push-pipeline-on (60s throttle, hogy ne spammeljen). A broadcast-'all' nem éri el (az a `clients` táblából származtat). Az `sw.js` a `notification.data.type` alapján routol (`new_order`/`new_client` → admin.html).

### v2.46.0 Cron UTC/DST csapda
A GitHub Actions cron CSAK UTC-ben jár. Románia UTC+2/+3 → a helyi 18:00 határidő = 16:00 (téli) / 15:00 (nyári) UTC. A **`0 16 * * *`** (16:00 UTC) MINDIG a helyi 18:00 UTÁN fut, év közben végig. A függvény **idempotens** (csak a `deadline <= now` rendeléseket zárja), ezért a pontos óra kevésbé kritikus.

### deploy.yml — github-pages environment protection (v2.45)
A staging branch push **failure**-t adott (hibás e-mail), mert a `github-pages` environment védelmi szabálya csak `main`-ről enged deploy-t — a staging push mégis elindította a workflow-t → elutasítás. **Fix**: staging eltávolítása a push-triggerből (`branches:[ main ]`) + `if: github.ref=='refs/heads/main' || workflow_dispatch` guard. A `/staging/` tartalom továbbra is a main-en futó `workflow_dispatch`-csel frissül.

### v2.44.2 scope-szűkítés tévedés
Próbáltam `scope: ./vevo`-ra szűkíteni a vevő manifest-et — a Chrome strict spec-validáció miatt INVALID lett. **Tanulság**: scope-szűkítés CSAK directory-szegmensre (slash-szel végződő) működik, részfájl-prefix NEM elég.

### 2026-09-25 Push-engedély elavulás webes session-ben (proxy)  🔴
- **Tünet**: `git push` a `kerek-rendeles`-re → **403 a CCR proxynál** („not in this session's authorized repository set"), MÉG a régi működő PAT-tal is.
- **Ok**: a **Claude Code on the web** környezetben a GitHub-hitelesítés egy proxyn megy, ami **session-önként** engedélyez repót. A **Claude GitHub App 2026-09-24-i telepítése** (a tudástár-összekapcsolási kísérletkor) átállította a hitelesítési hátteret PAT-ról App-alapúra; a **korábbi (2026-09-05 óta futó) session push-engedélye elavult**.
- **Diagnózis lépések (reprodukció)**: `curl "$HTTPS_PROXY/__agentproxy/status"`; `GIT_TRACE=1 GIT_CURL_VERBOSE=1 git push` → a 403 a `git-receive-pack` info/refs kérésnél, a proxytól (issuer „CCR Upstream Proxy CA"), a GitHub el sem éri. Fetch/olvasás megy (publikus repo, névtelen). A history-ban a régi push PAT-tal, URL-be ágyazva ment (`https://ghp_…@github.com/…`).
- **Amit NEM old meg**: token-visszaállítás (a valódi PAT-tal is 403 — a proxy repo szerint tilt); GitHub App átállítás (már „All repositories", read+write — a GitHub oldal rendben); sandbox-beli trükk (a `github.com` a proxyn megy, nem kerülhető meg).
- **Fix**: friss, a repóra engedélyezett Claude Code on the web task (az új App-engedéllyel indul), VAGY a commitot bundle-ből pushold a saját gépedről. A félbeszakadt v2.54.0-ra: `KEREK_ATADAS.md`.
- **Tanulság**: ha egy futó webes session-ben menet közben települ/átáll a GitHub App, a session push-engedélye elavulhat. A token soha nem a megoldás a proxy-repo-tiltásra; a `KEREK_SKILL.md` §4/§10 token-push recept csak engedélyezett session-ben érvényes.

---

## 8. Brand assets referencia

```
Font elsődleges:   Fraunces (fejlécek, serif, italic)
Font másodlagos:   Kodchasan (UI elemek)
Teal dark:         #064C48  (--teal-dark)
Gold:              #EFB036  (--gold)
Teal:              #129990  (--teal)
Logo:              pöttyös mintázat + KEREK felirat (egyben PNG, NE írd ki külön szövegként!)
PWA Vevő ikon:     icon-192.png / icon-512.png (teal pöttyök)
PWA Admin ikon:    icon-admin-192.png / icon-admin-512.png (gold pöttyök)
```

---

## 9. 2026-09 session-ök részletei (v2.53–v2.54)

### Gyártás 4-fázisú napi flow (v2.53.117-133)
- Új modul `js/receptura-gyartas.js` — a lapos fülsáv helyett **hangsúlyos számozott stepper** (a folyamat a főszereplő), Üzemi/PC nézet-váltó, KEREK-arculat (Fraunces/Kodchasan, teal/arany).
- **Fázis 1 „Mit sütök ma?"**: nap-választó chipek + app-stílusú hónap-nav (nem dropdown); rendelt (fix) + extra stepper + „= total"; keresős/kategória-szűrős plusz-termék; nyersanyag-ellenőrzés MINDIG látszik; recept nélküli termék blokkolja a továbblépést, de megerősítéssel feloldható.
- **Fázis 2 „Előkészítés"**: levain termékenkénti bontás (őskovász/liszt/víz + visszaadagolás `calcRefill`); batch-beállítás sütő-fotó kártyákkal, kapacitás-sáv + valós költség (kW × idő × áram), batch-on-batch; kiadagolás-checklist két füllel (Raktárból totál / Termékenként).
- **Fázis 3 „Sütés"**: batch-összegző kártyák → „Sütés indítása" → vezetett lépések (recept folyamat + időzítő + haladás-sáv) → „batch kész"; kinyitható recept-kártyák a beállított mennyiségre skálázva.
- **Fázis 4 „Lezárás"**: teljesítés + vevőnév-megfeleltetés + felesleg DARABONKÉNTI allokálása (eladás/belső/marketing/**selejt**) összeg-ellenőrzéssel → `production_logs` a sütési napra, batch-adattal. Selejt a statisztikában.
- Transzparencia: a fő recept-lista CSAK komplett recepteket mutat; a hiányos/recept nélküli termékek külön szekcióban (⚠️), kattintva kiegészítésre nyílnak.

### Admin-jogú vevő (v2.53.134-136)
- `clients.is_admin` (SQL már lefuttatva PROD+STAGING). Az admin-jogú vevő a **18:00 rendelési zárás alól kivétel** — bármikor rendelhet, a rendszer fogadja. Több admin lehet; admin UI-ban 👑 jog-kapcsoló + badge.
- **Bug-fix tanulság**: az `is_admin` kimaradt a vevő `clients`-leképezéséből (`{id,name,email,phone}`) → pótolva; és a **mobil nézetnek külön `isLocked`-ja volt** admin-bypass nélkül → a vevő mobilt használ, ezért MINDKÉT nézetben (pivot + mobil) kell a bypass.

### Számla-operátor (v2.54.0) — lásd §2 döntés + KEREK_ATADAS.md
Meglévő infra újrahasznosítva: FIFO `ingredient_batches` (bevétel+fogyasztás batch_id-vel), `suppliers` + ANAF CUI-lekérdezés, AI multi-provider (`aiParseRecipe` minta) + `_matchIngredientByName`. Új: `receptura-invoice.js`, pdf.js (helyi), `bnr-rates` EF, SQL (invoice_number/currency/fx_rate). **UNPUSHED** (push-blokk, §7). Groq gpt-oss csak szöveg → szkennelt/fotóhoz vision modell kell.

---

## 📎 Frissítés

Ez a fájl akkor frissítendő, ha:
- Új **általánosítható minta** (pattern) merül fel — pl. új badge-számolási logika, új PWA-architektúra
- Új **decision rationale** ami nem trivializálható egy mondatba
- Új **anti-pattern megtörtént esete** ami megismétlődhet más session-ben

**NEM** frissítendő, ha:
- Csak egy konkrét feature implementáció
- Csak egy egyszeri bug-fix narratíva
- A git commit message már elég részletes

A versenytárs-források:
- **`KEREK_ATADAS.md`**: félbeszakadt állapot / átadás — ELŐBB ezt
- **`KEREK_SKILL.md`**: kötelező olvasmány minden session-induláskor
- **`KEREK_HISTORY.md`** (ez a fájl): opcionális, csak szükség esetén
- `git log --oneline`: a teljes, autoritatív történet
