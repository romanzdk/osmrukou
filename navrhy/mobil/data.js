// Zkrácené texty z dnešního webu. Žádná nová fakta.
const DEMOS = [
  {id:'posta', ico:'mail', kratce:'Pošta', trapi:'Plná schránka', titul:'Roztříděná pošta',
   pred:['Prosím o nacenění koupelny','Faktura č. 2026041','Reklamace dodávky'],
   po:[['Poptávky','Prosím o nacenění koupelny'],['Faktury','Faktura č. 2026041'],['Reklamace','Reklamace dodávky']],
   ai:'AI každý e-mail přečte a zařadí podle obsahu, ne podle odesílatele.'},
  {id:'prilohy', ico:'doc', kratce:'Přílohy a lhůty', trapi:'Přílohy ztracené v poště', titul:'Přílohy na Disku, lhůty v kalendáři',
   pred:['faktura.pdf','smlouva_final2.pdf'],
   po:[['Faktury','2026-03 Elektro Dvořák.pdf'],['Smlouvy','2026-03 Pronájem dílny.pdf'],['19. 3.','Splatnost faktury'],['30. 6.','Konec výpovědní lhůty']],
   ai:'AI přílohu přečte, pojmenuje, uloží do správné složky a termín zapíše do kalendáře.'},
  {id:'slozky', ico:'folder', kratce:'Složky', trapi:'Nepořádek ve složkách', titul:'Jasné názvy bez duplicit',
   pred:['scan_0042.pdf','scan_0042 (1).pdf','IMG_4821.jpg'],
   po:[['PDF','2026-03 Smlouva o dílo Novák'],['JPG','Koupelna Říčany – rozvody vody'],['Pryč','scan_0042 (1).pdf']],
   ai:'AI soubory otevře, pojmenuje podle obsahu a vyřadí duplicity.', cislo:'70 tisíc', cislopop:'souborů uklizeno u klienta (asi)'},
  {id:'asistent', ico:'bell', kratce:'Termíny', trapi:'Hlídání termínů v hlavě', titul:'Asistent, který se ozve sám',
   pred:['Schůzka v 10:00?','Splatnost faktury?','Kdo čeká na odpověď?'],
   po:[['10:00','Schůzka s panem Králem'],['Zítra','Splatná faktura Elektro Dvořák'],['Čeká','Poptávka koupelny bez odpovědi']],
   ai:'AI sleduje poštu a kalendář a upozorní vás dřív, než se zeptáte.'},
  {id:'fotky', ico:'photo', kratce:'Fotky', trapi:'Fotky v iCloudu a iPhonu', titul:'Setříděný archiv na disku',
   pred:['IMG_4821.HEIC','IMG_4821 (1).HEIC','IMG_0137.MOV'],
   po:[['2024/07','2024-07-14 18.32.05.heic'],['2024/12','2024-12-24 17.10.41.mov'],['Pryč','IMG_4821 (1).HEIC']],
   ai:'Fotky a videa se stáhnou, zbaví duplicit, setřídí podle data a uloží na váš disk.', cislo:'17 tisíc', cislopop:'fotek a videí, 230 GB (asi)'}
];
const DALSI = ['Odpovědi na e-maily','Příprava na schůzky','Faktury do tabulky','Hledání v dokumentech','Zápisy z porad','Učení','Rešerše','Monitoring oboru','Propojení systémů'];
const FAQ = [
  ['Musím umět s AI nebo programovat?','Ne. Stačí běžná práce s počítačem.'],
  ['Co moje data?','AI dostane přístup jen k tomu, co pro úkol potřebuje. Citlivá data můžou zůstat na vašem počítači.'],
  ['Může AI pracovat sama?','Ano. Vy určíte, co běží samo a co čeká na vaše schválení.'],
  ['Funguje to s Gmailem, Outlookem, Seznamem?','Gmail i Outlook jdou propojit přímo. U Seznamu záleží na tom, co potřebujete.'],
  ['Přijedete osobně?','V Praze a Středočeském kraji ano. Jinde online.']
];
const P = {
  mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  doc:'<path d="M6 3h8l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8 13h7M8 17h5"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h4.5l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
  bell:'<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8.5-3 8.5h18S18 15 18 8Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  photo:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m4 18 5.5-5 3.5 3 3-2.5 4.5 4"/>',
  other:'<circle cx="12" cy="12" r="9"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
  arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>', check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
  shield:'<path d="M12 3 4 6.5v5c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10v-5L12 3Z"/>', price:'<path d="M4 4h8l8 8-8 8-8-8V4Z"/><circle cx="8.5" cy="8.5" r="1"/>',
  steps:'<path d="M4 19h5v-5h5V9h6"/>', person:'<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>', help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.7-.9 1.4M12 16.5h.01"/>'
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const pred = d => `<ul class="pred" aria-label="Před">${d.pred.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const po = d => `<ul class="po" aria-label="Po">${d.po.map(([a,b])=>`<li${a==='Pryč'?' class="pryc"':''}><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`;
const faq = () => FAQ.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');
const kontakt = `<h2>Napište mi pár vět</h2><p>Čím se živíte a co vám bere nejvíc času. Domluvíme hovor zdarma.</p><a class="cta" href="mailto:chci@osmrukou.cz">Napsat e-mail ${ico('arrow')}</a><p class="adr">chci@osmrukou.cz</p>`;
const pata = `<footer class="pata"><p>Osm rukou, Roman Žydyk, IČO 09680357, č. p. 380, 257 24 Chocerady, zapsán v živnostenském rejstříku (Městský úřad Benešov)</p><p>Ochrana osobních údajů, romanzdk.com</p></footer>`;
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=ico(e.dataset.i));
