# Osm rukou

Web [osmrukou.cz](https://osmrukou.cz): praktické zaučení, výběr a nastavení AI nástrojů a automatizací pro OSVČ a malé firmy.

Statický web v HTML, CSS a JavaScriptu, hostovaný na GitHub Pages s vlastní doménou (`CNAME`). GitHub Pages při nasazení zpracuje šablonu `404.html` přes Jekyll.

## Lokálně

```sh
python3 -m http.server 8000
```

Na <http://localhost:8000> funguje úvodní stránka a `/ochrana-udaju.html`. Stránku 404 ověřte po nasazení na neexistující adrese. Python server nezpracuje odkazy v šabloně Jekyll a pro neexistující adresu vrací vlastní stránku 404.

## Kontrola

Automatické testy ani CI tu nejsou. Po změně projděte ručně:

- `/` a `/ochrana-udaju.html` se načtou bez chyby v konzoli prohlížeče,
- po nasazení vrátí neexistující adresa stav 404, načte styl a nabídne funkční odkaz na úvod,
- menu, paleta, tlačítka s e-mailem a odkazy fungují,
- ukázky ze zakázek jdou na počítači přepínat myší i šipkami a na telefonu posouvat prstem,
- na telefonu jdou rozbalit služby i další možnosti,
- v hlavičce každé stránky zůstává CSP a měřicí skript Cloudflare.

## Nasazení

GitHub Pages staví přímo z větve `main` (kořen repozitáře) a publikuje na
<https://osmrukou.cz> podle `CNAME`. Stačí sloučit PR do `main`; samotný build
typicky trvá zhruba 30–90 sekund (plus případná fronta před startem). Úspěšné
nasazení konkrétního commitu ověříte v *Settings → Pages* nebo přes
`gh api 'repos/romanzdk/osmrukou/pages/builds?per_page=1'` (`status: "built"`
a shoda pole `commit` s `HEAD` na `main`).

## Licence

Kód a obsah webu jsou proprietární, všechna práva vyhrazena (© Roman Žydyk).
Písmo Plus Jakarta Sans v `fonts/` je pod SIL Open Font License 1.1
(`fonts/OFL.txt`); logo, favicon a `og.png` jsou vlastní grafika. Měřicí skript
Cloudflare Web Analytics je služba Cloudflare, ne součást repozitáře.

## Zásady

- Žádné cizí fonty ani cookies. Jediný cizí skript je měření Cloudflare Web Analytics (bez cookies) a je povolený v CSP každé stránky. Písmo Plus Jakarta Sans je v `fonts/` (OFL).
- E-mail je v HTML čitelný, aby ho našli i AI agenti a lidé bez JavaScriptu. Poptávková tlačítka mají třídu `js-mail` a `data-subject`.
- Zdroj návštěvy: `mail.js` převede `?z=<zdroj>` na malá písmena. Pokud má výsledek 1 až 30 znaků tvořených písmeny `a–z`, číslicemi nebo pomlčkami, přidá do předmětu zprávy z tlačítka `(z: <zdroj>)`, například `(z: fb)`. Přímý odkaz na e-mail předmět nemá. Skript zdroj v prohlížeči neukládá.
- Na webu je jen počáteční cena (jeden úkol od 2 000 Kč), ne celý ceník. Při změně ceny upravte viditelný text, popis stránky, FAQ i strukturovaná data v `index.html`.
- Telefon (do 640 px) má zkrácenou verzi ze stejného HTML: `.velky` se na něm skryje, `.mobil` se ukáže jen na něm. `telefon.js` tam sbaluje části s `data-sbalit` a rozbalí v nich další možnosti. Při změně textu zkontrolujte obě znění.
- Návrh webu a rozhodnutí: [docs/navrh.md](docs/navrh.md).
