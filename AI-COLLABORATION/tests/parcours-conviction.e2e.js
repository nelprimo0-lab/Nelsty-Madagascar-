// Tests navigateur PARATA — API Supabase simulée (aucun appel à la production).
const { chromium, devices } = require('playwright');
const BASE = 'http://127.0.0.1:8099/';
const SB = 'https://uizljulnkszednzxvxjm.supabase.co';
const KEY = 'sb-uizljulnkszednzxvxjm-auth-token';
const F = [
  { id: 'a1', slug: 'marketing-digital', titre: 'Marketing digital', description: 'À compléter', image_url: null },
  { id: 'a2', slug: 'gestion-page-facebook', titre: 'Gestion de page Facebook', description: null, image_url: null },
  { id: 'a3', slug: 'community-management', titre: 'Community Management', description: null, image_url: null },
];
const OFFRES = F.flatMap((f) => [
  { id: f.id + '-g', formation_id: f.id, niveau: 'gratuit', prix_ariary: 0, description: 'Introduction, première leçon textuelle et exercice pratique.' },
  { id: f.id + '-b', formation_id: f.id, niveau: 'basic', prix_ariary: 15000, description: 'Accès aux supports du niveau Basic.' },
  { id: f.id + '-x', formation_id: f.id, niveau: 'accelere', prix_ariary: 35000, description: 'Accès aux supports Basic et Accéléré.' },
  { id: f.id + '-p', formation_id: f.id, niveau: 'premium', prix_ariary: 60000, description: 'Tous les supports de formation. Sans accompagnement individuel.' },
]);
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = (sub) => b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600, aud: 'authenticated' }) + '.sig';
const userObj = (id) => ({ id, aud: 'authenticated', role: 'authenticated', email: id + '@test.mg', app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() });
const session = (id) => ({ access_token: jwt(id), refresh_token: 'r-' + id, token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: userObj(id) });

const results = []; let fails = 0;
const ok = (name, cond, info = '') => { results.push((cond ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); if (!cond) fails++; };

async function ctxFor(browser, opts = {}) {
  const ctx = await browser.newContext(opts.device || { viewport: { width: 1280, height: 900 } });
  const log = { anonOffres: 0, offres: 0, signupRedirect: null, errors: [], requests: [] };
  const state = { acces: opts.acces || {}, signupSession: !!opts.signupSession, formationsError: !!opts.formationsError };
  await ctx.route(SB + '/**', async (route) => {
    const req = route.request(); const url = new URL(req.url()); const p = url.pathname;
    const auth = req.headers()['authorization'] || '';
    const sub = (() => { try { return JSON.parse(Buffer.from(auth.split('.')[1] || '', 'base64url').toString()).sub; } catch { return null; } })();
    log.requests.push({ p, sub, q: url.search });
    const json = (body, status = 200, headers = {}) => route.fulfill({ status, contentType: 'application/json', headers, body: JSON.stringify(body) });
    const single = (req.headers()['accept'] || '').includes('vnd.pgrst.object');
    const one = (arr) => single ? (arr.length ? json(arr[0]) : json({ code: 'PGRST116', message: '0 rows' }, 406)) : json(arr);
    if (p === '/auth/v1/signup') {
      log.signupRedirect = url.searchParams.get('redirect_to');
      return state.signupSession ? json(session('u-new')) : json(userObj('u-new'));
    }
    if (p === '/auth/v1/token') return json(session('u-login'));
    if (p === '/auth/v1/user') return sub ? json(userObj(sub)) : json({ message: 'no' }, 401);
    if (p === '/auth/v1/logout') return route.fulfill({ status: 204 });
    if (p.startsWith('/rest/v1/rpc/')) return json(false);
    if (p === '/rest/v1/formations') {
      if (state.formationsError) return json({ message: 'boom' }, 500);
      const slug = (url.searchParams.get('slug') || '').replace(/^eq\./, '');
      return one(slug ? F.filter((f) => f.slug === slug) : F);
    }
    if (p === '/rest/v1/offres') {
      log.offres++;
      if (!sub) { log.anonOffres++; return json([]); } // RLS : aucun tarif pour anon
      const fid = (url.searchParams.get('formation_id') || '').replace(/^eq\./, '');
      return json(OFFRES.filter((o) => !fid || o.formation_id === fid));
    }
    if (p === '/rest/v1/acces') {
      const a = sub && state.acces[sub] ? state.acces[sub] : [];
      const fid = (url.searchParams.get('formation_id') || '').replace(/^eq\./, '');
      const rows = a.filter((x) => !fid || x.formation_id === fid).map((x) => ({ ...x, formations: F.find((f) => f.id === x.formation_id) }));
      return one(rows);
    }
    if (p === '/rest/v1/fichiers') {
      const a = sub && state.acces[sub] ? state.acces[sub] : [];
      const rank = { gratuit: 0, basic: 1, accelere: 2, premium: 3 };
      const rows = a.filter((x) => rank[x.niveau] >= 1).map((x) => ({ id: 'f1', formation_id: x.formation_id, titre: 'Support Basic', storage_path: x.formation_id + '/basic.pdf', niveau_min: 'basic', ordre: 1 }));
      return json(rows);
    }
    if (p === '/rest/v1/lecons_gratuites') {
      const a = sub && state.acces[sub] ? state.acces[sub] : [];
      return json(a.map((x) => ({ formation_id: x.formation_id, titre: 'Découverte', contenu_markdown: '# Titre\n\n## Leçon 1\nTexte **important**.\n\n- point un\n- point deux' })));
    }
    if (p === '/rest/v1/profiles') return one([{ nom: 'Test', telephone: '', email: 'x' }]);
    return json([]);
  });
  if (opts.sessionFor) {
    await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, JSON.stringify(s)); sessionStorage.setItem('seeded', '1'); } }, [KEY, session(opts.sessionFor)]);
  }
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') log.errors.push(m.text()); });
  page.on('pageerror', (e) => log.errors.push('pageerror: ' + e.message));
  return { ctx, page, log };
}
const PRICE_RX = /(\d[\d\s  ]*000\s*Ar)|\bAr\b|Basic|Accéléré|Accélérer|Premium|tarif|Gratuit|formule/i; // « prix » seul toléré : prix du miel dans l exemple pédagogique

(async () => {
  const browser = await chromium.launch();

  // A. Accueil visiteur
  { const { ctx, page, log } = await ctxFor(browser);
    await page.goto(BASE + 'index.html'); await page.waitForSelector('#courses .course');
    const n = await page.locator('#courses .course').count();
    ok('A1 accueil : 3 formations visibles sans compte', n === 3, n + ' cartes');
    const txt = await page.locator('main').innerText();
    ok('A2 accueil : aucun prix ni nom de formule dans le texte', !PRICE_RX.test(txt), (txt.match(PRICE_RX) || [''])[0]);
    const html = await page.content();
    ok('A3 accueil : aucun prix/formule dans le HTML/DOM ni les métadonnées', !PRICE_RX.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), (html.match(PRICE_RX) || [''])[0]);
    ok('A4 accueil : aucune requête vers les offres', log.offres === 0, log.offres + ' requêtes');
    ok('A5 accueil : bouton « Découvrir la formation » x3', (await page.getByRole('link', { name: 'Découvrir la formation' }).count()) === 3);
    ok('A6 accueil : console sans erreur', log.errors.length === 0, log.errors.join(' | '));
    await page.screenshot({ path: '/srv/e2e/accueil-desktop.png', fullPage: false });
    await ctx.close(); }

  // B. Trois pages de présentation visiteur
  for (const f of F) {
    const { ctx, page, log } = await ctxFor(browser);
    await page.goto(BASE + 'formation.html?f=' + f.slug); await page.waitForSelector('#presentation .program');
    const txt = await page.locator('main').innerText();
    ok('B ' + f.slug + ' : présentation complète (intro, problèmes, compétences, objectifs, programme, exemple, profil)',
      ['Introduction', 'problèmes', 'Ce que vous saurez faire', 'Objectifs', 'Aperçu du programme', 'Exemple concret', 'Pour qui'].every((w) => txt.toLowerCase().includes(w.toLowerCase())));
    ok('B ' + f.slug + ' : aucun prix/formule affiché', !PRICE_RX.test(txt), (txt.match(PRICE_RX) || [''])[0]);
    ok('B ' + f.slug + ' : section niveaux masquée', await page.locator('#formules').isHidden());
    ok('B ' + f.slug + ' : aucune requête offres', log.offres === 0);
    const href = await page.locator('#heroActions a.btn-red').getAttribute('href');
    const next = new URL(href, BASE).searchParams.get('next');
    ok('B ' + f.slug + ' : CTA inscription conserve le slug', next === 'formation.html?f=' + f.slug + '#formules', next);
    const ctaText = await page.locator('#heroActions a.btn-red').innerText();
    ok('B ' + f.slug + ' : CTA spécifique', /Je veux/.test(ctaText), ctaText.trim());
    ok('B ' + f.slug + ' : console sans erreur', log.errors.length === 0, log.errors.join(' | '));
    if (f.slug === 'marketing-digital') await page.screenshot({ path: '/srv/e2e/formation-visiteur-desktop.png', fullPage: true });
    await ctx.close();
  }

  // C. Slug absent / invalide / inconnu
  for (const q of ['formation.html', 'formation.html?f=%3Cscript%3E', 'formation.html?f=inconnue']) {
    const { ctx, page } = await ctxFor(browser);
    await page.goto(BASE + q); await page.waitForFunction(() => document.querySelector('#fTitle').textContent !== 'Formation');
    ok('C ' + q + ' : « Formation introuvable »', (await page.locator('#fTitle').innerText()) === 'Formation introuvable');
    await ctx.close();
  }

  // D. Erreur réseau Supabase : la présentation reste lisible
  { const { ctx, page } = await ctxFor(browser, { formationsError: true });
    await page.goto(BASE + 'formation.html?f=community-management'); await page.waitForSelector('#presentation .program');
    ok('D erreur API : présentation affichée + message', (await page.locator('#presentation .alert').count()) === 1);
    await ctx.close(); }

  // E. Inscription avec session immédiate depuis le CTA
  { const { ctx, page, log } = await ctxFor(browser, { signupSession: true });
    await page.goto(BASE + 'formation.html?f=gestion-page-facebook'); await page.waitForSelector('#heroActions a.btn-red');
    await page.click('#heroActions a.btn-red');
    await page.waitForSelector('#signupForm:not([hidden])');
    ok('E1 CTA → formulaire d\'inscription ouvert', true);
    await page.fill('#su-nom', 'Rakoto'); await page.fill('#su-email', 'rakoto@test.mg'); await page.fill('#su-pass', 'motdepasse1');
    await page.click('#signupForm button[type=submit]');
    await page.waitForURL(/formation\.html/); await page.waitForSelector('#levels .level');
    ok('E2 retour à la bonne formation', page.url().includes('f=gestion-page-facebook'), page.url());
    const prices = await page.locator('#levels .price').allInnerTexts();
    ok('E3 trois prix exacts après connexion', JSON.stringify(prices.map((s) => s.replace(/\s/g, ''))) === JSON.stringify(['15000Ar', '35000Ar', '60000Ar']), prices.join(' / '));
    ok('E4 redirect_to email conserve la formation', (log.signupRedirect || '').includes('next=formation.html%3Ff%3Dgestion-page-facebook%23formules'), log.signupRedirect);
    await ctx.close(); }

  // F. Inscription avec confirmation email puis clic sur le lien
  { const { ctx, page, log } = await ctxFor(browser, { signupSession: false });
    await page.goto(BASE + 'compte.html?mode=inscription&next=' + encodeURIComponent('formation.html?f=community-management#formules'));
    await page.fill('#su-nom', 'Rasoa'); await page.fill('#su-email', 'rasoa@test.mg'); await page.fill('#su-pass', 'motdepasse1');
    await page.click('#signupForm button[type=submit]'); await page.waitForSelector('#signupForm .alert-ok');
    ok('F1 message « confirmez votre email »', /lien de confirmation/.test(await page.locator('#signupForm').innerText()));
    const r = new URL(log.signupRedirect);
    ok('F2 redirect_to = page compte + next sécurisé', r.pathname.endsWith('/compte.html') && r.searchParams.get('next') === 'formation.html?f=community-management#formules', log.signupRedirect);
    const s = session('u-confirm');
    await page.goto(log.signupRedirect + '#access_token=' + s.access_token + '&refresh_token=x&expires_in=3600&expires_at=' + s.expires_at + '&token_type=bearer&type=signup');
    await page.waitForURL(/formation\.html\?f=community-management/, { timeout: 8000 });
    await page.waitForSelector('#levels .level');
    ok('F3 après confirmation : retour à la formation choisie, niveaux affichés', true, page.url());
    await ctx.close(); }

  // G. Connexion depuis la page formation
  { const { ctx, page } = await ctxFor(browser);
    await page.goto(BASE + 'formation.html?f=marketing-digital'); await page.waitForSelector('#heroActions a.btn-ghost');
    await page.click('#heroActions a.btn-ghost'); await page.waitForSelector('#loginForm:not([hidden])');
    await page.fill('#li-email', 'a@test.mg'); await page.fill('#li-pass', 'motdepasse1'); await page.click('#loginForm button[type=submit]');
    await page.waitForURL(/formation\.html\?f=marketing-digital/); await page.waitForSelector('#levels .level');
    ok('G connexion → retour à la formation avec niveaux', true, page.url());
    await ctx.close(); }

  // H. Membre déjà connecté : niveaux, libellés, cours découverte
  { const { ctx, page, log } = await ctxFor(browser, { sessionFor: 'u-x' });
    await page.goto(BASE + 'formation.html?f=marketing-digital#formules'); await page.waitForSelector('#levels .level');
    const t = await page.locator('#formules').innerText();
    ok('H1 libellé « Accéléré » (pas « Accélérer »)', t.includes('Accéléré') && !t.includes('Accélérer'));
    ok('H2 Premium sans accompagnement individuel', t.includes('Tous les supports de formation. Sans accompagnement individuel.'));
    ok('H3 cours découverte proposé après connexion', (await page.locator('#freeCourse .free-panel').count()) === 1);
    const top = await page.evaluate(() => document.querySelector('#formules').getBoundingClientRect().top);
    ok('H4 arrivée directe sur la section des niveaux', top < 200, 'top=' + Math.round(top));
    ok('H5 console sans erreur', log.errors.length === 0, log.errors.join(' | '));
    await page.screenshot({ path: '/srv/e2e/formation-connecte-desktop.png' });
    await ctx.close(); }

  // I. Redirections externes refusées
  for (const n of ['https://evil.com', '//evil.com', 'javascript:alert(1)', 'formation.html/../../evil', 'admin.html']) {
    const { ctx, page } = await ctxFor(browser, { sessionFor: 'u-y' });
    await page.goto(BASE + 'compte.html?next=' + encodeURIComponent(n));
    await page.waitForURL(/espace\.html/, { timeout: 8000 }).catch(() => {});
    ok('I next=' + n + ' → espace.html', page.url().startsWith(BASE + 'espace.html'), page.url());
    await ctx.close();
  }

  // J. Compte gratuit : texte seulement, aucun téléchargement
  { const { ctx, page } = await ctxFor(browser, { sessionFor: 'u-free', acces: { 'u-free': [{ formation_id: 'a2', niveau: 'gratuit' }] } });
    await page.goto(BASE + 'espace.html'); await page.waitForSelector('#myCourses .panel');
    await page.click('#myCourses summary >> text=Lire le cours découverte');
    ok('J1 gratuit : leçon texte lisible', await page.locator('.lesson-content h3').first().isVisible());
    ok('J2 gratuit : aucun bouton Télécharger', (await page.getByRole('button', { name: 'Télécharger' }).count()) === 0);
    const up = await page.locator('a.link-more:has-text("Passer au niveau")').getAttribute('href');
    ok('J3 lien de montée de niveau → section niveaux', up === 'formation.html?f=gestion-page-facebook#formules', up);
    await ctx.close(); }

  // K. Compte Basic : téléchargement conservé ; niveau déjà inclus signalé
  { const { ctx, page } = await ctxFor(browser, { sessionFor: 'u-basic', acces: { 'u-basic': [{ formation_id: 'a1', niveau: 'basic' }] } });
    await page.goto(BASE + 'espace.html'); await page.waitForSelector('#myCourses .panel');
    ok('K1 Basic : bouton Télécharger présent', (await page.getByRole('button', { name: 'Télécharger' }).count()) === 1);
    await page.goto(BASE + 'formation.html?f=marketing-digital'); await page.waitForSelector('#levels .level');
    const btns = await page.locator('#levels .level a').allInnerTexts();
    ok('K2 Basic : Basic marqué « Déjà inclus », Accéléré/Premium proposés', /Déjà inclus/.test(btns[0]) && /Choisir Accéléré/.test(btns[1]) && /Choisir Premium/.test(btns[2]), btns.join(' | '));
    await ctx.close(); }

  // L. Mobile Android + clavier
  { const { ctx, page, log } = await ctxFor(browser, { device: devices['Pixel 5'] });
    await page.goto(BASE + 'formation.html?f=community-management'); await page.waitForSelector('#presentation .program');
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok('L1 mobile : aucun défilement horizontal', over <= 0, 'débord=' + over + 'px');
    await page.screenshot({ path: '/srv/e2e/formation-visiteur-mobile.png', fullPage: true });
    await page.goto(BASE + 'index.html'); await page.waitForSelector('#courses .course');
    const over2 = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok('L2 mobile accueil : aucun défilement horizontal', over2 <= 0, 'débord=' + over2 + 'px');
    await page.screenshot({ path: '/srv/e2e/accueil-mobile.png', fullPage: true });
    ok('L3 mobile : console sans erreur', log.errors.length === 0, log.errors.join(' | '));
    await ctx.close(); }
  { const { ctx, page } = await ctxFor(browser);
    await page.goto(BASE + 'formation.html?f=marketing-digital'); await page.waitForSelector('#heroActions a.btn-red');
    let reached = false;
    for (let i = 0; i < 25 && !reached; i++) { await page.keyboard.press('Tab'); reached = await page.evaluate(() => document.activeElement && document.activeElement.closest('#heroActions') !== null); }
    ok('L4 clavier : CTA atteignable avec Tab', reached);
    await page.keyboard.press('Enter'); await page.waitForURL(/compte\.html/);
    ok('L5 clavier : Entrée ouvre l\'inscription', page.url().includes('mode=inscription'));
    await ctx.close(); }

  await browser.close();
  console.log(results.join('\n')); console.log('\n' + (results.length - fails) + '/' + results.length + ' réussis');
  process.exit(fails ? 1 : 0);
})();
