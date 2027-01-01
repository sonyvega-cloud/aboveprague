// Co je uvnitř obchodních center. Ruční opis veřejných seznamů z webů center; seznam se mění, ob = odkud a k jakému dni.
// Řádek začíná druhem (klíč z KAT), pak podniky oddělené „; “. Jméno@patro ~kuchyně =otevírací doba, vše za jménem je nepovinné.
// uplny = seznam z webu je celý, vel = velké centrum, kde podnik mimo seznam nejspíš skončil. Podniky, které už jsou v OpenStreetMap, si nechávají svou polohu i dobu (viz zapojCentra).
const SEZ = {
  Palladium: { uplny: 1, vel: 1, ob: 'web', s: `
restaurace: ASIA BOX to go ~asian; Bageterie Boulevard ~sandwich; Bánh mi WOW ~vietnamese; Burger King ~burger; China Town ~chinese; DAVE'S BURGER ~burger; Dhaba Beas ~indian; El Emir; Indian Amaze ~indian; KFC ~chicken; Mad Rabbit; Makakiko ~sushi; Malatang ~chinese; McDonald's ~burger; MiniHood; Pizza Hut ~pizza; Rossopomodoro ~italian; SantaFe; Thai–Thai & Ramen ~thai; UGO Salaterie; WAF-WAF
kavarna: Basics Coffee@2; Costa Coffee; Fruitisimo@-2; Fruitisimo Fresh Bar; Kavárna Creperie ~crepe; Lviv Croissants ~pastry; Matcha Crew; PAUL ~pastry; Starbucks@-1; Starbucks@-2; Tchibo; UGO Freshbar; Tropicano Bubble Tea
potraviny: Albert; Delmart; Kratochvílovci; Lindt; Manner; Marks & Spencer Fresh Food; Nutrend; Oxalis; Prague Chocolate Steiner & Kovarik; Ráj sýrů
moda: Adidas; ALDO; ALO diamonds; AMORY LONDON; Anthony's; Aurela zlatnictví; Baťa; Bijou Brigitte; BRIGHT x DOMI bags; Buzz; C&A; Calvin Klein Jeans; Calzedonia; Celio; Cinname; Columbia; Converse; Deichmann; Diamoro; Divoký býk; ECCO; Esotiq; Etam; Falconeri; Fjällräven; Foot Locker; Fusakle; Galija Bags; GANT; GAP; GAP Atelier; GEOX; Guess; Guess Accessories; H&M; Helly Hansen; HUGO; Humanic; Intimissimi; KARA; Klenoty Aurum; Lacoste; Levi's; Lindex; Mango; Marks & Spencer; MEDICINE; Miramira; Mohito; Mywalit; Office Shoes; Orsay; Pandora; Quiksilver; Reserved; RIP CURL; Steel Evolution; Swarovski; Tatuum; Tezenis; The North Face; Tommy Hilfiger; Under Armour; Valentina; Victoria's Secret; WOJAS; Wrangler / Lee; YES Jewellery
knihy: ComicsPoint; Luxor; McPen; MUSICLAND
darky: Albi; Baldárek; BLISS FLOWERS; Manufaktura; Prague Souvenirs; Sparkys
ostatni: Bath & Body Works; Blue Style; Čistírna SMART; Datart; Dermacol; dm; Douglas; EROTIC CITY; Estée Lauder; Eyemazy; FOKUS optik; Form Factory; Glouw Nails; GrandOptical; Havlíkova přírodní apotéka; iSTYLE; IQOS; Kadeřnictví No. 1; Kiehl's; Ksisters; L'Occitane; Lush; MAC; Marionnaud; Mister Minit; NAIL BAR; O2; Pet Center; Potten & Pannen; Profimed; Raiffeisenbank; Rituals; Samsung; SCANquilt; SELFIE shop; Sephora; Smarty.cz | JRC.cz; SPA CEYLON; Sportisimo; Tabák GECO; Tescoma; TUI; Vodafone
lekarna: Dr. Max` },
  'Nový Smíchov': { uplny: 1, vel: 1, ob: 'web', s: `
restaurace: 360 Pizza ~pizza; Asia Box to-go ~asian; Bageterie Boulevard ~sandwich; Bali Bali ~asian; Bombay Express ~indian; Burger King ~burger; Chili's ~american; Česká & Co ~czech; Dhaba Beas ~indian; GoWok ~asian; GoWok Express ~asian; Han Woo ~korean; Happy Food delicates; KFC ~chicken; Makakiko Running Sushi ~sushi; Malatang ~chinese; McDonald's ~burger; Popeyes ~chicken; Sushi Point ~sushi; Thai Thai & Ramen ~thai; Tom's Burger ~burger; UGO Salaterie
kavarna: Bubblelab; Café Level; Costa Coffee@0; Costa Coffee@1; Frogurt ~frozen_yogurt; Fruitisimo Fresh Bar; Kavárna Creperie ~crepe; Ovocný Světozor ~ice_cream; Paul ~pastry; Starbucks; Starbucks; Tchibo; Tropicano Bubble Tea; UC Matcha; UGO Freshbar
potraviny: Asia mini market; Gurmetum; Jeff de Bruges; Libeřské lahůdky; Lindt; Marks & Spencer; Nespresso; Nutrend; Oxalis; Pekárna Kabát; Pekárna Kabát; Rodinná farma; Sicake; Tesco; Veselá veverka
moda: AFIFI; ALO Diamonds; Alove; Apart; Aruko; Aurela zlatnictví; Avento; Benetton; Bershka; Blažek; Calvin Klein Jeans; Calvin Klein Underwear; Calzedonia; Camel Active; CCC; Celio; Chantall; Columbia; Comtessa; Crocs; Diamoro; Diesel; DOMIbags; Ecco; Etam; Frisson; Fusakle; Gabor; GANT Man; GANT Woman; GAP; Geox; Goodie; HalfPrice; Intimissimi; Iuman; Kara; Karl Lagerfeld; Klenoty Aurum; Leo Baxiner; Levi's; Lindex Kids; Mango; Marciano Guess; Mark Pjetri; Massimo Dutti; New Yorker@1; New Yorker@2; Nike; Office Shoes; Pandora; Quiksilver; Ragazza; Reserved; Skechers; Stradivarius; Sunglass Hut; Swarovski; Tatuum; Tezenis; The North Face; Triola; Triumph; Under Armour; Wrangler Lee; Zara; Zeccer
knihy: Bibelot; Luxor; McPen; Papírnictví AKM
darky: Flying Tiger; Květiny Novák; Manufaktura; Párty; Rosarian; Sparkys; ToyVerse
ostatni: Alessandro Express Nail Studio; Amarena; Barber Shop; Blue Style; Bobbi Brown; CEWE; Cleany; Clinique; Curaprox; Čedok; Česká spořitelna; Dafit; Datart; Decathlon; Dermacol; dm; Douglas; Drive Lounge; Dyson; EROTIC CITY; Estée Lauder; Exim Tours a Fischer; Form Factory; GrandOptical; IQOS; It's Skin Lab; iWant; Kamalion; Kiko Milano; Kodano Optik; L'Occitane; Lush; MAC; Miles Dental Care; Mister Minit; Nail Bar; O2; Pet Center; Potten & Pannen; Profimed; Rituals; Rock Point; Samsung; SCANquilt; Selfie Shop; Sephora; T-Mobile; Tabák Geco; Tabák Valmont; Tescoma; Vodafone; Waterdrop; Yves Rocher
lekarna: Dr. Max; Dr. Max
kultura: Cinema City` },
  Quadrio: { uplny: 1, vel: 1, ob: 'web', s: `
restaurace: Bombay Express ~indian; Fumi Sushi ~sushi; Loving Hut ~asian; McDonald's ~burger; Restaurace AROMA; SpicyMama ~asian; Takumi ~ramen; UGO; Vapiano ~italian
kavarna: Cacao ~ice_cream; Costa Coffee; Fruitisimo; Lee's Tea; Matcha Station; McCafé; OhDeer ~donut; Ovocný Světozor ~ice_cream; PAUL ~pastry; Royal Chimney ~pastry; Starbucks; Tchibo
potraviny: Billa; Delmart; INN Pekařství; La Formaggeria; Oxalis
moda: Calzedonia; Intimissimi; Omnia
knihy: Luxor; Papírnictví AKM
darky: Don Pealo; Flamengo; Manufaktura; Nanu-Nana; Růžový Slon; Sparkys
ostatni: 89 Aromatic; Blue Style; Dermacol; dm =Mo-Fr 07:00-21:00, Sa-Su 09:00-21:00; GRIG; Hempo; Kadeřnictví No. 1; Kamalion; Nailounge; PEPCO; Pet Center; Relay; Rituals; SCANquilt; Sephora; Tescoma; Yves Rocher
lekarna: BENU Lékárna` },
  Myslbek: { uplny: 1, ob: 'web', s: `
restaurace: Na Čepu =Mo-Fr 11:00-23:00, Sa-Su 12:00-23:00; UGO Salaterie =Mo-Su 08:00-20:00; Vapiano ~italian =Mo-Sa 11:00-22:00, Su 11:00-21:00
moda: Anthony's; Armani Exchange; Calvin Klein Underwear; Deliberti; Fade; GANT Man; GANT Women; GUESS men; GUESS women; H&M@-1; Karl Lagerfeld; Marciano Pinko
ostatni: Angry Beards; Butlers; dm@1; H&M Home; Les Ongles` },
  'Černá růže': { uplny: 1, ob: 'web', s: `
restaurace: Jaffa Restaurant@0; Wang Dong Sheng@2 ~chinese
kavarna: Mad Rabbit Macaron Bar@0 ~patisserie; Království kávy a čokolády@1 ~chocolate
potraviny: Mi Tierra@2; Real Praha Oil and Herbs@1
moda: A-Men Shop@0; A-Men Outlet@1; Andrej Emanuel@1; Ari's Jewelry@0; Beauty Lady@1; By Velcheva@0; Byron@0; Haillo Collection@0; Le Premier@0; Phoenix Amber@0; Style Avenue@0; WS Boutique@0; Alianas@2; Prague Charm@2
knihy: Bílá vrána@1; Aura Press@1; Japan Vinyl LP Shop@1
darky: Moser@0; Warhammer@0
ostatni: 4camping@1; Afro Afrik@2; Aisha Hair Salon@2; Applefix@2; Beauty Salon Prague@2; Chu. Beauty Studio@0; Eleins Cosmetics@1; KinkyAmour@1; Korean Self Photo Studio@1; Krat-om.cz@1; Laser Slim Studio@2; Mad Steel Tattoo@2; Nail School@2; Nailland.cz@1; Only Beauty@2; PrimePhone@2; Sephora@0; Stay Beauty Salon@1; Thomas's Barber Shop@0; Watchmakers CZ@1; Yo Nail Studio@1` },
  'Slovanský dům': { uplny: 1, ob: 'web', s: `
restaurace: BASU Hot Pot ~chinese; BASU Sichuan Cuisine & Sushi ~chinese,sushi; Brasileiro ~steak; Crystal Gardens; Dhaba Beas ~indian; KOGO ~italian; Sabai ~thai; Tasty; Tayfun
kavarna: Puro Gelato ~ice_cream
hospoda: Advivum
moda: ALTA.; Baldinini; CINQUE; IQOS; ÓDYAH Concept Store; Weekend Max Mara
darky: Flowers Nairi; PIP Studio
ostatni: Kogo Optik Studio
lekarna: Pilulka lékárna
kultura: Cinema City` },
  'Bílá labuť': { ob: 'web', s: `
restaurace: U Rozvařilů ~czech
kavarna: Café Level@0
potraviny: Lidl =Mo-Sa 07:00-22:00, Su 08:00-22:00
moda: Aurelia@0; Blažek@2; Carlo Romani Jewellery@0; Elegance Womans Fashion@2; Kids Prestige; Koutný Prostějov; Pepco; Sinsay
darky: Květiny Novák; Play Time; Pokelandia
ostatni: Atelier Nail Studio; Max Fitness =Mo-Sa 06:00-22:00, Su 07:00-22:00; GG Tabák; Vape in Czech; Váš Krejčí
lekarna: Lékárna Lemon` },
  'Máj Národní': { ob: 'firmy', s: `
restaurace: Amerikanos ~burger; Bali Bali ~asian; Banh Mi Baguettes ~vietnamese; Banh Mi Viet Kitchen ~vietnamese; Burger King ~burger; Červený Korál; dean&david; Five Guys ~burger; Koykan; Los Capolitos; L. A. Finger Food; Mi Sushi ~sushi; Pizza Club Neapol ~pizza; Popeyes ~chicken; Prima Bašta; Rud's Pizza ~pizza; Satyam ~indian; YAYA's Meat & Seafood
kavarna: Basics Coffee; be cafe; Bubblify; Cool Cups; Filipovo Gelato ~ice_cream; The Miners Coffee; Yogurteria ~frozen_yogurt
hospoda: Fly Vista; LEVELS
potraviny: Pekárna Kabát; Rio; Tesco; Žabka
moda: Miramira; Pandora; Sock Atomica; Yes
knihy: Koh-i-Noor
darky: Don Pealo; Trdlokafe Máj
ostatni: Angry Beards; Heroes Park; Rossmann
lekarna: Lemon Lékárna` }
};
const nor = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\band\b/g, '').replace(/[^a-z0-9]/g, '');
// stejný podnik pod jiným jménem v OpenStreetMap
const JINAK = { ugo: 'ugofreshbar', akm: 'papirnictviakm', geco: 'tabakgeco', neoluxor: 'luxor', maccosmetics: 'mac', leewrangler: 'wranglerlee', alojewelry: 'alodiamonds', minit: 'misterminit', gapkids: 'gap', unitedcolorsofbenetton: 'benetton', rodinafarma: 'rodinnafarma', asiamarket: 'asiaminimarket', kabatmaj: 'pekarnakabat', palacecinemasnovysmichov: 'cinemacity', yes: 'yesjewellery', vesselaveverka: 'veselaveverka', marksspencers: 'marksspencer', aroma: 'restauracearoma', ruds: 'rudspizza', runningsushi: 'makakiko' };
const jm = s => { const n = nor(s); return JINAK[n] ?? n };

// Spojí seznamy s podniky v mapě: známé označí (vc = centrum, patro), ostatní přidá do mis s polohou centra a značkou uv.
export function zapojCentra(cen, mis, druhy) {
  const pridat = [], ma = (d, n) => (d.jmena ??= (SEZ[d.n]?.s ?? '').trim().split('\n').flatMap(r => r.slice(r.indexOf(': ') + 2).split('; ').map(x => jm(x.replace(/@.*| [~=].*/, ''))))).some(j => j === n || Math.min(j.length, n.length) > 3 && (j.startsWith(n) || n.startsWith(j)));
  for (const c of cen) {
    const q = SEZ[c.n]; if (!q) continue; c.sez = q; c.uvn = [];
    const chci = []; for (const r of q.s.trim().split('\n')) { const i = r.indexOf(': '), k = r.slice(0, i); for (const x of r.slice(i + 2).split('; ')) { const [, n, p, dr, hod] = x.match(/^(.+?)(?:@(-?\d))?(?: ~(\S+))?(?: =(.+))?$/); chci.push({ k, n, p, dr, hod }) } }
    const blizko = mis.filter(m => m !== c && m.n && !m.c && !m.vc && !m.dop && druhy.has(m.k)).map(m => [Math.hypot(m.x - c.x, m.z - c.z), m, jm(m.n)]).filter(a => a[0] < c.c.r * 1.2 && !cen.some(d => d !== c && ma(d, a[2]) && Math.hypot(a[1].x - d.x, a[1].z - d.z) / d.c.r < a[0] / c.c.r)).sort((a, b) => a[0] - b[0]);
    const vezmi = (o, f) => { const i = blizko.findIndex(a => f(a[2], jm(o.n))); if (i < 0) return; const m = blizko.splice(i, 1)[0][1]; o.m = m; m.vc = c; if (o.p != null) m.patro = +o.p; if (o.hod && !m.hod) m.hod = o.hod; if (o.dr && !m.dr) m.dr = o.dr };
    for (const o of chci) vezmi(o, (a, b) => a === b);
    for (const o of chci) if (!o.m) vezmi(o, (a, b) => a === 'ugofreshbar' && b === 'ugosalaterie' || Math.min(a.length, b.length) > 3 && (a.startsWith(b) || b.startsWith(a)));
    for (const o of chci) { const m = o.m ?? { k: o.k, n: o.n, x: c.x, z: c.z, y: c.y, ad: c.n, hod: o.hod ?? '', web: '', fx: c.fx, fz: c.fz, an: c.an, dr: o.dr ?? '', uv: 1, vc: c, patro: o.p == null ? null : +o.p }; if (!o.m) pridat.push(m); c.uvn.push(m) }
  }
  mis.push(...pridat);
}
