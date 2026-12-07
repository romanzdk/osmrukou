# Osm rukou

Web [osmrukou.cz](https://osmrukou.cz): praktické zaučení, výběr a nastavení AI nástrojů a automatizací pro OSVČ a malé firmy.

Statický web bez build kroku (HTML + CSS + malý `mail.js`), hostovaný na GitHub Pages s vlastní doménou (`CNAME`).

## Lokálně

```sh
python3 -m http.server 8000
```

## Zásady

- Žádné cizí fonty ani cookies. Jediný cizí skript je měření Cloudflare Web Analytics (bez cookies) a je povolený v CSP každé stránky. Písmo Plus Jakarta Sans je v `fonts/` (OFL).
- E-mail je v `mail.js` rozdělený, aby ho nesbíraly roboty. Tlačítka mají třídu `js-mail` a `data-subject`.
- Zdroj návštěvy: odkaz s `?z=<zdroj>` (malá písmena, číslice, pomlčka, max 30 znaků, např. `?z=fb`) přidá do předmětu e-mailu `(z: <zdroj>)`. Nic se neukládá do prohlížeče.
- Ceny na webu zatím nejsou.
- Návrh webu a rozhodnutí: [docs/navrh.md](docs/navrh.md).
