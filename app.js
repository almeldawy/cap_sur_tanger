/* Cap sur Tanger : logique de l'appli. Les textes sont dans donnees.js */
{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const deux = n => String(n).padStart(2, '0');
const apercu = (() => { try { return window.self !== window.top || /claude/.test(location.hostname); } catch { return true; } })();
const CLE = 'cap-sur-tanger';

/* ---------- Données enregistrées sur le téléphone ---------- */
const DEFAUT = {
  depart: '2027-07-06', retour: '2027-07-20', famille: (window.FAMILLE || [{n: '', a: ''}, {n: '', a: ''}, {n: '', a: ''}, {n: '', a: 17}, {n: '', a: 9}]).map((x, i) => ({id: 'v' + i, p: '', ...x})), taux: 11,
  ville: 'Tanger', utc: 0, notif: false, sejour: true, avance: 10, son: 'bip',
  prieres: {fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true},
  ajust: {fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0},
  theme: 'auto', grand: false, budget: {}, coches: {}, ajouts: {}, favoris: [], jours: {}, depenses: [], notes: {}, vus: []
};
const fusion = o => ({...structuredClone(DEFAUT), ...o, prieres: {...DEFAUT.prieres, ...(o.prieres || {})}, ajust: {...DEFAUT.ajust, ...(o.ajust || {})}});
let S = structuredClone(DEFAUT);
try { const o = JSON.parse(localStorage.getItem(CLE)); if (o && typeof o === 'object') S = fusion(o); } catch {}
const ecrire = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch {} };
let retour = null; /* état d'avant la dernière suppression, tant qu'on peut annuler */
const sauver = () => { if (retour) { retour = null; $('#avis').hidden = true; } ecrire(); };

/* ---------- Dates : toujours « AAAA-MM-JJ », calculées en UTC ---------- */
const J = 864e5;
const num = d => { const [a, m, j] = d.split('-').map(Number); return Date.UTC(a, m - 1, j); };
const cle = t => new Date(t).toISOString().slice(0, 10);
const plus = (d, n) => cle(num(d) + n * J);
const ecart = (a, b) => Math.round((num(b) - num(a)) / J);
const fmt = (d, o) => new Date(num(d)).toLocaleDateString('fr-FR', {timeZone: 'UTC', ...o});
const long = d => fmt(d, {weekday: 'long', day: 'numeric', month: 'long'});
const court = d => fmt(d, {day: 'numeric', month: 'short', year: 'numeric'});
const aujIci = () => { const n = new Date(); return `${n.getFullYear()}-${deux(n.getMonth() + 1)}-${deux(n.getDate())}`; };
const aujMaroc = () => cle(Date.now() + S.utc * 36e5);
const heureMaroc = () => new Date(Date.now() + S.utc * 36e5).toISOString().slice(11, 16);
const hegire = d => { try { return new Intl.DateTimeFormat('fr-FR-u-ca-islamic-umalqura', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(num(d))); } catch { return ''; } };
const nbV = () => S.famille.length, mineur = x => x.a !== '' && +x.a < 18, nbM = () => S.famille.filter(mineur).length;
const nom = x => x.n || `Voyageur ${S.famille.indexOf(x) + 1}`;
const compo = () => { const m = nbM(), a = nbV() - m; return `${a} adulte${a > 1 ? 's' : ''}${m ? ` et ${m} mineur${m > 1 ? 's' : ''}` : ''}`; };
const nbJours = () => Math.max(1, ecart(S.depart, S.retour) + 1);
const enSejour = d => d >= S.depart && d <= S.retour;

/* ---------- Horaires de prière : méthode marocaine ----------
   Fajr 19°, Isha 17°, Dhuhr et Maghrib +5 min. Contrôlé sur les
   horaires officiels de Tanger de juillet et décembre 2026. */
const R = Math.PI / 180;
function soleil(jd) {
  const D = jd - 2451545, g = (357.529 + .98560028 * D) * R, q = 280.459 + .98564736 * D;
  const L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = (23.439 - 3.6e-7 * D) * R;
  const ad = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / R / 15;
  return [Math.asin(Math.sin(e) * Math.sin(L)), (((q / 15 - ad) % 24) + 36) % 24 - 12];
}
const NOMS = {fajr: 'Fajr', lever: 'Lever du soleil', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha'};
const CINQ = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
/* Renvoie l'instant exact (ms UTC) de chaque prière du jour. */
function calcul(d, ville = S.ville) {
  const [la, lo] = VILLES[ville] || VILLES.Tanger, t0 = num(d), jd = t0 / J + 2440587.5;
  const midi = h => { const [dec, eq] = soleil(jd + h / 24); return [12 - eq - lo / 15, dec]; };
  const angle = (h, a, s) => { let t = h; for (let i = 0; i < 4; i++) { const [n, dec] = midi(t); t = n + s * Math.acos((-Math.sin(a * R) - Math.sin(la * R) * Math.sin(dec)) / (Math.cos(la * R) * Math.cos(dec))) / R / 15; } return t; };
  let asr = 16;
  for (let i = 0; i < 4; i++) { const [n, dec] = midi(asr), al = Math.atan(1 / (1 + Math.tan(Math.abs(la * R - dec)))); asr = n + Math.acos((Math.sin(al) - Math.sin(la * R) * Math.sin(dec)) / (Math.cos(la * R) * Math.cos(dec))) / R / 15; }
  const m = {fajr: angle(5, 19, -1) * 60 - .5, lever: angle(6, .833, -1) * 60 - 4.3, dhuhr: midi(12)[0] * 60 + 5, asr: asr * 60, maghrib: angle(18, .833, 1) * 60 + 5.1, isha: angle(20, 17, 1) * 60 + .2};
  const r = {};
  for (const k in m) r[k] = t0 + (Math.round(m[k]) + (+S.ajust[k] || 0)) * 6e4;
  return r;
}
const hm = t => new Date(t + S.utc * 36e5).toISOString().slice(11, 16);
function suivante() {
  const n = Date.now(), d = aujMaroc();
  for (const x of [d, plus(d, 1)]) { const p = calcul(x); for (const k of CINQ) if (p[k] > n) return {k, t: p[k]}; }
}
const dans = ms => { const m = Math.ceil(ms / 6e4), h = Math.floor(m / 60); return h ? `${h} h ${deux(m % 60)}` : `${m} min`; };
const qibla = () => { const [la, lo] = VILLES[S.ville], a = 21.4225 * R, dl = (39.8262 - lo) * R; return Math.round((Math.atan2(Math.sin(dl), Math.cos(la * R) * Math.tan(a) - Math.sin(la * R) * Math.cos(dl)) / R + 360) % 360); };

/* ---------- Programme ---------- */
const jourType = i => { const n = nbJours(); return i === n - 1 && n > 1 ? RETOUR : i < JOURS.length ? JOURS[i] : {n: 'Journée libre', a: [['10:00', 'À vous de choisir']]}; };
const jour = i => S.jours[i] || jourType(i);
const modifier = i => S.jours[i] ||= structuredClone(jourType(i));

/* ---------- Budget ---------- */
const val = b => S.budget[b.id] ?? b.v;
function totalBudget() {
  const p = nbV(), j = nbJours(), n = Math.max(0, j - 1);
  const f = {p, j, n, pj: p * j, 1: 1};
  const l = BUDGET.filter(b => b.f !== '%').map(b => [b, val(b) * f[b.f]]), s = l.reduce((a, x) => a + x[1], 0);
  const d = BUDGET.find(b => b.f === '%'); l.push([d, s * val(d) / 100]);
  return {l, t: s * (1 + val(d) / 100)};
}
const eur = n => Math.round(n).toLocaleString('fr-FR') + ' €';
const enEur = x => x.dev === 'DH' ? x.m / S.taux : x.m;

/* ---------- Petits éléments ---------- */
let minuteur;
const avis = t => { retour = null; const a = $('#avis'); a.textContent = t; a.hidden = false; clearTimeout(minuteur); minuteur = setTimeout(() => a.hidden = true, 4500); };
/* Message avec « Annuler » : remet tout comme avant l'action. */
function annulable(t, avant, j) {
  avis(t); retour = {avant, j};
  const b = document.createElement('button'); b.textContent = 'Annuler'; b.dataset.annuler = 1; $('#avis').append(b);
  clearTimeout(minuteur); minuteur = setTimeout(() => { $('#avis').hidden = true; retour = null; }, 9000);
}
function annuler() { if (!retour) return; const r = retour; S = fusion(JSON.parse(r.avant)); jSel = r.j; sauver(); apparence(); refaire(); avis('C’est annulé.'); }
const ic = d => `<svg class="ic" aria-hidden="true"><path d="${d}"/></svg>`;
const COEUR = 'M12 20s-8-5-8-11a4.500 4.500 0 0 1 8-2.500A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11z', CROIX = 'M6 6l12 12M18 6 6 18', HAUTE = 'M6 14l6-6 6 6', BASSE = 'M6 10l6 6 6-6';
const choix = (id, v, o) => `<select id="${id}">${o.map(([a, b]) => `<option value="${a}"${String(a) === String(v) ? ' selected' : ''}>${b}</option>`).join('')}</select>`;
const coche = (id, t) => `<label class="coche"><input type="checkbox" data-coche="${id}"${S.coches[id] ? ' checked' : ''}><span>${t}</span></label>`;
const lien = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;

/* ---------- Accueil ---------- */
function majTete() {
  const n = ecart(aujIci(), S.depart), p = nbV();
  $('#sous').textContent = `${court(S.depart)} au ${court(S.retour)}, ${nbJours() - 1} nuits, ${p} voyageur${p > 1 ? 's' : ''}`;
  const i = ecart(S.depart, aujMaroc()) + 1;
  if (n > 0) { $('#nbj').textContent = n; $('#nbt').textContent = n > 1 ? 'jours avant le départ' : 'jour avant le départ'; }
  else if (i <= nbJours()) { $('#nbj').textContent = 'Jour ' + Math.max(1, i); $('#nbt').textContent = `sur ${nbJours()} jours`; }
  else { $('#nbj').textContent = nbJours(); $('#nbt').textContent = 'jours de souvenirs'; }
  const s = suivante();
  $('#pro').innerHTML = `${NOMS[s.k]} à ${esc(S.ville)}<br><strong>${hm(s.t)}</strong> dans ${dans(s.t - Date.now())}`;
}
function accueil() {
  majTete();
  const j = Math.min(nbJours() - 1, Math.max(0, ecart(S.depart, aujMaroc()))), reste = ETAPES.filter(e => !S.coches[e.id]).slice(0, 3), b = totalBudget();
  const dep = S.depenses.reduce((a, x) => a + enEur(x), 0);
  const clichy = new Date().toLocaleTimeString('fr-FR', {timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit'});
  $('#ac').innerHTML = `<div class="deux"><div><h2>À faire maintenant</h2>${reste.length ? reste.map(e => coche(e.id, `<b>${esc(e.n)}</b><br>${esc(e.t)}<br><small>Avant le ${court(plus(S.depart, -e.j))}</small>`)).join('') : '<p>Toutes les étapes sont faites. Bon voyage !</p>'}<p><a href="#etapes">Voir toutes les étapes</a></p></div>
  <div><h2>${j ? 'Aujourd’hui : ' : ''}${esc(jour(j).n)}</h2><p class="dim">${long(plus(S.depart, j))}</p>${frise(j, true)}<p><a href="#programme">Ouvrir le programme</a></p><p><a class="b" href="#carte">Carte : mosquées, pharmacies, restaurants</a></p></div></div>
  <div class="deux" style="margin-top:36px"><div><h2>Budget prévu</h2><p class="grosse">${eur(b.t)}</p><div class="jauge"><i style="width:${Math.min(100, dep / b.t * 100)}%"></i></div><p>${eur(dep)} déjà dépensés. Le montant prévu repose sur des estimations à ajuster. <a href="#budget">Ajuster</a></p></div>
  <div><h2>Deux horloges</h2><p>Tanger <span class="grosse" id="h1">${heureMaroc()}</span></p><p>Clichy-sous-Bois <b id="h2">${clichy}</b></p></div></div>`;
}

/* ---------- Programme ---------- */
let jSel = null;
function frise(i, lecture) {
  const d = plus(S.depart, i), p = calcul(d), v = new Date(num(d)).getUTCDay() === 5;
  const l = jour(i).a.map((a, k) => ({h: a[0], k, t: a[1], l: a[2]}));
  CINQ.forEach(k => l.push({h: hm(p[k]), pr: 1, t: v && k === 'dhuhr' ? 'Prière du vendredi (arriver en avance)' : NOMS[k]}));
  l.sort((a, b) => a.h.localeCompare(b.h));
  return `<ul class="frise">${l.map(x => x.pr ? `<li class="pr"><time>${x.h}</time><span>${x.t}</span></li>` : `<li><time>${esc(x.h)}</time><span>${esc(x.t)}${x.l ? ` <small>${lien(G((LIEUX.find(z => z.id === x.l) || {}).q || x.t), 'plan')}</small>` : ''}</span>${lecture ? '' : `<button class="i" data-sup="${x.k}" aria-label="Retirer ${esc(x.t)}">${ic(CROIX)}</button>`}</li>`).join('')}</ul>`;
}
function programme() {
  const n = nbJours(); if (jSel == null || jSel >= n) jSel = Math.min(n - 1, Math.max(0, ecart(S.depart, aujMaroc())));
  const d = plus(S.depart, jSel);
  return `<h2>Programme de ${n} jours</h2><p class="dim">Une proposition à votre rythme. Les prières du jour sont placées entre les activités.</p>
  <div class="jours" id="jours">${Array.from({length: n}, (_, i) => { const x = plus(S.depart, i); return `<button data-jour="${i}"${i === jSel ? ' aria-current="true"' : ''}>${fmt(x, {weekday: 'short'})}<b>${fmt(x, {day: 'numeric'})}</b>${fmt(x, {month: 'short'})}</button>`; }).join('')}</div>
  <div class="deux"><div><p class="dim">${long(d)}</p><label for="jnom">Titre de la journée</label><input id="jnom" value="${esc(jour(jSel).n)}">${frise(jSel)}</div>
  <div><h3 style="margin-top:20px">Ajouter une activité</h3><form id="f-act" class="form"><div><label for="ah">Heure</label><input id="ah" type="time" value="10:00" required></div><div><label for="al">Lieu du guide</label>${choix('al', '', [['', 'Autre'], ...LIEUX.map(l => [l.id, l.n])])}</div><div style="grid-column:1/-1"><label for="at">Activité</label><input id="at" placeholder="Déjeuner chez la famille"></div><button class="b r">Ajouter</button></form>
  <label for="jnote">Notes du jour</label><textarea id="jnote" rows="3" placeholder="Réservation, adresse, idées…">${esc(S.notes[jSel])}</textarea>
  <div class="row" style="margin-top:14px"><button class="b l" data-a="avant"${jSel ? '' : ' disabled'}>Échanger avec la veille</button><button class="b l" data-a="apres"${jSel < n - 1 ? '' : ' disabled'}>Échanger avec le lendemain</button><button class="b l" data-a="origine">Revenir à la proposition</button></div></div></div>`;
}

/* ---------- Découvrir ---------- */
let cat = 'Tout', rech = '';
function listeLieux() {
  const r = rech.toLowerCase();
  const l = LIEUX.filter(x => (cat === 'Tout' || (cat === 'Favoris' ? S.favoris.includes(x.id) : x.c === cat)) && (!r || (x.n + x.t + x.z).toLowerCase().includes(r)));
  return l.length ? l.map(x => `<article class="lieu"><div class="row"><h3>${x.n}</h3><button class="i" data-fav="${x.id}" aria-pressed="${S.favoris.includes(x.id)}" aria-label="Favori : ${x.n}">${ic(COEUR)}</button></div><p>${x.t}</p><ul class="faits"><li><b>Quartier</b> ${x.z}${x.d !== '—' ? `, prévoir ${x.d}` : ''}</li>${x.p !== '—' ? `<li><b>Prix</b> ${x.p}</li>` : ''}<li><b>Quand</b> ${x.h}</li><li><b>En famille</b> ${x.e}</li></ul><p>${lien(G(x.q), 'Ouvrir dans Google Maps')}</p></article>`).join('') : `<p>${cat === 'Favoris' ? 'Aucun favori pour l’instant. Touchez le cœur d’un lieu pour le garder ici.' : 'Aucun lieu ne correspond à cette recherche.'}</p>`;
}
const lieux = () => `<h2>${LIEUX.length} lieux à Tanger</h2><label for="rech" style="margin-top:16px">Chercher</label><input id="rech" type="search" value="${esc(rech)}" placeholder="plage, musée, médina…"><div class="filtres" style="margin-top:12px">${['Tout', 'Favoris', ...new Set(LIEUX.map(l => l.c))].map(c => `<button data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join('')}</div><div class="g" id="liste">${listeLieux()}</div><p class="note">Prix et horaires relevés fin 2026. Vérifiez-les la veille, surtout les mentions « à vérifier ».</p>`;
function excursions() {
  const X = l => (l + 6.6) * 400, Y = l => (36.2 - l) * 491.96;
  const pts = [['Tanger', 35.78, -5.81, 12, 24, 1], ['Cap Spartel', 35.79, -5.924, -10, -12, 0, 'end'], ['Aéroport', 35.727, -5.917, -10, 22, 0, 'end'], ['Asilah', 35.465, -6.034, 12, 24], ['Tétouan', 35.572, -5.372, -12, 6, 0, 'end'], ['Martil', 35.617, -5.275, 10, -6], ['Chefchaouen', 35.171, -5.27, 12, 6], ['Akchour', 35.238, -5.175, 12, -6], ['Ksar es-Seghir', 35.842, -5.559, 6, 26], ['Tarifa', 36.013, -5.606, 12, -6]];
  const s = $('#t-carte').innerHTML.replace('</svg>', `<text class="mer" x="30" y="150">Atlantique</text><text class="mer" x="590" y="330">Méditerranée</text><text class="mer" x="420" y="30">Espagne</text>${pts.map(p => `<circle cx="${X(p[2])}" cy="${Y(p[1])}" r="${p[5] ? 10 : 6}" fill="#cf1f63" stroke="#fff" stroke-width="2"/><text x="${X(p[2]) + p[3]}" y="${Y(p[1]) + p[4]}" text-anchor="${p[6] || 'start'}"${p[5] ? ' style="font-size:26px"' : ''}>${p[0]}</text>`).join('')}</svg>`);
  return `<h2>Sept excursions</h2><div class="carte" style="max-width:760px;margin:18px 0 30px">${s}</div><div class="g">${EXCURSIONS.map(e => `<article class="lieu"><h3>${e.n}</h3><p>${e.t}</p><ul class="faits"><li><b>Distance</b> ${e.k}</li><li><b>Durée</b> ${e.du}</li><li><b>Trajet</b> ${e.go}</li></ul><p><b>${e.l}</b></p><p>${lien('https://www.google.com/maps/dir/?api=1&origin=Tanger&destination=' + encodeURIComponent(e.id === 'ouest' ? 'Cap Spartel' : e.id === 'rabat' ? 'Rabat' : e.id === 'akchour' ? 'Cascades Akchour' : e.n.split(' et ')[0] + ', Maroc'), 'Itinéraire')}</p></article>`).join('')}</div>`;
}
const table = () => `<h2>À table à Tanger</h2><div class="g" style="margin-top:20px">${PLATS.map(p => `<div class="lieu"><h3>${p[0]}</h3><p>${p[1]}</p></div>`).join('')}</div><div class="note"><p><b>Trouver une bonne adresse en famille.</b> Autour du port pour le poisson, sur la corniche pour les grandes tables et les glaces, en médina pour les petites cuisines. ${lien(G('restaurant familial Tanger'), 'Chercher autour de Tanger')}</p><p>Certains restaurants de la corniche et des hôtels servent de l’alcool : demandez avant de vous installer si vous préférez l’éviter.</p></div>`;
const parler = () => `<h2>Parler darija</h2><p class="dim">À Tanger on comprend aussi très souvent le français et l’espagnol.</p>${[...new Set(PHRASES.map(p => p[0]))].map(c => `<h3 style="margin-top:28px">${c}</h3><div class="g" style="gap:0 32px">${PHRASES.filter(p => p[0] === c).map(p => `<div class="ligne"><b>${p[1]}</b><div class="ar" lang="ar">${p[2]}</div><div class="dim">${p[3]}</div></div>`).join('')}</div>`).join('')}`;

/* ---------- Préparer ---------- */
const etapes = () => { const f = ETAPES.filter(e => S.coches[e.id]).length; return `<h2>${f} étape${f > 1 ? 's' : ''} sur ${ETAPES.length}</h2><div class="jauge"><i style="width:${f / ETAPES.length * 100}%"></i></div><p class="dim">Les dates suivent votre jour de départ.</p>${ETAPES.map(e => { const d = plus(S.depart, -e.j), tard = d < aujIci() && !S.coches[e.id]; return coche(e.id, `<b>${e.n}</b><br>${e.t}<br><small${tard ? ' style="color:var(--rose);font-weight:700"' : ''}>${tard ? 'À faire dès que possible, conseillé avant le ' : 'Avant le '}${court(d)}</small>`); }).join('')}`; };
function etatPass(x) {
  if (!x.p) return ['', 'Indiquez la date d’expiration.'];
  if (x.p < S.retour) return ['ko', `Expire le ${court(x.p)}, avant le retour : à renouveler.`];
  return ['ok', `Valable jusqu’au ${court(x.p)} : bon pour ce voyage.`];
}
const famille = () => { const ok = S.famille.filter(x => etatPass(x)[0] === 'ok').length; return `<h2>${nbV()} voyageur${nbV() > 1 ? 's' : ''}, ${ok} passeport${ok > 1 ? 's' : ''} vérifié${ok > 1 ? 's' : ''}</h2><p class="dim">Prénoms, âges et dates restent sur ce téléphone.</p><div class="g" style="margin-top:20px">${S.famille.map(x => { const e = etatPass(x), a = x.a === '' ? 99 : +x.a; return `<div class="lieu"><div class="row" style="flex-wrap:nowrap"><h3>${esc(nom(x))}${x.a !== '' ? `, ${+x.a} ans` : ''}</h3>${nbV() > 1 ? `<button class="i" data-supv="${x.id}" aria-label="Retirer ${esc(nom(x))}">${ic(CROIX)}</button>` : ''}</div><div class="form"><div><label for="fn-${x.id}">Prénom</label><input id="fn-${x.id}" data-fam="n" data-id="${x.id}" value="${esc(x.n)}"></div><div><label for="fa-${x.id}">Âge</label><input id="fa-${x.id}" data-fam="a" data-id="${x.id}" type="number" min="0" max="120" inputmode="numeric" value="${esc(x.a)}"></div><div style="grid-column:1/-1"><label for="fp-${x.id}">Passeport valable jusqu’au</label><input id="fp-${x.id}" data-fam="p" data-id="${x.id}" type="date" value="${esc(x.p)}"></div></div><p${e[0] === 'ko' ? ' style="color:var(--rose);font-weight:700"' : ''}>${e[1]}</p>${a < 18 ? '<p><b>Mineur :</b> avec ses deux parents, son passeport suffit.</p>' : a < 23 ? '<p><b>Passeport fait avant ses 18 ans ?</b> Il ne dure que 5 ans.</p>' : ''}<ul class="faits"><li><b>Douane au retour</b> ${a < 15 ? 150 : 430} € d’achats</li><li><b>Grottes d’Hercule</b> ${a < 7 ? 'gratuit' : a < 14 ? '40 DH' : '80 DH'}</li></ul>${coche('val-' + x.id, 'Valise prête')}</div>`; }).join('')}</div><p><button class="b l" data-a="voyageur">Ajouter un voyageur</button></p><p class="note">Tarif des grottes pour visiteurs étrangers, relevé fin 2026. Entrée pour tous : environ ${S.famille.reduce((t, x) => t + (x.a === '' || x.a >= 14 ? 80 : x.a >= 7 ? 40 : 0), 0)} DH.</p>`; };
const listes = () => `<h2>Listes à cocher</h2><div class="g" style="margin-top:20px">${Object.entries(LISTES).map(([n, l]) => { const tous = [...l.map((t, i) => [n + i, t]), ...(S.ajouts[n] || []).map(x => [x.id, x.t, 1])], f = tous.filter(x => S.coches[x[0]]).length; return `<div class="lieu"><div class="row sp"><h3 style="flex:none">${n}</h3><span class="dim">${f} / ${tous.length}</span></div>${tous.map(x => x[2] ? `<div class="row" style="flex-wrap:nowrap">${coche(x[0], esc(x[1])).replace('class="coche"', 'class="coche" style="flex:1"')}<button class="i" data-supl="${esc(n)}|${x[0]}" aria-label="Retirer ${esc(x[1])}">${ic(CROIX)}</button></div>` : coche(x[0], esc(x[1]))).join('')}<form class="row" data-liste="${n}" style="flex-wrap:nowrap;margin-top:8px"><input aria-label="Ajouter à ${n}" placeholder="Ajouter…" required><button class="b l">Ajouter</button></form></div>`; }).join('')}</div>`;
function budget() {
  const b = totalBudget();
  return `<h2>Budget prévu</h2><p class="grosse" id="btot">${eur(b.t)}</p><p id="bpers">soit ${eur(b.t / nbV())} par personne</p><p class="note">Montants de départ estimés par Claude pour ${compo()}, ${nbJours() - 1} nuits. Remplacez-les par vos vrais prix au fur et à mesure. Les dates se changent dans les <a href="#reglages">réglages</a>, les voyageurs dans <a href="#famille">Famille</a>.</p>
  <div class="g" style="gap:0 32px">${BUDGET.map(x => `<div class="poste"><label for="b-${x.id}">${x.n}<br><span class="dim" style="font-weight:400">${x.u}</span></label><input id="b-${x.id}" data-bud="${x.id}" type="number" min="0" inputmode="decimal" value="${val(x)}"><small><b id="t-${x.id}"></b> ${x.i}</small></div>`).join('')}</div><p><button class="b l" data-a="bud0">Remettre les estimations</button></p>
  <h2 style="margin-top:36px">Convertisseur</h2><div class="form" style="max-width:560px"><div><label for="ce">Euros</label><input id="ce" type="number" inputmode="decimal" value="50"></div><div><label for="cd">Dirhams</label><input id="cd" type="number" inputmode="decimal" value="${50 * S.taux}"></div><div><label for="ct">1 € en dirhams</label><input id="ct" type="number" step="0.01" min="1" inputmode="decimal" value="${S.taux}"></div></div><p><button class="b l" data-voir="argent">Banques et distributeurs sur la carte</button></p>`;
}
function majBudget() { const b = totalBudget(); $('#btot').textContent = eur(b.t); $('#bpers').textContent = `soit ${eur(b.t / nbV())} par personne`; b.l.forEach(([x, v]) => $('#t-' + x.id).textContent = eur(v) + '.'); }
const CATS = ['Repas', 'Courses', 'Transport', 'Logement', 'Sorties', 'Cadeaux', 'Santé', 'Autre'];
function depenses() {
  const t = S.depenses.reduce((a, x) => a + enEur(x), 0), b = totalBudget().t, j = Math.max(0, b - t);
  const parCat = CATS.map(c => [c, S.depenses.filter(x => x.c === c).reduce((a, x) => a + enEur(x), 0)]).filter(x => x[1]).sort((a, z) => z[1] - a[1]);
  return `<h2>Carnet de dépenses</h2><div class="deux"><div><p class="grosse">${eur(t)}</p><div class="jauge"><i style="width:${Math.min(100, t / b * 100)}%"></i></div><p>${t > b ? `Budget dépassé de ${eur(t - b)}.` : `Il reste ${eur(j)} sur ${eur(b)}.`}</p>${parCat.map(([c, v]) => `<div class="row sp"><span>${c}</span><b>${eur(v)}</b></div><div class="jauge" style="margin-top:2px"><i style="width:${v / parCat[0][1] * 100}%;background:var(--mer)"></i></div>`).join('')}</div>
  <form id="f-dep" class="form" style="align-content:start"><div><label for="dm">Montant</label><input id="dm" type="number" step="0.01" min="0.01" inputmode="decimal" required></div><div><label for="dd">Monnaie</label>${choix('dd', 'DH', [['DH', 'Dirhams'], ['€', 'Euros']])}</div><div><label for="dc">Catégorie</label>${choix('dc', 'Repas', CATS.map(c => [c, c]))}</div><div><label for="dj">Date</label><input id="dj" type="date" value="${aujIci()}" required></div><div style="grid-column:1/-1"><label for="dt">Détail</label><input id="dt" placeholder="Courses au marché"></div><button class="b r">Noter la dépense</button></form></div>
  ${S.depenses.length ? [...S.depenses].sort((a, z) => z.d.localeCompare(a.d)).map(x => `<div class="ligne row sp" style="flex-wrap:nowrap"><span style="flex:1"><b>${esc(x.t || x.c)}</b><br><small>${x.c}, ${court(x.d)}</small></span><b>${x.m.toLocaleString('fr-FR')} ${x.dev}</b><button class="i" data-supd="${x.id}" aria-label="Supprimer cette dépense">${ic(CROIX)}</button></div>`).join('') : '<p class="dim">Notez la première dépense : un billet, un bagage, un acompte.</p>'}`;
}
const vols = () => `<h2>Choisir les vols</h2><p>Vol direct : environ 2 h 45. Les vacances scolaires d’été commencent le samedi 3 juillet 2027 : partir un mardi ou un mercredi évite souvent les prix les plus hauts.</p><div class="deux" style="margin-top:20px"><div>${VOLS.map(v => `<div class="ligne"><h3>${v[0]}</h3><p>Depuis ${v[1]}. ${v[2]}.</p></div>`).join('')}</div><div>${AEROPORTS.map(a => `<div class="ligne"><h3>${a[0]}</h3><p><b>${a[1]}.</b> ${a[2]}</p></div>`).join('')}</div></div><p class="note">Fréquences relevées en décembre 2026 : le programme d’été peut changer. Ne comptez pas sur la ligne 16 à Clichy-Montfermeil, annoncée pour 2027 avec un risque de nouveau retard.</p><div class="row"><a class="b r" target="_blank" rel="noopener" href="https://www.google.com/travel/flights?hl=fr&q=${encodeURIComponent(`vols Paris Tanger ${S.depart} ${S.retour}`)}">Voir les vols à mes dates</a><a class="b l" target="_blank" rel="noopener" href="https://www.google.com/travel/flights/flights-from-paris-to-tangier.html?gl=FR&hl=fr">Comparer les compagnies</a></div>`;
const pratique = () => `<h2>Tout savoir avant de partir</h2><div class="g" style="margin-top:20px">${PRATIQUE.map(p => `<div class="lieu"><h3>${p[0]}</h3><p>${p[1]}</p></div>`).join('')}</div><h2 style="margin-top:36px">Sources</h2><p class="dim">Consultées le 18 décembre 2026. Recontrôlez les formalités un mois avant le départ.</p><ul>${SOURCES.map(s => `<li>${lien(s[1], s[0])}</li>`).join('')}</ul>`;
const urgences = () => `<h2>Urgences au Maroc</h2><div class="deux" style="margin-top:14px"><div>${URGENCES.map(u => `<div class="ligne row sp"><span>${u[0]}</span><a class="tel" href="tel:${u[1]}">${u[1]}</a></div>`).join('')}<p class="dim">Si un numéro ne répond pas, demandez à l’hôtel ou à une pharmacie d’appeler : les lignes varient selon les villes.</p></div><div><div class="ligne"><h3>Consulat général de France à Tanger</h3><p>2, place de France, entrée à l’angle des rues de Hollande et de Belgique.</p><p>${lien(G('Consulat général de France Tanger'), 'Itinéraire')}</p></div><div class="ligne"><h3>Hôpital</h3><p>CHU Mohammed VI et hôpital Mohammed V pour le public. Les cliniques privées demandent souvent une avance : appelez d’abord votre assistance.</p><p>${lien(G('hôpital urgences Tanger'), 'Le plus proche')} · ${lien(G('pharmacie de garde Tanger'), 'Pharmacie de garde')}</p><p><button class="b l" data-voir="pharmacie">Pharmacies sur la carte</button></p></div><div class="ligne"><h3>Nos informations</h3><label for="n-log">Adresse du logement</label><textarea id="n-log" data-note="log" rows="2">${esc(S.notes.log)}</textarea><label for="n-ass" style="margin-top:10px">Téléphone de l’assistance</label><input id="n-ass" data-note="ass" type="tel" value="${esc(S.notes.ass)}"><label for="n-con" style="margin-top:10px">Contact sur place</label><input id="n-con" data-note="con" value="${esc(S.notes.con)}"><p><small>Enregistré seulement sur ce téléphone.</small></p></div></div></div>`;

/* ---------- Prières ---------- */
let mSel = null;
function prieres() {
  const d = aujMaroc(), p = calcul(d), s = suivante(); mSel ||= S.depart.slice(0, 7);
  const [a, m] = mSel.split('-').map(Number), n = new Date(Date.UTC(a, m, 0)).getUTCDate();
  return `<div class="deux"><div class="cadran"><h2>${esc(S.ville)}</h2><p>${long(d)}<br>${hegire(d)} <small style="color:inherit">(le Maroc peut différer d’un jour)</small></p><table>${Object.keys(NOMS).map(k => `<tr${k === s.k && p[k] === s.t ? ' class="now"' : ''}><td>${NOMS[k]}</td><td>${hm(p[k])}</td></tr>`).join('')}</table><p>Prochaine : ${NOMS[s.k]} dans <b id="rest">${dans(s.t - Date.now())}</b></p></div>
  <div><h3 style="margin-top:18px">Rappels</h3><p>${apercu ? 'Les notifications ne marchent pas dans cet aperçu. Elles s’activent une fois le site en ligne.' : S.notif ? `Activés, ${+S.avance ? S.avance + ' min avant et ' : ''}à l’heure de la prière${S.sejour ? ', du ' + court(S.depart) + ' au ' + court(S.retour) : ''}.` : 'Désactivés pour l’instant.'}</p><p><a class="b r" href="#reglages">Régler les rappels</a></p><h3 style="margin-top:22px">Qibla</h3><p>À ${qibla()}° depuis le nord, soit presque plein est. Avec la boussole du téléphone, tournez-vous jusqu’à lire cet angle, loin des objets métalliques.</p><h3 style="margin-top:22px">Méthode</h3><p>Celle du ministère marocain des Habous : Fajr à 19°, Isha à 17°. Sur les jours de 2026 contrôlés, l’écart avec le calendrier officiel est d’une minute au plus. Sur place, suivez l’adhân de la mosquée.</p><p><button class="b l" data-voir="mosquee">Voir les mosquées sur la carte</button></p></div></div>
  <div class="row sp" style="margin-top:34px;flex-wrap:nowrap"><button class="i" data-mois="-1" aria-label="Mois précédent">${ic('M15 5l-7 7 7 7')}</button><h2 style="text-align:center;font-size:1.6rem">${new Date(Date.UTC(a, m - 1, 1)).toLocaleDateString('fr-FR', {month: 'long', year: 'numeric', timeZone: 'UTC'})}</h2><button class="i" data-mois="1" aria-label="Mois suivant">${ic('M9 5l7 7-7 7')}</button></div>
  <div class="scroll"><table class="mois"><thead><tr><th>Jour</th><th>Fajr</th><th>Lever</th><th>Dhuhr</th><th>Asr</th><th>Magh.</th><th>Isha</th></tr></thead><tbody>${Array.from({length: n}, (_, i) => { const x = `${mSel}-${deux(i + 1)}`, q = calcul(x); return `<tr${enSejour(x) ? ' class="v"' : ''}><td>${fmt(x, {weekday: 'short'}).replace('.', '')} ${i + 1}</td>${Object.keys(NOMS).map(k => `<td>${hm(q[k])}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div><p class="dim">Les jours du voyage sont surlignés. Heures données à GMT${+S.utc ? '+1' : ''}.</p>`;
}

/* ---------- Réglages ---------- */
const inter = (id, v, t) => `<label class="inter" for="${id}">${t}<input type="checkbox" id="${id}"${v ? ' checked' : ''}></label>`;
function reglages() {
  const perm = 'Notification' in window ? Notification.permission : 'absent';
  return `<h2>Réglages</h2><div class="deux regl" style="margin-top:20px"><div>
  <div class="bloc"><h3>Le voyage</h3><div class="form"><div><label for="r-depart">Départ</label><input id="r-depart" type="date" value="${S.depart}"></div><div><label for="r-retour">Retour</label><input id="r-retour" type="date" value="${S.retour}"></div></div><p class="dim">Dates provisoires : mettez les vôtres, tout le site se recalcule.</p><p><a href="#famille">Modifier les voyageurs</a> (${compo()})</p></div>
  <div class="bloc"><h3>Affichage</h3><div class="form"><div><label for="r-theme">Thème</label>${choix('r-theme', S.theme, [['auto', 'Comme le téléphone'], ['light', 'Clair'], ['dark', 'Nuit']])}</div></div>${inter('r-grand', S.grand, 'Texte plus grand')}</div>
  <div class="bloc"><h3>Sauvegarde</h3><p>Vos données restent sur ce téléphone. Copiez-les pour les mettre sur un autre.</p><textarea id="sauv" rows="3" aria-label="Sauvegarde à copier ou à coller" placeholder="Collez ici une sauvegarde pour la restaurer"></textarea><div class="row" style="margin-top:10px"><button class="b l" data-a="copier">Copier mes données</button><button class="b l" data-a="coller">Restaurer</button><button class="b l" data-a="zero">Tout effacer</button></div></div></div>
  <div><div class="bloc"><h3>Prières et notifications</h3><div class="form"><div><label for="r-ville">Ville</label>${choix('r-ville', S.ville, Object.keys(VILLES).map(v => [v, v]))}</div><div><label for="r-utc">Heure du Maroc</label>${choix('r-utc', S.utc, [[0, 'GMT (actuelle)'], [1, 'GMT+1 (ancienne)']])}</div></div>
  ${apercu ? '<p class="note">Aperçu : les notifications et les fichiers d’agenda fonctionneront une fois le site publié sur GitHub.</p>' : `<div class="row">${S.notif && perm === 'granted' ? '<button class="b l" data-a="notif0">Désactiver les notifications</button>' : '<button class="b r" data-a="notif1">Activer les notifications</button>'}<button class="b l" data-a="essai">Faire un essai</button></div>${perm === 'denied' ? '<p class="note">Les notifications sont bloquées : autorisez-les dans les réglages du navigateur pour ce site.</p>' : ''}${perm === 'absent' ? '<p class="note">Sur iPhone, ajoutez d’abord le site à l’écran d’accueil, puis ouvrez-le depuis son icône.</p>' : ''}`}
  <h3 style="margin:22px 0 8px;font-size:1.1rem">Prières à rappeler</h3>${CINQ.map(k => inter('r-p-' + k, S.prieres[k], NOMS[k])).join('')}
  <div class="form"><div><label for="r-avance">Rappel avant l’heure</label>${choix('r-avance', S.avance, [[0, 'Aucun'], [5, '5 min'], [10, '10 min'], [15, '15 min'], [30, '30 min']])}</div><div><label for="r-son">Son, appli ouverte</label>${choix('r-son', S.son, [['bip', 'Carillon doux'], ['adhan', 'Adhân (adhan.mp3)'], ['muet', 'Aucun']])}</div></div>${inter('r-sejour', S.sejour, 'Seulement pendant le voyage')}
  <details style="margin:14px 0"><summary style="min-height:44px;padding:10px 0;font-weight:600;cursor:pointer">Ajuster de quelques minutes</summary><div class="form">${CINQ.map(k => `<div><label for="r-a-${k}">${NOMS[k]}</label><input id="r-a-${k}" type="number" min="-30" max="30" inputmode="numeric" value="${S.ajust[k]}"></div>`).join('')}</div></details>
  <div class="note"><p><b>Les notifications partent quand l’appli est ouverte</b> ou gardée en arrière-plan. Le téléphone peut l’endormir.</p><p>Pour un rappel même appli fermée, ajoutez les prières du voyage à l’agenda. Vérifiez ensuite que l’alerte est bien présente sur un événement.</p>${apercu ? '' : '<div class="row"><button class="b" data-a="icsp">Prières dans l’agenda</button><button class="b l" data-a="icsj">Programme dans l’agenda</button></div>'}</div></div></div></div>`;
}

/* ---------- Agenda (.ics) ---------- */
const ics = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
const txt = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
/* Les lignes d'un fichier .ics sont limitées à 75 octets. */
function plier(l) { let r = '', n = 0; for (const c of l) { const o = new TextEncoder().encode(c).length; if (n + o > 73) { r += '\r\n '; n = 1; } r += c; n += o; } return r; }
function agenda(nom, ev) {
  const z = ics(Date.now()), l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cap sur Tanger//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  ev.forEach(e => l.push('BEGIN:VEVENT', `UID:${e.id}@cap-sur-tanger`, 'DTSTAMP:' + z, 'DTSTART:' + ics(e.t), 'DTEND:' + ics(e.t + e.m * 6e4), 'SUMMARY:' + txt(e.n), ...e.al.flatMap(a => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(e.n), `TRIGGER:-PT${a}M`, 'END:VALARM']), 'END:VEVENT'));
  l.push('END:VCALENDAR');
  const u = URL.createObjectURL(new Blob([l.map(plier).join('\r\n') + '\r\n'], {type: 'text/calendar;charset=utf-8'})), a = document.createElement('a');
  a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4);
  avis('Fichier prêt : ouvrez-le pour l’ajouter à votre agenda.');
}
const evPrieres = () => Array.from({length: nbJours()}, (_, i) => plus(S.depart, i)).flatMap(d => { const p = calcul(d); return CINQ.filter(k => S.prieres[k]).map(k => ({id: d + k, t: p[k], m: 15, n: `${NOMS[k]} (${S.ville})`, al: +S.avance ? [S.avance, 0] : [0]})); });
const evJours = () => Array.from({length: nbJours()}, (_, i) => i).flatMap(i => jour(i).a.map((a, k) => { const [h, m] = a[0].split(':').map(Number); return {id: `j${i}-${k}`, t: num(plus(S.depart, i)) + (h * 60 + m - S.utc * 60) * 6e4, m: 60, n: a[1], al: [30]}; }));

/* ---------- Notifications ---------- */
let ctx;
function carillon() {
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); [523, 659, 784].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * .45; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.25, t + .04); g.gain.exponentialRampToValueAtTime(.001, t + 1.4); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1.5); }); } catch {}
}
function sonner() { if (S.son === 'muet') return; if (S.son === 'adhan') { const a = new Audio('adhan.mp3'); a.onerror = carillon; a.play().catch(carillon); } else carillon(); }
async function notifier(titre, corps, tag, son = true) {
  avis(`${titre}. ${corps}`); if (son) sonner();
  if (apercu || !('Notification' in window) || Notification.permission !== 'granted') return;
  const o = {body: corps, tag, icon: 'icone-192.png', badge: 'icone-192.png', vibrate: [200, 100, 200], lang: 'fr'};
  try { const r = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration(); if (r) await r.showNotification(titre, o); else new Notification(titre, o); } catch {}
}
function verifier() {
  if (!S.notif) return;
  const d = aujMaroc(), n = Date.now(); if (S.sejour && !enSejour(d)) return;
  const p = calcul(d);
  for (const k of CINQ) if (S.prieres[k]) for (const av of new Set([+S.avance, 0])) {
    const t = p[k] - av * 6e4, id = `${d}-${k}-${av ? 'avant' : 'heure'}`;
    if (n >= t && n < t + 3 * 6e4 && !S.vus.includes(id)) { S.vus = [...S.vus, id].slice(-20); ecrire(); notifier(av ? `${NOMS[k]} dans ${Math.max(1, Math.round((p[k] - n) / 6e4))} min` : `C’est l’heure de ${NOMS[k]}`, `${S.ville}, ${hm(p[k])}`, id, !av); }
  }
}

/* ---------- Navigation ---------- */
const VUES = {famille, carte: CARTE.html, programme, lieux, excursions, table, parler, etapes, listes, budget, depenses, vols, pratique, urgences, prieres, reglages};
const GROUPES = {
  lieux: [['lieux', 'Lieux'], ['carte', 'Carte'], ['excursions', 'Excursions'], ['table', 'À table'], ['parler', 'Parler']],
  etapes: [['etapes', 'À faire', [['etapes', 'Étapes'], ['listes', 'Listes'], ['famille', 'Famille']]], ['budget', 'Argent', [['budget', 'Budget'], ['depenses', 'Dépenses'], ['vols', 'Vols']]], ['pratique', 'Infos', [['pratique', 'Pratique'], ['urgences', 'Urgences']]]]
};
const derniere = {}; /* dernière page ouverte dans chaque partie de « Préparer » */
const dedans = (x, v) => x[0] === v || (x[2] || []).some(y => y[0] === v);
let vue = '';
function aller(haut) {
  const h = location.hash.slice(1), v = VUES[h] ? h : 'accueil'; vue = v;
  $('#v-accueil').hidden = v !== 'accueil'; $('#v-vue').hidden = v === 'accueil';
  const g = Object.keys(GROUPES).find(k => GROUPES[k].some(x => dedans(x, v)));
  $('#soustabs').innerHTML = g ? `<div>${GROUPES[g].map(x => `<button data-go="${derniere[x[0]] || x[0]}"${dedans(x, v) ? ' aria-current="page"' : ''}>${x[1]}</button>`).join('')}</div>` : '';
  const partie = g && GROUPES[g].find(x => x[2] && dedans(x, v)); if (partie) derniere[partie[0]] = v;
  $('#sous2').hidden = !partie;
  $('#sous2').innerHTML = partie ? partie[2].map(x => `<button data-go="${x[0]}"${x[0] === v ? ' aria-current="page"' : ''}>${x[1]}</button>`).join('') : '';
  $('#soustabs').hidden = !g;
  document.querySelectorAll('nav a').forEach(a => { const c = a.hash.slice(1); c === v || c === g ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  CARTE.fermer();
  if (v === 'accueil') accueil(); else $('#vue').innerHTML = VUES[v]();
  if (v === 'carte') CARTE.ouvrir({esc, apercu});
  if (v === 'budget') majBudget();
  if (haut) scrollTo(0, 0);
  for (const s of ['#soustabs [aria-current]', '#jours [aria-current]']) { const e = $(s); if (e) e.parentElement.scrollLeft = e.offsetLeft - e.parentElement.offsetLeft - e.parentElement.clientWidth / 2 + 40; }
}
const refaire = () => {
  const a = document.activeElement, s = a?.id ? '#' + CSS.escape(a.id) : a?.dataset?.coche ? `[data-coche="${CSS.escape(a.dataset.coche)}"]` : '';
  aller(false); if (s) document.querySelector(`#v-vue:not([hidden]) ${s}`)?.focus({preventScroll: true});
};
function apparence() { if (S.theme !== 'auto') document.documentElement.dataset.theme = S.theme; else if (!apercu) delete document.documentElement.dataset.theme; document.documentElement.classList.toggle('grand', !!S.grand); }

const echange = k => { const a = jour(jSel), b = jour(jSel + k), na = S.notes[jSel], nb = S.notes[jSel + k]; S.jours[jSel] = structuredClone(b); S.jours[jSel + k] = structuredClone(a); S.notes[jSel] = nb || ''; S.notes[jSel + k] = na || ''; jSel += k; };
const DEFAIRE = {avant: 'Journées échangées.', apres: 'Journées échangées.', origine: 'Proposition de départ remise.', bud0: 'Estimations remises.', coller: 'Données restaurées. Réactivez les notifications.', zero: 'Tout a été effacé.'};
const ACTIONS = {
  avant: () => echange(-1), apres: () => echange(1), origine: () => { delete S.jours[jSel]; },
  voyageur: () => { S.famille.push({id: 'v' + Date.now(), n: '', a: '', p: ''}); },
  bud0: () => { S.budget = {}; },
  copier: async () => { const t = JSON.stringify({...S, vus: []}); $('#sauv').value = t; try { await navigator.clipboard.writeText(t); avis('Données copiées.'); } catch { $('#sauv').select(); avis('Copiez le texte sélectionné.'); } return false; },
  coller: () => { try { const o = JSON.parse($('#sauv').value); if (!o || !/^\d{4}-\d\d-\d\d$/.test(o.depart) || !/^\d{4}-\d\d-\d\d$/.test(o.retour) || !VILLES[o.ville] || (o.famille && (!Array.isArray(o.famille) || !o.famille.length))) throw 0; S = fusion(o); S.notif = false; jSel = mSel = null; apparence(); } catch { avis('Ce texte n’est pas une sauvegarde valide. Copiez-la en entier.'); return false; } },
  zero: () => { S = structuredClone(DEFAUT); jSel = mSel = null; apparence(); },
  notif1: async () => { if (!('Notification' in window)) { avis('Ajoutez d’abord le site à l’écran d’accueil.'); return false; } const p = await Notification.requestPermission(); S.notif = p === 'granted'; avis(S.notif ? 'Notifications activées.' : 'Autorisation refusée par le téléphone.'); },
  notif0: () => { S.notif = false; avis('Notifications désactivées.'); },
  essai: () => { const s = suivante(); notifier('Essai réussi', `Prochaine prière : ${NOMS[s.k]} à ${hm(s.t)}`, 'essai'); return false; },
  icsp: () => { agenda('prieres-tanger.ics', evPrieres()); return false; }, icsj: () => { agenda('programme-tanger.ics', evJours()); return false; }
};

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.annuler) return annuler();
  const avant = JSON.stringify(S), jAvant = jSel;
  if (d.go) { location.hash = d.go; return; }
  if (d.type || d.zone || d.carte || d.point) return CARTE.clic(b);
  if (d.voir) { CARTE.seul(d.voir); location.hash = 'carte'; return; }
  if (d.jour) jSel = +d.jour;
  else if (d.sup) modifier(jSel).a.splice(+d.sup, 1);
  else if (d.fav) { S.favoris = S.favoris.includes(d.fav) ? S.favoris.filter(x => x !== d.fav) : [...S.favoris, d.fav]; sauver(); if (cat === 'Favoris') $('#liste').innerHTML = listeLieux(); else b.setAttribute('aria-pressed', S.favoris.includes(d.fav)); return; }
  else if (d.cat) { cat = d.cat; document.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x.dataset.cat === cat)); $('#liste').innerHTML = listeLieux(); return; }
  else if (d.supl) { const [n, id] = d.supl.split('|'); S.ajouts[n] = S.ajouts[n].filter(x => x.id !== id); delete S.coches[id]; }
  else if (d.supv) { S.famille = S.famille.filter(x => x.id !== d.supv); delete S.coches['val-' + d.supv]; }
  else if (d.supd) S.depenses = S.depenses.filter(x => x.id !== d.supd);
  else if (d.mois) { const [a, m] = mSel.split('-').map(Number); mSel = cle(Date.UTC(a, m - 1 + +d.mois, 1)).slice(0, 7); }
  else if (d.a) { if (await ACTIONS[d.a]() === false) return; }
  else return;
  sauver(); refaire();
  const t = d.sup ? 'Activité retirée.' : d.supl ? 'Ligne retirée.' : d.supv ? 'Voyageur retiré.' : d.supd ? 'Dépense supprimée.' : DEFAIRE[d.a];
  if (t) annulable(t, avant, jAvant);
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, v = i => $('#' + i).value.trim(), id = 'x' + Date.now();
  if (f.id === 'f-act') { const l = LIEUX.find(x => x.id === v('al')), t = v('at') || (l && l.n); if (!t) return avis('Choisissez un lieu ou écrivez une activité.'); modifier(jSel).a.push([v('ah'), t, l ? l.id : undefined]); }
  else if (f.id === 'f-dep') S.depenses.push({id, m: +v('dm'), dev: v('dd'), c: v('dc'), d: v('dj'), t: v('dt')});
  else if (f.dataset.liste) (S.ajouts[f.dataset.liste] ||= []).push({id, t: f.querySelector('input').value.trim()});
  sauver(); refaire();
});
document.addEventListener('input', e => {
  const t = e.target, n = parseFloat(t.value) || 0;
  if (t.id === 'rech') { rech = t.value; $('#liste').innerHTML = listeLieux(); }
  else if (t.dataset.bud) { S.budget[t.dataset.bud] = Math.max(0, n); majBudget(); sauver(); }
  else if (t.dataset.note) { S.notes[t.dataset.note] = t.value; sauver(); }
  else if (t.id === 'jnote') { S.notes[jSel] = t.value; sauver(); }
  else if (t.id === 'jnom') { modifier(jSel).n = t.value; sauver(); }
  else if (t.id === 'ce') $('#cd').value = (n * S.taux).toFixed(0);
  else if (t.id === 'cd') $('#ce').value = (n / S.taux).toFixed(2);
  else if (t.id === 'ct' && n > 0) { S.taux = n; $('#cd').value = ($('#ce').value * n).toFixed(0); sauver(); }
});
document.addEventListener('change', e => {
  const t = e.target, i = t.id;
  if (t.dataset.coche) { S.coches[t.dataset.coche] = t.checked; sauver(); if (vue !== 'accueil') refaire(); return; }
  if (t.dataset.fam) { const x = S.famille.find(y => y.id === t.dataset.id), f = t.dataset.fam; x[f] = f === 'a' ? (t.value === '' ? '' : Math.min(120, Math.max(0, Math.round(+t.value || 0)))) : t.value.trim(); sauver(); refaire(); return; }
  if (!i.startsWith('r-')) return;
  const k = i.slice(2), borne = (v, a, z) => Math.min(z, Math.max(a, Math.round(+v || 0)));
  if (k === 'depart') { if (!t.value) return refaire(); const n = nbJours() - 1; S.depart = t.value; S.retour = plus(S.depart, n || 14); jSel = mSel = null; }
  else if (k === 'retour') { if (!t.value || t.value <= S.depart) { avis('Le retour doit être après le départ.'); return refaire(); } if (ecart(S.depart, t.value) > 90) { avis('Le séjour est limité à 90 jours.'); return refaire(); } S.retour = t.value; jSel = null; }
  else if (k.startsWith('p-')) S.prieres[k.slice(2)] = t.checked;
  else if (k.startsWith('a-')) { S.ajust[k.slice(2)] = borne(t.value, -30, 30); sauver(); return; }
  else if (k === 'grand' || k === 'sejour') S[k] = t.checked;
  else if (k === 'utc' || k === 'avance') S[k] = +t.value;
  else S[k] = t.value;
  apparence(); sauver(); refaire();
});
addEventListener('hashchange', () => aller(true));
addEventListener('visibilitychange', () => { if (!document.hidden) { verifier(); if (vue === 'accueil') accueil(); } });
setInterval(() => { verifier(); if (vue === 'accueil') { majTete(); const a = $('#h1'); if (a) { a.textContent = heureMaroc(); $('#h2').textContent = new Date().toLocaleTimeString('fr-FR', {timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit'}); } } else if (vue === 'prieres' && $('#rest')) $('#rest').textContent = dans(suivante().t - Date.now()); }, 15000);

apparence(); aller(false); verifier();
if (!apercu && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
window.tangerTest = {calcul, hm, evPrieres, totalBudget};
}
