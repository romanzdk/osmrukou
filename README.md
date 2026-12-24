# Osm rukou

Web [osmrukou.cz](https://osmrukou.cz): praktické zaučení, výběr a nastavení AI nástrojů a automatizací pro OSVČ a malé firmy.

Statický web s kontaktním formulářem přes Cloudflare Worker. HTML, CSS a JavaScript jsou hostované na GitHub Pages s vlastní doménou (`CNAME`). GitHub Pages při nasazení zpracuje šablonu `404.html` přes Jekyll.

## Lokálně

```sh
python3 -m http.server 8000
```

Na <http://localhost:8000> funguje úvodní stránka a `/ochrana-udaju.html`. Stránku 404 ověřte po nasazení na neexistující adrese. Python server nezpracuje odkazy v šabloně Jekyll a pro neexistující adresu vrací vlastní stránku 404.

## Kontrola

Z kořene spusťte `node --test _worker/form.test.mjs` (Node 22+). Test používá náhradní poštovní službu. Po změně projděte ručně:

- `/` a `/ochrana-udaju.html` se načtou bez chyby v konzoli prohlížeče,
- po nasazení vrátí neexistující adresa stav 404, načte styl a nabídne funkční odkaz na úvod,
- menu, paleta, tlačítka s e-mailem a odkazy fungují,
- ukázky ze zakázek jdou na počítači přepínat myší i šipkami a na telefonu posouvat prstem,
- na telefonu jdou rozbalit služby i další možnosti,
- na `/poptavky.html` lze přehrát video a rozepsat dotaz. S náhradním serverem ověřte, že při chybě text zůstane a až po HTTP 204 se otevře `/dekujeme.html`,
- v hlavičce každé stránky zůstává CSP a měřicí skript Cloudflare.

## Nasazení

GitHub Pages staví přímo z větve `main` (kořen repozitáře) a publikuje na
<https://osmrukou.cz> podle `CNAME`. Stačí sloučit PR do `main`; samotný build
typicky trvá zhruba 30–90 sekund (plus případná fronta před startem). Úspěšné
nasazení konkrétního commitu ověříte v *Settings → Pages* nebo přes
`gh api 'repos/romanzdk/osmrukou/pages/builds?per_page=1'` (`status: "built"`
a shoda pole `commit` s `HEAD` na `main`).

## Stránky služeb

Rozcestník `#sluzby-rozcestnik` směřuje na šest samostatných stránek. Každá používá stejný název pro HTML, video MP4, náhled WebP a hodnotu `data-service` na formuláři. Pro doporučení od partnerů existuje také samostatná stránka `partneri.html` (`data-service="partneri"`, bez videa). Stránka `checklist.html` (`data-service="checklist"`) je k tisku na jednu A4 a k přeposlání, bez sběru e-mailů. Při rozšíření doplňte také mapu služeb ve Workeru, sitemapu a seznam v testu. Worker se musí nasadit dříve než formuláře s novými identifikátory.

Spusťte `uv run _tests/sluzby.py` z kořene projektu. Jednu šířku zkontroluje `uv run _tests/sluzby.py 390`, takže šířky můžou běžet souběžně. Test otevře místní soubory v Brave nebo Chromium při šířkách 320, 390 a 1280 px. Síťové požadavky nahrazuje lokálními odpověďmi, včetně odeslání dotazu. Vyžaduje nainstalovaný Brave nebo Chromium pro Playwright.

## Kontaktní formulář

`poptavky.js` předává e-mail, zprávu, označení služby a volitelný zdroj `?z=` přímo Workeru na `osmrukou-kontakt.romanzdk.workers.dev/poptavka`. Příjemce určuje nasazení, nikdy požadavek návštěvníka. Jde o stejný ověřený cíl jako u přeposílání pro chci@osmrukou.cz. Poptávky v Gmailu hledejte také podle předmětu „Osm rukou – formulář“. Není-li dostupný JavaScript, zůstává přímý e-mail. Stejný formulář je i v kontaktu na úvodu, tam bez označení služby. Po odeslání se otevře `/dekujeme.html` (noindex, mimo sitemapu). Její zobrazení v Cloudflare Web Analytics ukazují počet odeslaných dotazů.

GitHub Pages složku `_worker` nepublikuje. Po změně serveru nejprve spusťte testy a nasaďte Worker přes přihlášený Wrangler 4.171.1 nebo novější. Ověřenou adresu poskytněte na standardním vstupu generátoru, například z lokální proměnné prostředí. Výstup Wrangleru obsahuje cíl, nesdílejte jej.

```sh
printf '%s' "$OSMRUKOU_TO" | node _worker/config.mjs
wrangler deploy --dry-run --config .wrangler/form.json
wrangler deploy --config .wrangler/form.json
```

Webové kopie videí pocházejí z `vystup/osmrukou-tiktok/` v repozitáři propagace. Původní `cekajici-poptavky.mp4` je zde jako `poptavky.mp4`. Náhledy WebP vycházejí z první scény každého videa.

## Licence

Kód a obsah webu jsou proprietární, všechna práva vyhrazena (© Roman Žydyk).
Písmo Plus Jakarta Sans v `fonts/` je pod SIL Open Font License 1.1
(`fonts/OFL.txt`); logo, favicon a `og.png` jsou vlastní grafika. Měřicí skript
Cloudflare Web Analytics je služba Cloudflare, ne součást repozitáře.

## Zásady

- Žádné cizí fonty ani cookies. Jediný cizí skript je měření Cloudflare Web Analytics (bez cookies) a je povolený v CSP každé stránky. Písmo Plus Jakarta Sans je v `fonts/` (OFL).
- E-mail je v HTML čitelný, aby ho našli i AI agenti a lidé bez JavaScriptu. Poptávková tlačítka na úvodu vedou na formulář `#kontakt`. Odkaz s předvyplněným předmětem má třídu `js-mail` a `data-subject`.
- Zdroj návštěvy: `mail.js` převede `?z=<zdroj>` na malá písmena. Pokud má výsledek 1 až 30 znaků tvořených písmeny `a–z`, číslicemi nebo pomlčkami, přidá do předmětu zprávy z tlačítka `(z: <zdroj>)`, například `(z: fb)`. Odkaz v patičce předmět nemá. Skript zdroj v prohlížeči neukládá.
- Na webu je jen počáteční cena (jeden úkol od 2 000 Kč), ne celý ceník. Při změně ceny upravte viditelný text, popis stránky, FAQ i strukturovaná data v `index.html`.
- Telefon (do 640 px) má zkrácenou verzi ze stejného HTML: `.velky` se na něm skryje, `.mobil` se ukáže jen na něm. `telefon.js` tam sbaluje části s `data-sbalit` a rozbalí v nich další možnosti. Při změně textu zkontrolujte obě znění.
- Návrh webu a rozhodnutí: [docs/navrh.md](docs/navrh.md).
