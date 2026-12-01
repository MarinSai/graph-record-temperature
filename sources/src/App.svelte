<script>
  import { onMount } from 'svelte';
  import D from './data.json';
  import { T } from './textes.js';

  /* ------------------------------------------------------------------
     Données : une série de 366 jours (calendrier bissextile) par année
     ------------------------------------------------------------------ */
  const ANNEES = Object.keys(D.annees).map(Number).sort((a, b) => a - b); // 1940 … 2026
  const DERNIERE = ANNEES[ANNEES.length - 1];
  const PASSE = ANNEES.slice(0, -1); // 1940 … 2025
  const NJ = D.jours.length; // 366
  const SERIE = (a) => D.annees[a];
  const SEUIL = 2;
  // jours au-dessus du seuil, par année (indices)
  const AUDESSUS = Object.fromEntries(ANNEES.map((a) => [a, SERIE(a).map((v, i) => (v != null && v > SEUIL ? i : -1)).filter((i) => i >= 0)]));
  const FIN_2026 = SERIE(DERNIERE).reduce((m, v, i) => (v != null ? i : m), 0); // dernier jour disponible
  const I_RECORD = D.jours.indexOf('11-28');
  const V_RECORD = SERIE(DERNIERE)[I_RECORD];
  const I_ANCIEN = D.jours.indexOf('11-17');
  const V_ANCIEN = SERIE(2023)[I_ANCIEN];
  const DEBUT_MOIS = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];

  // périodes : couleur posée (fond) et couleur vive (tracé en cours)
  // palette Grand Continent : du gris clair au gris foncé, puis rouge pâle ; 2026 en rouge GC
  const PERIODES = [
    { de: 1940, a: 1959, pose: '#e2e2e2', vif: '#b9b9bb' },
    { de: 1960, a: 1979, pose: '#cdcdcf', vif: '#9c9ca0' },
    { de: 1980, a: 1999, pose: '#b2b2b6', vif: '#7d7d82' },
    { de: 2000, a: 2019, pose: '#8f8f94', vif: '#5a5a5e' },
    { de: 2020, a: 2025, pose: '#efa2ad', vif: '#e2546a' }
  ];
  const periode = (a) => PERIODES.find((p) => a >= p.de && a <= p.a);
  const ROUGE = '#dd203c';

  /* ------------------------------------------------------------------
     Déroulé : le nuage monte période par période depuis la ligne
     préindustrielle, puis 2026 se trace au ralenti
     ------------------------------------------------------------------ */
  const POSE = 0.5; // secondes avant la première période
  const DECALE = 0.03; // décalage entre deux années d'une même période
  const MONTEE = 0.9; // durée de la montée d'une année
  const DP = 1.25; // écart entre deux périodes
  const PAR_JOUR = 0.014; // secondes par jour de 2026
  const T_P = PERIODES.map((p, j) => POSE + j * DP);
  const T_A = T_P[PERIODES.length - 1] + (2025 - 2020) * DECALE + MONTEE; // nuage complet
  const T_26 = T_A + 0.4;
  const T_B = T_26 + (FIN_2026 + 1) * PAR_JOUR; // fin de 2026
  const FIN = T_B + 1.2; // annotations
  const borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const sortie = (x) => 1 - Math.pow(1 - x, 3);
  const doux = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  // avancement de la montée d'une année passée (0 = à plat sur la ligne préindustrielle, 1 = en place)
  function montee(a, t) {
    const j = PERIODES.findIndex((p) => a >= p.de && a <= p.a);
    return doux(borne((t - T_P[j] - (a - PERIODES[j].de) * DECALE) / MONTEE));
  }

  function etat(t) {
    const o = { t, per: -1, p26: 0, note: 0 };
    for (let j = 0; j < PERIODES.length; j++) if (t >= T_P[j]) o.per = j;
    o.p26 = borne((t - T_26) / (T_B - T_26));
    o.note = sortie(borne((t - T_B) / 1.0));
    return o;
  }
  // jours au-dessus du seuil déjà montrés
  function compte(o) {
    let n = 0;
    for (const a of PASSE) if (montee(a, o.t) >= 0.5) n += AUDESSUS[a].length;
    n += AUDESSUS[DERNIERE].filter((i) => i <= o.p26 * FIN_2026).length;
    return n;
  }
  const libellePeriode = (o) => (o.p26 > 0 || o.t >= T_A ? String(DERNIERE) : o.per >= 0 ? T.periodes[o.per] : T.periodes[0]);

  /* ------------------------------------------------------------------
     Géométrie
     ------------------------------------------------------------------ */
  const Y0 = -0.5, Y1 = 2.5;
  let cw = 0;
  $: etroit = cw > 0 && cw < 600;
  $: H = cw > 0 ? Math.round(etroit ? cw * 1.05 : Math.min(cw * 0.58, 560)) : 0;
  $: M = { g: etroit ? 46 : 54, d: etroit ? 8 : 14, h: 12, b: 26 };
  $: X = (i) => M.g + (i / (NJ - 1)) * (cw - M.g - M.d);
  $: Y = (v) => M.h + ((Y1 - v) / (Y1 - Y0)) * (H - M.h - M.b);
  $: GRILLE = [-0.5, 0, 0.5, 1, 1.5, 2, 2.5];

  /* ------------------------------------------------------------------
     Rendu : un canevas de fond accumule les années finies ;
     à chaque image on ne trace que l'année en cours (et la traîne)
     ------------------------------------------------------------------ */
  let canevas, fond, dpr = 1, geo = '';

  // trace une série jusqu'à l'indice (fractionnaire) jusqua ; k aplatit vers 0 (montée)
  function chemin(ctx, serie, jusqua, k = 1, plancher = null) {
    let ouvert = false;
    const n = Math.floor(jusqua);
    const yv = (v) => Y(plancher == null ? v * k : Math.max(v, plancher));
    for (let i = 0; i <= n && i < serie.length; i++) {
      const v = serie[i];
      if (v == null) continue;
      const x = X(i), y = yv(v);
      if (!ouvert) { ctx.moveTo(x, y); ouvert = true; } else ctx.lineTo(x, y);
    }
    const f = jusqua - n;
    if (f > 0 && n + 1 < serie.length && serie[n + 1] != null && serie[n] != null) {
      ctx.lineTo(X(n + f), yv(serie[n] + (serie[n + 1] - serie[n]) * f));
    }
    return ouvert;
  }
  function trace(ctx, serie, jusqua, epais, couleur, alpha, k = 1) {
    ctx.beginPath(); chemin(ctx, serie, jusqua, k);
    ctx.lineWidth = epais; ctx.strokeStyle = couleur; ctx.globalAlpha = alpha;
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  function pointe(serie, jusqua) {
    const n = Math.min(Math.floor(jusqua), serie.length - 1);
    let v = serie[n];
    if (v == null) return null;
    const f = jusqua - n;
    if (f > 0 && serie[n + 1] != null) v += (serie[n + 1] - v) * f;
    return { x: X(n + f), y: Y(v), v, i: Math.round(n + f) };
  }

  function preparer() {
    if (!canevas || !cw || !H) return;
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    for (const c of [canevas, fond]) { c.width = Math.round(cw * dpr); c.height = Math.round(H * dpr); }
    fini_fond = new Set();
    const f = fond.getContext('2d'); f.setTransform(dpr, 0, 0, dpr, 0, 0); f.lineJoin = 'round'; f.lineCap = 'round';
    f.clearRect(0, 0, cw, H);
  }
  let fini_fond = new Set();
  function dessiner(o) {
    if (!canevas || !cw || !H) return;
    const f = fond.getContext('2d');
    // années en place : ajoutées une fois pour toutes au fond (reconstruit si on revient en arrière)
    const enPlace = PASSE.filter((a) => montee(a, o.t) >= 1);
    if (enPlace.length < fini_fond.size) { f.clearRect(0, 0, cw, H); fini_fond = new Set(); }
    for (const a of enPlace) if (!fini_fond.has(a)) { trace(f, SERIE(a), NJ - 1, 1, periode(a).pose, 0.75); fini_fond.add(a); }

    const c = canevas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canevas.width, canevas.height);
    c.drawImage(fond, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineJoin = 'round'; c.lineCap = 'round';
    // années en train de monter : couleur vive qui se pose en arrivant
    for (const a of PASSE) {
      const u = montee(a, o.t);
      if (u <= 0 || u >= 1) continue;
      const per = periode(a);
      trace(c, SERIE(a), NJ - 1, 1, per.pose, 0.75 * u, u);
      trace(c, SERIE(a), NJ - 1, 1.4, per.vif, 0.85 * Math.sin(Math.PI * Math.min(1, u * 1.15)), u);
    }
    // 2026 : zone rouge au-dessus de +2 °C, halo blanc, trait rouge
    if (o.p26 > 0) {
      const s = SERIE(DERNIERE), j = o.p26 * FIN_2026;
      c.beginPath();
      if (chemin(c, s, j, 1, SEUIL)) {
        const q = pointe(s, j);
        c.lineTo(q ? q.x : X(j), Y(SEUIL)); c.lineTo(X(0), Y(SEUIL)); c.closePath();
        c.fillStyle = 'rgba(221,32,60,.22)'; c.fill();
      }
      trace(c, s, j, 5.5, '#ffffff', 0.9);
      trace(c, s, j, 2.4, ROUGE, 1);
      const q = pointe(s, j);
      if (q && o.note === 0) {
        c.beginPath(); c.arc(q.x, q.y, 9, 0, 7); c.fillStyle = 'rgba(221,32,60,.16)'; c.fill();
        c.beginPath(); c.arc(q.x, q.y, 4, 0, 7); c.fillStyle = ROUGE; c.fill();
      }
    }
  }

  /* ------------------------------------------------------------------
     Lecture
     ------------------------------------------------------------------ */
  let t = 0, lecture = false, lance = false, raf = 0, dernier = 0, scene;
  $: E = etat(t);
  $: n = compte(E);
  $: fini = t >= FIN;
  $: if (canevas && fond && cw && H) { const g = cw + 'x' + H; if (g !== geo) { geo = g; preparer(); } }
  $: if (canevas && cw && H) dessiner(E, geo);

  function image(ts) {
    if (!dernier) dernier = ts;
    const dt = Math.min(0.05, (ts - dernier) / 1000);
    dernier = ts;
    t = Math.min(FIN, t + dt);
    if (t >= FIN) lecture = false;
    raf = lecture ? requestAnimationFrame(image) : 0;
  }
  function jouer() { if (!lecture) { lecture = true; dernier = 0; if (!raf) raf = requestAnimationFrame(image); } }
  function bouton() {
    if (lecture) lecture = false;
    else { if (t >= FIN) t = 0; lance = true; jouer(); }
  }

  // étiquette qui suit la pointe de 2026
  $: Q = E.p26 > 0 && cw ? pointe(SERIE(DERNIERE), E.p26 * FIN_2026) : null;
  $: dateQ = Q ? (() => { const [m, j] = D.jours[Q.i].split('-').map(Number); return T.date(j, T.moisLongs[m - 1]); })() : '';
  $: auDessus = Q && Q.v > SEUIL;
  $: aGauche = Q && Q.x > cw - 150;

  onMount(() => {
    const q = new URLSearchParams(location.search);
    const reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (q.has('t')) { t = +q.get('t') || 0; lance = true; return; }
    if (reduit) { t = FIN; lance = true; return; }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => {
        if (es[0].isIntersecting && !lance) { lance = true; jouer(); io.disconnect(); }
      }, { threshold: 0.35 });
      io.observe(scene);
      return () => io.disconnect();
    }
    lance = true; jouer();
  });

  const fmt = (v, d) => T.degres(v, d);
</script>

<main class="bloc">
  <header class="tete">
    <h1>{T.titre}</h1>
    <p class="chapo">{T.chapo}</p>
  </header>

  <ul class="cle" aria-label="Clé de lecture">
    {#each PERIODES as p, i}
      <li><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M1 9 L5 6 L9 8 L13 4 L17 6" fill="none" stroke={p.vif} stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>{T.periodes[i]}</li>
    {/each}
    <li class="fort"><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M1 10 L5 7 L9 9 L13 3 L17 4" fill="none" stroke={ROUGE} stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>{T.periodes[5]}</li>
  </ul>

  <div class="repere">
    <p class="quand"><span class="jour">{libellePeriode(E)}</span>
      <span class="net" class:zero={n === 0}>{T.compteur(n)}</span></p>
    <button class="rejouer" type="button" on:click={bouton}>
      {#if lecture}
        <svg width="11" height="11" viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="1" width="3.6" height="12" fill="currentColor" /><rect x="8.4" y="1" width="3.6" height="12" fill="currentColor" /></svg>{T.pause}
      {:else if fini}
        <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path d="M13.2 8a5.2 5.2 0 1 1-1.6-3.75" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="M12.9 1.2v3.6H9.3" fill="none" stroke="currentColor" stroke-width="1.6" /></svg>{T.rejouer}
      {:else}
        <svg width="11" height="11" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1 L13 7 L3 13 Z" fill="currentColor" /></svg>{T.lire}
      {/if}
    </button>
  </div>

  <div class="graphe" bind:clientWidth={cw} bind:this={scene} style="height:{H}px">
    {#if cw}
      <svg class="couche" width={cw} height={H} aria-hidden="true">
        {#each GRILLE as v}
          {#if v !== 0 && v !== 2}<line x1={M.g} x2={cw - M.d} y1={Y(v)} y2={Y(v)} class="grille" />{/if}
          <text x={M.g - 8} y={Y(v)} dy="0.34em" class="axe" class:fort={v === 2} text-anchor="end">{fmt(v)}</text>
        {/each}
        {#each DEBUT_MOIS as d, i}
          <line x1={X(d)} x2={X(d)} y1={H - M.b} y2={H - M.b + 4} class="tic" />
          <text x={X(d + (i < 11 ? DEBUT_MOIS[i + 1] - d : 31) / 2)} y={H - M.b + 17} class="axe" text-anchor="middle">{etroit ? T.moisCourts[i] : T.mois[i]}</text>
        {/each}
      </svg>
    {/if}
    <canvas class="couche anime" bind:this={canevas} style="width:{cw}px;height:{H}px"></canvas>
    <canvas bind:this={fond} hidden></canvas>
    {#if cw}
      <svg class="couche" width={cw} height={H} aria-hidden="true">
        <line x1={M.g} x2={cw - M.d} y1={Y(0)} y2={Y(0)} class="pointilles gris" />
        <line x1={M.g} x2={cw - M.d} y1={Y(2)} y2={Y(2)} class="pointilles" class:allume={auDessus || E.note > 0} />
        <text x={M.g + 8} y={Y(0) - 6} class="libelle-ligne">{T.base}</text>
        {#if Q && E.note === 0}
          <g class="suivi" transform="translate({Q.x + (aGauche ? -14 : 14)},{Q.y - 14})" text-anchor={aGauche ? 'end' : 'start'}>
            <text class="suivi-date">{dateQ}</text>
            <text y="16" class="suivi-valeur">{fmt(Math.round(Q.v * 100) / 100, 2)}</text>
          </g>
        {/if}
        <g opacity={E.note}>
          <circle cx={X(I_ANCIEN)} cy={Y(V_ANCIEN)} r="3.2" class="ancien" />
          <line x1={X(I_ANCIEN)} x2={X(I_ANCIEN)} y1={Y(V_ANCIEN) + 4} y2={Y(V_ANCIEN) + (etroit ? 62 : 96)} class="filet" />
          <text x={X(I_ANCIEN) + 4} y={Y(V_ANCIEN) + (etroit ? 76 : 110)} text-anchor="end" class="note-texte">{T.ancienCourt}</text>
          <text x={X(I_ANCIEN) + 4} y={Y(V_ANCIEN) + (etroit ? 91 : 125)} text-anchor="end" class="note-texte gras">{etroit ? '' : T.ancienDate + ' : '}{fmt(V_ANCIEN)}</text>
          <circle cx={X(I_RECORD)} cy={Y(V_RECORD)} r={9 + 3 * E.note} class="halo" />
          <circle cx={X(I_RECORD)} cy={Y(V_RECORD)} r="4.5" class="record" />
          <text x={X(I_RECORD) - 14} y={Y(V_RECORD) - 2} text-anchor="end" class="note-titre">{T.record}</text>
          <text x={X(I_RECORD) - 14} y={Y(V_RECORD) + 15} text-anchor="end" class="note-chiffre">{fmt(V_RECORD)}</text>
        </g>
      </svg>
    {/if}
  </div>

  <p class="source">{T.source}</p>
</main>

<style>
  .bloc{max-width:1040px;margin:0 auto;padding:6px var(--marge) 10px;display:flex;flex-direction:column;gap:14px}
  .tete{display:flex;flex-direction:column;gap:6px}
  h1{font-family:var(--titre);font-weight:700;font-size:clamp(21px,3.3vw,28px);line-height:1.16;text-wrap:balance}
  .chapo{font-size:15px;line-height:1.4;color:var(--gris);max-width:70ch}

  .cle{list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px;line-height:1.3;color:#3b3b40}
  .cle li{display:flex;align-items:center;gap:6px;white-space:nowrap}
  .cle li.fort{font-weight:600;color:var(--encre)}
  .cle svg{flex:none;display:block}

  .repere{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:-4px;min-height:28px}
  .quand{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 14px}
  .jour{font-family:var(--titre);font-weight:700;font-size:22px;line-height:1.2;font-variant-numeric:tabular-nums;min-width:2.6em}
  .net{font-size:14.5px;font-weight:600;color:var(--rouge);font-variant-numeric:tabular-nums}
  .net.zero{color:var(--gris);font-weight:500}
  .rejouer{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:0 2px;border:0;background:none;font:inherit;font-size:13px;
           color:var(--gris);cursor:pointer;-webkit-tap-highlight-color:transparent}
  .rejouer:hover{color:var(--encre)}
  .rejouer svg{display:block}

  .graphe{position:relative;line-height:0}
  .couche{position:absolute;inset:0;display:block}
  .anime{will-change:contents}
  .grille{stroke:#ececec;stroke-width:1}
  .tic{stroke:#b5b5b5;stroke-width:1}
  .pointilles.allume{stroke:var(--rouge);stroke-width:1.6}
  .suivi-date{font-family:var(--texte);font-size:12px;fill:#4a4a4f;paint-order:stroke;stroke:#fff;stroke-width:4;stroke-linejoin:round}
  .suivi-valeur{font-family:var(--texte);font-size:14px;font-weight:600;fill:var(--rouge);font-variant-numeric:tabular-nums;paint-order:stroke;stroke:#fff;stroke-width:4;stroke-linejoin:round}
  .axe.fort{fill:var(--encre);font-weight:600}
  .filet{stroke:#4a4a4f;stroke-width:.9}
  .note-texte.gras{font-weight:600}
  .axe{font-family:var(--texte);font-size:11.5px;fill:#6e6e73;font-variant-numeric:tabular-nums}
  .pointilles{stroke:#141414;stroke-width:1.2;stroke-dasharray:1.5 3.5;stroke-linecap:round}
  .pointilles.gris{stroke:#8a8a8e}
  .libelle-ligne{font-family:var(--texte);font-size:12px;font-weight:500;fill:#5a5a5e;paint-order:stroke;stroke:#fff;stroke-width:4;stroke-linejoin:round}
  .libelle-ligne.fort{font-weight:600;fill:var(--encre)}
  .halo{fill:rgba(221,32,60,.16)}
  .record{fill:var(--rouge);stroke:#fff;stroke-width:1.5}
  .ancien{fill:#4a4a4f;stroke:#fff;stroke-width:1.2}
  .note-titre{font-family:var(--titre);font-weight:700;font-size:14px;fill:var(--encre);paint-order:stroke;stroke:#fff;stroke-width:4;stroke-linejoin:round}
  .note-chiffre{font-family:var(--texte);font-weight:600;font-size:14px;fill:var(--rouge);paint-order:stroke;stroke:#fff;stroke-width:4;stroke-linejoin:round}
  .note-texte{font-family:var(--texte);font-size:12px;fill:#4a4a4f;paint-order:stroke;stroke:#fff;stroke-width:4;stroke-linejoin:round}

  button:focus-visible{outline:2px solid #1f4aa8;outline-offset:3px}
  .source{font-size:12px;line-height:1.45;color:var(--gris);border-top:1px solid var(--filet);padding-top:10px}

  @media (max-width:600px){
    .bloc{gap:12px}
    .chapo{font-size:14px}
    .cle{gap:5px 14px;font-size:12px}
    .quand{flex-direction:column;gap:1px;min-height:45px}
    .jour{font-size:20px}
    .net{font-size:13.5px}
  }
</style>
