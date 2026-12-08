# Osm rukou

Web [osmrukou.cz](https://osmrukou.cz): praktické zaučení, výběr a nastavení AI nástrojů a automatizací pro OSVČ a malé firmy.

Statický web bez build kroku (HTML + CSS + malý `mail.js`), hostovaný na GitHub Pages s vlastní doménou (`CNAME`).

## Lokálně

```sh
python3 -m http.server 8000
```

Pak otevřete <http://localhost:8000>.

## Kontrola

Automatické testy ani CI tu nejsou. Po změně projděte ručně:

- `/`, `/ochrana-udaju.html` a `/404.html` se načtou bez chyby v konzoli prohlížeče,
- menu, paleta, tlačítka s e-mailem a odkazy fungují,
- v hlavičce každé stránky zůstává CSP a měřicí skript Cloudflare.

## Nasazení

GitHub Pages staví přímo z větve `main` (kořen repozitáře) a publikuje na
<https://osmrukou.cz> podle `CNAME`. Stačí sloučit PR do `main`, build obvykle
doběhne do minuty; stav je v nastavení Pages.

## Licence

Kód a obsah webu jsou proprietární, všechna práva vyhrazena (© Roman Zydyk).
Písmo Plus Jakarta Sans v `fonts/` je pod SIL Open Font License 1.1
(`fonts/OFL.txt`); logo, favicon a `og.png` jsou vlastní grafika. Měřicí skript
Cloudflare Web Analytics je služba Cloudflare, ne součást repozitáře.

## Zásady

- Žádné cizí fonty ani cookies. Jediný cizí skript je měření Cloudflare Web Analytics (bez cookies) a je povolený v CSP každé stránky. Písmo Plus Jakarta Sans je v `fonts/` (OFL).
- E-mail je v `mail.js` rozdělený, aby ho nesbíraly roboty. Tlačítka mají třídu `js-mail` a `data-subject`.
- Zdroj návštěvy: odkaz s `?z=<zdroj>` (malá písmena, číslice, pomlčka, max 30 znaků, např. `?z=fb`) přidá do předmětu e-mailu `(z: <zdroj>)`. Nic se neukládá do prohlížeče.
- Ceny na webu zatím nejsou.
- Návrh webu a rozhodnutí: [docs/navrh.md](docs/navrh.md).
