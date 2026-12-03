/* BK+ — application bureau (Supabase) */
const C = window.BK_CONFIG, sb = supabase.createClient(C.url, C.key, { auth: { persistSession: true, autoRefreshToken: true } });
const $ = s => document.querySelector(s), root = $('#root');
Object.assign(ICP, { settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>', key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>', 'user-plus': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>', 'user-x': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5M22 8l-5 5"/>' });
/* Fenêtres de confirmation de l'application (remplacent celles du navigateur, qui affichaient l'adresse du site) */
function dlgBox(msg, o) { o = o || {}; return new Promise(res => {
  const d = document.createElement('div'); d.className = 'bkdlg';
  d.innerHTML = `<div class="bkdlg-in" role="dialog" aria-modal="true"><p></p>${o.input ? `<${o.multi ? 'textarea rows="3"' : 'input'} class="bkdlg-f" ${o.password ? 'type="password"' : ''} autocomplete="off">${o.multi ? '</textarea>' : ''}` : ''}<div class="bkdlg-b"><button type="button" class="bkdlg-no">${o.cancel || 'Annuler'}</button>${o.alt ? `<button type="button" class="bkdlg-alt">${o.alt}</button>` : ''}<button type="button" class="bkdlg-ok ${o.danger ? 'red' : ''}">${o.ok || 'OK'}</button></div></div>`;
  d.querySelector('p').textContent = msg; const f = d.querySelector('.bkdlg-f'); if (f && o.value) f.value = o.value; if (f && o.placeholder) f.placeholder = o.placeholder;
  const end = v => { d.remove(); document.removeEventListener('keydown', key, true); res(v); };
  const ok = () => end(o.input ? f.value : true), no = () => end(o.input ? null : false);
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); no(); } else if (e.key === 'Enter' && !(o.multi && e.shiftKey) && !(e.target.tagName === 'BUTTON')) { e.preventDefault(); e.stopImmediatePropagation(); ok(); } };
  d.querySelector('.bkdlg-ok').onclick = ok; d.querySelector('.bkdlg-no').onclick = no; if (o.alt) d.querySelector('.bkdlg-alt').onclick = () => end('alt'); d.onclick = e => { if (e.target === d) no(); };
  document.addEventListener('keydown', key, true); document.body.appendChild(d); setTimeout(() => (f || d.querySelector('.bkdlg-ok')).focus(), 30); }); }
const ask = (msg, o) => dlgBox(msg, { danger: /supprim|retirer/i.test(msg), ...(o || {}) });
const askText = (msg, value, o) => dlgBox(msg, { input: true, value: value || '', ...(o || {}) });
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const monday = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const JOURS = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];
const lbl = (s, long) => { const d = new Date(s + 'T12:00'); return long ? d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : JOURS[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' ' + d.toLocaleDateString('fr-FR', { month: 'short' }); };
const hh = t => t ? t.slice(0, 5).replace(':', 'h') : '';
const fin = (t, dur) => { if (!t) return ''; const [h, m] = t.split(':').map(Number), x = h * 60 + m + Math.round((+dur || 1) * 60); return pad(Math.floor(x / 60) % 24) + 'h' + pad(x % 60); };
const fdate = d => new Date(d).toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 3000); }

const STAT_D = { nouvelle: ['Nouvelle', 't-new'], affaire: ['En affaire', 't-aff'], planifiee: ['Planifiée', 't-pla'], archivee: ['Archivée', 't-arc'] };
const STAT_I = { planifiee: 'Planifiée', enroute: 'En route', encours: 'En cours', controle: 'À contrôler', attente: 'En attente', reprendre: 'À reprendre', cloturee: 'Clôturée' };
const SC = { planifiee: '#2239A9', enroute: '#6D28D9', encours: '#B45309', controle: '#C2410C', attente: '#64748B', reprendre: '#DC2626', cloturee: '#0E9F6E' };

let me = null, view = 'planning', techs = [], demandes = [], filtre = 'nouvelle', chan = null;
let mode = 'semaine', week = monday(new Date()), day = iso(new Date()), inter = [], absences = [];
const T = id => techs.find(t => t.id === id) || { nom: '?', couleur: '#8B8FA3' };
const stripe = ids => { const c = ids.map(id => T(id).couleur); if (c.length < 2) return c[0] || '#8B8FA3'; const s = 100 / c.length; return 'linear-gradient(to bottom,' + c.map((x, k) => `${x} ${k * s}% ${(k + 1) * s}%`).join(',') + ')'; };
const avatars = ids => ids.map(id => `<span class="av" style="background:${T(id).couleur}" title="${E(T(id).nom)}">${E(T(id).nom[0])}</span>`).join('');
const names = ids => ids.map(id => T(id).nom).join(' + ');

/* ================= Connexion ================= */
function loginView(msg) {
  root.innerHTML = `<div class="login"><form id="lf" autocomplete="on"><img src="../logo-bk.png" alt="BK+"><h1>Connexion</h1><p>Application BK+ · accès réservé à l’équipe.</p>
  <label for="em">E-mail</label><input id="em" type="email" autocomplete="username" required>
  <label for="pw">Mot de passe</label><input id="pw" type="password" autocomplete="current-password" required>
  <button class="btn btn-grad" type="submit">Se connecter</button><button class="link" type="button" id="fg">Mot de passe oublié ?</button>
  <div class="msg ${msg ? 'err on' : ''}" id="m">${msg ? E(msg) : ''}</div></form></div>`;
  $('#lf').onsubmit = async e => { e.preventDefault(); const b = e.submitter; b.disabled = true;
    const { error } = await sb.auth.signInWithPassword({ email: $('#em').value.trim(), password: $('#pw').value });
    b.disabled = false; if (error) { const m = $('#m'); m.className = 'msg err on'; m.textContent = 'E-mail ou mot de passe incorrect.'; } };
  $('#fg').onclick = () => { const m = $('#m'); m.className = 'msg ok on'; m.textContent = 'Demandez à un membre du bureau (Alan, Julie ou Bastien) : dans l’application, menu « Équipe & accès », il vous crée un nouveau mot de passe en 10 secondes.'; };
}
function newPasswordView() {
  root.innerHTML = `<div class="login"><form id="np"><img src="../logo-bk.png" alt="BK+"><h1>Nouveau mot de passe</h1><p>Au moins 10 caractères.</p>
  <label for="pw">Nouveau mot de passe</label><input id="pw" type="password" autocomplete="new-password" minlength="10" required>
  <button class="btn btn-grad" type="submit">Enregistrer</button><div class="msg" id="m"></div></form></div>`;
  $('#np').onsubmit = async e => { e.preventDefault(); const { error } = await sb.auth.updateUser({ password: $('#pw').value }); const m = $('#m');
    if (error) { m.className = 'msg err on'; m.textContent = 'Impossible : ' + error.message; } else { history.replaceState(null, '', location.pathname); start(); } };
}

/* ================= Démarrage ================= */
let started = false;
async function start() {
  if (started) return; started = true;
  const { data: { session } } = await sb.auth.getSession(); if (!session) { started = false; return loginView(); }
  const T0 = performance.now(), h = location.hash.slice(1); view = ['planning', 'recherche', 'demandes', 'controle', 'devis', 'affaires', 'chantiers', 'clients', 'articles', 'parametres', 'facturer'].includes(h) ? h : 'planning';
  /* Démarrage : profil, équipe et planning sont chargés en même temps (et non plus l'un après l'autre) */
  const [{ data: p }, r] = await Promise.all([sb.from('profils').select('*').eq('id', session.user.id).maybeSingle(), sb.from('techniciens').select('*').eq('actif', true).order('ordre'), view === 'planning' ? loadPlanning().then(() => { go.pre = true; }, () => { }) : null]);
  const T1 = performance.now();
  if (p && p.actif && p.role === 'technicien') { location.replace('tech.html'); return; }
  if (!p || p.role !== 'bureau' || !p.actif) { started = false; root.innerHTML = `<div class="login"><form><img src="../logo-bk.png" alt=""><h1>Accès non activé</h1><p>Votre compte (${E(session.user.email)}) n’a pas encore d’accès bureau.</p><button class="btn btn-line" type="button" id="out">Se déconnecter</button></form></div>`; $('#out').onclick = () => sb.auth.signOut(); return; }
  me = p; shell(); techs = r.data || [];
  const bg = Promise.all([loadDemandes(), loadAffaires()]); if (view === 'demandes' || view === 'affaires') await bg;
  await go(view); listen(); badgeC(); const T2 = performance.now();
  if (T2 - T0 > 4000) jlog('demarrage_lent', { total: Math.round(T2 - T0), session_profil_planning: Math.round(T1 - T0), affichage: Math.round(T2 - T1), view, v: (document.querySelector('script[src*="app.js"]')?.src.match(/v=(\d+)/) || [])[1] });
}
function shell() {
  root.innerHTML = `<div class="mtop"><button class="mham" id="mham" aria-label="Menu">☰</button><img src="../logo-bk.png" alt=""><b id="mtit">BK+</b><button class="mnew" id="mnew" aria-label="Planifier">+</button></div><div class="mscrim" id="mscrim"></div><div class="app"><aside class="side"><div class="brand"><img src="../logo-bk.png" alt=""><div><b>BK+</b><small>Application</small></div></div>
  <button class="nav srch" data-v="recherche">${ic('search')} Rechercher une intervention</button>
  <button class="nav" data-v="planning">${ic('calendar')} Planning</button>
  <button class="nav" data-v="demandes">${ic('inbox')} Demandes du site<span class="c" id="cn"></span></button>
  <button class="nav" data-v="affaires">${ic('briefcase')} Affaires<span class="c" id="ca"></span></button><button class="nav" data-v="chantiers">${ic('helmet')} Chantiers</button><button class="nav" data-v="clients">${ic('notebook')} Clients</button><button class="nav" data-v="articles">${ic('package')} Articles</button><button class="nav" data-v="controle">${ic('check-circle')} À contrôler<span class="c" id="cc"></span></button><button class="nav" data-v="devis">${ic('file')} Devis à faire<span class="c" id="cdv"></span></button><button class="nav" data-v="facturer">${ic('clipboard')} À facturer<span class="c" id="cfa"></span></button>
  <a class="nav" href="tech.html" id="apptech" style="text-decoration:none">${ic('smartphone')} Mon planning<small>app tech.</small></a>
  <button class="nav" data-v="parametres">${ic('settings')} Paramètres</button>
  <div class="who"><b>${E(me.nom)}</b>Accès bureau<br><button id="mdp">Mon mot de passe</button> · <button id="out">Se déconnecter</button></div></aside><main class="main" id="main"><div class="loading">Chargement…</div></main></div>`;
  $('#out').onclick = () => sb.auth.signOut(); $('#mdp').onclick = monMdp;
  /* Ordinateur : l'app technicien s'ouvre dans un onglet à côté. Téléphone / app installée : même fenêtre, et le bouton « Bureau » de l'app technicien ramène ici */
  $('#apptech').onclick = e => { if (!isMob() && !matchMedia('(display-mode: standalone)').matches && !navigator.standalone) { e.preventDefault(); window.open('tech.html', '_blank', 'noopener'); } };
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { document.body.classList.remove('mopen'); go(b.dataset.v); });
  $('#mham').onclick = () => document.body.classList.toggle('mopen'); $('#mscrim').onclick = () => document.body.classList.remove('mopen');
  $('#mnew').onclick = () => form();
}
async function go(v) {
  view = v; history.replaceState(null, '', '#' + v); const nb = document.querySelector(`[data-v="${v}"]`); if ($('#mtit') && nb) $('#mtit').textContent = nb.textContent.replace(/\d+$/, '').trim();
  document.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if (v === 'planning') { if (go.pre) { go.pre = false; return planning(); } if (inter && loadPlanning.key === range().join('')) planning(); await loadPlanning(); if (view === 'planning') planning(); }
  else if (v === 'controle' || v === 'devis') { if (listControle.c && listControle.c[v]) listControle(listControle.c[v]); await listControle(); } else if (v === 'facturer') { if (aFact.length) listFacturer(true); await listFacturer(); } else if (v === 'affaires') { await loadAffaires(); listAffaires(); } else if (v === 'chantiers') { await loadChantiers(); listChantiers(); } else if (v === 'recherche') listRecherche(); else if (v === 'clients') listClients(); else if (v === 'articles') listArticles(); else if (v === 'parametres') { if (eqData.length) listParametres(true); await listParametres(); } else listDemandes();
}
function listen() {
  if (chan) sb.removeChannel(chan);
  let tm = null; const refresh = () => { clearTimeout(tm); tm = setTimeout(async () => { badgeC(); if (view === 'planning') { await loadPlanning(); planning(); } else if (view === 'controle' || view === 'devis') await listControle(); else if (view === 'facturer') await listFacturer(); else if (view === 'chantiers') { await loadChantiers(); listChantiers(); } }, 400); };
  chan = sb.channel('bk').on('postgres_changes', { event: '*', schema: 'public', table: 'demandes' }, p => {
    if (p.eventType === 'INSERT') { demandes.unshift(p.new); toast('Nouvelle demande : ' + p.new.service + ' · ' + p.new.ville); }
    else if (p.eventType === 'UPDATE') { const i = demandes.findIndex(x => x.id === p.new.id); if (i > -1) demandes[i] = p.new; }
    badge(); if (view === 'demandes') listDemandes();
  }).on('postgres_changes', { event: '*', schema: 'public', table: 'interventions' }, p => { const n = p.new || {}, o = p.old || {};
    if (n.note_reponse && !n.note_rep_lue && n.note_rep_at && !(listen.rs = listen.rs || new Set()).has(n.id + n.note_rep_at) && listen.rs.add(n.id + n.note_rep_at)) { toast('✉ Réponse de ' + (n.note_rep_par ? T(n.note_rep_par).nom : 'un technicien') + ' (' + (n.client || n.occupant || n.adresse || 'intervention') + ') : « ' + String(n.note_reponse).slice(0, 80) + ' »'); }
    refresh(); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'intervention_techs' }, refresh)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'absences' }, refresh)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'affaires' }, () => { clearTimeout(listen.ta); listen.ta = setTimeout(async () => { await loadAffaires(); listAffaires(); }, 400); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'suivi' }, () => { clearTimeout(listen.ts); listen.ts = setTimeout(async () => { if (view === 'chantiers' && !document.activeElement?.closest?.('.suivi')) { await loadChantiers(); listChantiers(); } }, 500); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'chantiers' }, () => { clearTimeout(listen.tc); listen.tc = setTimeout(async () => { if (view === 'chantiers') { await loadChantiers(); listChantiers(); } }, 400); }).subscribe();
}

/* ================= Planning ================= */
const H0 = 7, H1 = 20;                     // plage horaire affichée
let showWE = false, hidden = new Set(), planKey = '', pxFit = 0;
window.addEventListener('resize', () => { clearTimeout(window.__fitT); window.__fitT = setTimeout(() => { if (view === 'planning') { pxFit = 0; planning(); } }, 200); });
try { showWE = localStorage.getItem('bk-we') === '1'; hidden = new Set(JSON.parse(localStorage.getItem('bk-hide') || '[]')); } catch (e) { }
const saveUI = () => { try { localStorage.setItem('bk-we', showWE ? '1' : '0'); localStorage.setItem('bk-hide', JSON.stringify([...hidden])); } catch (e) { } };
const nbDays = () => showWE ? 7 : 5;
function range() { return mode === 'semaine' ? [iso(week), iso(addDays(week, 6))] : [day, day]; }
const isWE = d => [0, 6].includes(new Date(d + 'T12:00').getDay());
const weOn = () => showWE || inter.some(i => { const g = new Date(i.date + 'T12:00').getDay(); return g === 0 || g === 6; });
async function loadPlanning() {
  const [a, b] = range(); loadPlanning.key = a + b;
  let [r1, r2] = await Promise.all([
    sb.from('interventions').select(window.__noHx ? '*, intervention_techs(tech_id), pieces(id)' : '*, intervention_techs(tech_id,heure,duree), pieces(id)').gte('date', a).lte('date', b),
    sb.from('absences').select('*').gte('date', a).lte('date', b)]);
  if (r1.error && !window.__noHx) { window.__noHx = true; r1 = await sb.from('interventions').select('*, intervention_techs(tech_id), pieces(id)').gte('date', a).lte('date', b); }
  if (r1.error) return toast('Erreur : ' + r1.error.message);
  inter = (r1.data || []).map(i => ({ ...i, techs: i.intervention_techs.map(x => x.tech_id), hx: Object.fromEntries(i.intervention_techs.filter(x => x.heure).map(x => [x.tech_id, x])), nbPieces: i.pieces.length }));
  absences = r2.data || [];
}
/* Jours fériés (France métropolitaine) */
const FER = {};
function feries(y) { if (FER[y]) return FER[y];
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  const P = new Date(y, mo - 1, da, 12), o = {};
  [['01-01', 'Jour de l’an'], ['12-24', 'Veille de Noël'], ['12-31', 'Saint-Sylvestre'], ['05-01', 'Fête du Travail'], ['05-08', 'Victoire 1945'], ['07-14', 'Fête nationale'], ['08-15', 'Assomption'], ['11-01', 'Toussaint'], ['11-11', 'Armistice'], ['12-25', 'Noël']].forEach(([md, n]) => o[y + '-' + md] = n);
  o[iso(addDays(P, 1))] = 'Lundi de Pâques'; o[iso(addDays(P, 39))] = 'Ascension'; o[iso(addDays(P, 50))] = 'Lundi de Pentecôte';
  return FER[y] = o; }
const ferie = d => feries(+d.slice(0, 4))[d] || '';
const sortI = (a, b) => (b.epingle - a.epingle) || (a.heure || '').localeCompare(b.heure || '');
const isAllDay = i => i.epingle || !i.heure;
const mins = t => { const [h, m] = String(t || '00:00').split(':').map(Number); return h * 60 + (m || 0); };
const hm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const tint = (hex, a) => { const h = (hex || '#8B8FA3').replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(x => x + x).join('') : h, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
const icoOf = i => (i.demande_id ? ic('camera') : '') + (i.nbPieces ? ic('paperclip') : '') + (i.materiel.length ? ic('package') : '') + (i.recurrent ? '↻' : '') + (i.chantier_id ? ic('helmet') : '');
/* Horaire propre à un technicien dans une intervention d'équipe (ex. il part plus tôt) */
const forT = (i, t) => { const o = i && i.hx && i.hx[t]; return o && o.heure && !isAllDay(i) ? { ...i, heure: o.heure, duree: o.duree, perso: true } : i; };
const visTechs = () => techs.filter(t => !hidden.has(t.id));
const isBureau = t => /bureau/i.test(t.fonction || '');

/* Une intervention placée dans la grille horaire */
function ev(i, t, px, col, cols) {
  const s = Math.max(mins(i.heure), H0 * 60), e = Math.min(mins(i.heure) + Math.round((+i.duree || 1) * 60), H1 * 60);
  const top = (s - H0 * 60) / 60 * px, h = Math.max((e - s) / 60 * px, 20), c = T(t).couleur;
  const short = h < 40, title = i.type === 'intervention' ? (i.client || i.occupant || i.ville || 'Intervention') : i.travaux;
  return `<div class="ev ${i.statut === 'cloturee' ? 'cl' : ''} ${short ? 'sh' : ''}" draggable="true" data-id="${i.id}" data-tech="${t}" title="${E(hh(i.heure) + '–' + fin(i.heure, i.duree) + ' · ' + title + (i.adresse ? ' · ' + i.adresse : ''))}"
    style="top:${top}px;height:${h - 2}px;left:calc(${col / cols * 100}% + 1px);width:calc(${100 / cols}% - 2px);--c:${c};--bg:${tint(c, .16)};--sc:${SC[i.statut]}">
    <b><i class="sd"></i>${i.devis ? '<em class="dvt">DEVIS</em>' : ''}${E(title)}</b>${short ? '' : `<span>${i.perso ? '<em class="hp" title="Horaire propre à ce technicien">⏱</em>' : ''}${hh(i.heure)}–${fin(i.heure, i.duree)}${i.type === 'intervention' && i.ville ? ' · ' + E(i.ville) : ''}</span>`}
    ${h > 64 && i.type === 'intervention' ? `<span class="tr">${E(i.travaux || '')}</span>` : ''}${i.techs.length > 1 && h > 52 ? `<span class="avs">${avatars(i.techs)}</span>` : ''}<span class="ic2">${icoOf(i)}</span>${i.note_reponse && !i.note_rep_lue ? '<span class="nb rp" title="Nouvelle réponse du technicien">✉</span>' : i.note_bureau && !i.note_lue ? '<span class="nb" title="Message pas encore lu par le technicien">✉</span>' : ''}<i class="rzt" title="Glisser pour changer l’heure de début"></i><i class="rz" title="Glisser pour changer l’heure de fin"></i></div>`;
}
/* Répartit les interventions qui se chevauchent dans une même colonne */
function layout(list) {
  const out = [], ends = [];
  list.sort((a, b) => mins(a.heure) - mins(b.heure)).forEach(i => {
    const s = mins(i.heure), e = s + Math.round((+i.duree || 1) * 60);
    let c = ends.findIndex(x => x <= s); if (c < 0) { c = ends.length; ends.push(e); } else ends[c] = e;
    out.push([i, c]);
  });
  return out.map(([i, c]) => [i, c, Math.max(1, ends.length)]);
}
function lane(d, t, px, withHead) {
  const ab = absences.find(a => a.tech_id === t.id && a.date === d);
  const items = inter.filter(i => i.date === d && i.techs.includes(t.id) && !isAllDay(i)).map(i => forT(i, t.id));
  return `<div class="ln ${ab ? 'abs' : ''}" data-date="${d}" data-tech="${t.id}" style="--c:${t.couleur}">${withHead ? '' : `<span class="lh" style="background:${t.couleur}" title="${E(t.nom)}"></span>`}${layout(items).map(([i, c, n]) => ev(i, t.id, px, c, n)).join('')}</div>`;
}
const isMob = () => innerWidth <= 760;
const WH = { lock: false, acc: 0, t: 0, by: '' };
function planning() {
  if (!$('#main')) return;
  if (view !== 'planning') return;
  if (isMob()) return planningMob();
  const today = iso(new Date()), nowM = new Date().getHours() * 60 + new Date().getMinutes();
  const days = mode === 'semaine' ? [...Array(7)].map((_, k) => iso(addDays(week, k))) : [day];
  const px = Math.max(mode === 'semaine' ? 46 : 58, pxFit), vis = visTechs();
  const title = mode === 'semaine' ? `Semaine du ${lbl(days[0])}` : lbl(day, true) + (ferie(day) ? ' · ' + ferie(day) : '');
  let h = `<div class="head"><h1>Planning</h1><span class="live"><i></i>En direct</span>
   <div class="weeknav"><button id="prev" aria-label="Précédent">‹</button><span>${E(title)}</span><button id="next" aria-label="Suivant">›</button><button class="today" id="tod">Aujourd’hui</button></div>
   <div class="seg"><button data-m="jour" class="${mode === 'jour' ? 'on' : ''}">Jour</button><button data-m="semaine" class="${mode === 'semaine' ? 'on' : ''}">Semaine</button></div>
   <button class="btn btn-line" id="bkup" title="Télécharge tout le planning dans un fichier Excel">${ic('download')} Sauvegarde</button><button class="btn btn-line" id="npin">${ic('pin')} Rappel du jour</button><button class="btn btn-grad" id="nnew">+ Planifier</button></div>
   <div class="people">${techs.map(t => `<button data-who="${t.id}" class="${hidden.has(t.id) ? 'off' : ''}" style="--c:${t.couleur}"><i></i>${E(t.nom)}${isBureau(t) ? ' <small>bureau</small>' : ''}</button>`).join('')}<span class="hint">Cliquez pour afficher ou masquer · glissez deux doigts ou ← → pour changer de semaine · double-clic sur un créneau vide pour planifier · clic sur une intervention pour voir la fiche, double-clic pour la modifier · tirez le haut ou le bas d’une intervention pour changer ses horaires</span></div>`;
  if (!techs.length) { $('#main').innerHTML = h + `<div class="empty">Aucun membre de l’équipe enregistré.</div>`; return; }
  const hours = [...Array(H1 - H0)].map((_, k) => `<div class="hr" style="height:${px}px"><span>${pad(H0 + k)}:00</span></div>`).join('');
  const nLanes = d => Math.max(1, vis.filter(t => inter.some(i => i.date === d && i.techs.includes(t.id) && !isAllDay(i))).length);
  const colsTpl = mode === 'semaine' ? '46px ' + days.map(d => isWE(d) ? 'minmax(0,.42fr)' : 'minmax(0,1fr)').join(' ') : `56px repeat(${vis.length},minmax(0,1fr))`;
  h += `<div class="cal ${mode}" style="--px:${px}px;grid-template-columns:${colsTpl}">`;
  if (mode === 'semaine') {
    h += `<div class="ch ax"></div>${days.map(d => `<div class="ch ${d === today ? 'td' : ''} ${ferie(d) ? 'fer' : ''} ${isWE(d) ? 'we' : ''}"><b>${isWE(d) ? lbl(d).split(' ').slice(0, 2).join(' ') : lbl(d)}</b>${ferie(d) ? `<small class="fl">${E(ferie(d))}</small>` : ''}</div>`).join('')}`;
    h += `<div class="ad ax">rappels</div>${days.map(d => allDay(d, vis)).join('')}`;
    h += `<div class="ax hrs">${hours}</div>${days.map(d => { const who = vis.filter(t => inter.some(i => i.date === d && i.techs.includes(t.id) && !isAllDay(i)));
      return `<div class="dc ${d === today ? 'td' : ''} ${isWE(d) ? 'we' : ''}" data-date="${d}" style="height:${(H1 - H0) * px}px">${who.map(t => lane(d, t, px)).join('')}${!who.length ? `<div class="ln empty-ln" data-date="${d}"></div>` : ''}${d === today && nowM > H0 * 60 && nowM < H1 * 60 ? `<i class="now" style="top:${(nowM - H0 * 60) / 60 * px}px"></i>` : ''}</div>`; }).join('')}`;
  } else {
    h += `<div class="ch ax"></div>${vis.map(t => `<div class="ch who" style="--c:${t.couleur}"><b><i></i>${E(t.nom)}</b><small>${E(t.fonction || '')}</small>${isBureau(t) ? '' : `<button data-abs="${t.id}">+ absence</button>`}</div>`).join('')}`;
    h += `<div class="ad ax">rappels</div>${vis.map(t => allDay(day, [t], true)).join('')}`;
    h += `<div class="ax hrs">${hours}</div>${vis.map(t => `<div class="dc ${day === today ? 'td' : ''}" data-date="${day}" style="height:${(H1 - H0) * px}px">${lane(day, t, px, true)}${day === today && nowM > H0 * 60 && nowM < H1 * 60 ? `<i class="now" style="top:${(nowM - H0 * 60) / 60 * px}px"></i>` : ''}</div>`).join('')}`;
  }
  h += `</div>`;
  const key = mode + (mode === 'semaine' ? iso(week) : day), old = $('.cal'), keep = old && planKey === key ? [old.scrollLeft, old.scrollTop, $('#main').scrollTop, document.scrollingElement.scrollTop] : null;
  $('#main').innerHTML = h; planKey = key;
  const sc = $('.cal'); if (sc) { if (keep) { sc.scrollLeft = keep[0]; sc.scrollTop = keep[1]; $('#main').scrollTop = keep[2]; document.scrollingElement.scrollTop = keep[3]; } else { const first = Math.min(...inter.filter(i => !isAllDay(i)).map(i => mins(i.heure)), 8 * 60); sc.scrollTop = Math.max(0, (first - H0 * 60 - 30) / 60 * px); } }
  const nav = async n => { if (mode === 'semaine') week = addDays(week, 7 * n); else { let x = addDays(new Date(day + 'T12:00'), n); if (!showWE) while ([0, 6].includes(x.getDay())) x = addDays(x, n); day = iso(x); } await loadPlanning(); planning(); };
  $('#prev').onclick = () => nav(-1); $('#next').onclick = () => nav(1);
  /* Glisser deux doigts sur le trackpad (ou flèches ← → du clavier, ou balayage sur iPad) pour changer de semaine */
  /* Un glissement = une seule semaine : après un changement, on ignore le reste du geste (l'élan du trackpad) jusqu'à ce que les doigts s'arrêtent */
  const cal = $('.cal');
  const go1 = async n => { if (WH.lock && WH.by !== 'key') return; WH.acc = 0; await nav(n); };
  if (cal) {
    cal.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return;
      const max = cal.scrollWidth - cal.clientWidth; if (max > 2 && ((e.deltaX > 0 && cal.scrollLeft < max - 1) || (e.deltaX < 0 && cal.scrollLeft > 1))) return;
      e.preventDefault(); clearTimeout(WH.t); WH.t = setTimeout(() => { WH.lock = false; WH.acc = 0; }, 350);
      if (WH.lock) return; WH.acc += e.deltaX;
      if (Math.abs(WH.acc) > 160) { const n = WH.acc > 0 ? 1 : -1; WH.lock = true; WH.by = 'wheel'; WH.acc = 0; nav(n); } }, { passive: false });
    let tx = null, ty = 0; cal.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    cal.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null; if (Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 1.5) go1(dx < 0 ? 1 : -1); }); }
  document.onkeydown = e => { if (view !== 'planning' || $('#panel.on, .ctx') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; if (e.key === 'ArrowRight') go1(1); else if (e.key === 'ArrowLeft') go1(-1); };
  $('#tod').onclick = async () => { week = monday(new Date()); day = iso(new Date()); await loadPlanning(); planning(); };
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = async () => { mode = b.dataset.m; if (mode === 'jour' && (day < iso(week) || day > iso(addDays(week, 6)))) day = iso(week); await loadPlanning(); planning(); });
  if ($('#we')) $('#we').onchange = async e => { showWE = e.target.checked; saveUI(); await loadPlanning(); planning(); };
  document.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { const id = b.dataset.who; hidden.has(id) ? hidden.delete(id) : hidden.add(id); saveUI(); planning(); });
  $('#bkup').onclick = sauvegarde;
  $('#nnew').onclick = () => form(); $('#npin').onclick = () => form(null, { epingle: true, pre: { date: mode === 'jour' ? day : iso(new Date()) } });
  document.querySelectorAll('[data-abs]').forEach(b => b.onclick = () => absenceForm(b.dataset.abs));
  document.querySelectorAll('[data-delabs]').forEach(b => b.onclick = async e => { e.stopPropagation(); if (!await ask('Retirer cette absence ?')) return; await sb.from('absences').delete().eq('id', b.dataset.delabs); await loadPlanning(); planning(); });
  bindDnD(px);
  /* La grille des heures descend jusqu'en bas de la fenêtre (7h–20h), sans barre de défilement */
  const hrs = $('.cal .hrs'); if (hrs && innerWidth > 900) { const ideal = Math.floor((innerHeight - hrs.getBoundingClientRect().top + ($('.cal').scrollTop || 0) - 18) / (H1 - H0)); if (ideal > px + 1 && ideal !== pxFit) { pxFit = ideal; planning(); } }
}
const pinLbl = i => [...new Set([i.travaux, i.client, i.occupant].map(x => (x || '').trim()).filter(Boolean))].join(' · ') || 'Rappel';
/* Planning sur téléphone : agenda du jour (toute l'équipe), on glisse pour changer de jour */
let mDay = null;
async function planningMob() {
  const today = iso(new Date()); if (!mDay) mDay = today;
  if (mode !== 'semaine') { mode = 'semaine'; week = monday(new Date(mDay + 'T12:00')); await loadPlanning(); }
  const [a, b] = range(); if (mDay < a || mDay > b) { week = monday(new Date(mDay + 'T12:00')); await loadPlanning(); }
  const days = [...Array(7)].map((_, k) => iso(addDays(week, k))), vis = visTechs(), vid = new Set(vis.map(t => t.id));
  const its = inter.filter(i => i.date === mDay && i.techs.some(t => vid.has(t))).sort((x, y) => (isAllDay(y) - isAllDay(x)) || String(x.heure || '').localeCompare(String(y.heure || '')));
  const abs = absences.filter(x => x.date === mDay && vid.has(x.tech_id));
  const cach = inter.filter(i => i.date === mDay && !i.techs.some(t => vid.has(t))), hid = techs.filter(t => hidden.has(t.id));
  const strip = i => i.techs.length > 1 ? `linear-gradient(${i.techs.map((t, k) => `${T(t).couleur} ${k / i.techs.length * 100}% ${(k + 1) / i.techs.length * 100}%`).join(',')})` : T(i.techs[0]).couleur;
  const ttl = i => i.type === 'intervention' ? ([i.client, i.occupant].filter(Boolean).join(' · ') || i.adresse || i.ville || 'Intervention') : (i.travaux || 'Tâche');
  $('#main').innerHTML = `<div class="mp">
    <div class="mpw">${days.map(d => { const x = new Date(d + 'T12:00'), n = inter.filter(i => i.date === d && i.techs.some(t => vid.has(t))).length; return `<button data-md="${d}" class="${d === mDay ? 'on' : ''} ${d === today ? 'td' : ''} ${isWE(d) ? 'we' : ''}"><small>${JOURS[(x.getDay() + 6) % 7].slice(0, 3)}</small><b>${x.getDate()}</b><i>${n || ''}</i></button>`; }).join('')}</div>
    <div class="mph"><button id="mpp" aria-label="Jour précédent">‹</button><b>${lbl(mDay, true)}${ferie(mDay) ? ` · <span style="color:#B45309">${E(ferie(mDay))}</span>` : ''}</b><button id="mpn" aria-label="Jour suivant">›</button></div>
    <div class="mpb"><button class="btn btn-line" id="mpt">Aujourd’hui</button><button class="btn btn-line" id="mpr">${ic('pin')} Rappel</button><button class="btn btn-grad" id="mpa">+ Planifier</button></div>
    <div class="people mpeo">${techs.map(t => `<button data-who="${t.id}" class="${hidden.has(t.id) ? 'off' : ''}" style="--c:${t.couleur}"><i></i>${E(t.nom)}</button>`).join('')}</div>
    ${hid.length ? `<button class="mhid" id="mhid">${ic('eye')} ${E(names(hid.map(t => t.id)))} ${hid.length > 1 ? 'masqués' : 'masqué'}${cach.length ? ` · <b>${cach.length} intervention${cach.length > 1 ? 's' : ''} non affichée${cach.length > 1 ? 's' : ''}</b>` : ''} · <u>Tout afficher</u></button>` : ''}
    ${abs.map(x => `<div class="mabs" style="--c:${T(x.tech_id).couleur}">${ic('calendar-x')} ${E(T(x.tech_id).nom)} · ${E(x.motif)}</div>`).join('')}
    ${its.length ? its.map(i => `<button class="mit" data-mi="${i.id}" style="--st:${strip(i)}"><span class="mt">${isAllDay(i) ? ic('pin') : `${hh(i.heure)}<small>${fin(i.heure, i.duree)}</small>`}</span><span class="mb"><b>${i.devis ? '<em class="dvt">DEVIS</em> ' : ''}${E(ttl(i))}</b>${i.type === 'intervention' && (i.adresse || i.ville) ? `<small>${E([i.adresse, i.ville].filter(Boolean).join(', '))}</small>` : i.type !== 'intervention' && (i.client || i.occupant) ? `<small>${E([i.client, i.occupant].filter(Boolean).join(' · '))}</small>` : ''}<span class="mw">${i.techs.map(t => `<i style="background:${T(t).couleur}"></i>${E(T(t).nom)}`).join(' ')}</span></span><span class="tag s-${i.statut}">${STAT_I[i.statut]}</span></button>`).join('') : '<div class="empty">Rien de prévu ce jour-là.</div>'}
    <p class="mhint">Glissez à gauche ou à droite pour changer de jour · touchez une intervention pour la fiche</p></div>`;
  const goD = async n => { mDay = iso(addDays(new Date(mDay + 'T12:00'), n)); await planningMob(); };
  $('#mpp').onclick = () => goD(-1); $('#mpn').onclick = () => goD(1); $('#mpt').onclick = async () => { mDay = today; await planningMob(); };
  document.querySelectorAll('[data-md]').forEach(x => x.onclick = async () => { mDay = x.dataset.md; await planningMob(); });
  $('#mpa').onclick = () => form(null, { pre: { date: mDay } }); $('#mpr').onclick = () => form(null, { epingle: true, pre: { date: mDay } });
  if ($('#mhid')) $('#mhid').onclick = () => { hidden.clear(); saveUI(); planningMob(); };
  document.querySelectorAll('.mpeo [data-who]').forEach(x => x.onclick = () => { const id = x.dataset.who; hidden.has(id) ? hidden.delete(id) : hidden.add(id); saveUI(); planningMob(); });
  document.querySelectorAll('[data-mi]').forEach(x => x.onclick = () => detail(x.dataset.mi));
  const m = $('.mp'); let tx = null, ty = 0; m.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  m.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) goD(dx < 0 ? 1 : -1); });
}
let wasMob = isMob(); addEventListener('resize', () => { const m = isMob(); if (m !== wasMob) { wasMob = m; if (view === 'planning') planning(); } });
function allDay(d, who, single) {
  const pins = inter.filter(i => i.date === d && isAllDay(i) && i.techs.some(t => who.some(w => w.id === t))).sort(sortI);
  const abs = absences.filter(a => a.date === d && who.some(w => w.id === a.tech_id));
  return `<div class="ad" data-date="${d}" ${single ? `data-tech="${who[0].id}"` : ''}>${!single && ferie(d) ? `<span class="ferb">${ic('calendar')} ${E(ferie(d))}</span>` : ''}${abs.map(a => `<span class="abl" style="--c:${T(a.tech_id).couleur}">${ic('calendar-x')} ${single ? '' : E(T(a.tech_id).nom) + ' · '}${E(a.motif)}<button data-delabs="${a.id}" aria-label="Retirer l’absence">×</button></span>`).join('')}
    ${pins.map(i => `<div class="pinr" draggable="true" data-id="${i.id}" data-tech="${single ? who[0].id : i.techs[0]}" style="--c:${T(i.techs[0]).couleur};--bg:${tint(T(i.techs[0]).couleur, .14)}">${ic('pin')}<span>${single ? '' : `<em>${E(names(i.techs))}</em> `}${E(pinLbl(i))}</span></div>`).join('')}</div>`;
}
/* Agrandir / rétrécir une intervention à la souris (poignée du haut ou du bas), par pas de 15 minutes */
let rzEnd = 0, clk = 0;
function resizeEv(e, c, px, top) {
  e.preventDefault(); e.stopPropagation(); const i0 = inter.find(x => x.id === c.dataset.id); if (!i0) return; const tid = c.dataset.tech, i = forT(i0, tid);
  const y0 = e.clientY, s0 = mins(i.heure), d0 = Math.round((+i.duree || 1) * 60), e0 = s0 + d0, top0 = c.offsetTop; let s = s0, d = d0;
  c.draggable = false; c.classList.add('rzing'); document.body.classList.add('rzbody');
  const tip = document.createElement('div'); tip.className = 'rztip' + (top ? ' up' : ''); c.appendChild(tip);
  const show = () => { tip.textContent = hh(hm(s)) + ' – ' + hh(hm(s + d)) + ' · ' + (d >= 60 ? Math.floor(d / 60) + ' h' + (d % 60 ? ' ' + pad(d % 60) : '') : d + ' min'); };
  const mv = x => { const k = Math.round((x.clientY - y0) / px * 60 / 15) * 15;
    if (top) { s = Math.max(H0 * 60, Math.min(e0 - 15, s0 + k)); d = e0 - s; c.style.top = (top0 + (s - s0) / 60 * px) + 'px'; }
    else d = Math.max(15, Math.min(H1 * 60 - s, d0 + k));
    c.style.height = Math.max(18, d / 60 * px - 2) + 'px'; show(); };
  const up = async () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); rzEnd = Date.now(); c.classList.remove('rzing'); document.body.classList.remove('rzbody'); tip.remove(); c.draggable = true;
    if (d === d0 && s === s0) return; const row = { duree: Math.round(d / 60 * 10000) / 10000 }; if (s !== s0) row.heure = hm(s);
    const nom = (T(tid) || {}).nom || 'ce technicien', lib = (i.client || i.occupant || i.travaux || 'Intervention') + ' : ' + hh(hm(s)) + '–' + hh(hm(s + d));
    let seul = i.perso;
    if (!seul && i0.techs.length > 1) { const r = await ask(`Cette intervention est faite à ${i0.techs.length} (${names(i0.techs)}). Nouvel horaire ${hh(hm(s))}–${hh(hm(s + d))} pour :`, { ok: 'Seulement ' + nom, alt: 'Toute l’équipe', cancel: 'Annuler' });
      if (!r) { await loadPlanning(); return planning(); } seul = r === true; }
    let error;
    if (seul) ({ error } = await sb.from('intervention_techs').update({ heure: hm(s), duree: row.duree }).match({ intervention_id: i0.id, tech_id: tid }));
    else ({ error } = await sb.from('interventions').update({ heure: hm(s), duree: row.duree }).eq('id', i0.id));
    if (error) toast('Erreur : ' + error.message); else toast(lib + (seul && i0.techs.length > 1 ? ' · seulement ' + nom : ''));
    await loadPlanning(); planning(); };
  show(); document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
}
function bindDnD(px) {
  let grab = 0;
  document.querySelectorAll('.ev,.pinr').forEach(c => {
    c.onclick = e => { e.stopPropagation(); if (Date.now() - rzEnd < 400 || e.detail > 1) return; clearTimeout(clk); clk = setTimeout(() => { const i = inter.find(x => x.id === c.dataset.id); if (i) detail(i.id); }, 240); };
    c.ondblclick = e => { e.stopPropagation(); clearTimeout(clk); const i = inter.find(x => x.id === c.dataset.id); if (i) form(i); };
    const rz = c.querySelector('.rz'); if (rz) rz.onmousedown = e => resizeEv(e, c, px); const rt = c.querySelector('.rzt'); if (rt) rt.onmousedown = e => resizeEv(e, c, px, true);
    c.oncontextmenu = e => { e.preventDefault(); ctxMenu(e, inter.find(x => x.id === c.dataset.id), c.dataset.tech); };
    c.ondragstart = e => { if (c.classList.contains('rzing')) return e.preventDefault(); grab = e.offsetY || 0; c.classList.add('dragging'); e.dataTransfer.setData('text/plain', c.dataset.id + '|' + c.dataset.tech); };
    c.ondragend = () => c.classList.remove('dragging');
  });
  const target = (el, e) => { const ln = el.closest('.ln'); return ln && ln.dataset.tech ? ln.dataset.tech : null; };
  document.querySelectorAll('.dc,.ad').forEach(z => {
    z.ondragover = e => { e.preventDefault(); z.classList.add('over'); };
    z.ondragleave = () => z.classList.remove('over');
    z.ondrop = async e => {
      e.preventDefault(); z.classList.remove('over');
      const [id, from] = e.dataTransfer.getData('text/plain').split('|'), i = inter.find(x => x.id === id); if (!i) return;
      const d = z.dataset.date, to = target(e.target, e) || z.dataset.tech || from;
      if (absences.find(a => a.tech_id === to && a.date === d)) return toast(T(to).nom + ' est absent ce jour-là');
      const patch = { date: d };
      if (z.classList.contains('dc') && !i.epingle) { const r = z.getBoundingClientRect(); let m = H0 * 60 + Math.round(((e.clientY - r.top - grab) / px * 60) / 15) * 15; m = Math.max(H0 * 60, Math.min(m, H1 * 60 - 15)); patch.heure = hm(m); }
      const own = i.hx && i.hx[from];
      if (own && from === to && d === i.date && patch.heure) { const { error } = await sb.from('intervention_techs').update({ heure: patch.heure }).match({ intervention_id: id, tech_id: from }); if (error) return toast('Erreur : ' + error.message); await loadPlanning(); planning(); return toast(T(from).nom + ' : ' + hh(patch.heure) + ' (seulement lui)'); }
      if (own && patch.heure) patch.heure = hm(Math.max(H0 * 60, mins(i.heure) + mins(patch.heure) - mins(own.heure)));
      const ops = [sb.from('interventions').update(patch).eq('id', id)];
      if (patch.heure && i.hx) Object.values(i.hx).forEach(o => ops.push(sb.from('intervention_techs').update({ heure: hm(Math.max(H0 * 60, Math.min(H1 * 60 - 15, mins(o.heure) + mins(patch.heure) - mins(i.heure)))) }).match({ intervention_id: id, tech_id: o.tech_id })));
      if (from !== to && !i.techs.includes(to)) { ops.push(sb.from('intervention_techs').delete().match({ intervention_id: id, tech_id: from })); ops.push(sb.from('intervention_techs').insert({ intervention_id: id, tech_id: to })); }
      const res = await Promise.all(ops); const er = res.find(r => r.error); if (er) return toast('Erreur : ' + er.error.message);
      await loadPlanning(); planning(); const n = inter.find(x => x.id === id);
      toast('Déplacée : ' + lbl(d) + (patch.heure ? ' à ' + hh(patch.heure) : '') + ' · ' + names(n ? n.techs : [to]));
    };
  });
  document.querySelectorAll('.dc').forEach(z => z.ondblclick = e => {
    if (e.target.closest('.ev')) return; const r = z.getBoundingClientRect(); const m = H0 * 60 + Math.floor(((e.clientY - r.top) / px * 60) / 15) * 15;
    const t = target(e.target) || (mode === 'jour' ? null : null); const ln = e.target.closest('.ln');
    form(null, { pre: { date: z.dataset.date, heure: hm(m), duree: 1, techs: ln && ln.dataset.tech ? [ln.dataset.tech] : [] } });
  });
}
function ctxMenu(e, i, tid) {
  if (!i) return; document.querySelectorAll('.ctx').forEach(x => x.remove());
  const m = document.createElement('div'); m.className = 'ctx';
  m.innerHTML = `<b>${E(i.type === 'intervention' ? (i.client || i.ville || 'Intervention') : i.travaux).slice(0, 40)}</b>
    <button data-a="fi">${ic('eye')} Voir la fiche (photos, retour)</button><button data-a="rep">↺ À reprendre…</button><button data-a="dup">${ic('clipboard')} Dupliquer…</button><button data-a="ed">${ic('pencil')} Modifier</button>${tid && i.hx && i.hx[tid] ? `<button data-a="al">↺ Remettre ${E(T(tid).nom)} à l’horaire de l’équipe</button>` : ''}<button data-a="p7">${ic('repeat')} Même chose la semaine suivante</button><button data-a="del" class="red">Supprimer</button>`;
  document.body.appendChild(m); const w = 250; m.style.left = Math.min(e.clientX, innerWidth - w - 8) + 'px'; m.style.top = Math.min(e.clientY, innerHeight - m.offsetHeight - 8) + 'px';
  const close = () => { m.remove(); document.removeEventListener('mousedown', out); }; const out = x => { if (!m.contains(x.target)) close(); }; setTimeout(() => document.addEventListener('mousedown', out), 0);
  m.querySelector('[data-a=fi]').onclick = () => { close(); detail(i.id); };
  m.querySelector('[data-a=rep]').onclick = () => { close(); aReprendre(i); };
  m.querySelector('[data-a=dup]').onclick = () => { close(); duplicate(i); };
  m.querySelector('[data-a=ed]').onclick = () => { close(); form(i); };
  if (m.querySelector('[data-a=al]')) m.querySelector('[data-a=al]').onclick = async () => { close(); const { error } = await sb.from('intervention_techs').update({ heure: null, duree: null }).match({ intervention_id: i.id, tech_id: tid }); if (error) return toast('Erreur : ' + error.message); await loadPlanning(); planning(); toast(T(tid).nom + ' : horaire de l’équipe'); };
  m.querySelector('[data-a=p7]').onclick = () => { close(); duplicate(i, iso(addDays(new Date(i.date + 'T12:00'), 7))); };
  m.querySelector('[data-a=del]').onclick = async () => { close(); if (!await ask('Supprimer définitivement cette intervention ?')) return; const { error } = await sb.from('interventions').delete().eq('id', i.id); if (error) return toast('Erreur : ' + error.message); await refreshView(); toast('Intervention supprimée'); };
}
function duplicate(i, date) {
  const keep = ['type', 'devis', 'heure', 'duree', 'epingle', 'client', 'client_id', 'occupant', 'tel', 'adresse', 'complement', 'cp', 'ville', 'travaux', 'materiel', 'recurrent', 'demande_id', 'chantier_id', 'affaire_id'];
  const pre = {}; keep.forEach(k => pre[k] = i[k]); pre.materiel = [...(i.materiel || [])]; pre.techs = [...i.techs]; pre.date = date || i.date;
  form(null, { pre, src: i, ctx: 'Copie de l’intervention du ' + lbl(i.date) + ' · changez la date, l’horaire ou le technicien puis enregistrez. Pour ajouter quelqu’un le même jour, cochez-le : il sera ajouté à cette intervention, sans doublon.' });
}

/* ================= Recherche d’interventions ================= */
let qS = '', fS = 'toutes';
async function listRecherche() {
  if (view !== 'recherche') return;
  $('#main').innerHTML = `<div class="head"><h1>Rechercher une intervention</h1></div>
    <div class="sbar"><input class="search big" id="qs" type="search" placeholder="Nom, prénom, adresse, ville, téléphone, travaux, n° d’affaire ou de devis…" value="${E(qS)}" autofocus>
    <div class="seg">${[['toutes', 'Toutes'], ['avenir', 'À venir'], ['passees', 'Passées']].map(([k, l]) => `<button data-fs="${k}" class="${fS === k ? 'on' : ''}">${l}</button>`).join('')}</div></div><div id="rs"></div>`;
  const run = async () => {
    if (qS.length < 2) { $('#rs').innerHTML = '<p class="cnt">Tapez au moins 2 lettres. La recherche porte sur toutes les interventions : planifiées, en cours, clôturées.</p>'; return; }
    const l = pat(qS);
    const af = await sb.from('affaires').select('id').or(['ref', 'isanet_devis', 'isanet_facture', 'client'].map(k => `${k}.ilike.${l}`).join(',')).limit(60);
    const ors = ['client', 'occupant', 'adresse', 'complement', 'ville', 'cp', 'tel', 'travaux'].map(k => `${k}.ilike.${l}`); const ids = (af.data || []).map(a => a.id); if (ids.length) ors.push(`affaire_id.in.(${ids.join(',')})`);
    let r = sb.from('interventions').select('*, intervention_techs(tech_id), pieces(id), affaires(ref,isanet_devis)').or(ors.join(',')).order('date', { ascending: false }).limit(150);
    const t = iso(new Date()); if (fS === 'avenir') r = r.gte('date', t); if (fS === 'passees') r = r.lt('date', t);
    const { data, error } = await r; if (error) return toast('Erreur : ' + error.message);
    const list = (data || []).map(i => ({ ...i, techs: i.intervention_techs.map(x => x.tech_id), nbPieces: i.pieces.length }));
    $('#rs').innerHTML = `<p class="cnt">${list.length} intervention${list.length > 1 ? 's' : ''}${list.length === 150 ? ' (les 150 plus récentes)' : ''}</p>` + (list.length ? `<div class="dt"><table><thead><tr><th>Date</th><th>Client / occupant</th><th>Adresse</th><th>Travaux</th><th>Équipe</th><th>Statut</th></tr></thead><tbody>
      ${list.map(i => `<tr data-ri="${i.id}"><td><b>${lbl(i.date)}</b><br><small>${i.epingle ? 'dans la journée' : hh(i.heure) + '–' + fin(i.heure, i.duree)}</small></td><td><b>${E(i.client || '')}</b>${i.occupant ? '<br><small>' + E(i.occupant) + '</small>' : ''}${i.affaires ? `<br><small>${E(i.affaires.ref || '')}${i.affaires.isanet_devis ? ' · devis ' + E(i.affaires.isanet_devis) : ''}</small>` : ''}</td>
        <td>${E([i.adresse, [i.cp, i.ville].filter(Boolean).join(' ')].filter(Boolean).join(', '))}</td><td>${E((i.travaux || '').slice(0, 90))}</td><td><span class="avs">${avatars(i.techs)}</span></td><td>${factTag(i)}<span class="tag s-${i.statut}" style="margin:0">${STAT_I[i.statut]}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Aucune intervention trouvée.</div>');
    document.querySelectorAll('[data-ri]').forEach(tr => tr.onclick = () => { const i = list.find(x => x.id === tr.dataset.ri); inter = inter.filter(x => x.id !== i.id).concat([i]); detail(i.id, i); });
  };
  let tm; $('#qs').oninput = e => { qS = e.target.value.trim(); clearTimeout(tm); tm = setTimeout(run, 250); };
  document.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { fS = b.dataset.fs; document.querySelectorAll('[data-fs]').forEach(x => x.classList.toggle('on', x === b)); run(); });
  $('#qs').focus(); run();
}

/* ================= Panneau ================= */
/* Empêche Chrome de proposer « Enregistrer l'adresse » / remplissage automatique dans les formulaires de l'appli */
function noFill(root) { root.querySelectorAll('form').forEach(f => f.setAttribute('autocomplete', 'off')); root.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=date]):not([type=time]),textarea').forEach(x => { if (x.type !== 'password') x.setAttribute('autocomplete', 'bk-' + (x.name || 'x')); }); }
/* Chrome propose « Enregistrer l'adresse » quand il voit un formulaire envoyé avec une adresse.
   On n'envoie plus de vrai « submit » (le bouton appelle directement l'enregistrement) et on vide les champs à la fermeture. */
function noSubmit(root) { root.querySelectorAll('form').forEach(f => { if (f.dataset.ns) return; f.dataset.ns = 1;
  const run = btn => { if (!f.reportValidity()) return; if (typeof f.onsubmit === 'function') f.onsubmit({ preventDefault() { }, stopPropagation() { }, target: f, currentTarget: f, submitter: btn }); };
  const btns = [...f.querySelectorAll('button[type=submit],button:not([type])'), ...(f.id ? root.querySelectorAll(`button[form="${f.id}"]`) : [])];
  btns.forEach(b => { if (b.type !== 'submit') return; b.type = 'button'; b.addEventListener('click', e => setTimeout(() => { if (!e.defaultPrevented && !b.disabled) run(b); })); });
  f.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.defaultPrevented && e.target.tagName === 'INPUT' && !/checkbox|radio|file|button|submit/.test(e.target.type) && !e.isComposing) { e.preventDefault(); run(); } }); }); }
function wipe(root) { root.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=hidden]):not([type=password]),textarea').forEach(x => { x.value = ''; }); }
function openPanel(html) { const P = $('#panel'); P.classList.remove('wide'); P.innerHTML = html; noFill(P); noSubmit(P); P.classList.add('on'); P.setAttribute('aria-hidden', 'false'); $('#scrim').classList.add('on'); P.querySelector('.x').onclick = closePanel; }
function closePanel() { const P = $('#panel'); wipe(P); P.classList.remove('on'); P.setAttribute('aria-hidden', 'true'); $('#scrim').classList.remove('on'); }
$('#scrim').onclick = closePanel; document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', heif: 'image/heif', mov: 'video/quicktime', mp4: 'video/mp4', m4v: 'video/mp4', pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
/* Copie le fichier en mémoire tout de suite (une photo glissée depuis Messages ou WhatsApp peut disparaître juste après le dépôt) et corrige son type s'il est vide */
/* Photos trop lourdes (iPhone : 3 à 6 Mo) réduites avant l'envoi : même netteté à l'écran, 5 à 10 fois moins de place dans l'hébergement */
async function allege(f) { try { if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size < 700 * 1024) return f;
  const bmp = await createImageBitmap(f), k = Math.min(1, 2200 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)); if (!b || b.size >= f.size) return f;
  return new File([b], f.name.replace(/\.(png|webp|jpe?g)$/i, '') + '.jpg', { type: 'image/jpeg' }); } catch (e) { return f; } }
async function fixFile(f, quiet) {
  if (!f) return null; const ext = (f.name.split('.').pop() || '').toLowerCase(), type = f.type || MIME[ext] || 'application/octet-stream';
  if (/heic|heif/.test(type) || /^(heic|heif)$/.test(ext)) { try { const j = await heicToJpeg(f); return new File([j], (f.name || 'photo').replace(/\.(heic|heif)$/i, '') + '.jpg', { type: 'image/jpeg' }); } catch (e) { } }
  try { const buf = await f.arrayBuffer(); if (!buf.byteLength) throw new Error('vide'); const nm = !f.name || /^image\.(png|tiff?|jpe?g)$/i.test(f.name) ? 'photo-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '-' + Math.random().toString(36).slice(2, 5) + '.' + (type.split('/')[1] || 'png').replace('jpeg', 'jpg') : f.name; return new File([buf], nm, { type }); }
  catch (e) { if (!quiet) toast('Cette photo ne peut pas être glissée depuis Messages : faites clic droit › Copier sur la photo, puis Cmd + V ici'); return null; }
}
/* Coller (Cmd+V) une photo copiée depuis Messages, WhatsApp, Aperçu… dans le formulaire ouvert */
/* Messages (Mac) met dans le presse-papiers un lien vers son fichier, que Chrome n'a pas le droit de lire : on récupère alors l'image elle-même via l'API presse-papiers */
async function clipImages() {
  if (!navigator.clipboard || !navigator.clipboard.read) return [];
  const out = []; for (const it of await navigator.clipboard.read()) { const t = it.types.find(x => x.startsWith('image/')); if (!t) continue; const b = await it.getType(t);
    out.push(new File([b], 'photo-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '-' + Math.random().toString(36).slice(2, 5) + '.' + (t.split('/')[1] || 'png'), { type: t })); }
  return out;
}
const jlog = (quoi, detail) => { try { sb.from('journal').insert({ quoi, detail, ua: navigator.userAgent.slice(0, 200) }).then(() => { }, () => { }); } catch (e) { } };
async function pasteFiles(fl) { const ok = (await Promise.all(fl.map(f => fixFile(f, true)))).filter(Boolean); if (ok.length === fl.length && ok.length) return ok;
  try { const c = await clipImages(); jlog('cmdv-clip', { n: c.length }); if (c.length) return ok.concat(c); } catch (e) { jlog('cmdv-clip', { err: e.name + ': ' + e.message }); toast('Autorisez l’accès au presse-papiers (bouton « Autoriser » en haut de Chrome), puis refaites Cmd + V'); return ok; }
  if (!ok.length) toast('Impossible de lire cette photo. Dans Messages : clic droit › Copier, puis Cmd + V ici'); return ok; }
document.addEventListener('paste', e => { if (!window.__bkPaste) return; const fl = [...(e.clipboardData?.files || [])], img = [...(e.clipboardData?.items || [])].some(x => x.kind === 'file' || x.type.startsWith('image/'));
  jlog('cmdv', { types: [...(e.clipboardData?.types || [])], items: [...(e.clipboardData?.items || [])].map(x => x.kind + ':' + x.type), files: fl.map(f => f.name + '|' + f.type + '|' + f.size) });
  if (!fl.length && !img) return; e.preventDefault(); pasteFiles(fl).then(ok => { if (ok.length) window.__bkPaste(ok, true); }); });
/* Photos HEIC (iPhone) : Chrome ne sait pas les afficher, on les convertit à la volée */
const isHeic = n => /\.(heic|heif)$/i.test(String(n || '').split('?')[0]);
let heicP = null; const HEICJS = ['https://cdnjs.cloudflare.com/ajax/libs/heic2any/0.0.4/heic2any.min.js', 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js'];
const loadHeic = () => heicP || (heicP = new Promise((ok, ko) => { if (window.heic2any) return ok(window.heic2any); let k = 0; const nx = () => { if (k >= HEICJS.length) { heicP = null; return ko(new Error('convertisseur HEIC indisponible')); } const sc = document.createElement('script'); sc.src = HEICJS[k++]; sc.onload = () => ok(window.heic2any); sc.onerror = nx; document.head.appendChild(sc); }; nx(); }));
const heicCache = {};
/* Convertisseur récent (gère les photos des iPhone récents), chargé seulement si besoin ; l'ancien reste en secours */
let heicToP = null; const loadHeicTo = () => heicToP || (heicToP = new Promise((ok, ko) => { if (window.HeicTo) return ok(window.HeicTo); const src = ['heic-to.js?v=165', 'https://cdn.jsdelivr.net/npm/heic-to@1.6.5/dist/iife/heic-to.js']; let k = 0;
  const nx = () => { if (k >= src.length) { heicToP = null; return ko(new Error('convertisseur indisponible')); } const sc = document.createElement('script'); sc.src = src[k++]; sc.onload = () => window.HeicTo ? ok(window.HeicTo) : nx(); sc.onerror = nx; document.head.appendChild(sc); }; nx(); }));
async function heicToJpeg(blob) { try { const H = await loadHeicTo(); const r = await H({ blob, type: 'image/jpeg', quality: .85 }); if (r && r.size) return r; } catch (e) { }
  const h = await loadHeic(); const r = await h({ blob, toType: 'image/jpeg', quality: .85 }); return Array.isArray(r) ? r[0] : r; }
const NATIVE_HEIC = /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Android|Edg/.test(navigator.userAgent); /* Safari (Mac, iPhone) affiche les photos HEIC tout seul : pas de conversion, beaucoup plus rapide */
/* Photos .HEIC : 1) le fichier est souvent déjà un JPEG (iPhone le convertit en gardant le nom) → affiché tel quel ;
   2) sinon on laisse le navigateur l'afficher s'il sait (Safari) ; 3) sinon conversion. Le fichier d'origine n'est jamais perdu. */
const sniff = async b => { const h = new Uint8Array(await b.slice(0, 12).arrayBuffer()); if (h[0] === 0xFF && h[1] === 0xD8) return 'image/jpeg'; if (h[0] === 0x89 && h[1] === 0x50) return 'image/png'; if (h[8] === 0x57 && h[9] === 0x45) return 'image/webp'; return ''; };
const canShow = url => new Promise(ok => { const im = new Image(), t = setTimeout(() => ok(false), 8000); im.onload = () => { clearTimeout(t); ok(im.naturalWidth > 0); }; im.onerror = () => { clearTimeout(t); ok(false); }; im.src = url; });
async function viewUrl(u, path) { if (!isHeic(path)) return u; if (heicCache[path]) return heicCache[path];
  const b = await fetch(u).then(r => { if (!r.ok) throw new Error('fichier introuvable (' + r.status + ')'); return r.blob(); });
  const t = await sniff(b); if (t) return heicCache[path] = URL.createObjectURL(new Blob([b], { type: t }));
  const nat = URL.createObjectURL(new Blob([b], { type: 'image/heic' })); if (await canShow(nat)) return heicCache[path] = nat; URL.revokeObjectURL(nat);
  try { return heicCache[path] = URL.createObjectURL(await heicToJpeg(b)); } catch (e) { jlog('heic_echec', { path, err: String(e?.message || e?.code || e).slice(0, 150), size: b.size }); throw new Error('format de photo non lisible ici, utilisez « Télécharger »'); } }
function setThumb(a, u, path) { const im = a.querySelector('img'); if (!im) return; if (!isHeic(path)) { im.src = u; return; } viewUrl(u, path).then(x => { im.src = x; }).catch(() => { im.replaceWith(Object.assign(document.createElement('span'), { className: 'ic', innerHTML: ic('image') })); }); }
/* Télécharger / copier / glisser une photo vers Mail */
const fname = (name, path) => { let n = String(name || path || 'fichier').split('/').pop().split('?')[0].trim(); return isHeic(n) ? n.replace(/\.(heic|heif)$/i, '.jpg') : n; };
async function fileBlob(url, path) { if (isHeic(path)) { const u = await viewUrl(url, path); return fetch(u).then(r => r.blob()); } return fetch(url).then(r => r.blob()); }
async function dlFile(url, path, name) { if (isHeic(path)) { let b = null; try { b = await fileBlob(url, path); } catch (e) { } if (!b) { try { const o = await fetch(url).then(r => r.blob()); const u = URL.createObjectURL(o), a = Object.assign(document.createElement('a'), { href: u, download: String(name || path).split('/').pop() }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('Photo téléchargée au format d’origine (HEIC) : elle s’ouvre avec Aperçu'); } catch (e) { toast('Téléchargement impossible : ' + (e.message || e)); } return; } const u = URL.createObjectURL(b), a = Object.assign(document.createElement('a'), { href: u, download: /heic|heif/.test(b.type) ? String(name || path).split('/').pop() : fname(name, path) }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return; }
  try { const b = await fileBlob(url, path), u = URL.createObjectURL(b), a = Object.assign(document.createElement('a'), { href: u, download: fname(name, path) }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); } catch (e) { toast('Téléchargement impossible : ' + (e.message || e)); } }
async function copyPhoto(url, path) {
  try { const b = await fileBlob(url, path), bmp = await createImageBitmap(b), k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const png = await new Promise(r => c.toBlob(r, 'image/png')); await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); toast('Photo copiée : faites Cmd + V dans votre mail'); }
  catch (e) { toast('Copie impossible, utilisez « Télécharger » (' + (e.message || e) + ')'); }
}
/* Glisser une pièce jointe hors de l'appli (vers Mail, le Bureau…) : Chrome la transmet comme un vrai fichier */
document.addEventListener('dragstart', e => { const a = e.target.closest && e.target.closest('#panel .ph a[href]'); if (!a) return; const h = a.getAttribute('href'); if (!h || h === '#') return;
  const path = a.dataset.p || a.dataset.pb || a.dataset.dp || a.dataset.rp || h, n = fname((a.textContent || '').trim() || 'photo.jpg', path), im = a.querySelector('img'), src = im && im.src.startsWith('blob:') ? im.src : h;
  const ext = n.split('.').pop().toLowerCase(), mime = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', pdf: 'application/pdf', mov: 'video/quicktime', mp4: 'video/mp4' }[ext] || 'application/octet-stream';
  try { e.dataTransfer.setData('DownloadURL', `${mime}:${n.replace(/:/g, '-')}:${new URL(src, location.href).href}`); } catch (x) { } });
/* Visionneuse intégrée : photos, vidéos et PDF s'ouvrent dans l'application */
let vGal = null;
function viewer(url, path, name, gal) {
  vGal = gal || null;
  let v = $('#viewer'); if (!v) { v = document.createElement('div'); v.id = 'viewer'; document.body.appendChild(v); v.onclick = e => { if (e.target.closest('[data-vp]')) return vStep(-1); if (e.target.closest('[data-vn]')) return vStep(1); if (e.target === v || e.target.classList.contains('vbody') || e.target.classList.contains('vload') || e.target.closest('[data-vx]')) { v.classList.remove('on'); const m = v.querySelector('video'); if (m) m.pause(); } };
    document.addEventListener('keydown', e => { if (!v.classList.contains('on')) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); v.classList.remove('on'); } else if (vZ.img && /^[+=\-0]$/.test(e.key)) { e.preventDefault(); const r = v.querySelector('.vbody').getBoundingClientRect(); e.key === '0' ? vZoomReset(true) : vZoomAt(e.key === '-' ? 1 / 1.5 : 1.5, r.left + r.width / 2, r.top + r.height / 2, true); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); vStep(e.key === 'ArrowRight' ? 1 : -1); } }, true);
    let acc = 0, tw; v.addEventListener('wheel', e => { if (vZ.img && e.target.closest('.vbody')) { const h = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if (e.ctrlKey) { e.preventDefault(); return vZoomAt(Math.exp(-e.deltaY * 0.012), e.clientX, e.clientY); }
        if (h && vZ.s > 1.001) { e.preventDefault(); return vPan(-e.deltaX, 0); }
        if (!h) { e.preventDefault(); return vZoomAt(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0022), e.clientX, e.clientY); } }
      if (!vGal || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); acc += e.deltaX; clearTimeout(tw); tw = setTimeout(() => { acc = 0; }, 220); if (Math.abs(acc) > 90) { vStep(acc > 0 ? 1 : -1); acc = 0; } }, { passive: false }); }
  const ext = String(path || name || '').split('?')[0].split('.').pop().toLowerCase(), img = /^(jpe?g|png|webp|gif|heic|heif)$/.test(ext), vid = /^(mp4|mov|m4v|webm)$/.test(ext), pdf = ext === 'pdf';
  vZ.img = null; v.innerHTML = `<div class="vbar"><b>${E(name || '')}</b>${img ? `<span class="vz" title="Zoom : molette de la souris, pincer le pavé tactile ou cliquer sur la photo"><button type="button" data-zo aria-label="Dézoomer">−</button><button type="button" data-z1 aria-label="Taille normale">100 %</button><button type="button" data-zi aria-label="Zoomer">+</button></span>` : ''}${img ? `<button class="btn btn-line" data-vc>${ic('clipboard')} Copier la photo</button>` : ''}<button class="btn btn-line" data-vd>${ic('download')} Télécharger</button><button class="btn btn-line" data-vx>Fermer ×</button></div><div class="vbody">${img ? '<p class="vload">Chargement…</p>' : vid ? `<video src="${url}" controls autoplay playsinline></video>` : pdf ? `<iframe src="${url}#toolbar=1" title="${E(name || '')}"></iframe>` : `<p class="vload">Aperçu indisponible pour ce type de fichier. Utilisez « Télécharger ».</p>`}</div>`;
  if (vGal && vGal.list.length > 1) { v.insertAdjacentHTML('beforeend', `<button class="varr l" data-vp aria-label="Photo précédente">‹</button><button class="varr r" data-vn aria-label="Photo suivante">›</button><div class="vcount">${vGal.k + 1} / ${vGal.list.length} · flèches ← → · molette ou clic pour zoomer</div>`); }
  v.classList.add('on');
  v.querySelector('[data-vd]').onclick = () => dlFile(url, path, name);
  if (v.querySelector('[data-vc]')) v.querySelector('[data-vc]').onclick = () => copyPhoto(url, path);
  if (img) viewUrl(url, path).then(x => { const b = v.querySelector('.vbody'); if (b) { b.innerHTML = `<img src="${x}" alt="${E(name || '')}" draggable="false">`; vZoomInit(b.querySelector('img'), v); } }).catch(e => { const b = v.querySelector('.vbody'); if (b) b.innerHTML = '<p class="vload">Impossible d’afficher cette photo (' + E(e.message || e) + '). Utilisez « Télécharger ».</p>'; });
}
/* Zoom des photos : molette / pincer (pavé tactile ou doigts) / clic, puis glisser pour se déplacer dans la photo */
const vZ = { img: null, s: 1, tx: 0, ty: 0 };
function vApply(anim) { const im = vZ.img; if (!im) return; im.style.transition = anim ? 'transform .18s ease' : 'none'; im.style.transform = `translate(${vZ.tx}px,${vZ.ty}px) scale(${vZ.s})`;
  im.classList.toggle('zm', vZ.s > 1.001); const l = document.querySelector('#viewer [data-z1]'); if (l) l.textContent = Math.round(vZ.s * 100) + ' %'; }
function vClamp() { const im = vZ.img; if (!im) return; if (vZ.s <= 1.001) { vZ.s = 1; vZ.tx = vZ.ty = 0; return; }
  const c = im.parentElement.getBoundingClientRect(), w = im.offsetWidth * vZ.s, h = im.offsetHeight * vZ.s, x0 = im.offsetLeft + im.parentElement.getBoundingClientRect().left, y0 = im.offsetTop + c.top;
  const fit = (t, size, start, cs, ce) => size <= ce - cs ? (cs + ce) / 2 - size / 2 - start : Math.min(cs - start, Math.max(ce - size - start, t));
  vZ.tx = fit(vZ.tx, w, x0, c.left, c.right); vZ.ty = fit(vZ.ty, h, y0, c.top, c.bottom); }
function vZoomAt(f, cx, cy, anim) { const im = vZ.img; if (!im) return; const r = im.getBoundingClientRect(), s2 = Math.max(1, Math.min(8, vZ.s * f)), k = s2 / vZ.s;
  vZ.tx += (cx - r.left) * (1 - k); vZ.ty += (cy - r.top) * (1 - k); vZ.s = s2; vClamp(); vApply(anim); }
function vPan(dx, dy) { vZ.tx += dx; vZ.ty += dy; vClamp(); vApply(); }
function vZoomReset(anim) { vZ.s = 1; vZ.tx = vZ.ty = 0; vApply(anim); }
function vZoomInit(im, v) { Object.assign(vZ, { img: im, s: 1, tx: 0, ty: 0 }); im.style.transformOrigin = '0 0'; vApply();
  const mid = () => { const r = v.querySelector('.vbody').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  v.querySelector('[data-zi]').onclick = () => vZoomAt(1.5, ...mid(), true); v.querySelector('[data-zo]').onclick = () => vZoomAt(1 / 1.5, ...mid(), true); v.querySelector('[data-z1]').onclick = () => vZoomReset(true);
  const P = new Map(); let moved = false, pinch = 0, start = null;
  im.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); im.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) { moved = false; start = [e.clientX, e.clientY]; } if (P.size === 2) { const [a, b] = [...P.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); moved = true; } });
  im.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) vZoomAt(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; return; }
    if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 5) moved = true; if (vZ.s > 1) vPan(dx, dy); });
  const up = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (P.size) return; pinch = 0;
    if (!moved && e.type === 'pointerup') { vZ.s > 1.001 ? vZoomReset(true) : vZoomAt(2.5, e.clientX, e.clientY, true); }
    else if (moved && vZ.s <= 1.001 && start && e.type === 'pointerup' && vGal) { const dx = e.clientX - start[0]; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - start[1])) vStep(dx < 0 ? 1 : -1); } };
  im.addEventListener('pointerup', up); im.addEventListener('pointercancel', up); im.onclick = e => e.stopPropagation(); }
const vInfo = a => [a.getAttribute('href'), a.dataset.p || a.dataset.pb || a.dataset.dp || a.dataset.rp || a.getAttribute('href'), (a.textContent || '').trim()];
function vStep(n) { if (!vGal || vGal.list.length < 2) return; vGal.k = (vGal.k + n + vGal.list.length) % vGal.list.length; const [h, p, nm] = vInfo(vGal.list[vGal.k]); viewer(h, p, nm, vGal); }
document.addEventListener('click', e => { const a = e.target.closest('#panel .ph a[href]'); if (!a || e.target.closest('.rm') || e.metaKey || e.ctrlKey) return; const h = a.getAttribute('href'); if (!h || h === '#') return; e.preventDefault();
  const list = [...a.closest('.ph').querySelectorAll('a[href]')].filter(x => x.getAttribute('href') && x.getAttribute('href') !== '#' && x.querySelector('img'));
  const [hh2, p, nm] = vInfo(a); viewer(hh2, p, nm, list.includes(a) && list.length > 1 ? { list, k: list.indexOf(a) } : null); });
/* Une pièce jointe peut être partagée par toutes les dates d'une série : on ne supprime le fichier que s'il n'est plus utilisé */
async function rmIfAlone(bucket, paths) { paths = [...new Set(paths)]; if (!paths.length) return; const { data } = await sb.from('pieces').select('path').in('path', paths); const used = new Set((data || []).map(x => x.path)); const free = paths.filter(p => !used.has(p)); if (free.length) await sb.storage.from(bucket).remove(free); }
const kindOf = f => f.type.startsWith('image/') ? 'photo' : f.type.startsWith('video/') ? 'video' : f.type === 'application/pdf' ? 'pdf' : 'autre';
/* Liens des photos gardés 50 min : même lien = le navigateur réutilise l'image déjà téléchargée au lieu de la recharger à chaque clic */
const SIG = {};
async function signed(bucket, paths) { if (!paths.length) return {}; const now = Date.now(), o = {}, miss = [];
  [...new Set(paths)].forEach(p => { const c = SIG[bucket + '/' + p]; if (c && c.t > now) o[p] = c.u; else miss.push(p); });
  if (miss.length) { const { data } = await sb.storage.from(bucket).createSignedUrls(miss, 3600); (data || []).forEach(u => { if (u.signedUrl) { o[u.path] = u.signedUrl; SIG[bucket + '/' + u.path] = { u: u.signedUrl, t: now + 50 * 60 * 1000 }; } }); }
  return o; }

/* Itinéraire : le bureau choisit Waze, Plans (Apple, avec la vue des rues) ou Google Maps ; on vise le point GPS exact quand on l'a */
const NAVN = { waze: 'Waze', plans: 'Plans', google: 'Google Maps' }, GEO = {};
const geoK = i => [i.adresse, i.cp, i.ville].map(x => String(x || '').trim().toLowerCase()).join('|');
function navLink(k, i) { const q = encodeURIComponent([i.adresse, [i.cp, i.ville].filter(Boolean).join(' ')].filter(Boolean).join(', ') + ', France'), g = GEO[geoK(i)], ll = g ? g.lat + ',' + g.lon : '';
  if (k === 'waze') return ll ? `https://waze.com/ul?ll=${ll}&navigate=yes&zoom=17` : `https://waze.com/ul?q=${q}&navigate=yes`;
  if (k === 'plans') return ll ? `https://maps.apple.com/?ll=${ll}&q=${q}&z=19` : `https://maps.apple.com/?q=${q}`;
  return ll ? `https://www.google.com/maps/search/?api=1&query=${ll}` : `https://www.google.com/maps/search/?api=1&query=${q}`; }
async function geoFix(i, box) { const k = geoK(i); if (!GEO[k] && typeof geoSearch === 'function') try { const r = await geoSearch([i.adresse, i.cp, i.ville].filter(Boolean).join(' '), 5, false);
    const ok = r.filter(a => a.lat && a.lon && (!i.cp || !a.postcode || a.postcode === String(i.cp).trim())), b = ok.find(a => a.type === 'housenumber') || ok[0]; if (b) GEO[k] = { lat: (+b.lat).toFixed(6), lon: (+b.lon).toFixed(6) }; } catch (e) { }
  if (GEO[k] && box) box.querySelectorAll('[data-nav]').forEach(a => a.href = navLink(a.dataset.nav, i)); }
/* Travaux à effectuer : texte collé d'un devis (« FORFAIT … - étape - étape … NOTE: … ») remis en blocs lisibles avec une liste à puces */
function fmtTrav(t) { t = String(t || '').trim(); if (!t) return '—';
  const blocks = t.replace(/\r/g, '').replace(/\s+(?=FORFAIT\b|NOTE\s*:|NB\s*:|OPTION\s*:|ATTENTION\s*:)/g, '\n').split(/\n+/).map(s => s.trim()).filter(Boolean);
  return '<div class="trv">' + blocks.map(b => { const parts = b.replace(/^[-•]\s*/, '').split(/\s+[-–•]\s+/).map(s => s.trim()).filter(Boolean);
    if (/^NOTE\s*:|^NB\s*:|^ATTENTION\s*:/i.test(b)) return `<p class="tnote">${E(b)}</p>`;
    if (parts.length < 2) return `<p>${E(b)}</p>`;
    return `<p class="ttl">${E(parts[0])}</p><ul>${parts.slice(1).map(x => `<li>${E(x)}</li>`).join('')}</ul>`; }).join('') + '</div>'; }
async function detail(id, given) {
  const i = given || inter.find(x => x.id === id); if (!i) return;
  const [{ data: pieces }, dem] = await Promise.all([sb.from('pieces').select('*').eq('intervention_id', id).order('created_at'), i.demande_id ? sb.from('demandes').select('*').eq('id', i.demande_id).maybeSingle() : Promise.resolve({ data: null })]);
  const d = dem.data;
  openPanel(`<header><div><span class="tag s-${i.statut}" style="margin:0">${STAT_I[i.statut]}</span>${factTag(i)}${i.devis ? `<span class="tag t-dv">${ic('file')} Devis${i.devis_fait ? ' fait' : ''}</span>` : ''}${i.epingle ? '<span class="tag t-aff">' + ic('pin') + ' Dans la journée</span>' : ''}<h2 style="margin-top:8px">${E(i.type === 'intervention' ? ([i.client, i.occupant].filter(Boolean).join(' · ') || i.adresse || i.ville || 'Intervention') : i.travaux)}</h2>
    ${i.type === 'intervention' && (i.client || i.occupant) ? `<div style="font-weight:700;font-size:14px;margin-top:2px">${E([i.adresse, [i.cp, i.ville].filter(Boolean).join(' ')].filter(Boolean).join(', '))}</div>` : ''}
    <div style="color:var(--mute);font-size:13.5px">${E(i.client || i.occupant ? '' : (i.ville || '') + ' · ')}${lbl(i.date, true)}${i.epingle ? '' : ' · ' + hh(i.heure) + '–' + fin(i.heure, i.duree)}${!i.epingle && i.hx ? Object.values(i.hx).map(o => ` · <b style="color:${T(o.tech_id).couleur}">${E(T(o.tech_id).nom)} ${hh(o.heure)}–${fin(o.heure, o.duree)}</b>`).join('') : ''}</div></div><button class="x" aria-label="Fermer">×</button></header>
  <div class="body">
    <div class="chips">${i.techs.map(t => `<span><i style="background:${T(t).couleur}"></i>${E(T(t).nom)}</span>`).join('')}${i.recurrent ? '<span>↻ Récurrente</span>' : ''}</div>
    ${i.type === 'intervention' ? `<dl class="kv"><dt>Client</dt><dd>${E(i.client || '—')}</dd><dt>Occupant</dt><dd>${E(i.occupant || '—')}</dd><dt>Téléphone</dt><dd>${i.tel ? `<a href="tel:${E(i.tel.replace(/\s/g, ''))}">${E(i.tel)}</a>` : '—'}</dd><dt>Adresse</dt><dd>${(() => { const ad = [i.adresse, [i.cp, i.ville].filter(Boolean).join(' ')].filter(Boolean).join(', '); return ad ? `<span class="adtx">${E(ad)}</span><span class="navs">${['waze', 'plans', 'google'].map(k => `<a class="nv ${k}" data-nav="${k}" href="${navLink(k, i)}" target="_blank" rel="noopener">${NAVN[k]}</a>`).join('')}</span>` : '—'; })()}${i.complement ? `<br><span style="color:var(--mute)">${E(i.complement)}</span>` : ''}</dd></dl>` : ''}
    <div class="box"><h4>Travaux à effectuer</h4>${fmtTrav(i.travaux)}</div>
    ${i.materiel.length ? `<div class="box"><h4>${ic('package')} Matériel nécessaire</h4><ul class="mat">${i.materiel.map(m => `<li>${E(m)}</li>`).join('')}</ul></div>` : ''}
    ${(pieces || []).filter(p => p.prive).length ? `<div class="box priv"><h4>${ic('file')} Devis et documents du bureau <small>(non visibles par les techniciens)</small></h4><div class="ph" id="pjb">${pieces.filter(p => p.prive).map(p => `<a target="_blank" rel="noopener" data-pb="${E(p.path)}">${p.type === 'photo' ? '<img alt="">' : `<span class="ic">${ic('file')}</span>`}${E(p.nom)}</a>`).join('')}</div><div class="pmv">${pieces.filter(p => p.prive).map(p => `<button type="button" class="btn btn-line" data-pmv="${E(p.path)}" title="Le technicien verra ce fichier sur son application">${ic('eye')} Montrer « ${E(p.nom.length > 28 ? p.nom.slice(0, 26) + '…' : p.nom)} » au technicien</button>`).join('')}</div></div>` : ''}
    ${(pieces || []).filter(p => !p.prive).length ? `<div class="box"><h4>${ic('paperclip')} Pièces jointes pour le technicien</h4><div class="ph" id="pj">${pieces.filter(p => !p.prive).map(p => `<a target="_blank" rel="noopener" data-p="${E(p.path)}">${p.type === 'photo' ? '<img alt="">' : `<span class="ic">${p.type === 'video' ? ic('film') : ic('file')}</span>`}${E(p.nom)}</a>`).join('')}</div></div>` : ''}
    ${d ? `<div class="box"><h4>${ic('camera')} Demande du site ${E(d.ref)}</h4><div style="margin-bottom:8px">${E(d.message || '')}</div><div class="ph" id="dph">${d.photos.map(p => `<a target="_blank" rel="noopener" data-dp="${E(p.path)}"><img alt="">${E(p.label)}</a>`).join('')}</div></div>` : ''}
    ${i.commentaire || (i.photos || []).length ? `<div class="box" style="border-color:#BFE8D6;background:#F3FBF7"><h4>${ic('check-circle')} Validée par ${i.valide_par ? `<i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${T(i.valide_par).couleur}"></i> ${E(T(i.valide_par).nom)}` : 'le technicien'}${i.fin_at ? ' · ' + fdate(i.fin_at) : ''}</h4><div style="white-space:pre-line">${E(i.commentaire || '')}</div>${(i.photos || []).length ? `<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-line" id="rpall" type="button">${ic('download')} Télécharger les ${i.photos.length} photo${i.photos.length > 1 ? 's' : ''}</button><span style="font-size:12.5px;color:var(--mute);align-self:center">ou glissez une photo directement dans votre mail</span></div><div class="ph" id="rph" style="margin-top:10px">${i.photos.map(p => `<a target="_blank" rel="noopener" data-rp="${E(p.path)}"><img alt="">${E(p.tag || 'Photo')}</a>`).join('')}</div>` : ''}</div>` : ''}
    ${i.temps_min != null || ['controle', 'attente', 'reprendre', 'cloturee'].includes(i.statut) ? `<div class="tpsb"><span>${i.temps_min != null ? `<b>${tpsTxt(i)}</b> <small>temps passé${(i.techs || []).length > 1 ? ' par personne' : ''}</small>` : '⏱ <small>Temps passé non renseigné</small>'}</span><button class="btn btn-line" id="tpsed" type="button">${i.temps_min != null ? 'Modifier' : 'Renseigner'}</button></div>` : ''}
    <div class="box note ${i.note_bureau ? (i.note_lue ? 'lu' : 'nonlu') : ''}"><h4>${ic('message')} Message pour ${i.techs.length > 1 ? 'les techniciens' : 'le technicien'} <small>(reçu directement sur son application)</small></h4>
      ${i.note_bureau ? `<div class="nlast"><div style="white-space:pre-line">${E(i.note_bureau)}</div><small>Envoyé ${i.note_at ? fdate(i.note_at) : ''} · ${i.note_lue ? '✓ Lu par le technicien' : 'Pas encore lu'}</small></div>` : ''}
      ${i.note_reponse ? `<div class="nrep ${i.note_rep_lue ? '' : 'new'}"><small>${i.note_rep_lue ? '' : '● '}Réponse de ${E(i.note_rep_par ? T(i.note_rep_par).nom : 'technicien')}${i.note_rep_at ? ' · ' + fdate(i.note_rep_at) : ''}</small><div style="white-space:pre-line">${E(i.note_reponse)}</div></div>` : ''}
      <textarea id="nbw" rows="3" placeholder="Votre message pour ${i.techs.length > 1 ? 'les techniciens' : 'le technicien'}…"></textarea>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn btn-line" id="nbs" type="button">${ic('message')} Envoyer le message</button><button class="btn btn-line" id="nbr" type="button" style="color:#DC2626;border-color:#FCA5A5">↺ Envoyer et mettre « À reprendre »</button></div></div>
    <label style="font-size:13px;font-weight:800;color:var(--mute)">Statut<select id="st" style="display:block;width:100%;margin-top:6px;border:2px solid var(--line);border-radius:10px;padding:10px">${[...new Set([i.statut, 'attente', 'reprendre', 'cloturee'])].map(k => `<option value="${k}" ${k === i.statut ? 'selected' : ''}>${STAT_I[k]}</option>`).join('')}</select></label>
  </div>
  <footer>${i.a_facturer ? `<button class="btn btn-grad" id="fok" style="background:var(--ok,#0E9F6E)">✓ Facturée</button><button class="btn btn-line bsav" id="fsav">${ic('wrench')} SAV · non facturé</button>` : ''}${i.devis && i.devis_fait && !i.devis_suite ? `<button class="btn btn-grad" id="dvprog">${ic('calendar')} Programmer l’intervention</button>` : ''}${['controle', 'attente', 'reprendre'].includes(i.statut) ? `<button class="btn btn-grad" id="clo" style="background:var(--ok,#0E9F6E)">${i.devis && i.statut === 'controle' ? '✓ Devis fait' : '✓ Clôturer'}</button>` : ''}${i.statut === 'controle' ? '<button class="btn btn-line" id="rep" style="color:#DC2626">↺ À reprendre</button><button class="btn btn-line" id="att">En attente</button>' : ''}${i.devis && i.statut === 'controle' ? `<button class="btn btn-line bfac" id="dv2f" title="Les travaux ont été faits pendant la visite : à facturer directement">${ic('clipboard')} Travaux faits · à facturer</button>` : ''}${!i.devis && i.type === 'intervention' && ['controle', 'attente', 'cloturee'].includes(i.statut) ? `<button class="btn btn-line bdv" id="f2dv" title="Un autre travail est à chiffrer : crée un devis à faire (cette intervention reste à facturer)">${ic('file')} + Devis à faire</button>` : ''}<button class="btn ${['controle', 'attente', 'reprendre'].includes(i.statut) ? 'btn-line' : 'btn-grad'}" id="ed">Modifier</button><button class="btn btn-line" id="dup">Dupliquer</button><button class="btn btn-line" id="p7">+7 jours</button><button class="btn btn-red" id="del" style="margin-left:auto">Supprimer</button></footer>`);
  if (i.note_reponse && !i.note_rep_lue) { i.note_rep_lue = true; sb.from('interventions').update({ note_rep_lue: true }).eq('id', id).then(() => { const c = document.querySelector(`.ev[data-id="${id}"] .nb`); if (c) c.remove(); }); }
  if (i.adresse || i.ville) geoFix(i, document.querySelector('#panel .kv'));
  document.querySelectorAll('[data-pmv]').forEach(b => b.onclick = async () => { const path = b.dataset.pmv, pc = pieces.find(p => p.path === path);
    if (!await ask(`Rendre « ${pc.nom} » visible par ${names(i.techs) || 'le technicien'} sur son application ?`, { ok: 'Montrer au technicien' })) return;
    b.disabled = true; b.textContent = 'Envoi…';
    try { const dl = await sb.storage.from('bureau').download(path); if (dl.error) throw dl.error;
      const up = await sb.storage.from('pieces').upload(path, dl.data, { upsert: true, contentType: dl.data.type || 'application/octet-stream' }); if (up.error) throw up.error;
      const r = await sb.from('pieces').update({ prive: false }).eq('path', path); if (r.error) throw r.error;
      sb.storage.from('bureau').remove([path]).then(() => { }, () => { });
      toast('Visible par le technicien ✓'); detail(id, i); }
    catch (e) { b.disabled = false; b.textContent = 'Réessayer'; toast('Erreur : ' + (e.message || e)); } });
  const urls = await signed('pieces', (pieces || []).filter(p => !p.prive).map(p => p.path));
  signed('bureau', (pieces || []).filter(p => p.prive).map(p => p.path)).then(ub => document.querySelectorAll('#pjb [data-pb]').forEach(a => { const u = ub[a.dataset.pb]; if (u) { a.href = u; setThumb(a, u, a.dataset.pb); } }));
  document.querySelectorAll('#pj [data-p]').forEach(a => { const u = urls[a.dataset.p]; if (u) { a.href = u; setThumb(a, u, a.dataset.p); } });
  if (d) { const u2 = await signed('demandes', d.photos.map(p => p.path)); document.querySelectorAll('#dph [data-dp]').forEach(a => { const u = u2[a.dataset.dp]; if (u) { a.href = u; a.querySelector('img').src = u; } }); }
  if ((i.photos || []).length) signed('retours', i.photos.map(p => p.path)).then(u3 => { document.querySelectorAll('#rph [data-rp]').forEach(a => { const u = u3[a.dataset.rp]; if (u) { a.href = u; setThumb(a, u, a.dataset.rp); } });
    const b = $('#rpall'); if (b) b.onclick = async () => { b.disabled = true; let k = 0; for (const p of i.photos) { const u = u3[p.path]; if (u) { k++; await dlFile(u, p.path, `${(i.client || i.occupant || 'intervention').replace(/[^\w\- ]+/g, '').trim()}-${i.date}-${k}${(p.tag ? '-' + p.tag : '')}.jpg`); await new Promise(r => setTimeout(r, 350)); } } b.disabled = false; toast(k + ' photo' + (k > 1 ? 's' : '') + ' téléchargée' + (k > 1 ? 's' : '') + ' (dossier Téléchargements)'); }; });
  if ($('#clo')) $('#clo').onclick = () => cloturer(id, i.devis && i.statut === 'controle');
  if ($('#tpsed')) $('#tpsed').onclick = async () => { const t = await askText('Temps passé' + ((i.techs || []).length > 1 ? ' par personne' : '') + ' (ex. 1h30, 45 min, 2) :', i.temps_min != null ? fmtMin(i.temps_min).replace(' ', '') : '', { ok: 'Enregistrer' }); if (t === null) return;
    const m = parseMin(t); if (m == null || m > 10080) return toast('Format non reconnu : écrivez par ex. 1h30, 45 min ou 2');
    const { error } = await sb.from('interventions').update({ temps_min: m }).eq('id', id); if (error) return toast('Erreur : ' + error.message); i.temps_min = m; toast('Temps passé : ' + fmtMin(m)); detail(id, i); };
  if ($('#dv2f')) $('#dv2f').onclick = () => devisVersFacture(i);
  if ($('#f2dv')) $('#f2dv').onclick = () => interVersDevis(i);
  if ($('#fok')) $('#fok').onclick = async () => { if (await marquer(id, 'facture')) closePanel(); };
  if ($('#fsav')) $('#fsav').onclick = async () => { if (await marquer(id, 'sav')) closePanel(); };
  if ($('#dvprog')) $('#dvprog').onclick = () => { closePanel(); programmerDevis(i); };
  if ($('#st')) $('#st').onchange = async e => { const v = e.target.value; if (v === 'reprendre') { if (!(await aReprendre(i, $('#nbw').value))) e.target.value = i.statut; return; }
    if (v === 'cloturee') return cloturer(id);
    const row = v === 'attente' ? await attenteRow() : { statut: v }; if (!row) { e.target.value = i.statut; return; }
    const { error } = await sb.from('interventions').update(row).eq('id', id); if (error) return toast('Erreur : ' + error.message); i.statut = v; await refreshView(); detail(id); toast(v === 'attente' ? 'En attente · visible dans Chantiers & suivi' : 'Statut : ' + STAT_I[v]); };
  $('#nbs').onclick = async () => { const t = $('#nbw').value.trim(); if (t.length < 2) return toast('Écrivez le message'); await noteTech(i, t); detail(id); };
  $('#nbr').onclick = async () => { if (await aReprendre(i, $('#nbw').value)) detail(id); };
  if ($('#rep')) $('#rep').onclick = async () => { if (await aReprendre(i, $('#nbw').value)) detail(id); };
  if ($('#att')) $('#att').onclick = async () => { const row = await attenteRow(); if (!row) return; const { error } = await sb.from('interventions').update(row).eq('id', id); if (error) return toast('Erreur : ' + error.message); Object.assign(i, row); await refreshView(); detail(id); toast('En attente · visible dans Chantiers & suivi'); };
  $('#ed').onclick = () => form(i); $('#dup').onclick = () => duplicate(i);
  $('#p7').onclick = async () => { await sb.from('interventions').update({ date: iso(addDays(new Date(i.date + 'T12:00'), 7)) }).eq('id', id); closePanel(); await refreshView(); toast('Reprogrammée la semaine suivante'); };
  $('#del').onclick = async () => { let ids = [id];
    if (i.serie) { const { data: nx } = await sb.from('interventions').select('id').eq('serie', i.serie).gt('date', i.date); if ((nx || []).length && await ask(`Cette intervention fait partie d’une série (${nx.length} date${nx.length > 1 ? 's' : ''} après celle-ci).`, { ok: `Supprimer aussi les ${nx.length} suivantes`, cancel: 'Seulement celle-ci', danger: true })) ids = ids.concat(nx.map(x => x.id)); else if (!await ask('Supprimer seulement cette date ?')) return; }
    else if (!await ask('Supprimer définitivement cette intervention ?')) return;
    const { data: pcs } = await sb.from('pieces').select('path,prive').in('intervention_id', ids);
    if ((i.photos || []).length) await sb.storage.from('retours').remove(i.photos.map(p => p.path));
    const { error } = await sb.from('interventions').delete().in('id', ids); if (error) return toast('Erreur : ' + error.message);
    await rmIfAlone('pieces', (pcs || []).filter(p => !p.prive).map(p => p.path)); await rmIfAlone('bureau', (pcs || []).filter(p => p.prive).map(p => p.path));
    closePanel(); await refreshView(); toast(ids.length > 1 ? ids.length + ' interventions supprimées' : 'Intervention supprimée'); };
}

/* ================= Formulaire intervention ================= */
async function form(i, opts) {
  opts = opts || {}; const isNew = !i || !i.id;
  i = { type: opts.epingle ? 'tache' : 'intervention', date: mode === 'jour' ? day : iso(new Date()), heure: '09:00', duree: 1, epingle: !!opts.epingle, statut: 'planifiee', client: '', occupant: '', tel: '', adresse: '', complement: '', cp: '', ville: '', travaux: '', materiel: [], recurrent: false, techs: [], demande_id: null, ...(i || {}), ...(opts.pre || {}) };
  let existing = []; if (!isNew) { const { data } = await sb.from('pieces').select('*').eq('intervention_id', i.id); existing = data || []; }
  const add = { tech: [], bur: [] }; let removed = []; (opts.files || []).forEach(x => add[x.prive ? 'bur' : 'tech'].push(x.file));
  const debut = (i.heure || '09:00').slice(0, 5), finH = hm(Math.min(mins(debut) + Math.round((+i.duree || 1) * 60), 23 * 60 + 45));
  const who = (list, label) => list.length ? `<div class="whog"><small>${label}</small><div class="checks">${list.map(t => `<label><input type="checkbox" name="techs" value="${t.id}" ${i.techs.includes(t.id) ? 'checked' : ''}><i style="width:10px;height:10px;border-radius:50%;background:${t.couleur};display:inline-block"></i>${E(t.nom)}</label>`).join('')}</div></div>` : '';
  const upl = (k, title, help) => `<div class="full upl ${k === 'bur' ? 'priv' : ''}"><div class="ut">${title} <span>${help}</span></div><div class="ph" id="pj-${k}"></div><div class="dz"><label class="btn btn-line">+ Ajouter des fichiers<input type="file" id="in-${k}" multiple accept="image/*,.heic,.heif,video/*,application/pdf,.doc,.docx,.xls,.xlsx" class="sr"></label><button type="button" class="btn btn-line" data-clip="${k}" title="Ou Cmd + V n’importe où dans cette fenêtre">${ic('paperclip')} Coller la photo copiée</button><span>ou glissez-les ici</span></div></div>`;
  openPanel(`<header><h2>${isNew ? (i.epingle ? ic('pin') + ' Rappel dans la journée' : opts.ctx && /^Copie/.test(opts.ctx) ? 'Dupliquer l’intervention' : 'Planifier') : 'Modifier'}</h2>${isNew ? '' : `<button type="button" class="btn btn-line" id="tofi" style="margin-left:auto;margin-right:8px">${ic('eye')} Fiche, photos, retour</button>`}<button class="x" aria-label="Fermer">×</button></header>
  <form class="body" id="f"><div class="form">
    ${opts.ctx ? `<div class="full box" style="background:var(--soft);border:0"><b>${E(opts.ctx)}</b></div>` : ''}
    ${opts.demande ? `<div class="full box" style="background:var(--soft);border:0"><b>${ic('camera')} Depuis la demande ${E(opts.demande.ref)}</b> · ${E(opts.demande.service)}. Ses photos seront visibles par le technicien.</div>` : ''}
    <label>Type<select name="type"><option value="intervention">Intervention</option><option value="devis" ${i.devis ? 'selected' : ''}>Devis (visite pour faire un devis)</option><option value="tache" ${i.type === 'tache' ? 'selected' : ''}>Tâche (matériel, déchetterie…)</option><option value="interne" ${i.type === 'interne' ? 'selected' : ''}>Rendez-vous / bureau (devis, réunion…)</option></select></label>
    <label>Date${isNew ? ' (du)' : ''}<input type="date" name="date" value="${i.date}" required></label>${isNew ? `<label>Au <small style="font-weight:600;color:var(--mute)">(si plusieurs jours, facultatif)</small><input type="date" name="au"><small class="aun" style="display:block;color:var(--mute);font-weight:600;margin-top:3px"></small></label>` : ''}
    <label class="full inline pinbox"><input type="checkbox" name="epingle" ${i.epingle ? 'checked' : ''}> ${ic('pin')} Rappel dans la journée, sans heure précise (affiché en haut du planning)</label>
    <label class="hr">De<input type="time" name="heure" value="${debut}" step="60"></label>
    <label class="hr">À<input type="time" name="fin" value="${finH}" step="60"></label>
    <div class="full"><div style="font-size:13px;font-weight:800;color:var(--mute);margin-bottom:6px">Qui ? <span style="font-weight:600">· plusieurs = équipe</span></div>${who(techs.filter(t => !isBureau(t)), 'Techniciens')}${who(techs.filter(isBureau), 'Bureau')}</div>
    <label>Client (agence, syndic, particulier)<input name="client" value="${E(i.client)}"></label>
    <label>Occupant<input name="occupant" value="${E(i.occupant)}"></label>
    <label class="full">Adresse<input name="adresse" value="${E(i.adresse)}" autocomplete="off" placeholder="Tapez le début de l’adresse, puis choisissez dans la liste"></label>
    <label class="full">Complément d’adresse (facultatif)<input name="complement" value="${E(i.complement || '')}" autocomplete="off" placeholder="Résidence, bâtiment, étage, n° d’appartement, code…"></label>
    <label>Code postal<input name="cp" value="${E(i.cp)}" inputmode="numeric" maxlength="5"></label>
    <label>Ville<input name="ville" value="${E(i.ville)}" list="villes"></label>
    <label class="full">Téléphone de l’occupant<input name="tel" type="tel" value="${E(i.tel)}"></label>
    <label class="full">Travaux à effectuer<textarea name="travaux">${E(i.travaux)}</textarea></label>
    <label class="full"><span class="lbt">${ic('package')} Matériel nécessaire <small>(une ligne par élément)</small></span><textarea name="materiel" placeholder="Ex. : Siphon PVC Ø40&#10;Flexible inox 50 cm">${E((i.materiel || []).join('\n'))}</textarea></label>
    ${upl('tech', ic('paperclip') + ' Pièces jointes pour le technicien', '(photos, vidéos, PDF · facultatif)')}
    ${upl('bur', ic('file') + ' Devis et documents du bureau', '(visibles uniquement par le bureau, jamais par les techniciens)')}
    ${isNew ? `<div class="full rep"><label>Répéter<select name="rep"><option value="">Non, une seule fois</option><option value="j">Chaque jour, du lundi au vendredi (chantier sur plusieurs jours)</option><option value="s1">Chaque semaine</option><option value="s2">Toutes les 2 semaines</option><option value="m1">Chaque mois (relevé de compteur…)</option><option value="m3">Tous les 3 mois</option><option value="m6">Tous les 6 mois</option><option value="a1">Chaque année (contrat d’entretien)</option></select></label>
      <label class="repu" hidden>Jusqu’au<input type="date" name="jusqu"></label><p class="repn" hidden></p></div>`
    : (i.serie ? `<p class="full" style="margin:0;color:var(--mute);font-size:13px">↻ Fait partie d’une série : seule cette date est modifiée.</p>` : '')}
  </div><datalist id="villes">${['Istres', 'Miramas', 'Martigues', 'Fos-sur-Mer', 'Port-de-Bouc', 'Saint-Chamas', 'Cornillon-Confoux', 'Grans', 'Salon-de-Provence', 'Vitrolles', 'Marignane', 'Sausset-les-Pins', 'Port-Saint-Louis-du-Rhône', 'Aix-en-Provence', 'Marseille'].map(v => `<option value="${v}">`).join('')}</datalist></form>
  <footer><button class="btn btn-grad" form="f" type="submit" id="sv">${isNew ? 'Planifier' : 'Enregistrer'}</button><button class="btn btn-line" type="button" id="cc">Annuler</button></footer>`);
  const f = $('#f'); acIntervention(f, i); acAdresse(f); if ($('#tofi')) $('#tofi').onclick = () => detail(i.id);
  const occ = () => { const rp = f.rep ? f.rep.value : '', start = f.date.value;
    if (!rp && f.au && f.au.value && start && f.au.value > start) { const out = [], d0 = new Date(start + 'T12:00'), d1 = new Date(f.au.value + 'T12:00'), we = isWE(start) || isWE(f.au.value);
      for (let d = d0; d <= d1 && out.length < 120; d = addDays(d, 1)) if (we || ![0, 6].includes(d.getDay())) out.push(iso(d)); return out; }
    if (!rp || !start) return [start];
    const end = f.jusqu.value, out = [], d0 = new Date(start + 'T12:00'), lim = end ? new Date(end + 'T12:00') : null;
    if (!lim || lim < d0) return [start];
    const u = rp[0], n = +rp.slice(1) || 1;
    for (let k = 0; out.length < 400; k++) { let d;
      if (u === 'j') d = addDays(d0, k); else if (u === 's') d = addDays(d0, 7 * n * k);
      else { const mm = u === 'a' ? 12 * k : n * k, y = d0.getFullYear(), m = d0.getMonth() + mm, last = new Date(y, m + 1, 0).getDate(); d = new Date(y, m, Math.min(d0.getDate(), last), 12); }
      if (d > lim) break; if (u === 'j' && [0, 6].includes(d.getDay())) continue; out.push(iso(d)); }
    return out; };
  if (f.au) { const ua = () => { const o = occ(), n = f.querySelector('.aun'); n.textContent = f.au.value && !f.rep?.value ? (o.length > 1 ? `→ ${o.length} jours : du ${lbl(o[0])} au ${lbl(o[o.length - 1])}${o.some(isWE) ? '' : ' (sans le week-end)'}` : 'La date de fin doit être après la date de début') : ''; };
    f.au.onchange = ua; f.date.addEventListener('change', ua); }
  if (f.rep) { const upd = () => { const on = !!f.rep.value; f.querySelector('.repu').hidden = !on; const n = f.querySelector('.repn'); const o = on ? occ() : []; n.hidden = !on;
      n.textContent = !on ? '' : !f.jusqu.value ? 'Choisissez la date de fin.' : o.length > 1 ? `${o.length} dates seront créées : du ${lbl(o[0])} au ${lbl(o[o.length - 1])}.` : 'La date de fin doit être après la date de début.'; };
    f.rep.onchange = () => { if (f.rep.value && !f.jusqu.value) { const d = new Date(f.date.value + 'T12:00'), u = f.rep.value[0]; f.jusqu.value = iso(u === 'j' ? addDays(d, 4) : u === 's' ? addDays(d, 7 * 8) : new Date(d.getFullYear() + 1, d.getMonth(), d.getDate() - 1, 12)); } upd(); };
    f.jusqu.onchange = upd; f.date.addEventListener('change', upd); }
  const syncPin = () => f.querySelectorAll('.hr').forEach(l => l.style.display = f.epingle.checked ? 'none' : ''); f.epingle.onchange = syncPin; syncPin();
  let dur = mins(f.fin.value) - mins(f.heure.value);
  f.heure.onchange = () => { f.fin.value = hm(Math.min(mins(f.heure.value) + Math.max(dur, 15), 23 * 60 + 45)); };
  f.fin.onchange = () => { dur = mins(f.fin.value) - mins(f.heure.value); };
  const icon = (t, n) => t === 'photo' ? '<span class="ic">' + ic('image') + '</span>' : `<span class="ic">${t === 'video' ? ic('film') : ic('file')}</span>`;
  const draw = k => { const ex = existing.filter(p => !!p.prive === (k === 'bur') && !removed.includes(p.id));
    $('#pj-' + k).innerHTML = ex.map(p => `<a data-${p.prive ? 'pb' : 'p'}="${E(p.path)}" ${exU[p.path] ? `href="${exU[p.path]}"` : ''}>${p.type === 'photo' ? '<img alt="">' : icon(p.type)}${E(p.nom)}<button type="button" class="rm" data-rme="${p.id}">×</button></a>`).join('') + add[k].map((x, n) => `<a>${kindOf(x) === 'photo' ? `<img src="${URL.createObjectURL(x)}" alt="">` : icon(kindOf(x))}${E(x.name)}<button type="button" class="rm" data-rma="${k}:${n}">×</button></a>`).join('') || '<span style="font-size:13px;color:var(--mute)">Aucun.</span>';
    $('#pj-' + k).querySelectorAll('a[href]').forEach(a => setThumb(a, a.getAttribute('href'), a.dataset.p || a.dataset.pb));
    $('#pj-' + k).querySelectorAll('[data-rme]').forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); removed.push(b.dataset.rme); draw(k); });
    $('#pj-' + k).querySelectorAll('[data-rma]').forEach(b => b.onclick = () => { const [kk, n] = b.dataset.rma.split(':'); add[kk].splice(+n, 1); draw(kk); }); };
  const addFiles = async (k, list) => { const all = (await Promise.all([...list].map(fixFile))).filter(Boolean), big = all.filter(x => x.size > 50 * 1024 * 1024); if (big.length) toast('Fichier trop lourd (50 Mo max) : ' + big[0].name); const ok = all.filter(x => x.size <= 50 * 1024 * 1024); add[k] = add[k].concat(ok); draw(k); if (ok.length) toast(ok.length > 1 ? ok.length + ' fichiers ajoutés' : 'Fichier ajouté : ' + ok[0].name); };
  const exU = {}; ['pieces', 'bureau'].forEach(bk => { const ps = existing.filter(p => !!p.prive === (bk === 'bureau')).map(p => p.path); if (ps.length) signed(bk, ps).then(u => { Object.assign(exU, u); draw(bk === 'bureau' ? 'bur' : 'tech'); }); });
  ['tech', 'bur'].forEach(k => { draw(k); $('#in-' + k).onchange = e => { addFiles(k, e.target.files); e.target.value = ''; };
    /* Bouton « Ajouter des fichiers » : ouverture explicite de la fenêtre de choix (plus fiable que le seul clic sur l'étiquette) */
    const lb = $('#in-' + k).closest('label'); if (lb) lb.onclick = e => { if (e.target.tagName === 'INPUT') return; e.preventDefault(); const inp = $('#in-' + k); inp.value = ''; try { inp.showPicker ? inp.showPicker() : inp.click(); } catch (x) { inp.click(); } };
    const z = $('#pj-' + k).closest('.upl'); let dc = 0;
    z.addEventListener('dragenter', e => { e.preventDefault(); dc++; z.classList.add('drop'); });
    z.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
    z.addEventListener('dragleave', () => { if (--dc <= 0) { dc = 0; z.classList.remove('drop'); } });
    z.addEventListener('drop', e => { e.preventDefault(); dc = 0; z.classList.remove('drop'); addFiles(k, e.dataTransfer.files); }); });
  let pasteK = 'tech'; ['tech', 'bur'].forEach(k => $('#pj-' + k).closest('.upl').addEventListener('pointerdown', () => { pasteK = k; }));
  window.__bkPaste = (fl, ready) => { if (!document.body.contains(f)) return false; ready ? addReady(pasteK, fl) : addFiles(pasteK, fl); return true; };
  f.querySelectorAll('[data-clip]').forEach(b => b.onclick = async () => { const k = b.dataset.clip; let c = [], err = '';
    try { c = await clipImages(); } catch (e) { err = e.name || 'Erreur'; }
    if (c.length) return addReady(k, c);
    toast(err === 'NotAllowedError' ? 'Chrome bloque l’accès au presse-papiers : cliquez sur le cadenas à gauche de l’adresse › Presse-papiers › Autoriser, puis recommencez'
      : err ? 'Erreur presse-papiers (' + err + ')' : 'Fichier copié depuis le Finder : Chrome ne peut pas le lire par ce bouton. Choisissez-le dans la fenêtre qui s’ouvre, ou faites Cmd + V ici.');
    jlog('bouton', { err: err || null, n: c.length });
    if (!c.length && err !== 'NotAllowedError') { const inp = $('#in-' + k); if (inp) try { inp.click(); } catch (e) { } } });
  const addReady = (k, ok) => { add[k] = add[k].concat(ok); draw(k); toast(ok.length > 1 ? ok.length + ' photos ajoutées' : 'Photo ajoutée'); };
  $('#cc').onclick = closePanel;
  f.onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(f), ts = fd.getAll('techs'); if (!ts.length) return toast('Choisissez au moins une personne');
    const pin = !!fd.get('epingle'), d1 = mins(fd.get('heure') || '09:00'), d2 = mins(fd.get('fin') || '10:00');
    if (!pin && d2 <= d1) return toast('L’heure de fin doit être après l’heure de début');
    const btn = $('#sv'); btn.disabled = true; btn.textContent = 'Enregistrement…';
    const ty = fd.get('type');
    const row = { type: ty === 'devis' ? 'intervention' : ty, devis: ty === 'devis', date: fd.get('date'), epingle: pin, heure: pin ? null : hm(d1), duree: pin ? 0 : Math.round((d2 - d1) / 60 * 10000) / 10000, travaux: fd.get('travaux'), adresse: fd.get('adresse'), complement: fd.get('complement') || null, cp: fd.get('cp'), ville: fd.get('ville'), client: fd.get('client'), occupant: fd.get('occupant'), tel: fd.get('tel'),
      materiel: String(fd.get('materiel') || '').split('\n').map(x => x.trim()).filter(Boolean), recurrent: !!fd.get('rep') || !!i.recurrent, demande_id: i.demande_id || null, chantier_id: i.chantier_id || null, affaire_id: i.affaire_id || null, client_id: i.client_id || null };
    try {
      let id = i.id, ids = [];
      const dates = isNew ? occ() : [row.date];
      /* Copie le même jour : on propose d'ajouter la personne à l'intervention existante plutôt que de créer un doublon */
      const src = isNew && opts.src && dates.length === 1 && row.date === opts.src.date && !opts.src.epingle === !pin ? opts.src : null;
      if (src) { const adds = ts.filter(t => !src.techs.includes(t)), autre = !pin && (row.heure !== String(src.heure || '').slice(0, 5) || Math.abs(row.duree - (+src.duree || 0)) > 0.01);
        const r = adds.length ? await ask(`${names(src.techs)} ${src.techs.length > 1 ? 'ont' : 'a'} déjà cette intervention (${lbl(src.date)}). Ajouter ${names(adds)} à cette même intervention (une seule fiche, pas de doublon) ?`, { ok: 'Ajouter ' + names(adds), alt: 'Créer une copie à part', cancel: 'Annuler' })
          : await ask(`Cette copie serait un doublon exact de l’intervention (${lbl(src.date)}) pour ${names(ts)}. La créer quand même ?`, { ok: 'Créer le doublon', cancel: 'Annuler' }) && 'alt';
        if (!r) { btn.disabled = false; btn.textContent = 'Planifier'; return; }
        if (r === true) { const q = await sb.from('intervention_techs').insert(adds.map(t => ({ intervention_id: src.id, tech_id: t, ...(autre ? { heure: row.heure, duree: row.duree } : {}) }))); if (q.error) throw q.error;
          closePanel(); await go('planning'); return toast(names(adds) + ' ajouté' + (adds.length > 1 ? 's' : '') + ' à l’intervention' + (autre ? ' (' + hh(row.heure) + '–' + fin(row.heure, row.duree) + ')' : '')); } }
      if (isNew && dates.length > 1 && !await ask(`Créer ${dates.length} interventions, du ${lbl(dates[0])} au ${lbl(dates[dates.length - 1])} ?`)) { btn.disabled = false; btn.textContent = 'Planifier'; return; }
      if (isNew) { const serie = dates.length > 1 ? (crypto.randomUUID ? crypto.randomUUID() : null) : null;
        const r = await sb.from('interventions').insert(dates.map(dt => ({ ...row, date: dt, serie, created_by: me.id, updated_by: me.id }))).select('id,date'); if (r.error) throw r.error;
        ids = r.data.sort((a, b) => a.date.localeCompare(b.date)).map(x => x.id); id = ids[0]; }
      else { const r = await sb.from('interventions').update(row).eq('id', id); if (r.error) throw r.error; }
      const cur = isNew ? [] : i.techs, plus = ts.filter(t => !cur.includes(t)), moins = cur.filter(t => !ts.includes(t));
      if (plus.length) { const r = await sb.from('intervention_techs').insert((ids.length ? ids : [id]).flatMap(x => plus.map(t => ({ intervention_id: x, tech_id: t })))); if (r.error) throw r.error; }
      for (const t of moins) await sb.from('intervention_techs').delete().match({ intervention_id: id, tech_id: t });
      for (const pid of removed) { const p = existing.find(x => x.id === pid); await sb.from('pieces').delete().eq('id', pid); await rmIfAlone(p.prive ? 'bureau' : 'pieces', [p.path]); }
      const files = add.tech.map(x => [x, false]).concat(add.bur.map(x => [x, true]));
      for (let k = 0; k < files.length; k++) { const [f0, prive] = files[k]; btn.textContent = `Envoi des fichiers ${k + 1}/${files.length}…`; const file = await allege(f0);
        const path = `${id}/${Date.now()}-${k}-${file.name.normalize('NFD').replace(/[^\w.\-]+/g, '_')}`;
        const up = await sb.storage.from(prive ? 'bureau' : 'pieces').upload(path, file, { contentType: file.type || 'application/octet-stream' }); if (up.error) throw new Error('envoi de « ' + file.name + ' » impossible (' + up.error.message + ')');
        const r = await sb.from('pieces').insert((ids.length ? ids : [id]).map(x => ({ intervention_id: x, nom: file.name, type: kindOf(file), path, prive }))); if (r.error) throw r.error; }
      if (isNew && opts.fromDevis) await reprendreDevis(opts.fromDevis, ids.length ? ids : [id], btn);
      if (opts.demande) await sb.from('demandes').update({ statut: 'planifiee', traitee_par: me.id, traitee_le: new Date().toISOString() }).eq('id', opts.demande.id);
      closePanel(); week = monday(new Date(row.date + 'T12:00')); if (mode === 'jour') day = row.date; await go('planning');
      toast((pin ? 'Rappel ajouté' : (isNew ? (ids.length > 1 ? ids.length + ' dates planifiées' : 'Planifié') : 'Enregistré')) + ' pour ' + names(ts));
    } catch (er) { btn.disabled = false; btn.textContent = isNew ? 'Planifier' : 'Enregistrer'; toast('Erreur : ' + (er.message || er)); }
  };
}

function absenceForm(techId) {
  openPanel(`<header><h2>Absence · ${E(T(techId).nom)}</h2><button class="x" aria-label="Fermer">×</button></header>
  <form class="body" id="fa"><div class="form"><label>Du<input type="date" name="du" value="${iso(new Date())}" required></label><label>Au<input type="date" name="au" value="${iso(new Date())}" required></label>
  <label class="full">Motif<select name="motif"><option>Congé</option><option>Maladie</option><option>Formation</option><option>Récupération</option><option>Autre</option></select></label></div></form>
  <footer><button class="btn btn-grad" form="fa" type="submit">Enregistrer</button></footer>`);
  $('#fa').onsubmit = async e => { e.preventDefault(); const fd = new FormData(e.target); let d = new Date(fd.get('du') + 'T12:00'); const end = new Date(fd.get('au') + 'T12:00'); const rows = [];
    while (d <= end && rows.length < 60) { if (d.getDay() !== 0) rows.push({ tech_id: techId, date: iso(d), motif: fd.get('motif') }); d = addDays(d, 1); }
    const { error } = await sb.from('absences').upsert(rows, { onConflict: 'tech_id,date' }); if (error) return toast('Erreur : ' + error.message);
    closePanel(); await loadPlanning(); planning(); toast('Absence enregistrée'); };
}

/* ================= Demandes du site ================= */
async function loadDemandes() { const { data, error } = await sb.from('demandes').select('*').order('created_at', { ascending: false }).limit(300); if (error) return toast('Erreur : ' + error.message); demandes = data || []; badge(); }
function badge() { const c = $('#cn'); if (c) c.textContent = demandes.filter(d => d.statut === 'nouvelle').length || ''; }
function listDemandes() {
  if (view !== 'demandes') return;
  const it = demandes.filter(d => filtre === 'toutes' || d.statut === filtre);
  $('#main').innerHTML = `<div class="head"><h1>Demandes du site</h1><span class="live"><i></i>En direct</span>
   <div class="seg">${[['nouvelle', 'Nouvelles'], ['affaire', 'En affaire'], ['planifiee', 'Planifiées'], ['archivee', 'Archivées'], ['toutes', 'Toutes']].map(([k, l]) => `<button data-f="${k}" class="${filtre === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
   ${it.length ? `<div class="list">${it.map(d => `<button class="d ${d.statut === 'nouvelle' ? 'new' : ''}" data-id="${d.id}"><span class="th" data-th="${E(d.photos[0]?.path || '')}">${d.photos.length ? '' : '—'}</span>
     <span><h3>${E(d.service)}${d.urgence === 'urgent' ? '<span class="tag t-urg">Urgent</span>' : ''}<span class="tag ${STAT_D[d.statut][1]}">${STAT_D[d.statut][0]}</span></h3><p>${E(d.nom)} · ${E(d.ville)} · ${d.photos.length} photo${d.photos.length > 1 ? 's' : ''}</p></span>
     <span class="r" style="color:var(--mute);font-size:13px;font-weight:700">${fdate(d.created_at)}</span></button>`).join('')}</div>` : `<div class="empty">Aucune demande ici pour le moment.</div>`}`;
  document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filtre = b.dataset.f; listDemandes(); });
  document.querySelectorAll('.d[data-id]').forEach(b => b.onclick = () => detailDemande(b.dataset.id));
  const paths = [...document.querySelectorAll('[data-th]')].map(e => e.dataset.th).filter(Boolean);
  signed('demandes', paths).then(u => document.querySelectorAll('[data-th]').forEach(el => { if (u[el.dataset.th]) el.style.backgroundImage = `url('${u[el.dataset.th]}')`; }));
}
async function detailDemande(id) {
  const d = demandes.find(x => x.id === id); if (!d) return;
  openPanel(`<header><div><span class="tag ${STAT_D[d.statut][1]}" style="margin:0">${STAT_D[d.statut][0]}</span>${d.urgence === 'urgent' ? '<span class="tag t-urg">Urgent</span>' : ''}<h2 style="margin-top:8px">${E(d.service)}</h2><div style="color:var(--mute);font-size:13.5px">N° ${E(d.ref)} · ${fdate(d.created_at)}</div></div><button class="x" aria-label="Fermer">×</button></header>
  <div class="body">
    <dl class="kv"><dt>Client</dt><dd>${E(d.nom)} <span style="color:var(--mute);font-weight:600">· ${E(d.profil || '')}</span></dd><dt>Téléphone</dt><dd><a href="tel:${E(d.tel.replace(/\s/g, ''))}">${E(d.tel)}</a></dd>${d.email ? `<dt>E-mail</dt><dd><a href="mailto:${E(d.email)}">${E(d.email)}</a></dd>` : ''}<dt>Adresse</dt><dd>${E([d.adresse, d.cp + ' ' + d.ville].filter(Boolean).join(', '))}</dd><dt>Délai</dt><dd>${{ urgent: 'Urgent', semaine: 'Dans la semaine', 'pas-presse': 'Pas pressé' }[d.urgence] || '—'}</dd></dl>
    <div class="box"><h4>Message</h4>${E(d.message) || '—'}</div>
    ${d.photos.length ? `<div class="box"><h4>Photos (${d.photos.length})</h4><div class="ph" id="ph">${d.photos.map(p => `<a target="_blank" rel="noopener" data-p="${E(p.path)}"><img alt="">${E(p.label)}</a>`).join('')}</div></div>` : ''}
    ${d.manquantes.length ? `<div class="box" style="border-color:#FDE68A;background:#FFFBEB"><h4>Photos impossibles à prendre</h4>${d.manquantes.map(E).join(' · ')}</div>` : ''}
  </div>
  <footer><button class="btn btn-grad" id="plan">${ic('calendar')} Planifier</button>${d.statut !== 'affaire' ? `<button class="btn btn-line" id="toaff">${ic('briefcase')} Créer l’affaire (devis)</button>` : `<button class="btn btn-line" id="toaff">${ic('briefcase')} Voir l’affaire</button>`}${d.statut !== 'archivee' ? `<button class="btn btn-line" data-s="archivee">Archiver</button>` : `<button class="btn btn-line" data-s="nouvelle">Remettre en nouvelle</button>`}</footer>`);
  $('#plan').onclick = () => form(null, { demande: d, pre: { client: d.profil === 'Particulier' ? 'Particulier' : '', occupant: d.nom, tel: d.tel, adresse: d.adresse || '', cp: d.cp || '', ville: d.ville || '', travaux: d.service + (d.message ? ' : ' + d.message : ''), demande_id: d.id } });
  document.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { b.disabled = true; const s = b.dataset.s;
    const { error } = await sb.from('demandes').update({ statut: s, traitee_par: me.id, traitee_le: new Date().toISOString() }).eq('id', d.id);
    if (error) { toast('Erreur : ' + error.message); b.disabled = false; return; } d.statut = s; closePanel(); badge(); listDemandes(); toast('Demande mise à jour'); });
  $('#toaff').onclick = async () => { const ex = affaires.find(a => a.demande_id === d.id); if (ex) return affaireForm(ex);
    affaireForm(null, { demande: d, pre: { source: 'site', client: d.nom, contact: d.nom, tel: d.tel, email: d.email || '', adresse: d.adresse || '', cp: d.cp || '', ville: d.ville || '', objet: d.service, description: [d.message, d.manquantes.length ? 'Photos non fournies : ' + d.manquantes.join(', ') : ''].filter(Boolean).join('\n\n'), demande_id: d.id } }); };
  const u = await signed('demandes', d.photos.map(p => p.path));
  document.querySelectorAll('#ph [data-p]').forEach(a => { if (u[a.dataset.p]) { a.href = u[a.dataset.p]; a.querySelector('img').src = u[a.dataset.p]; } });
}

sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') newPasswordView(); else if (ev === 'SIGNED_IN') start(); else if (ev === 'SIGNED_OUT') { me = null; started = false; loginView(); } });
if (/type=recovery/.test(location.hash)) newPasswordView(); else start();

/* ================= À contrôler (retours terrain) ================= */
let ctrl = [];
async function badgeC() { const [a, b, f] = await Promise.all([sb.from('interventions').select('id', { count: 'exact', head: true }).eq('statut', 'controle').eq('devis', false), sb.from('interventions').select('id', { count: 'exact', head: true }).eq('statut', 'controle').eq('devis', true), sb.from('interventions').select('id', { count: 'exact', head: true }).eq('a_facturer', true)]);
  const c = $('#cc'); if (c) c.textContent = a.count || ''; const d = $('#cdv'); if (d) d.textContent = b.count || ''; const g = $('#cfa'); if (g) g.textContent = f.count || ''; }
/* Le bureau se remet à jour tout seul toutes les 15 minutes (en plus du temps réel) */
setInterval(() => { if (!document.hidden && me && !$('#panel.on') && !$('.bkdlg') && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) refreshView().catch(() => { }); }, 15 * 60 * 1000);
async function refreshView() { badgeC(); if (view === 'facturer') return listFacturer(); if (view === 'controle' || view === 'devis') await listControle(); else if (view === 'recherche') await listRecherche(); else { await loadPlanning(); planning(); } }
/* Message du bureau : le technicien le reçoit en direct sur son application */
async function noteTech(i, t, extra) {
  const row = { note_bureau: t, note_at: new Date().toISOString(), note_lue: false, note_reponse: null, note_rep_at: null, note_rep_lue: true, ...(extra || {}) };
  const { error } = await sb.from('interventions').update(row).eq('id', i.id); if (error) { toast('Erreur : ' + error.message); return false; }
  Object.assign(i, row); await refreshView(); toast(extra && extra.statut === 'reprendre' ? '↺ À reprendre · ' + names(i.techs) + ' est prévenu sur son application' : 'Message envoyé à ' + names(i.techs)); return true;
}
/* Mise en attente : on note pourquoi (affiché dans « À suivre » de Chantiers) */
async function attenteRow() { const m = await askText('Mise en attente : pourquoi ? (facultatif)\nEx. : pièce à commander, attente validation agence, SAV à prévoir', ''); if (m === null) return null; return { statut: 'attente', attente_motif: m.trim() || null, attente_at: new Date().toISOString() }; }
async function aReprendre(i, txt) {
  let t = (txt || '').trim(); if (t.length < 2) t = (await askText('À reprendre : quel message pour ' + names(i.techs) + ' ?\n(il le reçoit directement sur son application)', '', { multi: true }) || '').trim();
  if (t.length < 2) { toast('Écrivez ce qu’il faut reprendre'); return false; }
  return noteTech(i, t, { statut: 'reprendre' });
}
async function cloturer(id, devisFait) {
  const { error } = await sb.from('interventions').update(devisFait ? { statut: 'cloturee', devis_fait: true, devis_fait_at: new Date().toISOString(), devis_fait_par: me.nom } : { statut: 'cloturee' }).eq('id', id);
  if (error) return toast('Erreur : ' + error.message);
  closePanel(); toast(devisFait ? '✓ Devis fait · c’est noté' : '✓ Intervention clôturée'); badgeC();
  await refreshView();
}
/* Devis → travaux faits sur place : on le passe directement « À facturer » (le déclencheur de la base le range dans À facturer) */
async function devisVersFacture(i) {
  if (!await ask(`« ${[i.client, i.occupant].filter(Boolean).join(' · ') || i.adresse || 'Ce devis'} » : les travaux ont été faits pendant la visite ?\n\nIl sort des devis à faire et passe directement dans « À facturer ».`, { ok: 'Passer à facturer' })) return;
  const { error } = await sb.from('interventions').update({ devis: false, statut: 'cloturee', commentaire: (i.commentaire ? i.commentaire + '\n' : '') + '(Visite devis : travaux réalisés sur place · ' + me.nom + ')' }).eq('id', i.id);
  if (error) return toast('Erreur : ' + error.message);
  closePanel(); toast('Passé dans « À facturer »'); badgeC(); fHist = { facture: null, sav: null }; await refreshView();
}
/* Intervention faite + un autre travail à chiffrer : crée un « Devis à faire » avec les mêmes infos, photos et techniciens (l'intervention reste à facturer) */
async function interVersDevis(i) {
  const t = await askText('Devis à faire pour « ' + ([i.client, i.occupant].filter(Boolean).join(' · ') || i.adresse || 'ce client') + ' » : quel travail faut-il chiffrer ?', '', { multi: true, placeholder: 'Remplacement du ballon, reprise de la colonne…', ok: 'Créer le devis à faire' });
  if (t === null) return; const now = new Date().toISOString();
  const row = { type: 'intervention', devis: true, statut: 'controle', date: i.date, heure: i.heure, duree: i.duree || 1, epingle: !!i.epingle, client: i.client, occupant: i.occupant, tel: i.tel, adresse: i.adresse, complement: i.complement, cp: i.cp, ville: i.ville,
    travaux: 'DEVIS À FAIRE' + (t.trim() ? ' : ' + t.trim() : '') + '\n(suite à l’intervention du ' + lbl(i.date) + ')', commentaire: i.commentaire || '', photos: i.photos || [], materiel: [], fin_at: now, valide_par: i.valide_par || null, affaire_id: i.affaire_id || null };
  let { data, error } = await sb.from('interventions').insert(row).select('id').single();
  if (error && /affaire_id|valide_par/.test(error.message)) { delete row.affaire_id; ({ data, error } = await sb.from('interventions').insert(row).select('id').single()); }
  if (error) return toast('Erreur : ' + error.message);
  const techIds = i.techs || (i.intervention_techs || []).map(x => x.tech_id); if (techIds.length) await sb.from('intervention_techs').insert(techIds.map(tech_id => ({ intervention_id: data.id, tech_id })));
  toast('Devis à faire créé · l’intervention reste à facturer'); badgeC(); if (view === 'devis') listControle();
}
let dvTab = 'afaire';
async function listControle(cached) {
  if (view !== 'controle' && view !== 'devis') return; const dv = view === 'devis', v0 = view;
  if (dv && dvTab === 'faits') return listDevisFaits();
  const [{ data, error }, nx] = cached || await Promise.all([sb.from('interventions').select('*, intervention_techs(tech_id), pieces(id)').eq('statut', 'controle').eq('devis', dv).order('fin_at', { ascending: false }),
    dv ? sb.from('interventions').select('*, intervention_techs(tech_id)').eq('devis', true).in('statut', ['planifiee', 'enroute', 'encours', 'reprendre']).order('date').limit(60) : Promise.resolve({ data: [] })]);
  if (error) return toast('Erreur : ' + error.message);
  if (view !== v0) return; (listControle.c = listControle.c || {})[v0] = [{ data, error }, nx];
  ctrl = (data || []).map(i => ({ ...i, techs: i.intervention_techs.map(x => x.tech_id), nbPieces: i.pieces.length }));
  const soonA = (nx.data || []).map(i => ({ ...i, techs: i.intervention_techs.map(x => x.tech_id) })), td = iso(new Date()), soonP = soonA.filter(i => i.date < td), soon = soonA.filter(i => i.date >= td);
  $('#main').innerHTML = `<div class="head"><h1>${dv ? 'Devis à faire' : 'À contrôler'}</h1><span class="live"><i></i>En direct</span></div>${dv ? dvTabs() : ''}
   <p style="color:var(--mute);margin:-6px 0 16px">${dv ? 'Visites « Devis » faites par les techniciens (photos + commentaire). Faites le devis, puis cliquez sur « ✓ Devis fait ».' : 'Interventions validées par les techniciens (photos + commentaire). Vérifiez puis clôturez.'}</p>
   ${ctrl.length ? `<div class="list">${ctrl.map(i => `<button class="d" data-c="${i.id}"><span class="th" data-th="${E((i.photos || [])[0]?.path || '')}">${(i.photos || []).length ? '<img alt="" loading="lazy" decoding="async">' : ic('pin')}</span>
     <span><h3>${E(i.type === 'intervention' ? ([i.client, i.occupant].filter(Boolean).join(' · ') || i.adresse || i.ville || 'Intervention') : i.travaux)}${i.epingle ? '<span class="tag t-aff">' + ic('pin') + ' Tâche</span>' : ''}</h3>${i.note_reponse && i.note_rep_at && (!i.note_at || i.note_rep_at > i.note_at) ? `<p class="crep">${i.note_rep_lue ? '' : '<i></i>'}↺ Reprise · ${E(i.note_rep_par ? T(i.note_rep_par).nom : 'Technicien')} : « ${E(i.note_reponse.slice(0, 90))} »</p>` : ''}${i.type === 'intervention' && (i.client || i.occupant) && (i.adresse || i.ville) ? `<p class="cad">${E([i.adresse, [i.cp, i.ville].filter(Boolean).join(' ')].filter(Boolean).join(', '))}</p>` : ''}<p>${i.temps_min != null ? `<span class="tpsl">${tpsTxt(i)}</span> ` : ''}${i.valide_par ? `<b>Validée par ${E(T(i.valide_par).nom)}</b>${i.techs.length > 1 ? ' (équipe : ' + E(names(i.techs)) + ')' : ''}` : i.techs.map(t => `<i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${T(t).couleur};margin-right:4px"></i>${E(T(t).nom)}`).join(' · ')} · ${(i.photos || []).length} photo${(i.photos || []).length > 1 ? 's' : ''}${i.commentaire ? ' · « ' + E(i.commentaire.slice(0, 70)) + (i.commentaire.length > 70 ? '…' : '') + ' »' : ''}</p></span>
     <span class="r" style="color:var(--mute);font-size:13px;font-weight:700">${i.fin_at ? fdate(i.fin_at) : lbl(i.date, true)}${dv ? `<span class="dvok" data-dvok="${i.id}" role="button">✓ Devis fait</span><span class="dvok dvf2" data-dv2f="${i.id}" role="button" title="Travaux faits pendant la visite">→ À facturer</span>` : ''}</span></button>`).join('')}</div>` : `<div class="empty">${dv ? 'Aucun devis à faire pour l’instant' : 'Rien à contrôler : tout est à jour'} ${ic('check-circle')}</div>`}
   ${dv && soonP.length ? `<h2 class="chh" style="margin-top:22px">${ic('alarm')} Visites passées, pas encore validées par le technicien <small>${soonP.length}</small></h2><p class="soonh">Le technicien n’a pas encore envoyé ses photos et son commentaire. Si la visite a bien été faite, cliquez sur « Visite faite » pour la passer dans les devis à faire.</p><div class="list soon late">${soonP.map(i => `<div class="d" data-c="${i.id}" role="button" tabindex="0"><span><h3>${E([i.client, i.occupant].filter(Boolean).join(' · ') || i.adresse || 'Visite devis')}</h3><p>${lbl(i.date)}${i.heure && !i.epingle ? ' · ' + hh(i.heure) : ''} · ${E(names(i.techs))}${i.adresse ? ' · ' + E([i.adresse, i.ville].filter(Boolean).join(', ')) : ''}</p></span><span class="r2"><span class="tag s-${i.statut}" style="margin:0">${STAT_I[i.statut]}</span><button class="btn btn-line" data-vfait="${i.id}">✓ Visite faite</button></span></div>`).join('')}</div>` : ''}
   ${dv && soon.length ? `<h2 class="chh" style="margin-top:22px">${ic('calendar')} Visites devis prévues</h2><div class="list soon">${soon.map(i => `<button class="d" data-c="${i.id}"><span><h3>${E([i.client, i.occupant].filter(Boolean).join(' · ') || i.adresse || 'Visite devis')}</h3><p>${lbl(i.date)}${i.heure && !i.epingle ? ' · ' + hh(i.heure) : ''} · ${E(names(i.techs))}${i.adresse ? ' · ' + E([i.adresse, i.ville].filter(Boolean).join(', ')) : ''}</p></span><span class="tag s-${i.statut}" style="margin:0">${STAT_I[i.statut]}</span></button>`).join('')}</div>` : ''}`;
  document.querySelectorAll('[data-dvok]').forEach(b => b.onclick = async e => { e.stopPropagation(); await cloturer(b.dataset.dvok, true); });
  document.querySelectorAll('[data-dv2f]').forEach(b => b.onclick = async e => { e.stopPropagation(); await devisVersFacture(ctrl.find(x => x.id === b.dataset.dv2f)); });
  bindDvTabs();
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = e => { if (e.target.closest('[data-vfait]')) return; detail(b.dataset.c, ctrl.find(x => x.id === b.dataset.c) || soonA.find(x => x.id === b.dataset.c)); });
  document.querySelectorAll('[data-vfait]').forEach(b => b.onclick = async e => { e.stopPropagation(); const i = soonA.find(x => x.id === b.dataset.vfait);
    if (!await ask(`La visite devis « ${[i.client, i.occupant].filter(Boolean).join(' · ') || i.adresse} » a bien été faite ? Elle passe dans les devis à faire.`, { ok: '✓ Visite faite' })) return;
    b.disabled = true; const { error } = await sb.from('interventions').update({ statut: 'controle', fin_at: new Date().toISOString(), commentaire: i.commentaire || 'Visite faite (validée par le bureau · ' + me.nom + ')' }).eq('id', i.id);
    if (error) { b.disabled = false; return toast('Erreur : ' + error.message); } toast('Visite passée dans les devis à faire'); badgeC(); listControle(); });
  const paths = [...document.querySelectorAll('[data-th]')].map(e => e.dataset.th).filter(Boolean);
  signed('retours', paths).then(u => document.querySelectorAll('[data-th]').forEach(el => { const im = el.querySelector('img'); if (u[el.dataset.th] && im) { im.onerror = () => im.remove(); im.src = u[el.dataset.th]; } }));
}

/* ================= Devis faits : en attente de la réponse du client, puis « Programmer l'intervention » (tout est repris, photos comprises) ================= */
const dvTabs = () => `<div class="seg dvseg"><button data-dvt="afaire" class="${dvTab === 'afaire' ? 'on' : ''}">Devis à faire</button><button data-dvt="faits" class="${dvTab === 'faits' ? 'on' : ''}">Devis faits · en attente du client</button></div>`;
const bindDvTabs = () => document.querySelectorAll('[data-dvt]').forEach(b => b.onclick = () => { dvTab = b.dataset.dvt; listControle(); });
let dvFaits = [];
async function listDevisFaits() {
  const { data, error } = await sb.from('interventions').select('*, intervention_techs(tech_id), pieces(id)').eq('devis', true).eq('devis_fait', true).is('devis_suite', null).order('devis_fait_at', { ascending: false, nullsFirst: false }).limit(150);
  if (error) return toast('Erreur : ' + error.message); if (view !== 'devis' || dvTab !== 'faits') return;
  dvFaits = (data || []).map(i => ({ ...i, techs: i.intervention_techs.map(x => x.tech_id), nbPieces: i.pieces.length }));
  $('#main').innerHTML = `<div class="head"><h1>Devis à faire</h1><span class="live"><i></i>En direct</span></div>${dvTabs()}
   <p style="color:var(--mute);margin:-6px 0 16px">Devis envoyés, en attente de la réponse du client. Quand il accepte : « Programmer l’intervention » reprend tout (client, adresse, travaux, photos de la visite, documents) : il ne reste qu’à choisir la date et le technicien.</p>
   ${dvFaits.length ? `<div class="list">${dvFaits.map(i => `<div class="d dvf" data-c="${i.id}" role="button" tabindex="0"><span class="th" data-th="${E((i.photos || [])[0]?.path || '')}">${(i.photos || []).length ? '<img alt="" loading="lazy" decoding="async">' : ic('file')}</span>
     <span><h3>${E([i.client, i.occupant].filter(Boolean).join(' · ') || i.adresse || 'Devis')}</h3><p class="cad">${E([i.adresse, [i.cp, i.ville].filter(Boolean).join(' ')].filter(Boolean).join(', '))}</p><p>${E((i.travaux || '').slice(0, 110))}</p>
     <small style="color:var(--mute)">Visite du ${lbl(i.date)} · ${E(names(i.techs))}${i.devis_fait_at ? ' · devis fait le ' + fdate(i.devis_fait_at) : ''}${i.devis_fait_par ? ' par ' + E(i.devis_fait_par) : ''}${(i.photos || []).length ? ' · ' + i.photos.length + ' photo' + (i.photos.length > 1 ? 's' : '') : ''}</small></span>
     <span class="r dvact"><button class="btn btn-grad" data-prog="${i.id}">${ic('calendar')} Programmer l’intervention</button><button class="btn btn-line" data-refus="${i.id}">Refusé · classer</button></span></div>`).join('')}</div>`
    : `<div class="empty">Aucun devis en attente de réponse ${ic('check-circle')}</div>`}`;
  bindDvTabs();
  document.querySelectorAll('.dvf[data-c]').forEach(b => b.onclick = e => { if (e.target.closest('button')) return; detail(b.dataset.c, dvFaits.find(x => x.id === b.dataset.c)); });
  document.querySelectorAll('[data-prog]').forEach(b => b.onclick = () => programmerDevis(dvFaits.find(x => x.id === b.dataset.prog)));
  document.querySelectorAll('[data-refus]').forEach(b => b.onclick = async () => { const i = dvFaits.find(x => x.id === b.dataset.refus);
    if (!await ask(`Classer le devis de ${[i.client, i.occupant].filter(Boolean).join(' · ') || 'ce client'} comme refusé ? Il sortira de cette liste (rien n’est supprimé).`, { ok: 'Classer' })) return;
    const { error } = await sb.from('interventions').update({ devis_suite: 'refuse', devis_suite_at: new Date().toISOString() }).eq('id', i.id); if (error) return toast('Erreur : ' + error.message); toast('Devis classé'); listDevisFaits(); });
  const paths = [...document.querySelectorAll('[data-th]')].map(e => e.dataset.th).filter(Boolean);
  signed('retours', paths).then(u => document.querySelectorAll('[data-th]').forEach(el => { const im = el.querySelector('img'); if (u[el.dataset.th] && im) { im.onerror = () => im.remove(); im.src = u[el.dataset.th]; } }));
}
function programmerDevis(i) { if (!i) return;
  const keep = ['client', 'client_id', 'occupant', 'tel', 'adresse', 'complement', 'cp', 'ville', 'travaux', 'materiel', 'chantier_id', 'affaire_id'];
  const pre = { type: 'intervention', devis: false, epingle: false, date: iso(new Date()), heure: '08:00', duree: 1, techs: [...i.techs] }; keep.forEach(k => pre[k] = i[k]); pre.materiel = [...(i.materiel || [])];
  form(null, { pre, fromDevis: i, ctx: `Intervention suite au devis (visite du ${lbl(i.date)}) : les ${(i.photos || []).length ? (i.photos.length + ' photo' + (i.photos.length > 1 ? 's' : '') + ' de la visite et les ') : ''}documents seront joints automatiquement. Choisissez la date, l’horaire et le technicien.` }); }
/* Reprend les photos de la visite devis et les documents dans la nouvelle intervention */
async function reprendreDevis(src, newIds, btn) {
  const { data: pcs } = await sb.from('pieces').select('nom,type,path,prive').eq('intervention_id', src.id);
  const rows = []; newIds.forEach(x => (pcs || []).forEach(p => rows.push({ ...p, intervention_id: x })));
  const ph = src.photos || [];
  for (let k = 0; k < ph.length; k++) { if (btn) btn.textContent = `Photos du devis ${k + 1}/${ph.length}…`;
    try { const dl = await sb.storage.from('retours').download(ph[k].path); if (dl.error) throw dl.error;
      const nom = 'visite-devis-' + (k + 1) + '.' + ((ph[k].path.split('.').pop() || 'jpg').toLowerCase()), path = `${newIds[0]}/${Date.now()}-d${k}-${nom}`;
      const up = await sb.storage.from('pieces').upload(path, dl.data, { contentType: dl.data.type || 'image/jpeg' }); if (up.error) throw up.error;
      newIds.forEach(x => rows.push({ intervention_id: x, nom, type: 'photo', path, prive: false })); } catch (e) { jlog('devis_photo', { err: String(e.message || e), path: ph[k].path }); } }
  if (rows.length) { const r = await sb.from('pieces').insert(rows); if (r.error) toast('Photos du devis non jointes : ' + r.error.message); }
  await sb.from('interventions').update({ devis_suite: 'programme', devis_suite_id: newIds[0], devis_suite_at: new Date().toISOString() }).eq('id', src.id); }

/* ================= À facturer : interventions clôturées par le bureau ; « Valider » une fois la facture faite ================= */
let aFact = [], fTab = 'afaire', fHist = { facture: null, sav: null }, fQ = '';
/* Temps passé (minutes) : saisi par le technicien à la validation ; × nombre de personnes pour une intervention en équipe */
const fmtMin = m => { m = Math.max(0, Math.round(+m || 0)); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + String(r).padStart(2, '0') : '') : r + ' min'; };
const tpsTxt = i => { if (i.temps_min == null) return ''; const n = (i.techs || []).length; return '⏱ ' + fmtMin(i.temps_min) + (n > 1 ? ' × ' + n + ' pers. = ' + fmtMin(i.temps_min * n) : ''); };
const parseMin = t => { t = String(t || '').trim().toLowerCase().replace(',', '.'); if (!t) return null; let m;
  if ((m = t.match(/^(\d+(?:\.\d+)?)\s*h\s*(\d{1,2})?\s*(?:min)?$/))) return Math.round(parseFloat(m[1]) * 60 + (+m[2] || 0));
  if ((m = t.match(/^(\d+):(\d{1,2})$/))) return +m[1] * 60 + +m[2]; if ((m = t.match(/^(\d+)\s*(?:min|mn|m)$/))) return +m[1];
  if ((m = t.match(/^\d+(?:\.\d+)?$/))) { const v = parseFloat(t); return v <= 12 ? Math.round(v * 60) : Math.round(v); } return null; };
const factTag = i => i.sav ? `<span class="tag t-sav">${ic('wrench')} SAV</span>` : i.facture_le ? '<span class="tag t-fac">✓ Facturée</span>' : '';
/* Une intervention clôturée sort de « À facturer » soit facturée, soit en SAV (non facturée) : les deux restent dans l'historique, chacun dans son onglet */
async function marquer(id, k) {
  const now = new Date().toISOString(), up = k === 'sav' ? { a_facturer: false, sav: true, sav_le: now, sav_par: me.nom } : { a_facturer: false, facture_le: now, facture_par: me.nom };
  const { error } = await sb.from('interventions').update(up).eq('id', id); if (error) { toast('Erreur : ' + error.message); return false; }
  aFact = aFact.filter(x => x.id !== id); fHist = { facture: null, sav: null }; toast(k === 'sav' ? 'Classée en SAV · non facturée' : '✓ Facturée · retirée de « À facturer »'); badgeC(); if (view === 'facturer') listFacturer(true); return true;
}
async function annulerFact(i) {
  if (!await ask(`Remettre « ${i.client || i.occupant || i.adresse || 'cette intervention'} » dans « À facturer » ?`, { ok: 'Remettre à facturer' })) return;
  const { error } = await sb.from('interventions').update({ a_facturer: true, sav: false, sav_le: null, sav_par: null, facture_le: null, facture_par: null }).eq('id', i.id); if (error) return toast('Erreur : ' + error.message);
  fHist = { facture: null, sav: null }; toast('Remise dans « À facturer »'); badgeC(); await listFacturer();
}
const MOIS = d => new Date(d).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
async function listFacturer(fromCache) {
  if (fTab !== 'afaire') {
    const k = fTab, col = k === 'sav' ? 'sav_le' : 'facture_le';
    if (!fromCache || !fHist[k]) { let q = sb.from('interventions').select('*, intervention_techs(tech_id), pieces(id), affaires(ref,isanet_devis)').not(col, 'is', null).order(col, { ascending: false }).limit(400); if (k === 'sav') q = q.eq('sav', true);
      const { data, error } = await q; if (error) return toast('Erreur : ' + error.message); fHist[k] = (data || []).map(i => ({ ...i, techs: i.intervention_techs.map(x => x.tech_id), nbPieces: i.pieces.length })); }
  } else if (!fromCache) { const { data, error } = await sb.from('interventions').select('*, intervention_techs(tech_id), pieces(id), affaires(ref,isanet_devis)').eq('a_facturer', true).order('date', { ascending: false }).limit(300);
    if (error) return toast('Erreur : ' + error.message); aFact = (data || []).map(i => ({ ...i, techs: i.intervention_techs.map(x => x.tech_id), nbPieces: i.pieces.length })); }
  if (view !== 'facturer') return;
  const sav = fTab === 'sav', norm = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let H = fTab === 'afaire' ? null : fHist[fTab]; if (H && fQ.trim()) { const w = norm(fQ).split(/\s+/).filter(Boolean); H = H.filter(i => { const t = norm([i.client, i.occupant, i.adresse, i.cp, i.ville, i.travaux, i.affaires?.ref, names(i.techs)].join(' ')); return w.every(x => t.includes(x)); }); }
  const L = H || aFact;
  const card = i => `<div class="d dvf" data-f="${i.id}" role="button" tabindex="0"><span class="th" data-th="${E((i.photos || [])[0]?.path || '')}">${(i.photos || []).length ? '<img alt="" loading="lazy" decoding="async">' : ic(sav ? 'wrench' : 'clipboard')}</span>
     <span><h3>${E([i.client, i.occupant].filter(Boolean).join(' · ') || i.adresse || 'Intervention')}${i.affaires?.ref ? ` <span class="tag t-aff">${E(i.affaires.ref)}</span>` : ''}</h3><p class="cad">${E([i.adresse, [i.cp, i.ville].filter(Boolean).join(' ')].filter(Boolean).join(', '))}</p><p>${E((i.travaux || '').slice(0, 120))}</p>
     <small style="color:var(--mute)">${i.temps_min != null ? `<span class="tpsl">${tpsTxt(i)}</span> · ` : ''}${lbl(i.date)} · ${E(names(i.techs))}${H ? (sav ? ` · <b class="hsav">SAV</b> le ${fdate(i.sav_le)}${i.sav_par ? ' par ' + E(i.sav_par) : ''}` : ` · <b class="hfac">facturée</b> le ${fdate(i.facture_le)}${i.facture_par ? ' par ' + E(i.facture_par) : ''}`) : `${i.cloture_le ? ' · clôturée le ' + fdate(i.cloture_le) : ''}${i.cloture_par ? ' par ' + E(i.cloture_par) : ''}${(i.materiel || []).length ? ' · ' + i.materiel.length + ' article' + (i.materiel.length > 1 ? 's' : '') + ' de matériel' : ''}`}</small></span>
     <span class="r dvact">${H ? `<button class="btn btn-line" data-fun="${i.id}" title="Erreur de classement ? La remettre dans À facturer">↺ Remettre à facturer</button>` : `<button class="btn btn-grad" data-fok="${i.id}" style="background:var(--ok,#0E9F6E)">✓ Facturée</button><button class="btn btn-line bsav" data-fsav="${i.id}">${ic('wrench')} SAV</button>`}</span></div>`;
  let body;
  if (!L.length) body = `<div class="empty">${fTab !== 'afaire' && fQ.trim() ? 'Aucun résultat pour « ' + E(fQ) + ' »' : fTab === 'afaire' ? 'Rien à facturer pour l’instant' : sav ? 'Aucune intervention classée en SAV' : 'Aucune intervention facturée'} ${ic('check-circle')}</div>`;
  else if (H) { const g = {}; H.forEach(i => (g[MOIS(sav ? i.sav_le : i.facture_le)] = g[MOIS(sav ? i.sav_le : i.facture_le)] || []).push(i));
    body = Object.entries(g).map(([m, l]) => `<h2 class="chh fmo">${m.charAt(0).toUpperCase() + m.slice(1)} <small>${l.length} intervention${l.length > 1 ? 's' : ''}</small></h2><div class="list">${l.map(card).join('')}</div>`).join(''); }
  else body = `<div class="list">${L.map(card).join('')}</div>`;
  $('#main').innerHTML = `<div class="head"><h1>À facturer</h1><span class="live"><i></i>En direct</span></div>
   <div class="seg dvseg"><button data-ft="afaire" class="${fTab === 'afaire' ? 'on' : ''}">À facturer${aFact.length ? ' · ' + aFact.length : ''}</button><button data-ft="facture" class="${fTab === 'facture' ? 'on' : ''}">✓ Facturées</button><button data-ft="sav" class="${sav ? 'on' : ''}">${ic('wrench')} SAV · non facturées</button></div>
   <p style="color:var(--mute);margin:4px 0 16px">${fTab === 'afaire' ? 'Interventions clôturées, en attente de facture. Facture faite : « ✓ Facturée ». Intervention sous garantie / SAV : « SAV » (elle ne sera pas facturée). Dans les deux cas elle sort de la liste et reste dans l’historique.' : sav ? 'Historique des interventions SAV, non facturées, de la plus récente à la plus ancienne.' : 'Historique des interventions facturées, de la plus récente à la plus ancienne.'}</p>${fTab !== 'afaire' ? `<input type="search" id="fq" class="fq" placeholder="Filtrer : client, adresse, ville, technicien…" value="${E(fQ)}" autocomplete="off">` : ''}<div id="fbody">${body}</div>`;
  if ($('#fq')) { let t; $('#fq').oninput = e => { clearTimeout(t); t = setTimeout(() => { fQ = e.target.value; const p = e.target.selectionStart; listFacturer(true); const f = $('#fq'); if (f) { f.focus(); f.setSelectionRange(p, p); } }, 200); }; }
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { fTab = b.dataset.ft; listFacturer(true); });
  document.querySelectorAll('[data-f]').forEach(b => b.onclick = e => { if (e.target.closest('button')) return; detail(b.dataset.f, L.find(x => x.id === b.dataset.f)); });
  document.querySelectorAll('[data-fok]').forEach(b => b.onclick = async () => { b.disabled = true; if (!await marquer(b.dataset.fok, 'facture')) b.disabled = false; });
  document.querySelectorAll('[data-fsav]').forEach(b => b.onclick = async () => { b.disabled = true; if (!await marquer(b.dataset.fsav, 'sav')) b.disabled = false; });
  document.querySelectorAll('[data-fun]').forEach(b => b.onclick = () => annulerFact(L.find(x => x.id === b.dataset.fun)));
  const paths = [...document.querySelectorAll('[data-th]')].map(e => e.dataset.th).filter(Boolean);
  signed('retours', paths).then(u => document.querySelectorAll('[data-th]').forEach(el => { const im = el.querySelector('img'); if (u[el.dataset.th] && im) { im.onerror = () => im.remove(); im.src = u[el.dataset.th]; } }));
}

/* Surveillance : si l'application se fige plus de 4 s alors qu'elle est affichée, on le note dans le journal (cause + contexte) */
(() => { let last = performance.now(), visAt = performance.now(), lastLog = 0;
  document.addEventListener('visibilitychange', () => { last = visAt = performance.now(); });
  setInterval(() => { const n = performance.now(), gap = n - last; last = n;
    if (!document.hidden && gap > 4000 && n - visAt > gap + 500 && Date.now() - lastLog > 600000) { lastLog = Date.now();
      jlog('gel_bureau', { gap: Math.round(gap), view, panel: !!document.querySelector('#panel.on'), nodes: document.getElementsByTagName('*').length, imgs: document.images.length, inter: (inter || []).length, mem: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null, v: MYV }); } }, 1000); })();
/* Nouvelle version en ligne : l'application reste souvent ouverte des jours entiers, on propose d'actualiser dès qu'une mise à jour est publiée */
const MYV = (document.querySelector('script[src*="app.js"]')?.src.match(/v=(\d+)/) || [])[1];
async function checkMaj() { if (!MYV || document.hidden) return; try { const t = await (await fetch('index.html?u=' + Date.now(), { cache: 'no-store' })).text(), v = (t.match(/app\.js\?v=(\d+)/) || [])[1];
  if (v && +v > +MYV && !$('#majbar')) { const b = document.createElement('div'); b.id = 'majbar'; b.innerHTML = `<span>✨ Une nouvelle version de l’application est disponible.</span><button class="btn btn-grad" type="button">Actualiser</button>`; b.querySelector('button').onclick = () => location.reload(); document.body.appendChild(b); } } catch (e) { } }
document.addEventListener('visibilitychange', checkMaj); setInterval(checkMaj, 10 * 60 * 1000); setTimeout(checkMaj, 20000);

/* ================= Mots de passe ================= */
const APP_URL = 'https://bkplusplomberie.fr/app/', TECH_URL = APP_URL + 'tech.html';
const genMdp = () => { const a = 'abcdefghjkmnpqrstuvwxyz', A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', d = '23456789', r = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  const p = () => A[r(A.length)] + a[r(a.length)] + a[r(a.length)] + a[r(a.length)]; return p() + '-' + p() + '-' + d[r(8)] + d[r(8)]; };
function monMdp() {
  openPanel(`<header><h2>Mon mot de passe</h2><button class="x" aria-label="Fermer">×</button></header>
  <form class="body" id="mf"><div class="form"><label class="full">Nouveau mot de passe (8 caractères minimum)<input type="password" name="a" minlength="8" autocomplete="new-password" required></label>
  <label class="full">Confirmer<input type="password" name="b" minlength="8" autocomplete="new-password" required></label></div></form>
  <footer><button class="btn btn-grad" form="mf" type="submit">Enregistrer</button></footer>`);
  $('#mf').onsubmit = async e => { e.preventDefault(); const f = e.target; if (f.a.value !== f.b.value) return toast('Les deux mots de passe ne correspondent pas');
    const { error } = await sb.auth.updateUser({ password: f.a.value }); if (error) return toast('Erreur : ' + error.message); closePanel(); toast('Mot de passe modifié'); };
}
/* ================= Paramètres : équipe & accès ================= */
let eqData = [];
const ROLE = { bureau: 'Bureau', technicien: 'Technicien' };
const COULEURS = ['#2239A9', '#0E9F6E', '#C2410C', '#6D28D9', '#DB2777', '#0891B2', '#B45309', '#DC2626', '#4D7C0F', '#64748B'];
const reloadTechs = async () => { const r = await sb.from('techniciens').select('*').eq('actif', true).order('ordre'); if (!r.error) techs = r.data || []; };
const msgAcces = (t, email, mdp, role) => `Bonjour ${String(t.nom).split(' ')[0]}, voici ton accès à l’application BK+ :\n${role === 'bureau' ? APP_URL : TECH_URL}\nIdentifiant : ${email}\nMot de passe : ${mdp}\nTu pourras le changer dans l’application (« Mon mot de passe »).`;
function showMdp(box, mdp, msg) {
  box.innerHTML = `<div class="newpw"><span>Mot de passe : <b>${E(mdp)}</b></span><button class="btn btn-grad" type="button">${ic('clipboard')} Copier le message à envoyer</button></div>`;
  box.querySelector('button').onclick = async () => { try { await navigator.clipboard.writeText(msg); toast('Message copié : collez-le dans un SMS ou WhatsApp'); } catch (e) { askText('Copiez ce message :', msg, { multi: true }); } };
}
async function listParametres(fromCache) {
  if (!fromCache) { const { data, error } = await sb.rpc('bureau_equipe'); if (error) return toast('Erreur : ' + error.message); eqData = data || []; }
  if (view !== 'parametres') return;
  const act = eqData.filter(t => t.actif), old = eqData.filter(t => !t.actif);
  const row = t => { const moi = t.profil_id === me.id, acc = !!t.profil_id;
    return `<div class="eq${t.actif ? '' : ' off'}" data-eq="${t.id}"><i class="eqc" style="background:${E(t.couleur || '#64748B')}"></i>
    <span class="eqi"><b>${E(t.nom)}</b>${moi ? ' <span class="tag t-aff">Vous</span>' : ''}${t.fonction ? ` <em>${E(t.fonction)}</em>` : ''}
      <small>${acc ? `<span class="tag ${t.role === 'bureau' ? 't-new' : 't-pla'}">${ROLE[t.role] || t.role}</span> ${E(t.email || '')} · ${t.derniere_connexion ? 'dernière connexion ' + fdate(t.derniere_connexion) : 'jamais connecté'}` : `<span class="tag t-arc">Sans accès</span> apparaît dans le planning mais ne peut pas se connecter`}</small></span>
    <span class="eqa">${t.actif ? `<button class="btn btn-line" data-ed="${t.id}">${ic('pencil')} Modifier</button>${acc ? `<button class="btn btn-line" data-pw="${t.id}">${ic('key')} Nouveau mot de passe</button>` : `<button class="btn btn-grad" data-cr="${t.id}">${ic('user-plus')} Créer l’accès</button>`}${moi ? '' : `<button class="btn btn-line eqoff" data-off="${t.id}">${ic('user-x')} Désactiver</button>`}`
      : `<button class="btn btn-line" data-on="${t.id}">Réactiver</button>`}</span><div class="nm" id="nm-${t.id}"></div></div>`; };
  $('#main').innerHTML = `<div class="head"><h1>Paramètres</h1><button class="btn btn-line" id="pmdp">${ic('key')} Mon mot de passe</button><button class="btn btn-grad" id="eqadd">+ Ajouter un membre</button></div>
   <h2 class="psec">Équipe & accès</h2>
   <p style="color:var(--mute);margin:-4px 0 14px">Les membres actifs apparaissent dans le planning. Un membre désactivé ne peut plus se connecter et disparaît du planning ; son historique est conservé.</p>
   <div class="eqlist">${act.map(row).join('') || '<div class="empty">Aucun membre actif</div>'}</div>
   ${old.length ? `<details class="eqold"><summary>Anciens membres désactivés (${old.length})</summary><div class="eqlist">${old.map(row).join('')}</div></details>` : ''}`;
  $('#pmdp').onclick = monMdp; $('#eqadd').onclick = () => eqForm();
  const T1 = id => eqData.find(x => x.id === id);
  document.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => eqForm(T1(b.dataset.ed)));
  document.querySelectorAll('[data-cr]').forEach(b => b.onclick = () => eqAcces(T1(b.dataset.cr)));
  document.querySelectorAll('[data-pw]').forEach(b => b.onclick = async () => { const t = T1(b.dataset.pw), mdp = genMdp();
    if (!await ask('Créer un nouveau mot de passe pour ' + t.nom + ' ? L’ancien ne fonctionnera plus.')) return;
    b.disabled = true; const { error } = await sb.rpc('bureau_mdp', { p_user: t.profil_id, p_mdp: mdp }); b.disabled = false;
    if (error) return toast('Erreur : ' + error.message); showMdp($('#nm-' + t.id), mdp, msgAcces(t, t.email, mdp, t.role)); });
  document.querySelectorAll('[data-off]').forEach(b => b.onclick = async () => { const t = T1(b.dataset.off);
    const { count } = await sb.from('intervention_techs').select('intervention_id, interventions!inner(date)', { count: 'exact', head: true }).eq('tech_id', t.id).gte('interventions.date', iso(new Date()));
    if (!await ask(`Désactiver ${t.nom} ?\n\nIl ne pourra plus se connecter (déconnexion immédiate de ses appareils) et n’apparaîtra plus dans le planning. Son historique est conservé et vous pourrez le réactiver.${count ? `\n\n⚠ ${count} intervention${count > 1 ? 's' : ''} à venir lui ${count > 1 ? 'sont' : 'est'} encore attribuée${count > 1 ? 's' : ''} : pensez à les réaffecter.` : ''}`, { danger: true, ok: 'Désactiver' })) return;
    b.disabled = true; const { error } = await sb.rpc('bureau_acces', { p_tech: t.id, p_actif: false });
    if (error) { b.disabled = false; return toast('Erreur : ' + error.message); } toast(t.nom + ' désactivé'); await reloadTechs(); await listParametres(); });
  document.querySelectorAll('[data-on]').forEach(b => b.onclick = async () => { const t = T1(b.dataset.on);
    if (!await ask(`Réactiver ${t.nom} ? Il réapparaîtra dans le planning${t.profil_id ? ' et pourra de nouveau se connecter avec son mot de passe' : ''}.`, { ok: 'Réactiver' })) return;
    b.disabled = true; const { error } = await sb.rpc('bureau_acces', { p_tech: t.id, p_actif: true });
    if (error) { b.disabled = false; return toast('Erreur : ' + error.message); } toast(t.nom + ' réactivé'); await reloadTechs(); await listParametres(); });
}
function eqForm(t) {
  const n = !t; t = t || { nom: '', fonction: '', couleur: COULEURS.find(c => !eqData.some(x => x.actif && x.couleur === c)) || COULEURS[0], role: 'technicien' };
  const moi = t.profil_id && t.profil_id === me.id;
  openPanel(`<header><h2>${n ? 'Nouveau membre' : 'Modifier ' + E(t.nom)}</h2><button class="x" aria-label="Fermer">×</button></header>
  <form class="body" id="eqf"><div class="form"><label class="full">Nom affiché dans le planning<input name="nom" required maxlength="40" value="${E(t.nom)}" placeholder="Prénom Nom"></label>
  <label class="full">Fonction <small style="color:var(--mute)">(facultatif)</small><input name="fonction" maxlength="40" value="${E(t.fonction || '')}" placeholder="Plombier, chauffagiste, sous-traitant…"></label>
  <label class="full">Rôle<select name="role" ${moi ? 'disabled' : ''}><option value="technicien">Technicien · application terrain</option><option value="bureau">Bureau · planning et gestion</option></select>${moi ? '<small style="color:var(--mute)">Vous ne pouvez pas modifier votre propre rôle.</small>' : n ? '<small style="color:var(--mute)">L’accès (e-mail + mot de passe) se crée juste après.</small>' : ''}</label>
  <div class="full"><span class="flab">Couleur dans le planning</span><div class="sw">${COULEURS.map(c => `<button type="button" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}<input type="color" name="couleur" value="${E(t.couleur || '#64748B')}" title="Autre couleur"></div></div></div></form>
  <footer><button class="btn btn-grad" form="eqf" type="submit">${n ? 'Ajouter' : 'Enregistrer'}</button></footer>`);
  const f = $('#eqf'); f.role.value = t.role || 'technicien';
  const mark = () => f.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c.toLowerCase() === f.couleur.value.toLowerCase())); mark();
  f.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { f.couleur.value = b.dataset.c; mark(); }); f.couleur.oninput = mark;
  f.onsubmit = async e => { e.preventDefault(); const bt = document.querySelector('[form="eqf"]'); bt.disabled = true;
    const { data: id, error } = await sb.rpc('bureau_tech_save', { p_id: n ? null : t.id, p_nom: f.nom.value, p_fonction: f.fonction.value, p_couleur: f.couleur.value, p_role: moi ? 'bureau' : f.role.value });
    bt.disabled = false; if (error) return toast('Erreur : ' + error.message);
    closePanel(); await reloadTechs(); await listParametres(); toast(n ? 'Membre ajouté' : 'Modifications enregistrées');
    if (n) { const nt = eqData.find(x => x.id === id); if (nt && await ask(`Créer maintenant l’accès de ${nt.nom} à l’application ?`, { ok: 'Créer l’accès', cancel: 'Plus tard' })) eqAcces(nt, f.role.value); } };
}
function eqAcces(t, role) {
  openPanel(`<header><div><h2>Accès de ${E(t.nom)}</h2><div style="color:var(--mute);font-size:13px">Un mot de passe est généré automatiquement. Envoyez ensuite le message par SMS ou WhatsApp.</div></div><button class="x" aria-label="Fermer">×</button></header>
  <form class="body" id="acf"><div class="form"><label class="full">Adresse e-mail (identifiant de connexion)<input type="email" name="email" required autocomplete="off" placeholder="prenom@exemple.fr"></label>
  <label class="full">Rôle<select name="role"><option value="technicien">Technicien · application terrain</option><option value="bureau">Bureau · planning et gestion</option></select></label></div><div class="nm" id="acres" style="margin-top:14px"></div></form>
  <footer><button class="btn btn-grad" form="acf" type="submit">${ic('user-plus')} Créer l’accès</button></footer>`);
  const f = $('#acf'); f.role.value = role || t.role || 'technicien';
  f.onsubmit = async e => { e.preventDefault(); const bt = document.querySelector('[form="acf"]'), mdp = genMdp(), email = f.email.value.trim().toLowerCase(); bt.disabled = true;
    const { error } = await sb.rpc('bureau_creer_acces', { p_tech: t.id, p_email: email, p_mdp: mdp, p_role: f.role.value });
    if (error) { bt.disabled = false; return toast('Erreur : ' + error.message.replace(/^.*?:\s*/, '')); }
    f.email.disabled = f.role.disabled = true; bt.textContent = 'Terminé'; bt.disabled = false; bt.type = 'button'; bt.onclick = closePanel;
    showMdp($('#acres'), mdp, msgAcces(t, email, mdp, f.role.value)); toast('Accès créé'); listParametres(); };
}

/* Sauvegarde complète du planning dans un fichier Excel (en plus des sauvegardes automatiques de la base) */
async function sauvegarde() {
  toast('Préparation de la sauvegarde…'); const rows = []; let from = 0;
  for (;;) { const { data, error } = await sb.from('interventions').select('*, intervention_techs(tech_id)').order('date').order('heure').range(from, from + 999); if (error) return toast('Erreur : ' + error.message); rows.push(...data); if (data.length < 1000) break; from += 1000; }
  const ST = { planifiee: 'Planifiée', enroute: 'En route', encours: 'En cours', controle: 'À contrôler', cloturee: 'Clôturée' };
  const head = ['Date', 'Début', 'Fin', 'Rappel du jour', 'Type', 'Qui', 'Client', 'Occupant', 'Téléphone', 'Adresse', 'Complément', 'Code postal', 'Ville', 'Travaux', 'Matériel', 'Statut', 'Commentaire technicien', 'Validée par', 'Terminée le', 'Temps passé (h)'];
  const data = rows.map(i => [i.date, i.epingle ? '' : hh(i.heure), i.epingle ? '' : fin(i.heure, i.duree), i.epingle ? 'oui' : '', i.type, names(i.intervention_techs.map(x => x.tech_id)), i.client || '', i.occupant || '', i.tel || '', i.adresse || '', i.complement || '', i.cp || '', i.ville || '', i.travaux || '', (i.materiel || []).join(' / '), ST[i.statut] || i.statut, i.commentaire || '', i.valide_par ? T(i.valide_par).nom : '', i.fin_at ? new Date(i.fin_at).toLocaleString('fr-FR') : '', i.temps_min != null ? Math.round(i.temps_min / 60 * 100) / 100 : '']);
  try { const X = await loadXLSX(), ws = X.utils.aoa_to_sheet([head, ...data]), wb = X.utils.book_new(); ws['!cols'] = head.map((h, k) => ({ wch: [11, 7, 7, 8, 12, 18, 22, 18, 14, 30, 22, 8, 16, 50, 30, 12, 40, 12, 18, 12][k] })); ws['!autofilter'] = { ref: 'A1:T1' };
    X.utils.book_append_sheet(wb, ws, 'Planning'); X.writeFile(wb, `BK-planning-sauvegarde-${iso(new Date())}.xlsx`); toast(rows.length + ' interventions sauvegardées'); }
  catch (e) { toast('Erreur : ' + (e.message || e)); }
}

/* Toute erreur inattendue est notée dans le journal (on la voit avant qu'on nous la signale) */
(() => { let n = 0; const send = (msg, src) => { if (n++ > 20 || typeof sb === 'undefined') return; try { sb.from('journal').insert({ quoi: 'erreur_bureau', detail: { msg: String(msg).slice(0, 400), src: String(src || '').slice(0, 200), url: location.href.slice(0, 200), v: document.querySelector('script[src*="app.js"]')?.src.split('v=')[1] }, ua: navigator.userAgent.slice(0, 200) }).then(() => { }, () => { }); } catch (e) { } };
  addEventListener('error', e => { if (e.message && !/ResizeObserver|Script error/.test(e.message)) send(e.message, (e.filename || '') + ':' + e.lineno); });
  addEventListener('unhandledrejection', e => { const m = e.reason && (e.reason.message || e.reason); if (m && !/Failed to fetch|NetworkError|Load failed|AbortError/i.test(m)) send(m, 'promise'); }); })();
