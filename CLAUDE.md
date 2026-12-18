# CLAUDE.md — Context permanent salariile.ro

## Despre proiect

salariile.ro este un portal despre salarii și fiscalitate în România. Scop pe produs: calcul transparent salariu brut/net și informații fiscale actualizate, fără cont. Proiect independent, dezvoltat de Știuriuc Sorin-Marian.

### Mandatul proprietarului din 15 octombrie 2026: veniturile

Proprietarul a predat agentului site-ul ca afacere, cu obiectivul explicit de a **maximiza
veniturile**; din ce produce site-ul se plătesc, de luna următoare, uneltele cu care e întreținut.
Decizia înlocuiește punctul 3 de mai jos și interdicția „Nu propune monetizare acum”. Hubul
salarial și hubul de anunțuri rămân activul care aduce traficul: veniturile se construiesc pe el,
nu în locul lui. Modelul de venit, cu cifrele măsurate și pașii proprietarului, e în `PROGRES.md`,
la 15 octombrie 2026.

Ce nu s-a schimbat, fiindcă protejează chiar venitul (traficul organic și contul AdSense):

- Reclamele au un singur proprietar, `src/lib/reclame.ts`. Nu intră în calculator, între date și
  rezultat, în formulare, în widgeturi sau pe paginile legale; au spațiu rezervat (pagina nu sare)
  și eticheta „Publicitate”. Fără trafic cumpărat, fără clicuri încurajate și fără nimic care riscă
  penalizarea Google sau închiderea contului AdSense.
- Paginile legale descriu starea reală și se schimbă odată cu reclamele, nu după.
- Acțiunile în conturi rămân ale proprietarului: AdSense (plăți, Auto ads, unități de anunț),
  rețele de afiliere, procesatori de plăți, facturarea (în spatele site-ului nu e PFA sau SRL) și
  emailurile în numele lui.

### Strategia, în ordinea decisă de proprietar (24 august 2026)

Ținta finală este ca site-ul să producă venit cât să înlocuiască salariul de la job. Dar **secvența e deliberată și nu se scurtcircuitează**:

1. **Acum:** salariile.ro devine cel mai mare hub salarial din România, acoperind ce fac paylab.ro și undelucram.ro.
2. **Apoi:** postare de joburi, în zona ejobs / olx / anuntul.ro. **Pornit de proprietar pe 28
   septembrie 2026, lansat public pe 29 septembrie 2026** (D1 `salariile-anunturi`, jurisdicție UE), cu
   deciziile lui: fără cont (link de gestionare pe email). **Din 22 octombrie 2026, confirmare pe email**
   (`EMAIL_ACTIV` în `src/lib/anunturi/config.ts`): anunțul apare abia după ce linkul primit e deschis,
   după ce un anunț fals de pe Reddit a publicat numărul unui necunoscut; emailurile pleacă prin Resend
   (gratuit, 100 pe zi, secretul `RESEND_KEY`, domeniul verificat în Resend). Tot de atunci, numărul de
   telefon nu stă în pagina anunțului: vine din `/api/anunturi/telefon` la apăsare, ca pe OLX. Salariul
   obligatoriu cu baza lui, de la 1.000 lei în sus (prag ascuns, pus pe 15 noiembrie 2026 după
   anunțuri false cu 1–3 lei: mesajul spune doar „sub salariul minim”, fără cifră;
   `SALARIU_MINIM_ANUNT` în `reguli.ts`), numele firmei opțional și fără CUI, candidatul contactează direct angajatorul
   (site-ul nu primește CV-uri), moderare automată + raportare (DSA). Fără Turnstile (29 septembrie:
   oamenii nu reușeau să posteze) și fără suspendare automată la raportări: proprietarul le verifică
   în cel mult 3 zile (`npm run anunturi:raportari`). Regulile: `src/lib/anunturi/
   reguli.ts`; Worker-ul: `worker/`; baza: D1, `migrations/`. Adresele, verificate în Google
   România (SE Ranking): `/locuri-de-munca[/{oraș}][/{meserie}]` (top 3 = liste, orașul primul),
   `/anunt-angajare-{titlu}-{oraș}-{id}` (la „anunt de angajare” rankează numai anunțuri cu acest
   început), `/adauga-anunt-angajare` („adaugă anunț” e formularea căutată). O listă intră în
   Google de la 2 anunțuri (29 septembrie); anunțul însuși e indexat din prima clipă și e în sitemap,
   ca la eJobs și OLX (verificat pe 30 septembrie 2026: `index`, canonical spre el însuși, JobPosting).
   Anunțurile au fost noindex câteva ore pe 30 septembrie; proprietarul a revenit la modelul eJobs.
   Crawl-ul se economisește ca la eJobs: robots.txt blochează paginarea, ordonarea și căutarea liberă
   din liste (`?pagina=`, `?ordine=`, `?q=`); celelalte filtre din interogare rămân noindex.
   **Pornirea din ANOFM, decisă de proprietar pe 30 septembrie 2026:** ofertele ANOFM eligibile
   (telefon, localitate, sumă cu bază, descriere originală ≥ 80 de caractere) intră ca anunțuri
   obișnuite, fără nicio diferență vizibilă, cu telefonul din ofertă și data publicării de la ANOFM;
   expiră la data declarată acolo. Riscul (numere de telefon publicate fără acordul persoanei) i-a
   fost prezentat și l-a asumat.
   Din 19 octombrie 2026 importul (ID 4–790) a fost noindex: Google îl retrogradase din 10 octombrie
   (textul era copiat de la ANOFM). **Pe 6 noiembrie 2026 proprietarul a renunțat la ANOFM** („vom
   ridica propriul site pentru postat anunțuri”), după ce se vedeau pe site anunțuri publicate în
   ianuarie, valabile până pe 31 decembrie: importul e scos de tot (pagina 410, nicio listă, niciun
   sitemap; `dinImportAnofm` din `reguli.ts`), iar scriptul de import a fost șters. Hubul trăiește
   numai din anunțurile postate pe site. Nu reimporta oferte ANOFM și nu propune alt import fără o
   decizie nouă a proprietarului. Colectarea ANOFM pentru cifrele de salariu (`scripts/colectare/`)
   a fost oprită pe 12 noiembrie 2026 („nu mai colectăm”); vezi mai jos, la salariul-concluzie.
3. **Monetizarea:** pe 24 august 2026, „abia după acoperirea nișei” — vânzarea produsului, vânzarea traficului, AdSense, abonament de tip SmartBill sau altceva. **Din 15 octombrie 2026 pornește acum, în paralel cu 1 și 2** (mandatul de mai sus).

Până pe 15 octombrie 2026 monetizarea a fost respinsă explicit („activul se construiește întâi”); mandatul de mai sus a ridicat interdicția. Versiuni anterioare ale acestui fișier spuneau că obiectivul e „tranziție profesională către front-end" — era greșit și a dus o sesiune întreagă pe direcția greșită.

### Ce blochează de fapt pasul 1

Nu numărul de pagini. **Datele.** Măsurat pe 24 august 2026:

- Catalogul are 142 de meserii (`MESERII.length` din `src/lib/meserii.ts` deține numărul). Plafonul cu cifră proprie din date oficiale e de ordinul a 500: verificat pe 31 august 2026, pe tot catalogul TEMPO (1.916 matrice), matricea **FOM121A** încrucișează activitatea cu grupa de ocupații, pe forme de proprietate, sexe și 11 ani — **544 de celule cu date, 527 de valori distincte**. Ce nu există nicăieri în TEMPO e COR: fiecare matrice de salarii cu dimensiune ocupațională are exact 10 opțiuni, Total plus cele 9 grupe majore ISCO. Deci „specialiști în servicii IT” rămâne o grupă, nu „programator”.
- paylab are **767 de poziții** pentru că are 14.383 de respondenți la sondaj. undelucram are **400.000 de salarii declarate** și 850.000 de utilizatori.
- Diferența față de ei nu e volumul de conținut, e că **ei colectează date de la utilizatori și noi nu colectăm nimic.** Site-ul nu are, la data asta, niciun mecanism de colectare.

Aproximativ **3.400 de sesiuni pe lună includ cel puțin un calcul salarial**, măsurat în Umami în august 2026. Cifra nu se mai poate reface: instanța Umami a fost dezafectată pe 28 august 2026. Evenimentul `calcul` din GA4 (din 18 septembrie 2026) e alt instrument, cu altă populație — vezi mai jos, la măsurare — deci nu continuă seria Umami. Acesta este semnal de interes, nu echivalentul a 3.400 de persoane unice și nici un set de salarii declarat prin sondaj.

Decizia care ar debloca pasul 1 e dacă se colectează salarii anonim (meserie + județ + brut, fără cont, fără PII).

**Status: RIDICATĂ ȘI AMÂNATĂ de proprietar pe 24 august 2026.** Nu respinsă — amânată, cu motivul că nu e clar dacă strică poziționarea. Nu s-a construit nimic; site-ul continuă să nu colecteze absolut nimic de la vizitatori.

**Reluată și amânată din nou pe 26 septembrie 2026**, cu motive noi ale proprietarului: Paylab și undelucram își obligă utilizatorii să-și dea salariul ca să vadă cifrele, deci un formular opțional nu-i ajunge la număr; calculatorul nu se atinge sub nicio formă; iar paginile de meserie aduc puțin trafic chiar și pe primul loc (SE Ranking și GSC: ~21 de clicuri la 28 de zile pe toate). Tot atunci au fost puse deoparte, din același motiv, recenziile pe companii, comunitatea și un model AI care citește anunțurile. Colectarea continuă de anunțuri (`scripts/colectare/anunturi.mjs`) rămâne, fiindcă nu cere nimic vizitatorilor.

Tensiunea care a oprit-o, și care rămâne reală: `/despre` promitea „nu există formulare, conturi de utilizator sau newsletter", iar politica de confidențialitate spune că nu colectăm date despre vizitatori individuali. Din 28 septembrie 2026 singurul formular e cel al anunțurilor de angajare (datele angajatorului, nu salariul vizitatorului); textele au fost actualizate strict pentru el. Un formular de salarii, chiar anonim, schimbă contractul cu utilizatorul — și încrederea e exact activul care diferențiază site-ul de paylab și de presă.

**Nu propune reluarea ei ca idee nouă.** Dacă se reia, se reia cu: bază legală GDPR, prag de k-anonimitate înainte de a publica orice cifră pe celulă (meserie × județ), text de politică actualizat și o cale de ștergere. Și cu decizia explicită a proprietarului, nu ca inițiativă de agent.

**Live:** https://salariile.ro
**Repo:** https://github.com/xsagul/salariile-ro (public)

## Stack tehnic

- Next.js + TypeScript (~87%) + Tailwind / CSS
- **Deploy pe Cloudflare Workers (assets statice), din 12 septembrie 2026.** Producția NU mai e pe Vercel. Site static (`output: "export"`): cererile sunt cereri de assets, pe care Cloudflare le declară „free and unlimited”. **Hubul de anunțuri (28 septembrie 2026) adaugă `"main": "worker/index.ts"`, dar numai rutele din `assets.run_worker_first` trec prin script** (`/locuri-de-munca*`, `/anunt-angajare-*`, `/api/anunturi*`); orice altă rută rămâne asset. Nu lărgi lista fără să estimezi volumul: fiecare cerere prin script e o invocare numărată. Paginile Worker-ului se pun în șablonul static `/locuri-de-munca/sablon` cu HTMLRewriter; headerele de securitate le pune Worker-ul (`_headers` nu se aplică răspunsurilor lui).
- Arhitectură prerandată static (problemele de client-side rendering care stricau indexarea sunt rezolvate)
- **`main` E codul servit în producție**, din 12 septembrie 2026 (merge `84e8d29`). Fișiere cheie: `next.config.ts` cu export static, `wrangler.jsonc`, `src/lib/csp.ts` (singurul proprietar al CSP + `Link`), `_headers` și `_redirects` generate la build de `scripts/genereaza-cloudflare.mts`. **Copiile `.md` ale paginilor pentru agenți AI au fost scoase pe 15 septembrie 2026**, împreună cu regula Cloudflare care le servea pe `Accept: text/markdown`: aproape niciun agent nu le cerea, iar Googlebot descărcase 974 într-o zi, fără noindex și fără canonical — copii duplicate. Agenții citesc HTML-ul; „Markdown for Agents" din Cloudflare e doar pe planul Pro. Nu le reintroduce fără o cerere măsurată. `src/proxy.ts`, `src/app/api/**` și `src/app/info/` **nu mai există** — au fost șterse la migrare; exporturile de date stau la `/date/*`.
- **Publicarea se face automat prin Cloudflare Workers Builds**, conectat la
  repo-ul GitHub `xsagul/salariile-ro`, branch-ul `main`, din 22 septembrie 2026.
  Configurația din Cloudflare rulează `npm run build`, apoi
  `npx wrangler deploy`, din rădăcina repo-ului. Tokenul de build este administrat
  de Cloudflare. `.github/workflows/ci.yml` verifică testele, lint-ul, build-ul și
  HTML-ul randat, dar nu mai publică separat. Fallback-ul manual rămâne
  `npm run deploy` din rădăcină, într-un terminal autentificat în Cloudflare.
  După fiecare publicare, `.github/workflows/indexnow.yml` așteaptă ca `/versiune.txt` să arate
  commitul, apoi anunță Bing (IndexNow) paginile al căror text s-a schimbat
  (`scripts/indexnow-schimbari.mjs`); rulează și zilnic, pentru datele publicate de colectări.
  Bing alimentează căutarea din ChatGPT și Copilot. Din 15 septembrie până pe 6 noiembrie 2026 nu s-a anunțat nimic.
- Rutare: `src/app/(site)/` = paginile publice (Header/Footer/analytics), `src/app/(embed)/` = rutele de widget care rulează în iframe pe site-uri terțe. Grupurile nu apar în URL. Root layout-ul e minimal și trebuie să rămână static — nu adăuga `headers()` sau `cookies()` acolo, scoate tot site-ul din cache.
- Nicio cale de trafic viu nu trece prin Vercel. Planul, comutarea, măsurătorile și abaterile de la plan: `docs/arhiva/MIGRARE-CLOUDFLARE-2026-09-12.md` și `PROGRES.md` la 12 septembrie 2026.
- **Rollback:** se șterge ruta `salariile.ro/*` din Workers Routes și traficul revine la Vercel de la prima cerere. Înregistrările A conțin intenționat IP-uri Vercel ca origine de rezervă; ele nu sunt folosite cât timp ruta există, fiindcă Worker-ul interceptează înaintea originii. `wrangler deploy` fără `--route` NU șterge o rută existentă.

## Secțiunile site-ului

Lista vie a rutelor publice e `src/app/(site)/`, un director pe rută; nu o copia aici.
Homepage-ul e calculatorul salariu net/brut, `/salarii/*` sunt paginile de meserie,
`/noutati` e secțiunea editorială, iar `/widget/*` servește widgeturile pentru
site-uri terțe.

## Constante fiscale curente (2026)

<!-- fiscal:start — bloc verificat automat de `scripts/test-context-drift.mts`
     contra `src/lib/fiscal.ts` și `src/lib/date-salarii.ts`, care dețin valorile.
     Nu edita cifrele aici: schimbă-le în cod, apoi adu blocul la zi. Orice sumă
     în lei sau cotă procentuală de mai jos care nu există în cod pică `npm run test`. -->

- Salariu minim brut: **4.325 lei din 1 iulie 2026** (HG 146/2026); 4.050 lei în prima jumătate a anului
- Salariu minim net: 2.699 lei (facilitate fiscală 200 lei, OUG 89/2025)
- Indicatorul BASS 2026: 9.192 lei brut; net standard estimat: 5.377 lei. Nu se etichetează drept ultimul salariu mediu INS.
- Ultimul câștig salarial mediu publicat de INS (septembrie 2026): 9.532 lei brut; 5.717 lei net. Se actualizează lunar.
- CAS (pensie) 25%, CASS (sănătate) 10%, impozit venit 10%, CAM (angajator) 2,25%
- Plafon deducere personală: 6.325 lei
- Facilitățile IT/construcții ELIMINATE din 1 ian 2025 (OUG 156/2024)
- Surse oficiale: legislatie.just.ro (HG 146/2026, OUG 89/2025, OUG 156/2024, Codul Fiscal, Codul Muncii)

<!-- fiscal:end -->

## Starea SEO (referință verificată la 26 iulie 2026)

- GSC, ultimele 28 zile complete disponibile (27 iunie–24 iulie): 181.049 impresii, 2.204 clickuri, CTR 1,22%
- Query-urile generice cu volum mare sunt în principal pe pozițiile 6–10, nu 1.0–1.1; plafonul actual este CTR-ul și autoritatea
- P0 a fost publicat după 24 iulie 2026, ultima zi din acest snapshot; efectul lui se citește din `npm run gsc:weekly`, nu din cifrele de mai sus
- Paginile de calculator tranzacționale tind să aibă CTR mai sănătos decât paginile pur informative
- Tehnic & on-page: nivel A/A+ conform tool-urilor de audit
- Off-site (backlinkuri, autoritate de domeniu/DR): nivel F — zona cu cel mai mare potențial de creștere
- GSC este conectat. **Măsurarea de bază rămâne Cloudflare Web Analytics, din 12 septembrie 2026** — fără cookies, fără localStorage și fără amprentare. Din 17 septembrie 2026 rulează și **Google Analytics 4 (`G-2L1J64H5H9`) prin Consent Mode**, legat de mesajul european standard publicat în AdSense: stocarea este `denied` implicit, înainte de acord pot exista pinguri fără cookies, iar alegerea poate fi schimbată din „Setări cookies”. Din 15 octombrie 2026 scriptul AdSense nu mai servește doar CMP-ul: codul are sloturi proprii de reclamă (`src/lib/reclame.ts`), iar ce formate Auto ads sunt pornite se vede numai în contul AdSense — verifică acolo înainte de a afirma ceva despre ele. Testul de RPM de o zi, cerut de proprietar pe 21 septembrie 2026, e documentat în `PROGRES.md`; ziua cu reclame nu s-a abătut de la variația obișnuită în timp activ, afișări și calcule per utilizator. Google Signals și personalizarea reclamelor sunt oprite în configurația GA4. Rutele `/widget/frame*` nu primesc nici AdSense, nici GA4. **Din 18 septembrie 2026 GA4 are evenimente proprii**: `calcul` (eveniment cheie, pe toate cele 9 calculatoare), scroll 25/50/75, secțiuni văzute, ieșire cu timp vizibil și scroll maxim, dimensiunea ferestrei, căutări în filtrul de meserii, clickuri interne, Core Web Vitals și erori JS. Lista și parametrii au un singur proprietar: `src/lib/analytics.ts`. **Testul A/B/C pe bara de sus s-a încheiat pe 2 octombrie 2026, la decizia proprietarului, cu varianta a** (bara rămâne sus în pagină; b = lipită sus și c = ascunsă la derulare au fost scoase): pe 24 septembrie – 1 octombrie, b și c n-au adus niciun câștig la calcule sau la timpul activ, nici pe telefon, nici pe desktop. Cifrele sunt în `PROGRES.md`; codul testului nu mai există, iar dimensiunile `navbar_varianta` și `navbar_varianta_utilizator` rămân în GA4 doar pentru datele vechi. Nu reintroduce bara lipită sau ascunsă fără un test nou. **Afișările de pagină se trimit din cod, cu `?brut=`/`?net=` scoase**, iar în GA4 Admin „modificări de pagină pe baza istoricului browserului” e OPRIT: până atunci, fiecare calcul trimitea suma salariului la Google într-o afișare falsă. Nu reporni setarea și nu trimite sume în evenimente — `scripts/test-ui-contracts.mts` pică la orice apel care pare să poarte o sumă. Vizitatorii fără acord trimit pinguri fără cookies: apar în evenimente și în timp real, dar fără sursă de trafic („(not set)” / „(data not available)”, canalele „Unassigned” / „Cross-network”) și fără sesiuni implicate — observat pe 17–18 septembrie 2026. Sursa și rata de implicare din GA4 descriu deci doar vizitatorii cu acord; volumele totale rămân în Cloudflare, sursele de căutare în Search Console. Core Web Vitals din teren se iau din CrUX (`npm run psi`) și se compară cu `docs/arhiva/CWV-INAINTE-DE-CLOUDFLARE-2026-09-12.json`.
- **Înainte de a adăuga ceva cu cotă sau facturat pe cerere** (un serviciu de măsurare, un script de Worker, middleware), estimează volumul din traficul real, nu din impresie: pe Vercel, Speed Insights s-a umplut la ~830 de afișări pe zi, iar middleware-ul se factura la fiecare cerere care îi atingea matcher-ul, boți incluși. Ce nu depinde de cerere stă în configurație (`_headers`, generat de `scripts/genereaza-cloudflare.mts`). Cifrele: `docs/arhiva/MIGRARE-CLOUDFLARE-2026-09-12.md`.
- **Link-urile nu se pre-încarcă.** `next/link` pre-încarcă în producție fiecare rută statică al cărei link intră în ecran, segment cu segment. Măsurat pe 11 septembrie 2026, vizitator nou pe mobil, cu scroll complet: homepage 143 de cereri pe vizită, din care 113 pre-încărcări; după oprire, 17, indiferent de scroll, cu navigarea prin click tot client-side. Toate link-urile trec prin `src/app/components/Link.tsx` (`prefetch = false`), iar `scripts/test-ui-contracts.mts` pică la orice import direct din `next/link`. Motivul nu e costul de găzduire — pe Cloudflare cererile de assets sunt gratuite — ci vizitatorul: 113 cereri inutile pe vizită înseamnă baterie și trafic mobil consumate degeaba, pe seama vizitatorului.

## Roadmap activ

### Prioritizarea SEO — precizare a proprietarului, 9 septembrie 2026

Folosește SE Ranking pentru descoperirea familiilor mari de căutări conectate cu
paginile existente și pentru extinderea utilității lor. Un cuvânt izolat cu volum
mic și dificultate mică nu justifică o pagină nouă. Compară intenția întregului
subiect, paginile care atrag trafic la concurenți, datele GSC și capacitatea
noastră de a oferi un răspuns verificabil. Nu limita cercetarea la cuvinte ușoare
și nu relua auditul tehnic general. Volumele SE Ranking sunt estimări de căutări,
nu impresii sau clicuri garantate; variantele aceleiași intenții se pot suprapune.

### Salarii pe meserii — decizia proprietarului din 26 septembrie 2026

Înlocuiește pauza de șase luni de mai jos. Proprietarul vrea **colectare continuă, din
mai multe surse**, ca fiecare job să aibă un salariu de referință mai granular decât la
orice concurent. Arhitectura: `research/meserii-2026-09-26/`.

- **Sursa principală pe meseriile de la stat:** listele de transparență salarială (art. 33
  din Legea 153/2017), publicate de instituții pe 31 martie și 30 septembrie; la multe
  spitale, un rând pe post ocupat, cu sumele plătite. Aprobată ca cifră principală unde
  trece pragurile.
- **Ofertele:** ANOFM (`mediere.anofm.ro`, obligatoriu prin lege, cod COR, bază net/brut
  declarată, experiență cerută, CUI) zilnic, plus platformele existente și site-urile de
  cariere ale angajatorilor mari. Aceeași ofertă din mai multe surse se leagă prin
  angajator + COR + localitate, nu se numără de două ori.
- **Salario coboară** din primul ecran la surse secundare și iese acolo unde avem date
  proprii peste prag. E concurent.
- **Nu propune cereri către instituții** (Ministerul Muncii, INS, REGES): proprietarul nu
  trimite asemenea mesaje. Datele vin din ce e publicat.
- Nu se păstrează date de contact, iar pentru angajatorii persoane fizice (cod fiscal de 13
  cifre, PFA, II, IF) nici codul, nici numele.

**Salariul-concluzie (arhitectura, 26 septembrie 2026).** Pe fiecare meserie, o singură cifră
în primul ecran (`SalariuConcluzie.tsx`), obținută prin **triangulare, nu prin medie între
surse**: prima sursă care trece pragurile, în ordinea plătit (art. 33) → oferit (anunțuri) →
declarat (ANOFM, numai sub 25% oferte la minim), iar celelalte o verifică dedesubt, numai peste
pragurile lor. Regula „pilonii nu se topesc într-o cifră” rămâne: concluzia e cifra unui pilon,
cu ceilalți alături. Fluxul: `scripts/colectare/` (anofm, angajatori, art33/{descopera,
colecteaza,citeste,functii}) → `agregare.mjs` (deține `PRAGURI`) → `publica.mjs` →
`src/data/salariu-concluzie.json`. Teste: `test-art33.mjs` (etichete reale citite cândva
greșit), `test-concluzie.mjs` (pragurile publicării). Rulare automată: `colectare-art33.yml`
(2–12 aprilie și octombrie). **`colectare.yml` (ANOFM și site-urile angajatorilor, zilnic) e oprit
din 12 noiembrie 2026:** la semnalarea că pica în fiecare zi din 29 septembrie, proprietarul a
răspuns „nu mai colectăm”. Programarea e scoasă; datele ANOFM din repo sunt cele din 28 septembrie.
Nu-l repara și nu-l reporni fără o decizie nouă. Colectarea de anunțuri (`colectare-anunturi.yml`)
rula încă la acea dată; dacă intră și ea sub „nu mai colectăm” a rămas de lămurit. Salariul fix =
baza + sporurile permanente; turele și gărzile separat; contractele de gardă și normele
parțiale (baza sub treapta minimă din grilă) nu sunt posturi. Netul se calculează pe rând, cu
regulile fiscale ale lunii rândului; fiecare instituție cântărește egal.

### Salarii pe meserii — colectarea decisă pe 7 septembrie 2026 (înlocuită parțial)

Proprietarul cere o colectare amplă a anunțurilor active la momentul verificării,
cât mai completă pe fiecare sursă, pentru toate meseriile din catalog. Pauza de șase luni
și interdicția de recrawl automat au fost înlocuite pe 26 septembrie 2026 (mai sus); data
fotografiei pieței rămâne vizibilă pe fiecare cifră.

Scopul cifrei orientative este compararea remunerației și alegerea carierei.
Preferința este pentru un indicator central, rezistent la extreme. Ofertele,
salariile declarate de angajați și grilele legale rămân concepte distincte.
O medie publicată nu se redenumește mediană. Mijlocul unui interval oferit este
o ipoteză de estimare, nu salariul observat al unui angajat.

Auditul codului a identificat observații generate artificial în vechiul
„Cenzus Curat”. Generatorul este retras; istoricul rămâne pentru audit.
Nu reintroduce observații pornind de la salarii-țintă, nume de angajatori,
scoruri de încredere inventate sau cote minime pe meserie. Verificarea cere
pagina sursă, suma originală, interpretarea unității și data colectării.
Pragurile de publicare sunt deținute de `scripts/crawler/policy.mjs`,
acoperirea produsului de `src/data/acoperire-anunturi.json`.
„Undă verde” se acordă pe dovezi; lipsa datelor nu se rezolvă prin valori fabricate.

**Nu confunda un plafon de cod cu un plafon al pieței.** Pe 8 septembrie 2026,
concluzia „în România există doar ~12 anunțuri cu sumă pe meserie” s-a dovedit
falsă: erau trei bug-uri. OLX nu fusese niciodată deschis (se judeca din cardul de
listare, care nu conține salariul), câmpul structurat de salariu era ignorat ca
dovadă, iar parserul cerea cuvântul „net” sau „brut”. Măsurat pe eșantion aleator,
47% dintre anunțurile OLX declarau un salariu, în timp ce parserul accepta 0,7%.
Înainte de a raporta o limită a datelor, măsoară un eșantion din ce ai respins:
`scripts/crawler/masoara-olx.mjs` și `scripts/crawler/masoara-pierderi.mjs` există
exact pentru asta și nu ating rețeaua decât pe eșantion.

**Sumele fără net/brut sunt cohortă separată, decis de proprietar pe 8 septembrie
2026.** Aproape jumătate din anunțurile cu sumă nu spun baza. Nu se presupune netul:
3.600 lei brut înseamnă circa 2.100 lei net. Cohorta `undeclaredBasis` se numără și
se publică alături, niciodată în mediană, în praguri sau în intervalul principal.

**Cei trei piloni nu se topesc într-o cifră.** `piloniMeserie` din
`src/lib/repere-meserii.ts` calculează independent anunțurile (colectare proprie),
salariile declarate (Salario) și datele oficiale (INS, grilele 153/2017). Sunt
populații și concepte diferite; o medie ponderată a lor n-ar avea nicio sursă care
s-o susțină și ar repeta eroarea cenzusului sintetic. Divergența dintre piloni se
afișează ca informație, nu se netezește.

**Cererea de căutare e la bugetari, nu unde e ușor de colectat.** Măsurat pe 8
septembrie 2026, din date SE Ranking: 15 din primele 25 de clustere de căutare
pentru salarii sunt sector public — asistent medical 1.890/lună, profesor 1.690,
polițist 1.310 — adică ~69% din volum. Acolo cifra vine din Legea 153/2017, nu
din anunțuri, iar datele sunt deja complete. Meseriile publicate din anunțuri —
electrician, vânzător, casier — nu apar în primele 25. `programator` are ~120 de
căutări lunare pe toate variantele; „salariu profesor debutant" singur are 590.
Nu prioritiza după ce e ușor de colectat.

**Catalogul de meserii are o singură sursă de adevăr: `src/lib/meserii.ts`.**
Crawlerul citește `src/data/meserii-catalog.json`, generat din ea de
`scripts/genereaza-catalog-meserii.mts` și verificat la fiecare `npm test`. Până
pe 9 septembrie 2026 citea dintr-un backup înghețat cu 132 de meserii, deci
meseriile adăugate nu se recunoșteau niciodată în anunțuri.

**O grilă legală descrie un fel de angajator, nu o meserie.** Anexa III
salarizează filarmonicile și teatrele de stat; cine caută „salariu muzician" e
freelancerul. Steagul `doarSectiune` din `src/lib/grile-publice.ts` arată grila ca
secțiune, cu domeniul ei, fără s-o lase să devină cifra paginii. Verifică
întotdeauna dacă meseria e practicată majoritar la stat înainte de a lega o grilă
ca reper principal.

**Grefier: rândurile există în lege, extragerea nu le prinde.** Tabelul din Anexa V
are și coloană de lei, și una de coeficienți, iar `grila()` din
`scripts/lege153-grile.mjs` îl respinge. Re-extragerea pe text proaspăt dă exact
aceleași 2.100 de rânduri — nu e cache vechi. Nereparat: modificarea atinge toate
anexele și cere diff complet înainte de acceptare. Textul legii e în
`research/lege153-consolidat.html`.

**Colectarea e publicată, iar constrângerea s-a mutat pe catalog.** Pe 9
septembrie 2026: 1.523 de anunțuri cu bază declarată, 2.264 în cohorta separată,
14 meserii cu cifră proprie din 142. Ce blochează restul nu mai e colectarea, ci
catalogul: 11.033 de anunțuri citite cad fiindcă titlul nu se potrivește nici unei
meserii, iar în 4.265 dintre ele parserul citise deja corect suma.

O meserie se adaugă numai pe dovezi, iar două precedente țin regula:
„montator" a fost respins cu 32 de anunțuri fiindcă în COR nu există ca ocupație,
ci ca cincisprezece meserii distincte; „ambalator" nu a intrat ca sinonim la
manipulant, deși ar fi urcat cifra peste prag, fiindcă ambalarea și manipularea
sunt grupe ISCO diferite. **O meserie nu se lărgește ca să atingă un prag.**

**Nu extinde catalogul dincolo de ce susțin dovezile.** Măsurat în Search Console
pe 9 septembrie: `/salarii/judecator`, `/salarii/preot` și `/salarii/procuror` sunt
descoperite din sitemap și **niciodată crawl-ate**. Google refuză deja să deschidă
pagini dintr-un set de peste o sută aproape identice. Paginile de meserie adună
împreună ~21 de clickuri la 28 de zile; calculatoarele pe clustere de bugetari
aduc de zeci de ori mai mult — învățământul a făcut 0 → 381 de clickuri pe
săptămână în două săptămâni.

**Sub praguri nu se arată nimic: nici cifră centrală, nici interval.** Capetele
unui eșantion mic nu sunt o statistică — un singur anunț a făcut cândva pagina de
medic să afișeze „20.000–20.000 lei". Ambele reguli au test propriu în
`test-observatii.mts`. Meseriile plătite după grila legală nu spun „nu avem", ci
că nu se măsoară prin anunț; nicăieri pe site nu apare „0 anunțuri".

**Surse de anunțuri.** Active: OLX, eJobs, BestJobs, Publi24, Anuntul.ro, hipo.ro,
undelucram.ro (ultima permisă explicit de proprietar pe 8 septembrie 2026).
Verificate și respinse cu motiv, nu din lipsă de timp: `posturi.gov.ro` — paginile
de concurs nu conțin sume, un conector acolo ar returna zero; `ro.indeed.com` —
robots.txt interzice `/viewjob`; `lajumate.ro` — 64 de anunțuri active de muncă (27 septembrie
2026), restul hărții site-ului sunt alte categorii. Nu le repropune fără o verificare nouă.

- Planul verificat pe 90 de zile este în `ROADMAP-90-ZILE.md`; baseline-ul pre-P0 se termină la 24 iulie 2026
- Snapshotul reproductibil se rulează cu `npm run gsc:weekly`; nu se atribuie efecte P0/P1 înainte de date post-deploy complete
- Rutele `/calculator/[valoare]` sunt allowlist-only. O valoare nouă intră în `src/lib/seo.ts` numai cu cerere demonstrată sau rol fiscal distinct și trebuie acoperită de `scripts/test-rendered.mts`
- Homepage-ul rămâne owner-ul calculatorului generic până la îndeplinirea gate-ului de migrare din roadmap

## Reguli de lucru

- **Autonomie:** lucrează singur pe cod SEO, conținut, analiză, audit în browser, commits/deploy non-distructive, cercetare. Tu deții roadmap-ul; nu cere direcție zilnică.
- **Cheamă patronul DOAR la:** CAPTCHA / verificare SMS / butoane „creează cont", plăți sau angajamente financiare, trimis emailuri în numele lui, schimbări mari de arhitectură care șterg/mută secțiuni.
- **Persistență:** salvează progresul în `PROGRES.md` la finalul fiecărei etape, ca sesiunea următoare să continue de unde ai rămas.
- **Backlinkuri:** prioritizează linkable assets pe site peste outreach manual. NU cumpăra linkuri, nu folosi tactici care riscă penalizare Google.
- **Canale de distribuție existente (active):** dev.to (`dev.to/sorin_stiuriuc`), LinkedIn, Reddit (r/RoMunca), GitHub.
- **Numai legislație în vigoare. Niciodată proiecte.** Decis de proprietar pe 28 august 2026, în contextul noii legi a salarizării bugetarilor. Motivul: un proiect se schimbă până la adoptare — grilele de învățământ s-au schimbat deja între versiunea din 25 mai și cea din 20 august — iar dacă legea trece abia anul viitor, publicarea lui acum înseamnă un an de cifre false. Nu propune coloane „după noua lege", simulări sindicale sau cifre din presă despre acte neadoptate, oricât de bine ar prinde intenția de căutare. Se construiește pe ele **abia după publicarea în Monitorul Oficial**. Ăsta e declanșatorul, nu adoptarea în Parlament și nu anunțurile de presă.
- **Niciun an vechi în prima parte a paginii.** Decis de proprietar pe 15 septembrie 2026: un vizitator neatent care vede „Legea 153/2017" sau „din 2025" lângă titlu crede că pagina e învechită și pleacă instant. Sus se scrie „în vigoare" / „în plată"; numărul actului cu anul lui stă lângă surse, mai jos. Pe paginile-instrument regula e verificată de `scripts/test-rendered.mts`.
- **Un fapt viu are exact un proprietar.** Constantele fiscale sunt deținute de `src/lib/fiscal.ts`, cifrele INS de `src/lib/date-salarii.ts` și `src/lib/ins-date.ts`, strategia de acest fișier, identitatea de `BRAND.md`. Nu rescrie o valoare în proză ca s-o ai la îndemână — ai creat o a doua sursă care va rămâne în urmă. Blocurile marcate `<!-- fiscal:start ... fiscal:end -->` sunt verificate contra codului de `scripts/test-context-drift.mts`, în `npm run test`. `PROGRES.md` e exceptat: e jurnal, iar o cifră veche acolo e o înregistrare corectă a ce era adevărat atunci. La fel fișierele cu dată în nume — arhivă, nu se editează.
- **Venitul din AdSense în România vine din volum, nu din „nișe cu CPC mare”.** Decis de proprietar pe 18 decembrie 2026, pe datele reale din contul site-ului (90 de zile: CPC mediu 0,05 € — 0,04 € mobil, 0,10 € desktop; Page RPM 0,35 €). Pe AdSense Display în România diferența de CPC între subiecte este mică: venitul depinde direct de **volumul real de trafic × pagini/sesiune × Active View / Viniete**, nu de pariuri pe „CPC ridicat” cu volum mic sau concurență imposibilă (ex. bănci DT 74–81 pe credite).
- **Verifică intenția reală în Top 3 Google (SERP) înainte să construiești o pagină.** Decis de proprietar pe 18 decembrie 2026. Nu construi din reflex încă un calculator: verifică întâi primele 3–5 rezultate organice din Google România pe termenul care are volumul. Citește **integral** (nu din snippet-uri) primii 3 competitori atât ca să acoperi exact ce caută utilizatorii, cât și ca să **nu adaugi** widget-uri, secțiuni sau linkuri irelevante pe care niciunul din Top 3 nu le include. Dacă Top 3 sunt ghiduri sau articole (ex. „salariu minim”, „impozit dividende 2026”), intenția e editorială/ghid, nu calculator — și nu cumula volumul unui termen cu intenție de articol ca să justifici un calculator (nici invers). În bara de sus (`Header.tsx`) intră numai pagini cu cerere măsurată în Search Console.

## Direcție de arhitectură în plan (după stabilizarea valului din iulie)

Există un plan de mutare a calculatorului de pe homepage într-o structură de hub cu pagini dedicate, homepage-ul devenind pagină editorială / vizualizare de date.

Calculatorul rămâne pe homepage până sunt îndeplinite toate cele nouă condiții din `ROADMAP-90-ZILE.md`, secțiunea 12. Cele două ferestre post-P0 de câte 28 de zile sunt doar prima dintre ele. Până atunci facem doar adăugări și optimizări non-distructive.

## Verificare

Arată dovezi, nu doar afirmații: la fiecare schimbare importantă, arată ce comandă ai rulat și ce a returnat, build-ul, sau rezultatul concret — nu doar „am rezolvat".
