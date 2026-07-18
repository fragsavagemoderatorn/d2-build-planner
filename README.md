# D2 Build Planner – návod na nasadenie (krok po kroku)

Toto je funkčný základ aplikácie podobnej buildstation.app pre The Division 2:
- prehliadanie itemov (zbrane, výstroj, gear sety, brand sety, core/red/blue atribúty),
- editor buildu (`/build`),
- uloženie buildu a zdieľanie cez verejný link (`/b/nahodny-kod`).

Databáza obsahuje zatiaľ **štartovaciu sadu dát** (pár zbraní, jeden kompletný gear
set, pár brand-set kusov, kompletný zoznam core/red/blue atribútov) – nie
kompletnú databázu všetkých itemov z hry. Dôvod a ako to rozšíriť je vysvetlené
na konci tohto súboru v časti "Rozšírenie databázy itemov".

Nepotrebuješ vedieť kódovať – nižšie je presný postup, čo kliknúť a kam čo
skopírovať. Bude to trvať približne 20–30 minút.

---

## Čo budeš potrebovať

3 bezplatné účty:
1. **GitHub** – https://github.com/signup (uloží kód)
2. **Supabase** – https://supabase.com (databáza, free tier)
3. **Vercel** – https://vercel.com (hosting, free tier)

Odporúčam založiť všetky tri pod rovnakou emailovou adresou, uľahčí to
prepájanie (najmä Vercel sa dá založiť priamo prihlásením cez GitHub účet).

---

## Krok 1 – Nahraj kód na GitHub

1. Choď na https://github.com a založ si účet (ak ho ešte nemáš).
2. Klikni vpravo hore na **+** → **New repository**.
3. Názov repozitára napr. `d2-build-planner`, nastav ho ako **Private** alebo
   **Public** (jedno aj druhé bude fungovať s Vercelom), tlačidlo **Create
   repository**.
4. Na ďalšej obrazovke uvidíš možnosť **"uploading an existing file"** –
   klikni na ňu.
5. Z priečinka, ktorý ti odovzdám (celý obsah `d2-build-planner`), pretiahni
   **všetky súbory a priečinky** do okna prehliadača (drag & drop).
   - Ak GitHub ponúkne nahrávanie len súborov (nie priečinkov) v tvojom
     prehliadači, najjednoduchšie je nainštalovať si **GitHub Desktop**
     (https://desktop.github.com) – tam vytvoríš repozitár, skopíruješ doň
     súbory z priečinka a klikneš "Publish repository". Toto je najspoľahlivejšia
     cesta, ak nekóduješ.
6. Klikni **Commit changes**.

Výsledok: na GitHube máš repozitár so všetkými súbormi projektu.

---

## Krok 2 – Založ Supabase projekt (databáza)

1. Choď na https://supabase.com → **Start your project** → prihlás sa
   (najjednoduchšie cez GitHub).
2. **New project**:
   - Name: `d2-build-planner`
   - Database Password: vygeneruj a **ulož si ho** niekam bezpečne (nebudeš
     ho síce priamo potrebovať, ale pre istotu).
   - Region: vyber najbližší (napr. Frankfurt/EU Central pre Slovensko).
   - Plán: **Free**.
3. Počkaj cca minútu, kým sa projekt vytvorí.
4. V ľavom menu klikni na **SQL Editor** → **New query**.
5. Otvor u seba súbor `supabase/schema.sql`, skopíruj **celý obsah**, vlož ho
   do editora a klikni **Run**. (Vytvorí to tabuľky.)
6. Znova **New query**, tentokrát skopíruj celý obsah `supabase/seed.sql`,
   vlož a **Run**. (Naplní to štartovacie dáta.)
7. V ľavom menu choď na **Project Settings** (ozubené koliesko) → **API**.
   Odtiaľ budeš potrebovať 3 hodnoty pre ďalší krok:
   - **Project URL** (napr. `https://xxxxx.supabase.co`)
   - **anon public** kľúč
   - **service_role** kľúč (držať v tajnosti, nikdy nikomu neposielaj ani ho
     nedávaj na GitHub)

---

## Krok 3 – Nasaď na Vercel

1. Choď na https://vercel.com → **Sign Up** → zvoľ **Continue with GitHub** a
   autorizuj prístup.
2. Na dashboarde klikni **Add New...** → **Project**.
3. Nájdi svoj repozitár `d2-build-planner` a klikni **Import**.
4. Vercel automaticky rozpozná, že ide o Next.js projekt – nič meniť netreba
   vo "Build settings".
5. Rozbaľ **Environment Variables** a pridaj presne tieto tri (názov =
   hodnota zo Supabase Project Settings → API):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | tvoje Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | tvoj anon public kľúč |
   | `SUPABASE_SERVICE_ROLE_KEY` | tvoj service_role kľúč |

6. Klikni **Deploy**. Počkaj 1–2 minúty.
7. Po dokončení dostaneš verejnú adresu typu
   `https://d2-build-planner-tvojucet.vercel.app` – to je tvoja hotová appka.

Od tohto momentu: kedykoľvek nahráš zmenu na GitHub (napr. cez GitHub
Desktop), Vercel appku automaticky znova nasadí.

---

## Krok 4 (voliteľné) – Lokálne spustenie na počítači

Toto nie je nutné pre fungovanie appky (tá beží na Vercel), ale hodí sa, ak
neskôr budeš chcieť niečo meniť s pomocou Claude Code:

1. Nainštaluj **Node.js** (https://nodejs.org, LTS verzia).
2. V priečinku projektu skopíruj `.env.local.example` → premenuj na
   `.env.local` a vyplň rovnaké 3 hodnoty ako v kroku 3.
3. V termináli v priečinku projektu:
   ```
   npm install
   npm run dev
   ```
4. Otvor http://localhost:3000

---

## Ako appka funguje

- **/** – zoznam itemov z databázy (Supabase tabuľka `items`).
- **/build** – editor buildu: vyberáš zbrane a výstroj do jednotlivých
  slotov, ku každému kusu vieš priradiť core (biely) atribút a red/blue
  atribúty s hodnotami. Tlačidlo "Uložiť a zdieľať" pošle build na server
  (`/api/builds`), ten mu vygeneruje náhodný krátky kód a uloží ho do
  tabuľky `builds`.
- **/b/kod** – verejná, komukoľvek prístupná stránka s prehľadom uloženého
  buildu – toto je link, ktorý zdieľaš ďalej (napr. na Discorde).

Databázové zabezpečenie (Row Level Security) je nastavené tak, že:
- itemy/atribúty/sety vie čítať ktokoľvek, ale meniť ich vie iba niekto so
  service_role kľúčom (čiže ty, cez SQL Editor v Supabase),
- buildy vie ktokoľvek vytvoriť a čítať (preto funguje zdieľanie verejným
  linkom), ale nikto ich nevie cez appku upraviť ani zmazať – to chráni
  zdieľané buildy pred vandalizmom. Ak chceš neskôr pridať možnosť
  editovania/mazania vlastných buildov (napr. cez `edit_token`, ktorý sa už
  ukladá do databázy), toto je ďalší logický krok rozšírenia.

---

## Rozšírenie databázy itemov

Aktuálna `seed.sql` obsahuje len ukážkovú sadu, aby appka fungovala hneď od
začiatku. Repozitár `faildruid/division-2-db` (https://github.com/faildruid/division-2-db)
skutočne existuje a obsahuje kompletnejšiu databázu itemov, ale je to Django
(Python) projekt s dátami v internom formáte (priečinok `seed/`), nie hotové
JSON/CSV na priame stiahnutie – navyše GitHub blokuje automatizované
prehliadanie priečinkov, takže som nevedel dáta z neho priamo teraz stiahnuť
a skonvertovať.

Odporúčaný postup na doplnenie kompletnej databázy (toto vie za teba urobiť
Claude Code alebo ja v ďalšej konverzácii, keď budem mať prístup k
naklonovanému repozitáru):

1. Naklonovať `faildruid/division-2-db` lokálne.
2. Preskúmať formát dát v `seed/` (pravdepodobne Django fixtures / YAML).
3. Napísať krátky prevodný skript, ktorý z nich vygeneruje riadky vo formáte
   tabuliek `items`, `attributes`, `brand_sets`, `gear_sets` presne podľa
   `supabase/schema.sql`.
4. Výsledné `INSERT` príkazy spustiť v Supabase SQL Editore (rovnako ako
   `seed.sql`).

Alternatívne (rýchlejšie, ale ručná práca): dáta vieš dopĺňať aj priamo cez
Supabase **Table Editor** (grafické rozhranie, tabuľky ako v Exceli) – vieš
tam pridávať riadky do `items`, `attributes` atď. bez SQL.

---

## Zhrnutie nákladov

- GitHub: zadarmo (public aj private repo).
- Supabase Free tier: zadarmo, stačí na tento typ appky (limit je cca 500MB
  databázy a 50k mesačných aktívnych API požiadaviek, čo je pre buildera s
  prehľadom viac než dosť).
- Vercel Free (Hobby) tier: zadarmo pre osobné/nekomerčné projekty.

Ak appka časom výrazne narastie v návštevnosti, oba free tiery majú jasne
definované limity zobrazené v dashboardoch – uvidíš to zavčasu predtým, než
by ťa niečo prekvapilo.
