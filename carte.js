/* Carte des mosquées, WC, restaurants, monuments, pharmacies et banques. Données © OpenStreetMap (ODbL). */
const CARTE = (() => {
  const TYPES = {
    mosquee: {n: 'Mosquées', un: 'Mosquée', c: '#0a7a52', d: 'M4 20v-8c0-4 8-4 8-8 0 4 8 4 8 8v8zM10 20v-4a2 2 0 0 1 4 0v4'},
    wc: {n: 'WC publics', un: 'WC public', c: '#1f5fc4', d: 'M3 7l3 10 3-8 3 8 3-10M22 9a3 3 0 1 0 0 6'},
    resto: {n: 'Restaurants', un: 'Restaurant', c: '#cf1f63', d: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1-4 5-4 9h4'},
    monument: {n: 'Monuments', un: 'Monument', c: '#8a5200', d: 'M3 21h18M5 21V10M10 21V10M14 21V10M19 21V10M3 10l9-6 9 6z'},
    pharmacie: {n: 'Pharmacies', un: 'Pharmacie', c: '#6d3fb0', d: 'M12 4v16M4 12h16'},
    argent: {n: 'Banques, DAB', un: 'Banque ou distributeur', c: '#3b4a54', d: 'M3 6h18v12H3zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM6 12h0M18 12h0'}
  };
  /* Zone : sud, ouest, nord, est */
  const ZONES = {Tanger: [35.715, -5.95, 35.835, -5.735], Asilah: [35.445, -6.06, 35.485, -6.0], Chefchaouen: [35.155, -5.29, 35.19, -5.24], 'Tétouan': [35.545, -5.41, 35.6, -5.33]};
  const CENTRE = {Tanger: [35.784, -5.811, 15], Asilah: [35.465, -6.036, 16], Chefchaouen: [35.1695, -5.262, 16], 'Tétouan': [35.5705, -5.369, 16]};
  const SERVEURS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
  /* Filtres et ville gardés d'une visite à l'autre. */
  let garde = {}; try { garde = JSON.parse(localStorage.getItem('carte-choix')) || {}; } catch {}
  const actifs = new Set(Array.isArray(garde.t) ? garde.t.filter(k => TYPES[k]) : ['mosquee', 'monument']);
  const garder = () => { try { localStorage.setItem('carte-choix', JSON.stringify({t: [...actifs], z: zone})); } catch {} };
  let zone = ZONES[garde.z] ? garde.z : 'Tanger', carte, calque, moi = null, rond, points = [], outils, tout = false, tour = 0;
  const $ = s => document.querySelector(s);

  function ranger(els) {
    const vu = new Set(), r = [];
    for (const e of els) {
      const t = e.tags || {}, la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon; if (la == null) continue;
      const k = t.amenity === 'toilets' ? 'wc' : t.amenity === 'place_of_worship' ? 'mosquee' : t.amenity === 'pharmacy' ? 'pharmacie' : /^(bank|atm)$/.test(t.amenity) ? 'argent' : /^(restaurant|fast_food)$/.test(t.amenity) ? 'resto' : 'monument';
      const n = t.amenity === 'atm' ? 'Distributeur' + (t.operator ? ' ' + t.operator : '') : t['name:fr'] || (/[a-z]/i.test(t.name || '') ? t.name : '') || t['name:en'] || t.name || '';
      const id = k + n + la.toFixed(k === 'wc' ? 5 : 3) + lo.toFixed(k === 'wc' ? 5 : 3); if (vu.has(id)) continue; vu.add(id);
      const i = {}; for (const [a, b] of [['h', 'opening_hours'], ['q', 'cuisine'], ['f', 'fee'], ['a', 'access'], ['r', 'wheelchair'], ['fem', 'female'], ['hom', 'male'], ['dab', 'atm']]) if (t[b]) i[a] = t[b];
      r.push([k, +la.toFixed(5), +lo.toFixed(5), n, i]);
    }
    return r;
  }
  const lire = z => { try { return JSON.parse(localStorage.getItem('carte2-' + z)); } catch { return null; } };
  async function telecharger(z) {
    const b = `(${ZONES[z].join(',')})`;
    const q = `[out:json][timeout:40];(nwr[amenity=toilets][access!=private]${b};nwr[amenity=place_of_worship][religion=muslim]${b};nwr[amenity~"^(restaurant|fast_food)$"][name]${b};nwr[amenity~"^(pharmacy|bank|atm)$"]${b};nwr[historic][name]${b};nwr[tourism~"^(museum|attraction|viewpoint)$"][name]${b};);out center tags;`;
    for (const s of SERVEURS) {
      const c = new AbortController(), m = setTimeout(() => c.abort(), 30000);
      try {
        const r = await fetch(s, {method: 'POST', body: new URLSearchParams({data: q}), signal: c.signal}); if (!r.ok) continue;
        const j = await r.json(); if (!j.elements?.length) continue;
        const p = ranger(j.elements); try { localStorage.setItem('carte2-' + z, JSON.stringify({d: Date.now(), p})); } catch {}
        return p;
      } catch {} finally { clearTimeout(m); }
    }
    return null;
  }
  const base = z => (window.POINTS && window.POINTS[z]) || [];
  async function charger(force) {
    const n = ++tour, z = zone, m = lire(z);
    points = m?.p || base(z); dessiner();
    const vieux = !m || Date.now() - m.d > 30 * 864e5;
    if (outils.apercu || !(force || vieux)) return etat();
    etat('Recherche de la liste complète…');
    const p = await telecharger(z); if (n !== tour || !$('#plan')) return;
    if (p) { points = p; dessiner(); }
    etat(p ? '' : points.length ? m ? 'Mise à jour impossible pour l’instant : les derniers lieux connus restent affichés.' : 'Lieux enregistrés dans l’appli, relevés le 18 décembre 2026.' : 'Les lieux n’ont pas pu être chargés. Vérifiez la connexion, puis touchez « Actualiser les lieux ».');
  }
  function etat(t) { const e = $('#c-etat'); if (!e) return; e.textContent = t || (outils.apercu ? 'Aperçu : les rues et votre position s’affichent sur le site en ligne.' : ''); e.hidden = !e.textContent; }
  const metres = p => { const R = Math.PI / 180, x = (p[2] - moi[1]) * R * Math.cos(moi[0] * R), y = (p[1] - moi[0]) * R; return Math.sqrt(x * x + y * y) * 6371000; };
  const dist = m => m < 1000 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km';
  const nom = p => p[3] || (p[0] === 'mosquee' ? 'Mosquée' : TYPES[p[0]].un);
  const CUIS = {moroccan: 'marocaine', seafood: 'poisson', fish: 'poisson', pizza: 'pizza', burger: 'burger', sandwich: 'sandwich', chicken: 'poulet', italian: 'italienne', spanish: 'espagnole', mediterranean: 'méditerranéenne', french: 'française', kebab: 'kebab', asian: 'asiatique', chinese: 'chinoise', japanese: 'japonaise', sushi: 'sushi', syrian: 'syrienne', lebanese: 'libanaise', turkish: 'turque', indian: 'indienne', international: 'internationale', regional: 'régionale', grill: 'grillades', tapas: 'tapas', arab: 'arabe', barbecue: 'grillades'};
  function details(p) {
    const i = p[4] || {}, r = [];
    if (i.q === 'café') r.push('café'); else if (i.q) r.push('Cuisine ' + i.q.split(';').map(x => CUIS[x.trim()] || x.trim().replace(/_/g, ' ')).join(', '));
    if (p[0] === 'wc') { if (i.f) r.push(i.f === 'no' ? 'gratuit' : 'payant'); if (i.a === 'customers') r.push('réservé aux clients'); }
    if (p[0] === 'argent' && i.dab === 'yes') r.push('avec distributeur');
    if (i.r === 'yes') r.push('accessible en fauteuil');
    if (i.h) r.push('horaires : ' + (i.h === '24/7' ? 'jour et nuit' : i.h));
    const t = r.join(', '); return t ? t[0].toUpperCase() + t.slice(1) : '';
  }
  const yaller = p => `https://www.google.com/maps/dir/?api=1&destination=${p[1]},${p[2]}&travelmode=walking`;
  const signe = k => `<svg viewBox="0 0 24 24"><path d="${TYPES[k].d}"/></svg>`;
  const choisis = () => points.map((p, i) => [p, i]).filter(x => actifs.has(x[0][0]));
  function dessiner() {
    const e = outils.esc;
    document.querySelectorAll('[data-type]').forEach(b => { b.setAttribute('aria-pressed', actifs.has(b.dataset.type)); b.querySelector('b').textContent = points.filter(p => p[0] === b.dataset.type).length; });
    $('[data-carte=tous]').textContent = actifs.size === Object.keys(TYPES).length ? 'Tout masquer' : 'Tout afficher';
    const l = choisis();
    if (calque) {
      calque.clearLayers();
      const ms = l.map(([p, i]) => { const m = L.marker([p[1], p[2]], {title: nom(p), alt: nom(p), zIndexOffset: /resto|pharmacie|argent/.test(p[0]) ? 0 : 500, icon: L.divIcon({className: 'pt pt-' + p[0], html: signe(p[0]), iconSize: [28, 28]})})
        .bindPopup(() => `<b>${e(nom(p))}</b><br>${TYPES[p[0]].un}${moi ? ', à ' + dist(metres(p)) : ''}${details(p) ? '<br>' + e(details(p)) : ''}<br><a href="${yaller(p)}" target="_blank" rel="noopener">Y aller à pied</a>`); m._n = i; return m; });
      calque.addLayers(ms); nommer();
    }
    const c = carte ? carte.getCenter() : null, ref = moi || (c ? [c.lat, c.lng] : CENTRE[zone]), a = moi; moi = ref;
    l.forEach(x => x.m = metres(x[0])); moi = a; l.sort((x, y) => x.m - y.m);
    $('#c-titre').textContent = moi ? 'Les plus proches de vous' : 'Les plus proches du centre de la carte';
    $('#c-liste').innerHTML = l.slice(0, tout ? 400 : 15).map(x => `<li><i style="background:${TYPES[x[0][0]].c}">${signe(x[0][0])}</i><span><button data-point="${x[1]}">${e(nom(x[0]))}</button><small>${dist(x.m)}${details(x[0]) ? ' · ' + e(details(x[0])) : ''}</small></span><a href="${yaller(x[0])}" target="_blank" rel="noopener">Y aller</a></li>`).join('') || '<li>Touchez une catégorie au-dessus de la carte pour afficher ses lieux.</li>';
    $('#c-plus').hidden = tout || l.length <= 15; $('#c-plus').textContent = `Voir les ${l.length} lieux`;
  }
  function placer() {
    if (outils.apercu) return etat('Votre position s’affiche seulement sur le site en ligne.');
    if (!navigator.geolocation) return etat('La position n’est pas disponible sur cet appareil.');
    etat('Recherche de votre position…');
    navigator.geolocation.getCurrentPosition(g => {
      if (!$('#plan')) return; const c = [g.coords.latitude, g.coords.longitude], b = ZONES[zone];
      if (c[0] < b[0] - .1 || c[0] > b[2] + .1 || c[1] < b[1] - .1 || c[1] > b[3] + .1) return etat(`Vous êtes trop loin de ${zone} : ce bouton servira une fois sur place.`);
      moi = c; if (carte) { rond?.remove(); rond = L.circleMarker(c, {radius: 9, color: '#fff', weight: 3, fillColor: '#1f78ff', fillOpacity: 1}).addTo(carte).bindPopup('Vous êtes ici'); carte.setView(c, 17); } etat(''); dessiner();
    }, () => etat('Position refusée ou introuvable. Autorisez la localisation pour ce site.'), {enableHighAccuracy: true, timeout: 15000});
  }
  const html = () => `<h2>Carte des lieux utiles</h2><div class="filtres" id="c-zones" style="margin-top:14px">${Object.keys(ZONES).map(z => `<button data-zone="${z}" aria-pressed="${z === zone}">${z}</button>`).join('')}</div>
  <div class="types">${Object.entries(TYPES).map(([k, t]) => `<button data-type="${k}" aria-pressed="true" style="--c:${t.c}"><i>${signe(k)}</i><span>${t.n}</span><b></b></button>`).join('')}</div>
  <p style="margin:0 0 12px"><button class="lien" data-carte="tous"></button></p>
  <p id="c-etat" class="note" role="status" hidden></p><div id="plan" aria-label="Carte"></div>
  <div class="row" style="margin:12px 0 28px"><button class="b r" data-carte="moi">Autour de moi</button><button class="b l" data-carte="ville">Voir toute la ville</button><button class="b l" data-carte="maj">Actualiser les lieux</button></div>
  <h3 id="c-titre"></h3><ul id="c-liste"></ul><button class="b l" id="c-plus" data-carte="plus"></button>
  <div class="note"><p><b>Mosquées.</b> Ce sont toutes celles que nous avons repérées sur OpenStreetMap. Beaucoup n’y ont pas de nom, et une petite salle de quartier peut manquer. Pour la prière du vendredi, demandez sur place laquelle fait la khoutba.</p></div><div class="note"><p><b>Pharmacies.</b> La nuit et le dimanche, beaucoup sont fermées : cherchez en vitrine la liste des pharmacies de garde.</p><p><b>Distributeurs.</b> Les agences bancaires en ont souvent un, mais ce n’est pas confirmé ici. Choisissez un distributeur collé à une banque, en journée, et refusez la conversion en euros proposée à l’écran.</p></div><div class="note"><p><b>Trouver des toilettes.</b> Les WC publics sont rares et pas toujours ouverts. Pensez aussi aux mosquées, aux cafés en prenant une boisson, aux centres commerciaux, à la gare et aux stations-service. Gardez des mouchoirs et quelques pièces.</p></div>
  <p class="dim">Lieux et carte : contributeurs OpenStreetMap. Des adresses peuvent manquer ou avoir fermé, et certains restaurants servent de l’alcool. Les zones déjà regardées restent visibles hors connexion.</p>`;
  function ouvrir(o) {
    outils = o; fermer(); tout = false;
    if (window.L) {
      const [la, lo, zm] = CENTRE[zone];
      carte = L.map('plan', {scrollWheelZoom: false}).setView([la, lo], zm);
      if (!o.apercu) L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19, crossOrigin: true, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(carte);
      const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
      calque = L.markerClusterGroup({maxClusterRadius: 46, disableClusteringAtZoom: 17, showCoverageOnHover: false, spiderfyOnMaxZoom: false, animate: !calme,
        iconCreateFunction: c => { const n = c.getChildCount(), t = n > 49 ? 52 : n > 9 ? 46 : 40; return L.divIcon({className: 'grappe', html: `<span>${n}</span>`, iconSize: [t, t]}); }}).addTo(carte);
      calque.on('animationend', nommer);
      carte.on('zoomend', nommer);
      carte.on('moveend', () => { if (!moi && $('#plan')) { clearTimeout(ouvrir.t); ouvrir.t = setTimeout(() => $('#plan') && trier(), 250); } });
    }
    charger();
  }
  /* Nom lisible des groupes pour les lecteurs d'écran. */
  function nommer() { document.querySelectorAll('#plan .grappe').forEach(e => e.setAttribute('aria-label', e.textContent + ' lieux, toucher pour zoomer')); }
  /* Retrie la liste sans redessiner les repères (un message ouvert reste ouvert). */
  function trier() { const c = calque; calque = null; dessiner(); calque = c; }
  function fermer() { if (carte) { carte.remove(); carte = calque = rond = null; } }
  function clic(b) {
    const d = b.dataset;
    if (d.type) { actifs.has(d.type) ? actifs.delete(d.type) : actifs.add(d.type); tout = false; garder(); dessiner(); }
    else if (d.carte === 'tous') { const plein = actifs.size === Object.keys(TYPES).length; actifs.clear(); if (!plein) Object.keys(TYPES).forEach(k => actifs.add(k)); tout = false; garder(); dessiner(); }
    else if (d.carte === 'ville') { if (carte) { const l = choisis().map(x => [x[0][1], x[0][2]]); if (l.length) { carte.fitBounds(l, {padding: [24, 24], animate: false}); $('#plan').scrollIntoView({block: 'center'}); } } }
    else if (d.zone) { zone = d.zone; garder(); moi = null; rond?.remove(); tout = false; document.querySelectorAll('[data-zone]').forEach(x => x.setAttribute('aria-pressed', x.dataset.zone === zone)); const [la, lo, z] = CENTRE[zone]; carte?.setView([la, lo], z, {animate: false}); charger(); }
    else if (d.carte === 'moi') placer(); else if (d.carte === 'maj') charger(true); else if (d.carte === 'plus') { tout = true; trier(); }
    else if (d.point && carte) { const p = points[d.point]; carte.setView([p[1], p[2]], 18, {animate: false}); calque.eachLayer(m => { if (m._n === +d.point) calque.zoomToShowLayer(m, () => m.openPopup()); }); $('#plan').scrollIntoView({block: 'center'}); }
  }
  const seul = k => { actifs.clear(); actifs.add(k); };
  return {html, ouvrir, fermer, clic, seul, ranger};
})();
