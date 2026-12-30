// ============================================================
// ZOOMALOU — Voitures et physique (partagée serveur et client)
// Pas fixe de 1/60 s, entièrement déterministe. Le serveur rejoue les commandes d'un pilote
// pour vérifier son temps.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./track.js"), require("./chemin.js"), require("./piste.js"));
  else root.ZoomCar = factory(root.ZoomTrack, root.ZoomChemin, root.ZoomPiste);
})(typeof window !== "undefined" ? window : globalThis, function (Track, Chemin, Piste) {
  const DT = 1 / 60;
  const S = Track.SURF;

  // vmax en m/s, acc en m/s2, turn vitesse de rotation maximale en rad/s, grip adhérence latérale en 1/s
  // wall et hill règlent la casse au choc et la gêne en côte, boostK la puissance des turbos, drift la récompense du dérapage
  // quatre voitures, quatre rôles. Les chiffres sont réglés pour qu'aucune ne gagne partout
  // Bolide, la précise. La meilleure vitesse en virage et la plus stable, sa pointe est plus basse
  // Libellule, la fusée. La plus rapide en ligne droite, mais elle tourne large, freine mal et casse vite
  // Toupie, la drifteuse. Elle pivote, glisse tout le temps et gagne le plus gros turbo de dérapage
  // Volt, la relance. Poussée électrique immédiate et freinage qui recharge, sa pointe est la plus basse
  const CARS = {
    bolide: { id: "bolide", name: "Bolide", icon: "🏎️", color: "#e8453c", role: "La précise", vmax: 51, acc: 21, brake: 42, turn: 2.3, grip: 7.4, dirt: 0.75, ice: 0.2, drift: 0.55, bounce: 0, wall: 0.85, hill: 0.95, cv: 0.78, boostK: 0.95, mass: 1.1, trait: "Collée à la route, la meilleure en virage", desc: "La voiture de course pure. Ses pneus collent, elle passe les virages plus vite que toutes les autres et garde son cap sans effort. Quand elle glisse, c'est court et propre. Elle ne fait pas la plus haute pointe en ligne droite." },
    toupie: { id: "toupie", name: "Toupie", icon: "🌀", color: "#8a55c8", role: "La drifteuse", vmax: 49, acc: 20, brake: 34, turn: 3.1, grip: 3.0, dirt: 0.8, ice: 0.3, drift: 1.5, bounce: 0, wall: 1.1, hill: 1.1, cv: 0.9, boostK: 0.9, mass: 0.8, trait: "La vraie voiture de drift, grands angles et gros turbos", desc: "Elle est faite pour glisser. Un coup de frein en braquant, ou le volant gardé à fond, et elle se met en grand angle sans perdre son élan. Braquer vers l'intérieur ouvre la glisse, relâcher la remet droite avec un énorme turbo, et braquer longtemps à l'opposé la fait basculer de l'autre côté. Moins de pointe que les autres." },
  };
  CARS.libellule = { id: "libellule", name: "Libellule", icon: "🦋", color: "#d94fb0", role: "La fusée", vmax: 55, acc: 23, brake: 33, turn: 2.4, grip: 4.4, dirt: 0.6, ice: 0.15, drift: 1.2, bounce: 0, wall: 1.35, hill: 1.2, cv: 0.6, boostK: 1.3, mass: 0.65, trait: "La plus rapide en ligne droite, mais elle tourne large et casse", desc: "Légère comme une plume, la plus rapide sur les longues lignes droites et à l'accélération. Elle tourne large et freine moins bien, donc il faut freiner tôt. Les chocs et les montées la secouent, un contact avec une voiture plus lourde la fait voler." };
  // Volt, couple électrique constant et freinage qui recharge une batterie, rendue en poussée à la relance
  CARS.volt = { id: "volt", name: "Volt", icon: "⚡", color: "#2fb0ff", role: "La relance", vmax: 48.5, acc: 26, accPow: 4, regen: 1, brake: 44, turn: 2.4, grip: 6.4, dirt: 0.7, ice: 0.2, drift: 0.5, bounce: 0, wall: 0.95, hill: 0.9, cv: 0.71, boostK: 1, mass: 1.25, trait: "Une relance électrique, mais une pointe plus basse", desc: "Électrique. Il garde toute sa poussée jusqu'à sa vitesse de pointe, et chaque coup de frein recharge une batterie qui donne un grand coup de pouce à la relance suivante. Il repart très fort à la sortie des virages, mais sa pointe est la plus basse. Lourd, il pousse les autres." };
  // ---- PILOTAGE TECHNIQUE, les réglages qui font que la vitesse en virage compte ----
  // lat. Part de la force latérale du braquage d'origine que les pneus tiennent vraiment. C'est la limite d'adhérence de chaque voiture
  // latCap. Plafond de cette force d'origine avant le calcul, pour que la Toupie ne sorte pas de la norme
  // Au delà de la limite, la voiture continue sa route pendant que son nez tourne, elle glisse. bMax est l'angle de glisse maximal en conduite normale, bGl pendant une glissade, bFade la zone où le braquage s'éteint
  // slipDrag. Vitesse perdue quand on glisse au delà de la limite, gSlip la part gardée pendant une glissade
  // wallBase et wallRef. Part de vitesse perdue dans un choc, la pleine part arrive à partir d'un choc de wallRef mètres par seconde, un frôlement coûte presque rien
  // wallScrape. Part de vitesse perdue à chaque pas passé collé au mur, mais jamais en dessous de wallFloor mètres par seconde pour qu'on puisse toujours repartir. wallGuide la part de redressement du cap par le mur
  // glissade, frein touché en braquant. gCap multiplie la limite, gBrake le freinage, gGrip la force qui ramène la voiture dans l'axe
  const TECH = { lat: 0.68, latCap: 56, bMax: 0.42, bGl: 0.9, bFade: 0.22, slipDrag: 0.25, gSlip: 0.35, wallBase: 0.06, wallRef: 4, wallScrape: 0.012, wallFloor: 6, wallGuide: 0.05, gSteer: 0.25, gMinV: 20, gCap: 1.2, gBrake: 0.3, gGrip: 0.55 };
  // voitures du rallye. sus règle la suspension. T débattement en mètres, f souplesse en hertz (plus bas, plus mou), z amortissement, rough ce que coûte un sol cassé
  CARS.terrier = { id: "terrier", name: "Terrier", icon: "🚙", color: "#3f8a4a", role: "Le 4x4", vmax: 48, acc: 24, brake: 36, turn: 2.6, grip: 5.8, dirt: 0.98, ice: 0.42, drift: 1.0, bounce: 0, wall: 0.8, hill: 0.85, cv: 0.76, boostK: 1, mass: 1.2, sus: { T: 0.46, f: 1.55, z: 0.5, rough: 0.7 }, trait: "De grosses suspensions, il avale les bosses", desc: "Le vrai tout-terrain. Ses longues suspensions avalent les bosses et les trous, et il garde sa motricité dans la boue et la neige. Il penche beaucoup en virage et sa pointe est moyenne." };
  CARS.mammouth = { id: "mammouth", name: "Mammouth", icon: "🛻", color: "#c8822a", role: "Le pick-up", vmax: 48.5, acc: 26, brake: 37, turn: 2.4, grip: 6.1, dirt: 0.95, ice: 0.45, drift: 0.7, bounce: 0, wall: 0.6, hill: 0.65, cv: 0.73, boostK: 0.9, mass: 1.5, sus: { T: 0.42, f: 1.4, z: 0.42, rough: 0.85 }, trait: "Du couple dans les côtes, mais il tangue", desc: "Un pick-up costaud. Il grimpe mieux que tout le monde, encaisse les chocs et pousse les autres. Ses suspensions molles le font tanguer après chaque bosse, il faut le laisser se poser avant de tourner." };
  CARS.puce = { id: "puce", name: "Puce", icon: "🏁", color: "#e8453c", role: "La petite", vmax: 48, acc: 27, brake: 38, turn: 3.05, grip: 5.2, dirt: 0.86, ice: 0.32, drift: 1.4, bounce: 0, wall: 1.2, hill: 1.0, cv: 0.84, boostK: 1.1, mass: 0.7, sus: { T: 0.3, f: 2.05, z: 0.45, rough: 1.05 }, trait: "Légère et vive, elle saute partout", desc: "La petite sportive de rallye. Elle tourne sur un mouchoir et se glisse entre les obstacles, idéale quand ça serpente. Légère et ferme, elle décolle sur la moindre bosse et tu la perds vite si tu insistes." };
  CARS.panthere = { id: "panthere", name: "Panthère", icon: "🐆", color: "#8a55c8", role: "La rapide", vmax: 52.5, acc: 24, brake: 37, turn: 2.5, grip: 5.6, dirt: 0.8, ice: 0.28, drift: 1.0, bounce: 0, wall: 1.3, hill: 1.1, cv: 0.72, boostK: 1, mass: 1.0, sus: { T: 0.27, f: 2.0, z: 0.55, rough: 1.3 }, trait: "La plus rapide, mais ses suspensions talonnent", desc: "Un SUV de sport qui file dès que la piste est roulante. Elle est basse et ferme, donc les trous la font talonner et la ralentissent. À toi de choisir la ligne la plus lisse." };
  // les deux motos. bike dit laquelle, hw sa demi largeur, ob son rayon contre les obstacles, ct son rayon contre les autres. LM est l'angle maximal, lr la vitesse à laquelle elle se couche
  // Le Frelon, sportive de circuit. Il se couche, il met du temps à basculer d'un côté à l'autre, il se relève au freinage. Collé au réservoir il file, mais un mur pris fort jette le pilote
  CARS.frelon = { id: "frelon", name: "Frelon", icon: "🏍️", color: "#f2b81a", role: "La moto sportive", bike: "sport", hw: 0.6, ob: 0.68, ct: 0.72, LM: 0.98, lr: 7, vmax: 50.1, acc: 27.5, brake: 40, turn: 2.5, grip: 9.5, dirt: 0.5, ice: 0.12, drift: 0.9, bounce: 0, wall: 1.15, hill: 0.9, cv: 0.86, boostK: 1, mass: 0.42, trait: "Il faut la coucher, anticiper et sortir fort des virages", desc: "Elle se couche dans les virages et met un instant à basculer, alors prépare chaque courbe. Freiner la redresse, donc freine droit puis incline. Genou au sol, un turbo se charge et part quand tu la relèves. Un mur pris trop fort jette le pilote à terre." };
  // La Sauterelle, tout-terrain. De longues suspensions, l'arrière qui glisse, l'assiette qui se règle en l'air avec les gaz et le frein
  CARS.sauterelle = { id: "sauterelle", name: "Sauterelle", icon: "🏍️", color: "#2f78d1", role: "La moto tout-terrain", bike: "cross", hw: 0.55, ob: 0.62, ct: 0.7, LM: 0.8, lr: 9.5, vmax: 49.4, acc: 30, brake: 37, turn: 3.3, grip: 7.4, dirt: 0.96, ice: 0.3, drift: 0.9, bounce: 0, wall: 1.1, hill: 0.8, cv: 0.86, boostK: 1, mass: 0.4, sus: { T: 0.6, f: 1.4, z: 0.46, rough: 0.35 }, trait: "Elle vole, se faufile partout et se pilote aussi en l'air", desc: "Une motocross qui avale les bosses et passe entre les arbres. En l'air, les gaz lèvent l'avant, le frein le baisse et la direction la couche. Pose-la dans le sens de la pente pour garder ta vitesse. Un arbre pris de face jette le pilote." };
  // limite d'adhérence en virage de chaque voiture, en m/s2. Déduite du braquage d'origine pour que chacune garde son caractère
  Object.keys(CARS).forEach((id) => {
    const c = CARS[id]; let best = 0;
    for (let v = 5; v <= c.vmax * 1.3; v += 0.5) { const fall = 1 / (1 + Math.pow(v / ((c.cv || 0.68) * c.vmax), 1.6) * 0.85); const w = c.turn * Math.min(1, v / 6) * fall; if (v * w > best) best = v * w; }
    c.aLat = +(TECH.lat * Math.min(best, TECH.latCap)).toFixed(2);
  });
  // le sol agit sur la limite d'adhérence, mais moins brutalement que sur le glissement, pour qu'on puisse encore tourner sur la glace
  const capMul = (g) => (g >= 1 ? g : 0.35 + 0.65 * g);
  const CAR_ORDER = ["bolide", "toupie", "libellule", "volt", "frelon"];
  const RALLY_ORDER = ["terrier", "mammouth", "puce", "panthere", "sauterelle"];
  const orderFor = (discipline) => (discipline === "rallye" ? RALLY_ORDER : CAR_ORDER);
  // paliers du turbo de dérapage, en pas de 1/60 s de dérapage tenu, et durée du turbo donné à la sortie
  const DRIFT_TIERS = [{ at: 30, boost: 48 }, { at: 72, boost: 92 }, { at: 125, boost: 140 }];
  const driftTier = (t) => (t >= DRIFT_TIERS[2].at ? 3 : t >= DRIFT_TIERS[1].at ? 2 : t >= DRIFT_TIERS[0].at ? 1 : 0);
  const HALF_W = 1.05;
  const BOOST_TICKS = 70;
  const BOOST_MAX = 150;
  const VCAP = 94; // vitesse de pointe maximale sous turbo, sous la vitesse de référence des sauts

  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  // donne un turbo de n pas. Une voiture à turbos cumulés (stack) additionne, les autres gardent le plus long
  function giveBoost(r, n, lv) { if (r.car.stack) r.boostT = Math.min(BOOST_MAX * 2, r.boostT + n); else r.boostT = Math.max(r.boostT, n); if (lv && lv > (r.boostLv || 1)) r.boostLv = lv; r.boostEvt = r.tick; }

  // projection d'un point sur la ligne centrale, autour d'un indice connu
  function project(tr, x, z, hint, back, fwd) {
    const n = tr.n; let lo = Math.max(0, Math.floor(hint) - (back == null ? 8 : back)), hi = Math.min(n - 2, Math.floor(hint) + (fwd == null ? 14 : fwd));
    let best = 1e18, bi = lo, bt = 0;
    for (let i = lo; i <= hi; i++) {
      const ax = tr.x[i], az = tr.z[i], bx = tr.x[i + 1] - ax, bz = tr.z[i + 1] - az; const l2 = bx * bx + bz * bz;
      let t = ((x - ax) * bx + (z - az) * bz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - (ax + bx * t), dz = z - (az + bz * t); const d = dx * dx + dz * dz; if (d < best) { best = d; bi = i; bt = t; }
    }
    return { idx: bi + bt, i: bi, t: bt };
  }
  function sampleAt(tr, idx) {
    let i = Math.floor(idx); if (i < 0) i = 0; if (i > tr.n - 2) i = tr.n - 2; const t = Math.min(1, Math.max(0, idx - i));
    const hd = tr.h[i] + wrap(tr.h[i + 1] - tr.h[i]) * t;
    return { x: tr.x[i] + (tr.x[i + 1] - tr.x[i]) * t, z: tr.z[i] + (tr.z[i + 1] - tr.z[i]) * t, y: tr.y[i] + (tr.y[i + 1] - tr.y[i]) * t, h: hd, w: tr.w[i] + (tr.w[i + 1] - tr.w[i]) * t, surf: tr.surf[t < 0.5 ? i : i + 1], flags: tr.flags[i], slope: (tr.y[i + 1] - tr.y[i]) / (tr.step), solid: !((tr.flags[i] | tr.flags[i + 1]) & Track.FLAG.GAP) };
  }

  const sp0Flags = (tr, idx) => tr.flags[Math.max(0, Math.min(tr.n - 1, Math.floor(idx)))];
  // sur les circuits, la pointe de chaque voiture est réajustée pour que les quatre se valent sur les nouveaux blocs. Le rallye garde les siennes
  // Dans l'ordre, pointe, reprise, limite des pneus en virage et vivacité avec laquelle ils ramènent la voiture dans l'axe
  const PISTE_K = { bolide: [1.028, 1.08, 1.3, 1.5], toupie: [1.03, 1.35, 1.16, 1.6], libellule: [0.966, 0.92, 1.09, 1.55], volt: [1.004, 0.96, 1.15, 1.4], frelon: [1.0, 1, 1.12, 1] }; const PCARS = {};
  // la glisse de chacune. Part de l'angle maximal, puis part de vitesse mangée par la glisse
  const PISTE_D = { bolide: [0.46, 1], toupie: [1, 0.55], libellule: [0.78, 0.9], volt: [0.6, 0.9], frelon: [0.12, 1] };
  function carOn(tr, id) { const c = CARS[id] || CARS.bolide; if (!tr || !tr.piste) return c; const [k, a, g, q] = PISTE_K[c.id] || [1, 1, 1, 1]; return PCARS[c.id] || (PCARS[c.id] = Object.assign({}, c, { vmax: c.vmax * k, cv: (c.cv || 0.68) / k, acc: c.acc * a, aLat: c.aLat * g, grip: c.grip * q, driftCar: c.id === "toupie", dr: PISTE_D[c.id] || [0.6, 1] })); }
  function newRun(tr, carId, opts) {
    const car = carOn(tr, carId); const st = tr.start; const slot = (opts && opts.slot) || 0;
    const r = {
      tr, car, tick: 0, x: st.x - Math.cos(st.h) * slot, z: st.z + Math.sin(st.h) * slot, slot, y: st.y, hd: st.h, vx: 0, vz: 0, vy: 0, air: false, idx: st.idx, prevIdx: st.idx, cp: 0, cpIdx: st.idx, cpHd: st.h,
      finished: false, finishTime: 0, boostT: 0, driftT: 0, resets: 0, hits: 0, climb: 0, steerV: 0, pitch: 0, roll: 0, lastResetTick: -999, bestIdx: 0, lastGain: 0, cpFails: 0, lastFailCp: -1, stuck: false, maxSpeed: 0, onSurf: 0, wallHit: 0, landed: 0, boostEvt: 0,
      rail: false, mag: -1, ux: 0, uz: 0, wasSolid: true, spin: 0, lane: -1, laneF: -1, draft: 0, draftT: 0, drTier: 0, batt: 0, boostLv: 1, onVerge: false, ringEvt: 0, cut: -1, bank: 0, down: 0, ln: 0, wl: 0, tk: 0, whp: 0, wob: 0,
      opts: opts || {},
    };
    r.y = sampleAt(tr, r.idx).y; if (tr.chemin) settle(r); if (tr.piste) place(r, r.idx, slot); return r;
  }
  // place sur la ligne de départ, de la gauche vers la droite de la route, pour n pilotes
  function gridSlot(tr, i, n) {
    if (n <= 1) return 0; const half = tr.w[tr.start.idx] - 1.5; const sp = Math.min(2.8, (2 * half) / (n - 1)); return (i - (n - 1) / 2) * sp;
  }
  // choc venu d'un autre pilote, appliqué avant le pas suivant. Enregistré dans la course pour que le serveur puisse la rejouer
  // dspin est une vitesse de rotation ajoutée, en rad/s, qui s'éteint toute seule. Un choc de côté ou à l'arrière fait déraper et tourner la voiture
  function nudge(r, dx, dz, dvx, dvz, dspin) { if (r.rail) return; if (r.car.bike && Math.hypot(dvx, dvz) > 9.5) dropRider(r); if (r.car.bike) dspin = (dspin || 0) * 0.3; r.x += dx; r.z += dz; r.vx += dvx; r.vz += dvz; if (Math.hypot(dvx, dvz) > 5) { r.boostT = 0; r.driftT = 0; } if (dspin) r.spin = Math.max(-9, Math.min(9, (r.spin || 0) + dspin)); }

  // ---------- ce qui est propre aux deux motos ----------
  // chute. Le pilote est éjecté, la moto glisse, puis il remonte dessus au même endroit
  function dropRider(r) { if (r.down > 0 || r.tick < (r.upT || 0)) return; r.down = 66; r.downEvt = r.tick; r.boostT = 0; r.driftT = 0; r.drTier = 0; r.drD = 0; r.hits++; }
  function downStep(r, inp) {
    r.down--; if (!r.air) { const k = 0.955; r.vx *= k; r.vz *= k; if (r.ny !== undefined) r.vy *= k; } if (r.down === 0) { r.upT = r.tick + 45; r.ln = 0; r.wl = 0; r.whp = 0; } return { steer: 0, thr: 0, brk: 0, rst: inp.rst };
  }
  // inclinaison. Elle suit le volant avec du retard, plus lentement quand on roule vite, et passer d'un côté à l'autre prend du temps. Le frein redresse la moto
  function leanStep(r, inp, v) {
    const c = r.car, bk = inp.brk && v > 9 ? 1 : 0; const slow = Math.min(1, v / 7); let want = r.steerV * c.LM * (bk ? 0.62 : 1) * (1 - 0.5 * Math.min(1, Math.max(0, r.wl || 0) / 0.3)); if (r.down > 0) want = 0;
    const rate = c.lr * (1 - 0.34 * Math.min(1, v / 55)); let d = (want - (r.ln || 0)) * (Math.abs(want) < Math.abs(r.ln || 0) || want * (r.ln || 0) < 0 ? 20 : 13); if (d > rate) d = rate; else if (d < -rate) d = -rate; r.ln = (r.ln || 0) + d * DT; r.lnV = d; void slow; return r.ln / c.LM;
  }
  // roue avant en l'air à la grosse accélération, roue arrière en l'air au gros freinage. Couché sur le réservoir quand on file droit
  function wheelStep(r, inp, v, on) {
    const a = Math.abs(r.ln || 0); let t = 0; if (on && r.down <= 0) { if (inp.thr && a < 0.42) { const p = Math.max(0, 1 - v / 27); t = 0.34 * p * p * (v > 1.5 ? 1 : 0) + (r.boostT > 0 && v < 46 ? 0.17 : 0); } else if (inp.brk && v > 13 && a < 0.3) t = -0.15 * Math.min(1, (v - 13) / 12); }
    r.wl = (r.wl || 0) + (t - (r.wl || 0)) * Math.min(1, DT * (t === 0 ? 7 : 4.2)); const tk = inp.thr && !inp.brk && Math.abs(r.steerV) < 0.2 && a < 0.16 && v > 26 ? 1 : 0; r.tk = (r.tk || 0) + (tk - (r.tk || 0)) * Math.min(1, DT * (tk ? 1.9 : 5));
  }

  // choc entre deux voitures faites chacune de deux cercles. r est ma voiture, o l'autre {x,z,h,y,vx,vz}. Renvoie le décalage et l'impulsion à appliquer à r, ou null.
  // La même formule sert au client pour lui même et au serveur pour les pilotes automatiques, donc les deux voitures réagissent de la même façon
  function contactVs(r, o, share, canBump) {
    const R = 1.12, off = 1.05; if (Math.abs(o.y - r.y) > 1.6) return null; let best = null; const R2 = ((r.car && r.car.ct) || R) + ((o.car && CARS[o.car] && CARS[o.car].ct) || R);
    for (let a = -1; a <= 1; a += 2) for (let b = -1; b <= 1; b += 2) {
      const ax = r.x + Math.sin(r.hd) * off * a, az = r.z + Math.cos(r.hd) * off * a, bx = o.x + Math.sin(o.h) * off * b, bz = o.z + Math.cos(o.h) * off * b;
      const dx = ax - bx, dz = az - bz, d = Math.hypot(dx, dz), pen = R2 - d;
      if (pen > 0 && (!best || pen > best.pen)) best = { pen, nx: d > 1e-4 ? dx / d : 1, nz: d > 1e-4 ? dz / d : 0, cx: (ax + bx) / 2, cz: (az + bz) / 2 };
    }
    if (!best) return null;
    // choc avec masses. share est la part de l'impulsion reçue par ma voiture, plus l'autre est lourde plus je reçois. Restitution faible, donc pas de rebond disproportionné
    const mr = (r.car && r.car.mass) || 1, mo = (o.car && CARS[o.car] && CARS[o.car].mass) || 1; share = mo / (mr + mo);
    const push = Math.min(0.7, best.pen * 0.9) * share * 1.25; const vn = (r.vx - o.vx) * best.nx + (r.vz - o.vz) * best.nz; let dvx = 0, dvz = 0, ds = 0;
    if (vn < -0.2 && canBump) {
      const e = 0.28; const j = Math.min(18, -(1 + e) * vn * share); dvx = best.nx * j; dvz = best.nz * j;
      const lx = best.cx - r.x, lz = best.cz - r.z; ds = Math.max(-5, Math.min(5, (lz * dvx - lx * dvz) * 0.26));
    }
    return { dx: best.nx * push, dz: best.nz * push, dvx, dvz, ds, vn, bump: dvx !== 0 || dvz !== 0 };
  }

  function resetToCheckpoint(r) {
    const tr = r.tr;
    // en sortie de piste avec le retour au départ, tout est à refaire depuis la ligne
    if (r.out && r.opts && r.opts.leave === "zero") { r.cp = 0; r.cpIdx = tr.start.idx; r.cpHd = tr.start.h; }
    r.out = false; const s = sampleAt(tr, r.cpIdx);
    r.x = s.x; r.z = s.z; r.y = s.y; r.hd = s.h; r.vx = 0; r.vz = 0; r.vy = 0; r.air = false; r.idx = r.cpIdx; r.prevIdx = r.cpIdx; r.boostT = 0; r.driftT = 0; r.climb = 0; r.resets++; if (r.lastFailCp === r.cpIdx) r.cpFails++; else { r.lastFailCp = r.cpIdx; r.cpFails = 1; } r.lastResetTick = r.tick; r.rail = false; r.mag = -1; r.wasSolid = true; r.pitch = 0; r.lane = -1; r.laneF = -1; r.drTier = 0; r.batt = 0; r.boostLv = 1; r.cut = -1; r.drD = 0; r.drH = 0; r.down = 0; r.ln = 0; r.wl = 0; r.tk = 0; r.whp = 0; r.wob = 0; if (tr.chemin) settle(r); if (tr.piste) place(r, r.cpIdx, 0);
  }

  const STUCK_FAILS = 5, STUCK_TICKS = 50 * 60; // cinq retours au même point de contrôle, ou cinquante secondes sans avancer
  const SNAP = 0.05; // débattement de suspension, la voiture reste collée au sol sur les cassures de pente légères
  const OBS_CAR = 1.1; // rayon d'une voiture pour les obstacles
  const STEP = Track.STEP;
  const airGOf = (tr) => tr.airG || tr.gravity * Track.AIRK;
  // entrée dans une zone sans gravité. L'état de la voiture passe dans le repère déroulé de la route
  // px = moins le décalage latéral, pz = distance parcourue. Le cap hd devient le cap relatif à la route
  function enterMag(r) {
    const tr = r.tr; const L = tr.mags;
    for (let k = 0; k < L.length; k++) {
      const mg = L[k]; let dir = 0;
      if (r.prevIdx < mg.a && r.idx >= mg.a) dir = 1; else if (r.prevIdx > mg.b && r.idx <= mg.b) dir = -1; if (!dir) continue;
      const ps = sampleAt(tr, r.idx); const rrx = -Math.cos(ps.h), rrz = Math.sin(ps.h); let u = (r.x - ps.x) * rrx + (r.z - ps.z) * rrz; const lim = mg.w || (ps.w - HALF_W); u = Math.max(-lim, Math.min(lim, u));
      const tx = Math.sin(ps.h), tz = Math.cos(ps.h); const va = r.vx * tx + r.vz * tz, vr = r.vx * rrx + r.vz * rrz;
      r.rail = true; r.mag = k; r.ux = -u; r.uz = r.idx * STEP; r.vx = -vr; r.vz = va; r.hd = wrap(r.hd - ps.h); r.air = false; r.climb = 0; r.vy = 0; r.wasSolid = true;
      railPose(r); return true;
    }
    return false;
  }
  function railPose(r) {
    const tr = r.tr, mg = tr.mags[r.mag]; const fr = Track.frameAt(tr, mg, r.idx); const u = -r.ux;
    r.x = fr.px + fr.rx * u; r.y = fr.py + fr.ry * u; r.z = fr.pz + fr.rz * u; r.pitch = 0;
  }
  function leaveMag(r) {
    const tr = r.tr; const ps = sampleAt(tr, r.idx); const rrx = -Math.cos(ps.h), rrz = Math.sin(ps.h); const tx = Math.sin(ps.h), tz = Math.cos(ps.h);
    const va = r.vz, vr = -r.vx; const u = -r.ux;
    r.vx = va * tx + vr * rrx; r.vz = va * tz + vr * rrz; r.hd = ps.h + r.hd; r.x = ps.x + rrx * u; r.z = ps.z + rrz * u; r.y = ps.y;
    r.rail = false; r.mag = -1; r.air = false; r.climb = 0; r.vy = 0; r.prevIdx = r.idx; r.pitch = Math.atan(ps.slope); r.wasSolid = true;
  }
  // progression sur le circuit, commune au sol et aux zones sans gravité
  function progress(r) {
    const tr = r.tr;
    for (let nextCp = tr.cps[r.cp]; nextCp !== undefined && r.prevIdx < nextCp && r.idx >= nextCp; nextCp = tr.cps[r.cp]) { r.cp++; r.cpIdx = nextCp; r.cpHd = sampleAt(tr, nextCp).h; r.cpEvt = r.tick; }
    const F = tr.fin || tr.n - 3;
    if (r.cp >= tr.cps.length && r.prevIdx < F && r.idx >= F) {
      const frac = (F - r.prevIdx) / Math.max(1e-6, r.idx - r.prevIdx); r.finished = true; r.finishTime = (r.tick - 1 + Math.min(1, Math.max(0, frac))) * DT;
    }
  }
  // choc contre un obstacle fixe. Un cercle pour chaque obstacle
  function collideObs(r, tr) {
    const bk = Track.obsBuckets(tr); const car = r.car; const b0 = Math.floor(r.idx / 6);
    for (let b = b0 - 1; b <= b0 + 1; b++) {
      const l = bk.get(b); if (!l) continue;
      for (let q = 0; q < l.length; q++) {
        const o = l[q]; if (r.air && r.y > o.y + o.h) continue;
        const dx = r.x - o.x, dz = r.z - o.z, R = o.r + (car.ob || OBS_CAR), d2 = dx * dx + dz * dz; if (d2 >= R * R) continue;
        const d = Math.sqrt(d2) || 1e-4, nx = dx / d, nz = dz / d; r.x = o.x + nx * R; r.z = o.z + nz * R;
        const vn = r.vx * nx + r.vz * nz; if (o.soft < 0.3 && vn < -5) { r.vx *= 0.97; r.vz *= 0.97; o.hitT = r.tick; r.x -= nx * (R - d); r.z -= nz * (R - d); continue; } // un piquet pourri casse
        if (vn < 0) { const rest = 0.2 + car.bounce; r.vx -= (1 + rest) * vn * nx; r.vz -= (1 + rest) * vn * nz; const hit = -vn; const ck = r.tr.crashK || 1; const keep = 1 - Math.min(0.65, hit * 0.04 * ck * car.wall) * (o.soft == null ? 1 : o.soft); r.vx *= keep; r.vz *= keep; r.hits++; if (hit > r.wallHit) r.wallHit = hit; if (car.bike && hit * (o.soft == null ? 1 : o.soft) > 17) dropRider(r); }
      }
    }
  }

  // commande = { steer -1..1 (positif = droite), thr 0|1, brk 0|1, rst 0|1 }
  // dans une zone sans gravité (rail), la voiture roule dans le repère déroulé de la route avec la même dynamique qu'au sol
  function stepRail(r, inp) {
    const tr = r.tr, car = r.car, mg = tr.mags[r.mag];
    const fx = Math.sin(r.hd), fz = Math.cos(r.hd), rx = -Math.cos(r.hd), rz = Math.sin(r.hd);
    let vf = r.vx * fx + r.vz * fz, vl = r.vx * rx + r.vz * rz; let vmax = car.vmax, accMul = 1;
    r.steerV += (inp.steer - r.steerV) * Math.min(1, DT * 14); const st = r.steerV;
    const sgnV = vf >= 0 ? 1 : -1; const sf = Math.min(1, Math.abs(vf) / 6); const fall = 1 / (1 + Math.pow(Math.abs(vf) / (car.vmax * (car.cv || 0.68)), 1.6) * 0.85);
    r.hd += -st * car.turn * sf * fall * sgnV * DT;
    if (r.boostT > 0) { const bl = (car.boostK || 1) * (r.boostLv || 1); vmax = Math.min(VCAP, vmax * (1 + 0.3 * bl)); accMul += 1.1 * bl; r.boostT--; if (r.boostT <= 0) r.boostLv = 1; }
    if (inp.thr) { const k = 1 - Math.pow(Math.max(0, vf) / vmax, car.accPow || 2); vf += car.acc * accMul * Math.max(0, k) * DT; if (vf > vmax) vf -= (vf - vmax) * Math.min(1, DT * 2); }
    if (inp.brk) { if (vf > 0.4) vf = Math.max(0, vf - car.brake * DT); else vf = Math.max(-12, vf - car.acc * 0.55 * DT); }
    if (!inp.thr && !inp.brk) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 2.6 * DT);
    if (!inp.thr && vf > vmax) vf -= (vf - vmax) * Math.min(1, DT * 1.5);
    const k2 = Math.exp(-car.grip * DT); const loss = Math.abs(vl) * (1 - k2); vl *= k2; vf -= Math.sign(vf) * loss * 0.12;
    if (Math.abs(vl) > 0.22 * Math.max(8, Math.abs(vf)) && Math.abs(vf) > 17) { r.driftT++; r.drTier = driftTier(r.driftT); }
    else { if (r.drTier > 0) giveBoost(r, Math.round(DRIFT_TIERS[r.drTier - 1].boost * 0.8 * car.drift)); r.driftT = 0; r.drTier = 0; }
    r.vx = fx * vf + rx * vl; r.vz = fz * vf + rz * vl;
    { const nfx = Math.sin(r.hd), nfz = Math.cos(r.hd); const vf2 = r.vx * nfx + r.vz * nfz, vl2 = r.vx * -Math.cos(r.hd) + r.vz * Math.sin(r.hd); r.vx = nfx * vf2 + -Math.cos(r.hd) * vl2; r.vz = nfz * vf2 + Math.sin(r.hd) * vl2; }
    r.ux += r.vx * DT; r.uz += r.vz * DT; r.prevIdx = r.idx; r.idx = r.uz / STEP;
    // murs latéraux. Dans le repère déroulé la droite de la route est -x
    const i0 = Math.max(0, Math.min(tr.n - 2, Math.floor(r.idx))); const wv = tr.w[i0] + (tr.w[i0 + 1] - tr.w[i0]) * (r.idx - i0); const lim = wv - HALF_W;
    r.wallHit = 0; let u = -r.ux;
    if (Math.abs(u) > lim) {
      const sg = u > 0 ? 1 : -1; r.ux = -sg * lim; const vn = -r.vx;
      if (vn * sg > 0) { const rest = 0.22 + car.bounce; const hit = Math.abs(vn); r.vx += (1 + rest) * vn; const keep = 1 - Math.min(0.5, hit * 0.026 * (r.tr.crashK || 1) * car.wall); r.vx *= keep; r.vz *= keep; r.hits++; r.wallHit = hit; }
      r.hd += wrap(0 - r.hd) * 0.05; r.vx *= 0.995; r.vz *= 0.995;
    }
    r.onSurf = 0; r.air = false; r.landed = 0;
    const spd = Math.hypot(r.vx, r.vz); if (spd > r.maxSpeed) r.maxSpeed = spd;
    if (r.idx >= mg.b) { leaveMag(r); progress(r); return; }
    if (r.idx <= mg.a && r.vz < 0) { leaveMag(r); progress(r); return; }
    railPose(r); progress(r);
  }

  // éléments à faible nombre, parcourus à chaque pas
  function crossRings(r, tr, u) {
    const L = tr.rings; if (!L || !L.length || r.rail) return;
    for (let q = 0; q < L.length; q++) { const g = L[q]; if (r.prevIdx < g.i && r.idx >= g.i) { const d = Math.hypot(u - g.u, r.y + 0.7 - g.y); if (d < g.r) { giveBoost(r, 105, 1.25); r.ringEvt = r.tick; } } }
  }
  function onPad(tr, idx, u) { const L = tr.pads; if (!L || !L.length) return 0; for (let q = 0; q < L.length; q++) { const p = L[q]; if (idx >= p.a && idx <= p.b + 1 && u >= p.u0 && u <= p.u1) return p.k; } return 0; }

  // vol d'un raccourci. La voiture a quitté la route au tremplin et file tout droit au dessus du détour, elle se pose sur la route d'en face
  function stepCut(r, inp) {
    const tr = r.tr, car = r.car, c = tr.cuts[r.cut]; const gAir = airGOf(tr) * (car.glide || 1);
    r.steerV += (inp.steer - r.steerV) * Math.min(1, DT * 14); const fx0 = Math.sin(r.hd), fz0 = Math.cos(r.hd); const vf = r.vx * fx0 + r.vz * fz0;
    const fall = 1 / (1 + Math.pow(Math.abs(vf) / (car.vmax * (car.cv || 0.68)), 1.6) * 0.85); r.hd += -r.steerV * car.turn * Math.min(1, Math.abs(vf) / 6) * fall * (car.airCtl || 0.35) * DT;
    if (car.airSteer) { const nfx = Math.sin(r.hd), nfz = Math.cos(r.hd); const sp0 = Math.hypot(r.vx, r.vz); const k2 = car.airSteer * 0.1; let nx = r.vx + (nfx * sp0 - r.vx) * k2, nz = r.vz + (nfz * sp0 - r.vz) * k2; const sp1 = Math.hypot(nx, nz) || 1; r.vx = nx / sp1 * sp0; r.vz = nz / sp1 * sp0; }
    if (r.boostT > 0) { r.boostT--; if (r.boostT <= 0) r.boostLv = 1; }
    r.x += r.vx * DT; r.z += r.vz * DT; r.vy -= gAir * DT; r.y += r.vy * DT; r.prevIdx = r.idx; r.wallHit = 0; r.landed = 0; r.onSurf = 0;
    const fx = Math.sin(c.h), fz = Math.cos(c.h); const d = (r.x - c.ax) * fx + (r.z - c.az) * fz;
    let est = d < c.D ? c.lip + (c.land - c.lip) * Math.max(0, d) / c.D : c.land + (d - c.D) / STEP; est = Math.min(tr.n - 2, Math.max(r.prevIdx, est));
    if (d > c.D - 10) {
      const pj = project(tr, r.x, r.z, Math.min(tr.n - 2, c.land + Math.max(0, (d - c.D) / STEP)), 8, 12);
      if (pj.idx >= c.land - 5) {
        const ps = sampleAt(tr, pj.idx); const u = (r.x - ps.x) * -Math.cos(ps.h) + (r.z - ps.z) * Math.sin(ps.h); est = Math.max(r.prevIdx, pj.idx);
        if (Math.abs(u) <= ps.w - 0.3 && ps.solid) { const gy = ps.y + u * Track.bankAt(tr, pj.idx);
          if (r.y <= gy) { const impact = -r.vy; r.y = gy; r.air = false; r.cut = -1; r.climb = 0; r.landed = impact; r.idx = est; r.wasSolid = true;
            const sf2 = 1 - Math.min(0.3, Math.max(0, impact - 2.5) * 0.026 * (tr.crashK || 1) * (car.soft == null ? 1 : car.soft)); r.vx *= sf2; r.vz *= sf2; progress(r); return; } }
      }
    }
    r.idx = est;
    // trop court ou à côté, la voiture tombe dans le détour et revient au point de contrôle
    if (r.y < Math.min(tr.y[c.land], tr.y[c.lip]) - 3.5 || r.y < tr.groundY + 0.4) { resetToCheckpoint(r); return; }
    { const hs = Math.max(1e-6, Math.hypot(r.vx, r.vz)); r.pitch += (Math.atan2(r.vy, Math.max(hs, 4)) - r.pitch) * 0.12; }
    const spd = Math.hypot(r.vx, r.vz); if (spd > r.maxSpeed) r.maxSpeed = spd;
    progress(r);
  }

  // ---------- LE RALLYE, une vraie suspension ----------
  // La caisse est portée par quatre roues. Chaque roue suit le sol sous elle, un ressort et un amortisseur la relient à la caisse.
  // La caisse monte, descend, tangue et penche toute seule. L'adhérence dépend du poids sur les roues. Une voiture qui décolle ne tourne plus et n'accélère plus
  const WX0 = 0.86, WZ = 1.38, IP = 1.55, IR = 0.62, HCG = 0.42; // demi voie, demi empattement, inerties en tangage et en roulis, hauteur du centre de gravité
  const WH = [[-1, 1], [1, 1], [-1, -1], [1, -1]];
  const _gw = [0, 0, 0, 0]; const WXB = 0.14; // une moto a ses deux roues l'une derrière l'autre
  // hauteur du sol sous chaque roue. fx fz l'avant de la voiture, rx rz sa droite
  function wheelsGround(r, ps, u, out) {
    const tr = r.tr; const fx = Math.sin(r.hd), fz = Math.cos(r.hd), rx = -Math.cos(r.hd), rz = Math.sin(r.hd); const tx = Math.sin(ps.h), tz = Math.cos(ps.h), nx = -Math.cos(ps.h), nz = Math.sin(ps.h);
    const WX = r.car.bike ? WXB : WX0; for (let k = 0; k < 4; k++) { const ox = rx * WX * WH[k][0] + fx * WZ * WH[k][1], oz = rz * WX * WH[k][0] + fz * WZ * WH[k][1]; out[k] = Chemin.ground(tr, r.idx + (ox * tx + oz * tz) / STEP, u + ox * nx + oz * nz, r.x + ox, r.z + oz, r.y); }
    return out;
  }
  // pose la voiture au repos sur ses roues
  function settle(r) {
    const ps = sampleAt(r.tr, r.idx); const u = (r.x - ps.x) * -Math.cos(ps.h) + (r.z - ps.z) * Math.sin(ps.h); const g = wheelsGround(r, ps, u, [0, 0, 0, 0]);
    r.y = (g[0] + g[1] + g[2] + g[3]) / 4; r.pitch = (g[0] + g[1] - g[2] - g[3]) / (4 * WZ); r.roll = r.car.bike ? 0 : (g[1] + g[3] - g[0] - g[2]) / (4 * WX0); r.vy = 0; r.wp = 0; r.wr = 0; r.gw = g.slice(); r.load = 1; r.comp = [0, 0, 0, 0]; r.airT = 0; r.ax = 0; r.ay = 0; r.air = false; r.shakeK = 0; r.dirt = r.dirt || 0;
  }
  // hauteur à montrer. Quand les ressorts s'écrasent la caisse descend, mais les roues restent sur le sol
  function visY(r) { const g = r.gw ? (r.gw[0] + r.gw[1] + r.gw[2] + r.gw[3]) / 4 : r.y; const d = r.y - g; return d < 0 ? g + d * 0.35 : r.y; }
  function at1b(tr, b, idx) { const B = tr.brs[b]; return Chemin.at1(B.u, idx - B.a); }
  function stepRally(r, inp) {
    const tr = r.tr, car = r.car, g = tr.gravity, SU = car.sus || CARS.terrier.sus; const bike = !!car.bike, WX = bike ? WXB : WX0;
    const fx = Math.sin(r.hd), fz = Math.cos(r.hd), rx = -Math.cos(r.hd), rz = Math.sin(r.hd);
    let vf = r.vx * fx + r.vz * fz, vl = r.vx * rx + r.vz * rz; const sp = sampleAt(tr, r.idx); const u0 = (r.x - sp.x) * -Math.cos(sp.h) + (r.z - sp.z) * Math.sin(sp.h);
    const cg = Chemin.groundState(tr, r.idx, u0, r.x, r.z, r.air); r.onVerge = !r.air && cg.verge; const ph = cg.ph;
    let surf = r.air ? S.ASPHALT : cg.br ? cg.br.surf : sp.surf; if (r.onVerge && !r.onDeck) surf = S.VERGE; else if (r.onDeck) surf = S.DIRT; else if (cg.pud) surf = cg.pud === 1 ? S.WATER : S.MUD; r.onSurf = surf;
    // le sol. Il joue surtout sur l'adhérence, on roule vite partout
    const D = car.dirt; let gripMul = 1, vmax = car.vmax, accMul = 1, drag = 0.06;
    if (surf === S.DIRT) { gripMul = 0.62 + 0.36 * D; drag = 0.08; }
    else if (surf === S.GRAVEL) { gripMul = 0.56 + 0.36 * D; vmax *= 0.99; drag = 0.08; }
    else if (surf === S.MUD) { gripMul = 0.3 + 0.42 * D; vmax *= 0.8 + 0.12 * D; accMul = 0.62 + 0.3 * D; drag = 0.62 - 0.25 * D; }
    else if (surf === S.WATER) { gripMul = 0.42 + 0.3 * D; vmax *= 0.84; accMul = 0.85; drag = 0.85; }
    else if (surf === S.SNOW) { gripMul = 0.4 + 0.34 * D; vmax *= 0.97; accMul = 0.8 + 0.15 * D; drag = 0.11; }
    else if (surf === S.ICE) { gripMul = 0.12 + car.ice * 0.45; accMul = 0.6; drag = 0.03; }
    else if (surf === S.VERGE) { const t = Math.min(1, Math.max(0, cg.d - 30) / 28); const e = Math.min(1, cg.d / 4); gripMul = (0.5 + 0.36 * D) * (1 - 0.06 * e) * (1 - 0.3 * t); vmax *= (0.96 - 0.09 * e) * (1 - 0.8 * t); accMul = (0.95 - 0.08 * e) * (1 - 0.6 * t); drag = 0.13 + 0.1 * e + 1.7 * t; }
    if (r.draft > 0.01) { vmax *= 1 + 0.15 * r.draft; accMul += 0.85 * r.draft; }
    // le poids sur les roues. Au creux d'une bosse les pneus mordent, au sommet ils n'ont plus rien
    const lf = Math.max(0, Math.min(1.45, r.load)), hold = r.air ? 0 : lf;
    r.steerV += (inp.steer - r.steerV) * Math.min(1, DT * 13); const st = bike && !r.air ? leanStep(r, inp, Math.abs(vf)) : r.steerV; if (bike) { wheelStep(r, inp, Math.abs(vf), !r.air); if (r.wob > 0) { r.wob--; r.hd += Math.sin(r.wob * 0.55) * 0.012 * Math.min(1, r.wob / 20); } }
    const sgnV = vf >= 0 ? 1 : -1, sf = Math.min(1, Math.abs(vf) / 6), fall = 1 / (1 + Math.pow(Math.abs(vf) / (car.vmax * (car.cv || 0.68)), 1.6) * 0.85);
    let yaw = -st * car.turn * sf * fall * sgnV * (r.air ? 0.16 : 0.3 + 0.7 * Math.min(1, hold));
    const gl = !r.air && inp.brk && Math.abs(st) > TECH.gSteer && vf > 14 && surf !== S.ICE; r.gliss = gl; r.scrub = 0;
    if (!r.air && vf > 3) { const beta = Math.atan2(vl, vf), bm = gl ? 0.95 : 0.5; if (yaw * beta > 0 && Math.abs(beta) > bm) yaw *= Math.max(0, 1 - (Math.abs(beta) - bm) / TECH.bFade); }
    if (gl) yaw *= 1.12;
    r.hd += yaw * DT; if (r.spin) { r.hd += r.spin * DT; r.spin *= 0.9; if (Math.abs(r.spin) < 0.03) r.spin = 0; }
    if (r.boostT > 0) { const bk = (car.boostK || 1) * (r.boostLv || 1); vmax = Math.min(VCAP, vmax * (1 + 0.16 * bk)); accMul += 0.7 * bk; r.boostT--; if (r.boostT <= 0) r.boostLv = 1; }
    const vf0 = vf, vl0 = vl;
    if (hold > 0.02) {
      const tm = Math.min(1.15, hold);
      if (inp.thr) { const k = 1 - Math.pow(Math.max(0, vf) / vmax, car.accPow || 2); vf += car.acc * accMul * Math.max(0, k) * tm * DT; if (vf > vmax) vf -= (vf - vmax) * Math.min(1, DT * 2); }
      if (inp.brk) { const bg = 0.45 + 0.55 * Math.min(1, gripMul); if (vf > 0.4) vf = Math.max(0, vf - car.brake * bg * (gl ? TECH.gBrake : 1) * tm * DT); else vf = Math.max(-12, vf - car.acc * 0.55 * DT); }
      if (!inp.thr && !inp.brk) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 2.6 * DT); if (!inp.thr && vf > vmax) vf -= (vf - vmax) * Math.min(1, DT * 1.5);
      vf -= vf * drag * DT;
      // la pente tire la voiture, de face comme de côté
      const sl = Math.max(-0.7, Math.min(0.7, r.pitch)), sr = Math.max(-0.8, Math.min(0.8, r.roll)); vf -= g * sl * 0.8 * (car.hill || 1) * DT; vl -= g * sr * 0.5 * DT;
      // ce qu'un sol cassé vole comme vitesse, selon le travail des amortisseurs
      if (vf > 6) vf -= Math.min(vf * 0.03, (r.diss || 0) * (SU.rough || 1) * 0.9 / Math.max(10, vf) * DT);
      const grip = car.grip * gripMul * (gl ? 0.62 : 1) * (bike && inp.thr && Math.abs(st) > 0.5 ? 0.72 : 1), lin = grip * Math.abs(vl), cap = car.aLat * capMul(gripMul) * hold * (gl ? TECH.gCap : 1);
      const dvl = Math.min(Math.abs(vl), Math.min(lin, cap) * DT); vl -= Math.sign(vl) * dvl; if (lin <= cap) vf -= Math.sign(vf) * dvl * 0.12;
      if (lin > cap) { r.scrub = Math.min(1.5, (lin - cap) / Math.max(4, cap)); vf -= Math.sign(vf) * cap * Math.min(1, Math.abs(vl) / Math.max(12, Math.abs(vf))) * TECH.slipDrag * (gl ? TECH.gSlip : 1) * DT; }
      if ((gl || Math.abs(vl) > 0.2 * Math.max(8, Math.abs(vf))) && Math.abs(vf) > 15 && surf !== S.ICE && surf !== S.VERGE) { r.driftT++; r.drTier = driftTier(r.driftT); }
      else { if (r.drTier > 0) giveBoost(r, Math.min(BOOST_MAX, Math.round(DRIFT_TIERS[r.drTier - 1].boost * 0.8 * car.drift))); r.driftT = 0; r.drTier = 0; }
    }
    r.ax += ((vf - vf0) / DT - r.ax) * 0.25; r.ay += ((vl - vl0) / DT - r.ay) * 0.25;
    r.vx = fx * vf + rx * vl; r.vz = fz * vf + rz * vl;
    { const nfx = Math.sin(r.hd), nfz = Math.cos(r.hd), nrx = -Math.cos(r.hd), nrz = Math.sin(r.hd); const a = r.vx * nfx + r.vz * nfz, b = r.vx * nrx + r.vz * nrz; if (!r.air) { r.vx = nfx * a + nrx * b; r.vz = nfz * a + nrz * b; } }
    r.x += r.vx * DT; r.z += r.vz * DT;
    const pj = project(tr, r.x, r.z, r.idx); r.prevIdx = r.idx; r.idx = pj.idx; let ps = sampleAt(tr, r.idx); const rrx = -Math.cos(ps.h), rrz = Math.sin(ps.h); let u = (r.x - ps.x) * rrx + (r.z - ps.z) * rrz; r.wallHit = 0;
    { const hl = Chemin.edgeAt(tr, r.idx) + tr.chemin.hard; if (u > hl || u < -hl) { const sg = u > 0 ? 1 : -1; const push = u - sg * hl; r.x -= rrx * push; r.z -= rrz * push; const vn = r.vx * rrx + r.vz * rrz; if (vn * sg > 0) { r.vx -= vn * rrx; r.vz -= vn * rrz; } u = sg * hl; } }
    if (tr.obs.length) { const x0 = r.x, z0 = r.z; collideObs(r, tr); if (r.x !== x0 || r.z !== z0) u = (r.x - ps.x) * rrx + (r.z - ps.z) * rrz; }
    // les pontons. Un garde-corps de chaque côté, sauf au dessus du trou
    const pn = Chemin.pontNear(tr, r.idx); r.onDeck = false; if (pn) { const d = Chemin.deckAt(tr, r.idx, u); if (d && !d.gap && r.y > d.y - 1.25) { r.onDeck = !r.air; const lm = d.hw - (car.hw ? 0.45 : 0.95), wd = d.hw - lm, rd = pn.br >= 0 && (at1b(tr, pn.br, r.idx) > 0) === (d.d < 0), out = rd && Math.abs(d.d) > d.hw, over = out ? d.hw + wd - Math.abs(d.d) : Math.abs(d.d) - lm; if (over > 0 && over < 1.35 && r.y < d.y + 1.5 && (d.d > 0 ? d.in1 : d.in0)) { const sg = (d.d > 0 ? 1 : -1) * (out ? -1 : 1); // out, on arrive de la route et le garde-corps repousse vers la route
      let ax = rrx, az = rrz; if (pn.br >= 0) { const B = tr.brs[pn.br], f = r.idx - B.a, du = (Chemin.at1(B.u, f + 0.5) - Chemin.at1(B.u, f - 0.5)) / STEP, tx = Math.sin(ps.h), tz = Math.cos(ps.h); ax = rrx - tx * du; az = rrz - tz * du; const l = Math.sqrt(ax * ax + az * az); ax /= l; az /= l; } r.x -= ax * over * sg; r.z -= az * over * sg; const vn = r.vx * ax + r.vz * az; if (vn * sg > 0) { const hit = vn * sg; r.vx -= 1.25 * vn * ax; r.vz -= 1.25 * vn * az; const kp = hit > 1.5 ? 1 - Math.min(0.3, hit * 0.018 * car.wall) : 1; r.vx *= kp; r.vz *= kp; r.hits++; r.wallHit = hit; } u = (r.x - ps.x) * rrx + (r.z - ps.z) * rrz; } } }
    // ---- la suspension, en deux demi pas ----
    const w2 = (2 * Math.PI * SU.f) * (2 * Math.PI * SU.f), cc = 2 * SU.z * 2 * Math.PI * SU.f, sag = g / w2; const G1 = wheelsGround(r, ps, u, _gw), G0 = r.gw; if (pn) for (let k = 0; k < 4; k++) { if (G1[k] < r.y - 1.8) G1[k] = r.y - 1.8 + Math.max(-0.4, r.vy * DT); if (Math.abs(G1[k] - G0[k]) > 0.35) G0[k] = G1[k]; } // au bord d'un trou, une roue dans le vide pend, elle ne fait pas basculer la voiture
    const h = DT / 2; let loadSum = 0, diss = 0, touch = 0, bot = 0;
    for (let q = 0; q < 2; q++) {
      let F = 0, MP = 0, MR = 0; const tt = (q + 1) / 2;
      for (let k = 0; k < 4; k++) {
        const sx = WH[k][0], sz = WH[k][1]; const gy = G0[k] + (G1[k] - G0[k]) * tt; const by = r.y + r.pitch * WZ * sz + r.roll * WX * sx, bv = r.vy + r.wp * WZ * sz + r.wr * WX * sx; const cp = sag + gy - by; if (cp <= 0) { r.comp[k] = 0; continue; }
        const gv = (G1[k] - G0[k]) / DT; const cv = Math.max(-9, Math.min(9, gv - bv)); touch++;
        let f = w2 * cp + (cv > 0 ? 0.75 : 1.25) * cc * cv; if (cp > SU.T) { const o = cp - SU.T; f += 1500 * o + (cv > 0 ? 14 * cv : 0); bot = Math.max(bot, cv > 0 ? cv : 0); } if (f < 0) f = 0; if (f > g * 9) f = g * 9;
        F += f / 4; MP += f / 4 * WZ * sz; MR += f / 4 * WX * sx; diss += cc * cv * cv / 8; r.comp[k] = cp;
      }
      // l'accélération et le virage déplacent le poids
      const on = touch ? 1 : 0; r.vy += (F - g) * h; r.wp += (MP + on * r.ax * HCG * 0.5) / IP * h; r.wr += (MR + on * r.ay * HCG * 0.42) / IR * h; if (!touch) { let tp = Math.max(-0.42, Math.min(0.3, r.vy / Math.max(14, Math.abs(vf)) * 0.7)); if (bike) tp = Math.max(-0.75, Math.min(0.75, tp + (inp.brk ? -0.42 : inp.thr ? 0.2 : -0.04))); r.wp += ((tp - r.pitch) * 9 - r.wp * 4.2) * h; r.wr += (-r.roll * 8 - r.wr * 4.5) * h; }
      r.y += r.vy * h; r.pitch += r.wp * h; r.roll += r.wr * h; loadSum += F / g / 2;
    }
    // la caisse reste à peu près parallèle au sol qu'elle touche, et un choc de suspension ne la lance jamais plus haut que le sol ne monte
    { const on = touch > 0, gp = on ? (G1[0] + G1[1] - G1[2] - G1[3]) / (4 * WZ) : 0, gr = on ? (G1[1] + G1[3] - G1[0] - G1[2]) / (4 * WX) : 0; const a0 = Math.max(-0.85, gp - 0.34), a1 = Math.min(0.85, gp + 0.34), b0 = Math.max(-0.8, gr - 0.3), b1 = Math.min(0.8, gr + 0.3);
      if (r.pitch < a0) { r.pitch += (a0 - r.pitch) * 0.5; if (r.wp < 0) r.wp = 0; } else if (r.pitch > a1) { r.pitch += (a1 - r.pitch) * 0.5; if (r.wp > 0) r.wp = 0; } if (r.roll < b0) { r.roll += (b0 - r.roll) * 0.5; if (r.wr < 0) r.wr = 0; } else if (r.roll > b1) { r.roll += (b1 - r.roll) * 0.5; if (r.wr > 0) r.wr = 0; }
      if (on) { const mv = Math.max((G1[0] + G1[1] - G0[0] - G0[1]) / 2, (G1[2] + G1[3] - G0[2] - G0[3]) / 2) / DT; const top = Math.max(1.5, mv * 0.92 + 1.3); if (r.vy > top) r.vy = top; } }
    // la caisse ne traverse jamais le sol
    { const mg = (G1[0] + G1[1] + G1[2] + G1[3]) / 4; if (r.y < mg - SU.T - 0.12) { r.y = mg - SU.T - 0.12; if (r.vy < 0) r.vy = Math.max(r.vy * 0.2, (mg - (G0[0] + G0[1] + G0[2] + G0[3]) / 4) / DT * 0.3); } }
    for (let k = 0; k < 4; k++) G0[k] = G1[k];
    if (bike) { r.roll = 0; r.wr = 0; // la moto tient debout toute seule, c'est l'inclinaison qui compte
      // en l'air la direction couche la moto sur le côté. Il faut l'avoir ramenée droite pour se poser
      if (r.air) { r.whp = (r.whp || 0) + (inp.steer * 0.85 - (r.whp || 0)) * Math.min(1, DT * 4.4); r.ln = (r.ln || 0) * 0.97; } else r.whp = (r.whp || 0) * 0.86;
      // un petit coup de frein juste avant la lèvre écrase la fourche, elle rend tout au décollage
      if (inp.brk) r.preT = r.tick; }
    r.load += (loadSum - r.load) * 0.55; r.diss = diss; r.shakeK = Math.min(1, diss / 260);
    const wasAirT = r.airT; if (!touch) { r.airT++; if (bike && r.airT === 1 && inp.thr && r.tick - (r.preT || -99) < 20 && Math.abs(vf) > 14 && r.vy > 1) { r.vy += 1.7; r.popEvt = r.tick; } } else r.airT = 0; const wasAir = r.air; r.air = r.airT > 3; r.landed = 0;
    if (touch && wasAirT > 7) { const imp = Math.max(0, bot * 1.1 + wasAirT * 0.05); r.landed = Math.max(3.2, imp); const ls = 1 - Math.min(0.2, Math.max(0, bot - 2.2) * 0.028 * (tr.crashK || 1) * (SU.rough || 1)); r.vx *= ls; r.vz *= ls; r.landEvt = r.tick; if (bike && wasAirT > 16) { const gp = (G0[0] + G0[1] - G0[2] - G0[3]) / (4 * WZ), bad = Math.abs(r.pitch - gp) + Math.max(0, Math.abs(r.whp || 0) - 0.3) * 1.2; if (bad > 0.95 && wasAirT > 26) dropRider(r); else if (bad > 0.5) { r.vx *= 0.88; r.vz *= 0.88; r.wob = 42; r.landQ = -1; } else if (bad < 0.17) { giveBoost(r, 26, 0.7); r.landQ = 1; } else r.landQ = 0; r.landQT = r.tick; } }
    else if (bot > 3.4 && touch) { const ls = 1 - Math.min(0.035, (bot - 3.4) * 0.006 * (SU.rough || 1)); r.vx *= ls; r.vz *= ls; r.bumpEvt = r.tick; r.bumpK = Math.min(1, bot / 9); }
    if (wasAir && !r.air) r.climb = 0; if (surf === S.MUD) r.dirt = Math.min(1, r.dirt + 0.004); else if (surf === S.WATER) r.dirt = Math.max(0, r.dirt - 0.02); else if (!r.air && surf !== S.SNOW) r.dirt = Math.min(1, r.dirt + 0.00012);
    // chute dans le vide
    if (pn && r.y < ps.y - 7.5) { resetToCheckpoint(r); return; } { const RV = tr.ravins; if (RV) for (let q = 0; q < RV.length; q++) if (RV[q].D > 6 && Math.abs(r.idx - RV[q].i) < 9 && r.y < ps.y - 9) { resetToCheckpoint(r); return; } }
    if (tr.chemin.vm && r.y < ps.y - 17) { resetToCheckpoint(r); return; } if (r.y < tr.groundY - 40) { resetToCheckpoint(r); return; }
    const spd = Math.hypot(r.vx, r.vz); if (spd > r.maxSpeed) r.maxSpeed = spd; progress(r);
  }

  function step(r, inp) {
    if (r.finished) return;
    const tr = r.tr, car = r.car, g = tr.gravity, gAir = airGOf(tr) * (car.glide || 1);
    r.tick++;
    // départ au feu vert. Il faut appuyer sur l'accélérateur au bon moment, pas avant. Appuyer dans les 9 premiers ticks donne un gros turbo, dans les 24 premiers un petit
    if (r.opts && r.opts.launch && r.lt !== 9) {
      const t = r.tick - 1, fix = r.opts.launchFix; const give = (at) => { r.lt = 9; if (at <= 9) { giveBoost(r, 80, 1.5); r.launchRes = 2; } else if (at <= 24) { giveBoost(r, 45, 1.2); r.launchRes = 1; } else r.launchRes = 0; r.launchEvt = r.tick; };
      if (fix != null && fix !== undefined) { if (t < fix) inp = { steer: inp.steer, thr: 0, brk: inp.brk, rst: inp.rst }; else give(fix); }
      else {
        if (t === 0) r.lt = inp.thr ? 2 : 0;
        if (r.lt === 2) { if (t < 50) inp = { steer: inp.steer, thr: 0, brk: inp.brk, rst: inp.rst }; else { r.lt = 9; r.launchRes = -1; r.launchEvt = r.tick; } }
        else if (r.lt === 0) { if (inp.thr) give(t); else inp = { steer: inp.steer, thr: 0, brk: inp.brk, rst: inp.rst }; }
      }
    }
    // blocage. Même point de contrôle raté plusieurs fois de suite, ou plus aucun terrain gagné depuis très longtemps. N'agit pas sur la physique
    if (r.idx > r.bestIdx + 2) { r.bestIdx = r.idx; r.lastGain = r.tick; }
    r.stuck = r.cpFails >= STUCK_FAILS || r.tick - r.lastGain > STUCK_TICKS;
    if (inp.rst && r.tick - r.lastResetTick > 30) { resetToCheckpoint(r); return; }
    if (r.draftT != null) r.draft += ((r.draftT || 0) * 0.25 - r.draft) * 0.05;
    if (r.rail && !tr.piste) { stepRail(r, inp); return; }
    if (r.car.bike) r.li = inp; if (r.down > 0) inp = downStep(r, inp);
    if (tr.piste) { stepPiste(r, inp); return; }
    if (r.cut >= 0) { stepCut(r, inp); return; }
    if (tr.chemin) { stepRally(r, inp); return; }
    const fx = Math.sin(r.hd), fz = Math.cos(r.hd), rx = -Math.cos(r.hd), rz = Math.sin(r.hd);
    let vf = r.vx * fx + r.vz * fz, vl = r.vx * rx + r.vz * rz;
    const sp = sampleAt(tr, r.idx);
    // position latérale avant le pas, pour connaître le sol sous les roues (bas-côté, voie d'embranchement)
    const u0 = (r.x - sp.x) * -Math.cos(sp.h) + (r.z - sp.z) * Math.sin(sp.h);
    const vwArr = tr.vw; const i0w = Math.max(0, Math.min(tr.n - 1, Math.round(r.idx))); const vw0 = vwArr ? vwArr[i0w] : 0;
    r.onVerge = !r.air && vw0 > 0.3 && Math.abs(u0) > sp.w - 0.25;
    // rallye, l'état du sol sous les roues (zone, distance au bord, flaque). Ne touche pas les circuits
    const cg = tr.chemin && !r.air ? Chemin.groundState(tr, r.idx, u0, r.x, r.z, r.air) : null; if (cg) r.onVerge = cg.verge;
    let surf = r.air ? S.ASPHALT : sp.surf;
    const fm = tr.forks && tr.forks.length ? Track.forkMap(tr)[Math.floor(Math.min(tr.n - 1, Math.max(0, r.idx)))] : -1;
    if (fm >= 0 && r.laneF === fm && r.lane >= 0 && !r.air) { const ln = tr.forks[fm].lanes[r.lane]; if (ln && ln.s && (sp.flags & Track.FLAG.FORK)) surf = ln.s; }
    if (r.onVerge) surf = S.VERGE; else if (cg && cg.pud) surf = cg.pud === 1 ? S.WATER : S.MUD;
    r.onSurf = surf;
    const ph = tr.chemin ? tr.zphys[tr.zn[Math.max(0, Math.min(tr.n - 1, Math.round(r.idx)))]] : (r.phys || (r.phys = (Track.BIOMES[tr.biome] && Track.BIOMES[tr.biome].phys) || {}));
    let gripMul = ph.grip || 1, vmax = car.vmax * (ph.vmax || 1), accMul = ph.accel || 1, drag = 0.0;
    if (surf === S.DIRT) { gripMul = car.dirt * (tr.rally ? (ph.grip || 1) : 1); vmax *= tr.rally ? 0.95 : 0.93; drag = 0.35; }
    else if (surf === S.WATER) { gripMul = 0.72 * (ph.grip || 1) * (0.7 + 0.3 * car.dirt); vmax *= 0.8; accMul *= 0.85; drag = 0.9; }
    else if (surf === S.ICE) { gripMul = car.ice; drag = 0.05; }
    else if (surf === S.SLOW) { gripMul = 0.9; vmax *= 0.62; accMul = 0.75; drag = 1.1; }
    else if (surf === S.VERGE) { gripMul = Math.min(1, car.dirt * 0.75); vmax *= ph.lava ? 0.55 : 0.8; accMul *= ph.lava ? 0.6 : 0.88; drag = ph.lava ? 1.4 : 0.6; }
    if (tr.chemin) {
      if (surf === S.GRAVEL) { gripMul = (1 - (1 - car.dirt) * 0.5) * (ph.grip || 1); vmax *= 0.97; drag = 0.25; }
      else if (surf === S.MUD) { gripMul = car.dirt * 0.85 * (ph.grip || 1); vmax *= 0.9; accMul *= 0.9; drag = 0.7; }
      else if (surf === S.SNOW) { gripMul = (0.6 + 0.4 * car.dirt) * (ph.grip || 1); vmax *= 0.96; accMul *= 0.96; drag = 0.3; }
      // bas-côté puis hors route. Plus on s'éloigne du bord, plus on ralentit, jusqu'à presque l'arrêt
      if (cg && (cg.verge || cg.d > 0)) {
        const vg = ph.verge || { v: 0.82, g: 0.75, d: 0.6 }; const t = Math.min(1, cg.d / 24); const tt = t * (0.55 + 0.45 * t);
        gripMul = Math.min(1, (0.55 + 0.45 * car.dirt)) * vg.g * (1 - 0.35 * tt); vmax = car.vmax * (ph.vmax || 1) * vg.v * (1 - 0.92 * tt); accMul = (ph.accel || 1) * 0.88 * (1 - 0.82 * tt); drag = vg.d + 1.8 * tt;
      }
    }
    // virage relevé. La route penchée tient la voiture, on tourne plus fort et on glisse moins
    const bk0 = !r.air && tr.bank ? Math.abs(Track.bankAt(tr, r.idx)) : 0; if (bk0 > 0.01) gripMul *= 1 + 1.5 * bk0;
    // aspiration, derrière une autre voiture en mode contact
    if (r.draft > 0.01) { vmax *= 1 + 0.15 * r.draft; accMul += 0.85 * r.draft; }
    // direction
    const target = inp.steer; r.steerV += (target - r.steerV) * Math.min(1, DT * 14); const st = r.steerV;
    // route mouillée, l'adhérence baisse quand on braque fort à bonne vitesse
    if (ph.wet && !r.air) gripMul *= 1 - ph.wet * Math.min(1, Math.abs(st) * 1.3) * Math.min(1, Math.abs(vf) / 25);
    const sgnV = vf >= 0 ? 1 : -1; const sf = Math.min(1, Math.abs(vf) / 6);
    const fall = 1 / (1 + Math.pow(Math.abs(vf) / (car.vmax * (car.cv || 0.68) * (1 + 1.25 * bk0)), 1.6) * 0.85);
    let yaw = -st * car.turn * sf * fall * sgnV; if (r.air) yaw *= car.airCtl || 0.35; if (r.boostT > 0 && car.boostTurn) yaw *= car.boostTurn;
    // glissade, frein touché en braquant à vitesse. La voiture accepte alors un grand angle de glisse
    const gl = !r.air && inp.brk && Math.abs(st) > TECH.gSteer && vf > TECH.gMinV && surf !== S.ICE && surf !== S.VERGE; r.gliss = gl;
    r.scrub = 0;
    // angle de glisse. Quand le nez est déjà trop de travers par rapport à la route suivie, braquer encore davantage ne tourne plus rien
    if (!r.air && vf > 3) { const beta = Math.atan2(vl, vf), bm = gl ? TECH.bGl : TECH.bMax; if (yaw * beta > 0 && Math.abs(beta) > bm) yaw *= Math.max(0, 1 - (Math.abs(beta) - bm) / TECH.bFade); }
    r.hd += yaw * DT;
    if (r.spin) { r.hd += r.spin * DT; r.spin *= 0.9; if (Math.abs(r.spin) < 0.03) r.spin = 0; }
    // accélération
    const boosted = r.boostT > 0; if (boosted) { const bk = (ph.boost || 1) * (car.boostK || 1) * (r.boostLv || 1); vmax = Math.min(VCAP, vmax * (1 + 0.3 * bk)); accMul += 1.1 * bk; r.boostT--; if (r.boostT <= 0) r.boostLv = 1; }
    if (ph.current && !r.air && !(sp.flags & Track.FLAG.TUNNEL)) { const cu = Track.currentAt(tr, r.idx); if (cu) vl += cu * DT * 6; }
    if (ph.wind && !r.air) { vl += ph.wind * Math.sin(r.tick * 0.021 + r.idx * 0.018) * Math.sin(r.tick * 0.0067 + 1.3) * DT * 6; }
    if (!r.air) {
      // batterie du Volt. Le freinage la remplit, elle pousse à la relance
      if (car.regen) { if (inp.brk && vf > 4) r.batt = Math.min(140, r.batt + 2.4); else if (inp.thr && r.batt > 0) { accMul += 1.0 * Math.min(1, r.batt / 40); vmax *= 1 + 0.06 * Math.min(1, r.batt / 40); r.batt = Math.max(0, r.batt - 1.5); } }
      if (inp.thr) { const k = 1 - Math.pow(Math.max(0, vf) / vmax, car.accPow || 2); vf += car.acc * accMul * Math.max(0, k) * DT; if (vf > vmax) vf -= (vf - vmax) * Math.min(1, DT * 2); }
      if (inp.brk) { if (vf > 0.4) vf = Math.max(0, vf - car.brake * (gl ? TECH.gBrake : 1) * DT); else vf = Math.max(-12, vf - car.acc * 0.55 * DT); }
      if (!inp.thr && !inp.brk) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 2.6 * DT);
      vf -= vf * drag * DT; vf -= g * sp.slope * 0.8 * (car.hill || 1) * DT;
      if (!inp.thr && vf > vmax) vf -= (vf - vmax) * Math.min(1, DT * 1.5);
      if (surf === S.VERGE && vf > vmax) vf -= (vf - vmax) * Math.min(1, DT * 2.2);
      // adhérence
      // la force des pneus ramène la voiture dans son axe, mais elle est limitée. Au delà de la limite la voiture glisse et perd de la vitesse
      const grip = car.grip * gripMul * (gl ? TECH.gGrip : 1); const lin = grip * Math.abs(vl), cap = car.aLat * capMul(gripMul) * (gl ? TECH.gCap : 1);
      const dvl = Math.min(Math.abs(vl), Math.min(lin, cap) * DT); vl -= Math.sign(vl) * dvl; if (lin <= cap) vf -= Math.sign(vf) * dvl * 0.12;
      if (lin > cap) { r.scrub = Math.min(1.5, (lin - cap) / cap); vf -= Math.sign(vf) * cap * Math.min(1, Math.abs(vl) / Math.max(12, Math.abs(vf))) * TECH.slipDrag * (gl ? TECH.gSlip : 1) * DT; }
      // dérapage maintenu, trois paliers de turbo à la sortie
      if ((gl || Math.abs(vl) > 0.17 * Math.max(8, Math.abs(vf))) && Math.abs(vf) > 17 && surf !== S.ICE && surf !== S.VERGE) { r.driftT++; r.drTier = driftTier(r.driftT); }
      else { if (r.drTier > 0) giveBoost(r, Math.min(BOOST_MAX, Math.round(DRIFT_TIERS[r.drTier - 1].boost * car.drift))); r.driftT = 0; r.drTier = 0; }
    }
    r.vx = fx * vf + rx * vl; r.vz = fz * vf + rz * vl;
    // la direction a pu tourner, on recalcule l'avant pour que la vitesse suive le cap.
    const nfx = Math.sin(r.hd), nfz = Math.cos(r.hd);
    { const vf2 = r.vx * nfx + r.vz * nfz, vl2 = r.vx * -Math.cos(r.hd) + r.vz * Math.sin(r.hd); const mix = r.air ? car.airSteer || 0 : 1;
      if (mix >= 1) { r.vx = nfx * vf2 + -Math.cos(r.hd) * vl2; r.vz = nfz * vf2 + Math.sin(r.hd) * vl2; }
      else if (mix > 0) { const ax = nfx * vf2 + -Math.cos(r.hd) * vl2 * 0.6, az = nfz * vf2 + Math.sin(r.hd) * vl2 * 0.6; const k2 = mix * 0.1; const sp0 = Math.hypot(r.vx, r.vz); let nx = r.vx + (ax - r.vx) * k2, nz = r.vz + (az - r.vz) * k2; const sp1 = Math.hypot(nx, nz) || 1; r.vx = nx / sp1 * sp0; r.vz = nz / sp1 * sp0; } }
    // virage relevé. La route penchée aide un peu à garder le cap, la voiture suit la courbe sans qu'on corrige sans cesse
    if (bk0 > 0.02 && !r.air && !r.spin) { const psb = sampleAt(tr, r.idx); const eh = wrap(psb.h - r.hd); if (Math.abs(eh) < 0.7) r.hd += eh * Math.min(0.012, 0.04 * bk0); }
    const ox = r.x, oz = r.z;
    r.x += r.vx * DT; r.z += r.vz * DT;
    // position sur le circuit
    const pj = project(tr, r.x, r.z, r.idx); r.prevIdx = r.idx; r.idx = pj.idx;
    if (tr.mags && tr.mags.length && enterMag(r)) { progress(r); return; }
    const ps = sampleAt(tr, r.idx);
    const rrx = -Math.cos(ps.h), rrz = Math.sin(ps.h); let u = (r.x - ps.x) * rrx + (r.z - ps.z) * rrz;
    const iw = Math.max(0, Math.min(tr.n - 1, Math.round(r.idx))); const vw = vwArr ? vwArr[iw] : 0;
    // la barrière recule derrière le bas-côté
    const lim = ps.w + (vw > 0.05 ? vw : 0) - HALF_W; const nowall = !!(ps.flags & Track.FLAG.NOWALL) || !!tr.chemin;
    let loU = -lim, hiU = lim;
    // embranchement. Une fois le terre-plein assez large, chaque voiture reste dans la voie où elle est entrée
    let laneDy = 0, laneNW = false; const fk = tr.forks && tr.forks.length ? Track.forkMap(tr)[Math.floor(Math.min(tr.n - 1, Math.max(0, r.idx)))] : -1;
    if (fk >= 0) {
      const f = tr.forks[fk]; const fg = Track.forkGeo(f, r.idx);
      if (fg.m >= 1.2) {
        if (r.laneF !== fk || r.lane < 0) { r.laneF = fk; r.lane = u < 0 ? 0 : 1; }
        if (r.lane === 0) { loU = fg.a0 + HALF_W; hiU = fg.a1 - HALF_W; } else { loU = fg.b0 + HALF_W; hiU = fg.b1 - HALF_W; }
        // corniche, voie étroite sans barrière, on tombe si on en sort
        if (r.laneF === fk && f.lanes[r.lane] && f.lanes[r.lane].nw && (sp0Flags(tr, r.idx) & Track.FLAG.FORK)) laneNW = true;
      }
      if (r.laneF === fk && r.lane >= 0) laneDy = Track.forkDy(f, r.lane, r.idx);
    } else if (r.lane >= 0) { r.lane = -1; r.laneF = -1; }
    // route qui bouge
    if (tr.movers && tr.movers.length) { const mi = Track.moverMap(tr)[Math.floor(Math.min(tr.n - 1, Math.max(0, r.idx)))]; if (mi >= 0) laneDy += Track.moverDy(tr.movers[mi], r.idx, r.tick * DT); }
    r.wallHit = 0;
    // sortie de piste permise, une voiture assez haute passe par dessus la barrière et sort du circuit
    if (r.opts && r.opts.leave && r.opts.leave !== "mur" && fk < 0) {
      if (r.out && Math.abs(u) <= lim) r.out = false;
      if (!r.out && r.air && Math.abs(u) > lim && r.y - ps.y > 0.9) r.out = true;
    }
    if (!nowall && !laneNW && !r.out && (u > hiU || u < loU)) {
      const sg = u > hiU ? 1 : -1; const tgt = sg > 0 ? hiU : loU; const push = u - tgt; r.x -= rrx * push; r.z -= rrz * push;
      const vn = r.vx * rrx + r.vz * rrz;
      if (vn * sg > 0) {
        const rest = 0.22 + car.bounce; const hit = Math.abs(vn);
        r.vx -= (1 + rest) * vn * rrx; r.vz -= (1 + rest) * vn * rrz;
        const ck = r.tr.crashK || 1; const keep = 1 - Math.min(0.6, (TECH.wallBase * Math.min(1, hit / TECH.wallRef) + hit * 0.03) * ck * car.wall); r.vx *= keep; r.vz *= keep; r.hits++; r.wallHit = hit;
      }
      // le mur redresse un peu la voiture, et frotter le mur freine, sans jamais la bloquer
      { const ck = r.tr.crashK || 1; const sp0 = Math.hypot(r.vx, r.vz); const want = Math.max(sp0 * (1 - Math.min(0.06, TECH.wallScrape * ck * car.wall)), Math.min(sp0, TECH.wallFloor)); const sc = sp0 > 1e-6 ? want / sp0 : 1; r.hd += wrap(ps.h - r.hd) * TECH.wallGuide; r.vx *= sc; r.vz *= sc; }
      u = tgt;
    }
    // rallye, pas de barrière. Très loin du bord la voiture est déjà presque à l'arrêt, une limite invisible l'empêche d'aller plus loin
    if (tr.chemin) { const hl = Chemin.edgeAt(tr, r.idx) + tr.chemin.hard; if (u > hl || u < -hl) { const sg = u > 0 ? 1 : -1; const push = u - sg * hl; r.x -= rrx * push; r.z -= rrz * push; const vn = r.vx * rrx + r.vz * rrz; if (vn * sg > 0) { r.vx -= vn * rrx; r.vz -= vn * rrz; } u = sg * hl; } }
    if (tr.obs && tr.obs.length) collideObs(r, tr);
    // tremplin. Au bout de la rampe la voiture décolle toujours avec la même vitesse verticale, c'est ce qui rend les sauts calculables
    if (!r.air && tr.kicks && tr.kicks.length && Math.hypot(r.vx, r.vz) > 3) {
      for (let q = 0; q < tr.kicks.length; q++) { const kk = tr.kicks[q]; if (r.prevIdx < kk.i && r.idx >= kk.i) { r.air = true; r.vy = kk.vy; r.climb = 0; r.y = Math.max(r.y, ps.y) + 0.02; r.kickEvt = r.tick; break; } }
    }
    // tremplin de raccourci, seulement du côté de la route où il est posé
    if (!r.air && tr.cuts && tr.cuts.length && Math.hypot(r.vx, r.vz) > 12) {
      for (let q = 0; q < tr.cuts.length; q++) { const c = tr.cuts[q]; if (r.prevIdx < c.lip + 0.5 && r.idx >= c.lip + 0.5 && u >= c.u0 - 0.25 && u <= c.u1 + 0.25) { r.air = true; r.vy = c.vk; r.climb = 0; r.y = ps.y + 0.55; r.cut = q; r.kickEvt = r.tick; r.cutEvt = r.tick; progress(r); return; } }
    }
    // hauteur et envol
    const offroad = !tr.chemin && (((nowall || r.out) && Math.abs(u) > ps.w + 0.2) || (laneNW && (u > hiU + HALF_W + 0.2 || u < loU - HALF_W - 0.2))); let solid = ps.solid && !offroad && !(tr.chemin && tr.chemin.vm && Chemin.voidAt(tr, r.idx, u)); const bkn = tr.bank ? Track.bankAt(tr, r.idx) : 0; r.bank = bkn; const gy = solid ? ps.y + laneDy + (tr.chemin ? Chemin.offsetAt(tr, r.idx, u, r.x, r.z) : u * bkn) : -1e9;
    if (!r.air) {
      const freeY = r.y + r.climb * DT - 0.5 * gAir * DT * DT;
      const bkTol = bkn ? Math.abs(bkn) * Math.abs(r.vx * rrx + r.vz * rrz) * DT * 1.6 + 0.04 : 0; // sur un virage relevé la route descend sous la voiture quand elle glisse vers l'intérieur, ce n'est pas un saut
      if (!solid || (gy < freeY - (0.012 + (tr.chemin ? 0.12 : SNAP) + bkTol) && Math.hypot(r.vx, r.vz) > 6)) { r.air = true; r.vy = r.climb - gAir * DT; r.y = freeY; }
      else { r.climb = (gy - r.y) / DT; if (r.climb > 30) r.climb = 30; if (r.climb < -30) r.climb = -30; r.y = gy; }
    } else {
      r.vy -= gAir * DT; r.y += r.vy * DT;
      if (solid && !r.wasSolid && r.y < gy - 0.6) { // la voiture heurte le bord de la réception
        r.x = ox; r.z = oz; r.vx *= -0.15; r.vz *= -0.15; r.idx = r.prevIdx; r.hits++; r.wallHit = 8; solid = false;
      } else if (solid && r.y <= gy) {
        const impact = -r.vy; r.y = gy; r.air = false; r.landed = impact; r.climb = 0;
        const sf2 = 1 - Math.min(0.3, Math.max(0, impact - 2.5) * 0.026 * (r.tr.crashK || 1) * (car.soft == null ? 1 : car.soft)); r.vx *= sf2; r.vz *= sf2;
        const bnc = car.bounce + (ph.bounce || 0); if (bnc && impact > 4) { r.air = true; r.vy = impact * bnc; r.y = gy + 0.02; }
      }
    }
    r.wasSolid = solid;
    // tapis turbo et super turbo
    if (!r.air && (ps.flags & Track.FLAG.BOOST)) { if (ps.surf === S.BOOST && r.boostT < BOOST_TICKS) giveBoost(r, car.stack ? 26 : BOOST_TICKS); else if (ps.surf === S.SUPER && (r.boostT < 120 || car.stack)) giveBoost(r, car.stack ? 44 : 120, 1.45); }
    if (!r.air && tr.pads && tr.pads.length) { const pk = onPad(tr, r.idx, u); if (pk && (r.lastPad || 0) < r.tick - 20) { r.lastPad = r.tick; giveBoost(r, pk === 2 ? 120 : BOOST_TICKS, pk === 2 ? 1.45 : 1); } }
    crossRings(r, tr, u);
    // chute dans le vide ou hors du pont, on revient au point de contrôle quand on touche le sol
    if (r.air && !solid && r.y < tr.groundY + 0.4) { resetToCheckpoint(r); return; }
    // chute d'une falaise, on revient à la dernière porte après avoir tombé de 16 mètres
    if (tr.chemin && tr.chemin.vm && r.air && r.y < ps.y - 16) { resetToCheckpoint(r); return; }
    if (r.y < tr.groundY - 6) resetToCheckpoint(r);
    const spd = Math.hypot(r.vx, r.vz); if (spd > r.maxSpeed) r.maxSpeed = spd;
    // visuel
    { const hs = Math.max(1e-6, Math.hypot(r.vx, r.vz)); const target = r.air ? Math.atan2(r.vy, Math.max(hs, 4)) : Math.atan(sampleAt(tr, Math.min(tr.n - 2, r.idx + 1.2)).slope * 0.6 + ps.slope * 0.4);
      r.pitch += (target - r.pitch) * (r.air ? 0.12 : 0.35); }
    progress(r);
  }

  // ---------- MODE COURSE, une voiture qui pèse sur une route en 3D ----------
  // La voiture porte sa position, sa vitesse en trois axes, son avant F et son dessus N. La pesanteur tire toujours vers le bas, quelle que soit la route.
  // Quand la route se courbe vers la voiture, elle l'écrase et les pneus accrochent plus. Quand elle se dérobe, la voiture s'allège, puis décolle.
  // Dans un looping c'est donc l'élan qui tient la voiture. Trop lente, elle décroche et tombe.
  const PF = Piste ? Piste.newFrame() : null, PG = Piste ? Piste.newFrame() : null; const GAP_OK = 0.16; // débattement des suspensions, en dessous les roues touchent encore
  const AERO = Piste ? Piste.DF : 0; const GUIDE = 1, PFADE = 0.1, PSLIP = 0.5; // un pneu qui glisse tient moins bien, et ce que coûte un virage pris trop vite, pneus qui raclent
  function place(r, idx, u) {
    const tr = r.tr, H = tr.piste.H; Piste.surface(tr, H, idx, u, r.tick, PF); r.x = PF.px; r.y = PF.py; r.z = PF.pz; r.vx = r.vy = r.vz = 0; r.fx = PF.tx; r.fy = PF.ty; r.fz = PF.tz; r.nx = PF.nx; r.ny = PF.ny; r.nz = PF.nz; r.u = u; r.hh = 0; r.magK = 0; r.air = false; r.airT = 0; r.load = 1; r.loadG = 1; r.yawR = 0; r.wreck = 0; r.fallT = 0; r.lastVf = 0; r.lostT = 0; r.dropEvt = 0;
    r.bh = 0; r.bhv = 0; r.bp = 0; r.bpv = 0; r.br = 0; r.brv = 0; r.idx = r.prevIdx = idx; poseOut(r, PF);
  }
  // sorties lues par l'affichage, les contacts et les robots
  function poseOut(r, o) {
    r.rail = r.ny < 0.8 && !r.air; if (r.rail) { const a = r.fx * o.sx + r.fy * o.sy + r.fz * o.sz, b = r.fx * o.tx + r.fy * o.ty + r.fz * o.tz; r.hd = Piste.datan2(-a, b); } else r.hd = Piste.datan2(r.fx, r.fz);
    const fh = Math.sqrt(r.fx * r.fx + r.fz * r.fz); r.pitch = Piste.datan2(r.fy, fh);
  }
  // l'adhérence suit le poids, mais de moins en moins vite, comme un vrai pneu
  const gripOf = (ld) => (ld <= 0 ? 0.3 : ld <= 1 ? 0.3 + 0.7 * ld : 1 + 0.42 * ((ld > 3.4 ? 3.4 : ld) - 1));
  const fallP = (car, v, k) => { const q = Math.abs(v) / (car.vmax * (car.cv || 0.68) * k); return 1 / (1 + q * Math.sqrt(q) * (0.93 + 0.07 * q) * 0.85); };
  function wreck(r, n) { r.wreck = n; r.wreckEvt = r.tick; r.hits++; r.wallHit = 12; r.boostT = 0; r.driftT = 0; r.drTier = 0; }
  // ---------- la glisse ----------
  // Un coup de frein en braquant et la voiture part en glisse, sans perdre son élan. La Toupie part aussi toute seule quand on tient le volant à fond assez longtemps. Ensuite la voiture se tient en angle. Le frein gardé appuyé finit par freiner pour de bon.
  // Braquer vers l'intérieur ouvre l'angle et resserre la courbe. Relâcher la remet droite et donne le turbo. Contrebraquer longtemps la fait passer de l'autre côté sans perdre la charge.
  // jamais de glisse automatique dans l'élan d'un saut ou d'une figure, où il faut arriver droit
  const _nd = new WeakMap(); function noDrift(tr, i) { let a = _nd.get(tr); if (!a) { a = new Uint8Array(tr.n); tr.piste.blocs.forEach((b) => { if (b.k === "elan" || b.k === "rampe" || b.k === "vide" || b.k === "loop" || b.k === "vrille" || b.k === "demitour" || b.k === "pont") for (let q = Math.max(0, b.a - 6); q < b.b && q < tr.n; q++) a[q] = 1; }); _nd.set(tr, a); } return a[i < 0 ? 0 : i >= tr.n ? tr.n - 1 : i]; }
  const _dv = { vf: 0, vl: 0, c: 1, s: 0 };
  function driftStep(r, inp, st, vf, vl, cap, vmax, acc, gf, surf) {
    const v = Math.sqrt(vf * vf + vl * vl), ast = Math.abs(st), ok = surf !== S.VERGE && !r.magK && r.wreck <= 0 && vf > 5;
    if (!r.drD) {
      r.drH = ast > 0.8 && ok && r.car.driftCar ? (r.drH || 0) + 1 : 0; const kick = inp.brk && ast > 0.3 && v > 18 && surf !== S.ICE; if (!(ok && v > 17 && (kick || r.drH > 20 && !noDrift(r.tr, Math.floor(r.idx))))) return false;
      r.drD = st < 0 ? 1 : -1; r.drK = 0; r.drO = 0; r.drB = 0; r.driftT = 0; r.drTier = 0; r.drEvt = r.tick;
    }
    // d vaut 1 quand la voiture tourne à gauche. b est l'angle entre le nez et la trajectoire, positif quand le nez est du bon côté
    const d = r.drD, into = -st * d; let b = Math.atan2(vl, vf) * d; r.drK++;
    if (!ok || v < 12 || r.wallHit > 5) { r.drD = 0; r.driftT = 0; r.drTier = 0; r.drH = 0; return false; }
    if (into < -0.6) r.drO++; else r.drO = Math.max(0, r.drO - 2);
    if (r.drO > 20 && b < 0.16) { r.drD = -d; r.drO = 0; r.drK = 0; r.drH = 0; b = -b; return driftGo(r, inp, -d, Math.max(0, -into), b, v, cap, vmax, acc, gf); }
    if (r.drK > 16 && b < 0.1 && into < 0.25 && into > -0.6) { if (r.drTier > 0) giveBoost(r, Math.min(BOOST_MAX, Math.round(DRIFT_TIERS[r.drTier - 1].boost * r.car.drift)), 1 + 0.12 * r.drTier); r.drD = 0; r.driftT = 0; r.drTier = 0; r.drH = 0; return false; }
    return driftGo(r, inp, d, into, b, v, cap, vmax, acc, gf);
  }
  function driftGo(r, inp, d, into, b, v, cap, vmax, acc, gf) {
    const grow = Math.min(1, r.drK / 50); const want = into > 0.12 ? (0.34 + (0.2 + 0.24 * grow) * into) * r.car.dr[0] + (inp.brk ? 0.08 : 0) : into > -0.12 ? 0.04 : 0.02 + 0.06 * into; if (inp.brk) r.drB++; else r.drB = 0;
    const ab = b < 0 ? 0 : b > 0.8 ? 0.8 : b; const w = Math.min(r.car.turn * 0.62, cap * (0.92 + 0.5 * ab) * (into > 0 ? 0.42 + 0.58 * into : 0.42 + 0.3 * into) / Math.max(13, v)); // plus d'angle, courbe plus serrée
    const k = into > 0.12 ? 4.6 : 5.6; let db = (want - b) * k; if (db > 2.6) db = 2.6; else if (db < -3.2) db = -3.2; const yaw = d * (w + db);
    // la poussée entretient la vitesse, l'angle en coûte un peu
    let v2 = v; if (inp.thr || r.drB > 0 && r.drB <= 14) { const q = v / vmax; v2 += r.car.acc * acc * 0.92 * Math.max(0, 1 - q * q) * DT; } else v2 -= 5 * DT; if (r.drB > 14) v2 -= r.car.brake * 0.7 * DT; v2 += gf * DT - v * (0.03 + 0.12 * ab) * r.car.dr[1] * DT; if (v2 > vmax) v2 -= (v2 - vmax) * Math.min(1, DT * 1.2); if (v2 < 0) v2 = 0;
    const nb = d * (b + db * DT); const dy = yaw * DT, m = 1 / Math.sqrt(1 + dy * dy); _dv.c = m; _dv.s = dy * m; { const c = Math.cos(nb), s = Math.sin(nb); _dv.vf = v2 * c; _dv.vl = v2 * s; }
    r.yawR = yaw; r.gliss = true; if (ab > 0.2 * r.car.dr[0]) r.driftT += ab > 0.5 ? 1.5 : 1; r.drTier = driftTier(r.driftT); return true;
  }
  function stepPiste(r, inp) {
    const tr = r.tr, H = tr.piste.H, car = r.car, g = tr.piste.g, o = PF; r.prevIdx = r.idx; r.wallHit = 0; r.scrub = 0; r.gliss = false; const n1 = tr.n - 2;
    const ph = r.phys || (r.phys = (Track.BIOMES[tr.biome] && Track.BIOMES[tr.biome].phys) || {}); const mass = car.mass || 1;
    r.steerV += (inp.steer - r.steerV) * Math.min(1, DT * 14.5 / (0.55 + 0.45 * mass)); const bike = !!car.bike, st = r.steerV; let vfN = r.lastVf, aL = 0;
    const ck = (tr.crashK || 1) * (r.magK ? 0.05 : 1);
    if (r.wreck > 0) { r.wreck--; if (r.wreck === 0) { resetToCheckpoint(r); return; } inp = { steer: 0, thr: 0, brk: 0, rst: 0 }; }
    if (!r.air) {
      // au sol. Tout se passe dans le plan de la route sous la voiture
      const nx = r.nx, ny = r.ny, nz = r.nz; let fx = r.fx, fy = r.fy, fz = r.fz; let rx = fy * nz - fz * ny, ry = fz * nx - fx * nz, rz = fx * ny - fy * nx;
      let vf = r.vx * fx + r.vy * fy + r.vz * fz, vl = r.vx * rx + r.vy * ry + r.vz * rz, vn = r.vx * nx + r.vy * ny + r.vz * nz;
      let vmax = car.vmax * (ph.vmax || 1), accMul = ph.accel || 1, gripMul = ph.grip || 1, drag = 0; const surf = r.onSurf;
      if (surf === S.DIRT) { gripMul = car.dirt; vmax *= 0.93; drag = 0.35; } else if (surf === S.ICE) { gripMul = car.ice; drag = 0.05; } else if (surf === S.SLOW) { gripMul = 0.9; vmax *= 0.62; accMul = 0.75; drag = 1.1; }
      else if (surf === S.VERGE) { gripMul = Math.min(1, car.dirt * 0.75); vmax *= ph.lava ? 0.55 : 0.8; accMul *= ph.lava ? 0.6 : 0.88; drag = ph.lava ? 1.4 : 0.6; }
      if (r.draft > 0.01) { vmax *= 1 + 0.15 * r.draft; accMul += 0.85 * r.draft; }
      // le poids sur les roues. 1 au repos, 3 ou 4 au creux d'un looping, presque rien sur une crête
      const ld = r.loadG, capK = gripOf(ld), turnK = 1 + 0.32 * ((ld > 3 ? 3 : ld) - 1) * (ld > 1 ? 1 : 0.8);
      const sgnV = vf >= 0 ? 1 : -1, sf = Math.min(1, Math.abs(vf) / 6); let yaw = -st * car.turn * sf * fallP(car, vf, turnK > 0.4 ? turnK : 0.4) * sgnV;
      if (bike) { wheelStep(r, inp, Math.abs(vf), !r.magK); const q = leanStep(r, inp, Math.abs(vf)); if (!r.magK) { const a = Math.abs(vf), full = car.aLat * capMul(gripMul) * capK * 0.98 / Math.max(7, a), top = car.turn * sf; yaw = -(q) * (full < top ? full : top) * sgnV * (inp.brk ? 0.8 : 1);
        // guidon lâché, la moto se remet d'elle-même dans le sens de la route, comme un pilote qui regarde loin
        if (vf > 10 && surf !== S.ICE) { Piste.frame(H, r.idx, PG); const er = fx * PG.rx + fy * PG.ry + fz * PG.rz, fr = Math.max(0, 1 - Math.abs(st) * 2.2); if (fr > 0 && Math.abs(er) < 0.5) yaw += (er * 1.5 - Piste.curveAt(H, r.idx, r.u) * vf * 0.3) * fr; } } if (r.tk > 0.02) vmax *= 1 + 0.05 * r.tk; }
      const gl = false; r.gliss = false;
      // dans une figure, la voiture suit d'elle-même la courbe de la route. Le pilote n'a qu'à se placer et garder l'élan
      if (r.magK && vf > 8) { yaw -= Piste.curveAt(H, r.idx, r.u) * vf * GUIDE; Piste.frame(H, r.idx, PG); const er = fx * PG.rx + fy * PG.ry + fz * PG.rz, want = Math.max(-0.12, Math.min(0.12, -r.u * 0.03)); yaw += (er - want) * 3.2 * Math.max(0, 1 - Math.abs(st) * 1.4); if (st * er > 0) { const lim = Math.max(0.06, Math.min(0.26, (PG.w - 1.2 - r.u * (st > 0 ? 1 : -1)) * 0.09)), x = Math.abs(er) - lim; if (x > 0) yaw += st * car.turn * sf * Math.min(1, x / 0.1) + (st > 0 ? 1 : -1) * Math.min(1.6, x * 6); } }
      if (vf > 3) { const be = vl / vf, bm = gl ? 1.26 : 0.446; if (yaw * be > 0 && Math.abs(be) > bm) yaw *= Math.max(0, 1 - (Math.abs(be) - bm) / 0.27); }
      const inD = !bike && (!!r.drD || (inp.brk && Math.abs(st) > 0.3 && vf > 18 && !r.magK && surf !== S.VERGE && surf !== S.ICE)); // pendant une glisse la voiture a ses propres règles, plus bas
      if (!inD) r.yawR += (yaw - r.yawR) * Math.min(1, DT * 26 / (0.5 + 0.5 * mass)); let dy = inD ? 0 : r.yawR * DT; if (r.spin) { dy += r.spin * DT; r.spin *= 0.9; if (Math.abs(r.spin) < 0.03) r.spin = 0; }
      // la voiture tourne son nez, sa vitesse suit grâce aux pneus
      { const k = 1 / Math.sqrt(1 + dy * dy); const ax = (fx - rx * dy) * k, ay = (fy - ry * dy) * k, az = (fz - rz * dy) * k; fx = ax; fy = ay; fz = az; rx = fy * nz - fz * ny; ry = fz * nx - fx * nz; rz = fx * ny - fy * nx; }
      const wx = r.vx - vn * nx, wy = r.vy - vn * ny, wz = r.vz - vn * nz; vf = wx * fx + wy * fy + wz * fz; vl = wx * rx + wy * ry + wz * rz;
      if (r.boostT > 0) { const bk = (car.boostK || 1) * (r.boostLv || 1); vmax = Math.min(VCAP, vmax * (1 + 0.3 * bk)); accMul += 1.1 * bk; r.boostT--; if (r.boostT <= 0) r.boostLv = 1; }
      if (ph.current && !(tr.flags[Math.min(n1, Math.max(0, Math.floor(r.idx)))] & (Track.FLAG.TUNNEL | Track.FLAG.MAG))) { const cu = Track.currentAt(tr, r.idx); if (cu) vl += cu * DT * 6; }
      if (car.regen) { if (inp.brk && vf > 4) r.batt = Math.min(140, r.batt + 2.4); else if (inp.thr && r.batt > 0) { accMul += Math.min(1, r.batt / 40); vmax *= 1 + 0.06 * Math.min(1, r.batt / 40); r.batt = Math.max(0, r.batt - 1.5); } }
      const trac = Piste.tracOf(ld) * (vf > 0 ? Piste.steepOf(fy) : 1); // roues allégées, moins de motricité
      if (inp.thr && !inD) { const q = Math.max(0, vf) / vmax, q2 = q * q, k = 1 - (car.accPow === 4 ? q2 * q2 : q2); vf += car.acc * accMul * Math.max(0, k) * trac * DT; }
      if (inp.brk && !inD) { if (vf > 0.4) vf = Math.max(0, vf - car.brake * (gl ? TECH.gBrake : 1) * Math.min(1.4, trac * (0.7 + 0.3 * ld)) * DT); else vf = Math.max(-12, vf - car.acc * 0.55 * DT); }
      if (!inp.thr && !inp.brk && !inD) vf -= (vf > 0 ? 1 : -1) * Math.min(Math.abs(vf), (bike ? 6.5 : 2.6) * DT);
      if (vf > vmax && !inD) vf -= (vf - vmax) * Math.min(1, DT * (surf === S.VERGE ? 2.8 : inp.thr ? 0.9 : 1.5));
      vf -= vf * drag * DT; if (!inD) { const gf = -g * fy; vf += gf * (gf < 0 ? 1 + ((car.hill || 1) - 1) * 0.4 : 1) * DT; }
      // sur une route penchée les pneus retiennent le poids tant qu'ils en ont la force
      let cap = car.aLat * capMul(gripMul) * capK * (gl ? TECH.gCap : 1); { const gs = -g * ry, ag = Math.abs(gs); if (ag > 0.01) { const hold = cap > ag ? 0.86 : 0.86 * cap / ag; vl += gs * (1 - hold) * DT; } }
      const grip = car.grip * gripMul * (gl ? TECH.gGrip : 1), lin = grip * Math.abs(vl); if (!gl && lin > cap) cap *= 1 - PFADE * Math.min(1, (lin - cap) / cap); const dvl = inD ? 0 : Math.min(Math.abs(vl), Math.min(lin, cap) * DT); vl -= (vl > 0 ? 1 : -1) * dvl; if (lin <= cap) vf -= (vf > 0 ? 1 : -1) * dvl * 0.12;
      if (lin > cap && !inD) { r.scrub = Math.min(1.5, (lin - cap) / Math.max(4, cap)); vf -= (vf > 0 ? 1 : -1) * cap * Math.min(1, Math.abs(vl) / Math.max(12, Math.abs(vf))) * PSLIP * (r.magK ? 0.3 : 1) * (gl ? TECH.gSlip : 1) * DT; }
      if (!bike) { const D = driftStep(r, inp, st, vf, vl, cap, vmax, accMul * trac, -g * fy, surf); if (D) { vf = _dv.vf; vl = _dv.vl; fx = _dv.c * fx - _dv.s * rx; fy = _dv.c * fy - _dv.s * ry; fz = _dv.c * fz - _dv.s * rz; rx = fy * nz - fz * ny; ry = fz * nx - fx * nz; rz = fx * ny - fy * nx; } }
      // genou au sol, le turbo se charge tant que la moto reste couchée
      if (bike) { if (Math.abs(r.ln) > car.LM * 0.82 && vf > 19 && !r.magK && r.down <= 0) { r.driftT++; r.drTier = driftTier(r.driftT); r.knee = 1; } else { r.knee = 0; if (r.drTier > 0 && Math.abs(r.ln) < car.LM * 0.55) { giveBoost(r, Math.min(BOOST_MAX, Math.round(DRIFT_TIERS[r.drTier - 1].boost * car.drift))); r.driftT = 0; r.drTier = 0; } else if (r.drTier === 0) r.driftT = 0; } }
      else if (r.drD) { r.scrub = 0.5; }
      else if ((gl || Math.abs(vl) > 0.17 * Math.max(8, Math.abs(vf))) && Math.abs(vf) > 17 && surf !== S.ICE && surf !== S.VERGE && r.wreck <= 0) { r.driftT++; r.drTier = driftTier(r.driftT); }
      else { if (r.drTier > 0) giveBoost(r, Math.min(BOOST_MAX, Math.round(DRIFT_TIERS[r.drTier - 1].boost * car.drift))); r.driftT = 0; r.drTier = 0; }
      aL = r.yawR * vf; vfN = vf; vn += (-g * ny - AERO * vf * vf - (r.magK || 0) * Math.max(0, Math.abs(vf) - 31) * 3) * DT;
      r.fx = fx; r.fy = fy; r.fz = fz; r.vx = fx * vf + rx * vl + nx * vn; r.vy = fy * vf + ry * vl + ny * vn; r.vz = fz * vf + rz * vl + nz * vn;
    } else {
      // en l'air. Plus aucune prise, seulement la pesanteur et un peu de rotation
      r.airT++; r.vy -= g * DT; r.driftT = 0; if (r.boostT > 0) r.boostT--; let fx = r.fx, fy = r.fy, fz = r.fz; const dy = -st * car.turn * 0.24 * DT + (r.spin || 0) * DT; if (r.spin) r.spin *= 0.97; { const ax = r.ny * fz - r.nz * fy, ay = r.nz * fx - r.nx * fz, az = r.nx * fy - r.ny * fx; fx += ax * dy; fy += ay * dy; fz += az * dy; }
      // le nez suit doucement la trajectoire, le dessus se remet vers le ciel
      const sp = Math.sqrt(r.vx * r.vx + r.vy * r.vy + r.vz * r.vz); if (sp > 8 && r.ny > 0) { const hs = Math.sqrt(r.vx * r.vx + r.vz * r.vz), fh = Math.sqrt(fx * fx + fz * fz); if (hs > 4 && fh > 0.1) { const want = Math.max(-0.75, Math.min(0.75, r.vy / hs)) * fh; fy += (want - fy) * 0.055; } }
      const upk = r.ny > 0.3 ? 0.06 : 0.035; let nx = r.nx + (0 - r.nx) * upk, ny = r.ny + (1 - r.ny) * upk, nz = r.nz + (0 - r.nz) * upk; let l = 1 / Math.sqrt(fx * fx + fy * fy + fz * fz); fx *= l; fy *= l; fz *= l; const d = nx * fx + ny * fy + nz * fz; nx -= d * fx; ny -= d * fy; nz -= d * fz; l = Math.sqrt(nx * nx + ny * ny + nz * nz); if (l > 0.05) { r.nx = nx / l; r.ny = ny / l; r.nz = nz / l; } r.fx = fx; r.fy = fy; r.fz = fz; vfN = r.vx * fx + r.vy * fy + r.vz * fz;
    }
    r.x += r.vx * DT; r.y += r.vy * DT; r.z += r.vz * DT; const tk = r.tick; const wasH = r.hh, wasAir = r.air;
    Piste.locate(tr, H, r.x, r.y, r.z, r.idx + vfN * DT / STEP, tk, o); r.idx = o.idx; let u = o.u, h = o.h;
    if (r.idx >= n1) { r.idx = n1; }
    // en vol, la voiture peut retomber sur une autre partie du circuit
    if (r.air && (r.airT > 6 || r.fallT)) { const j = Piste.under(tr, H, r.x, r.y, r.z, r.vx, r.vy, r.vz, r.idx, tk); if (j >= 0) { Piste.locate(tr, H, r.x, r.y, r.z, j, tk, o); r.idx = r.prevIdx = o.idx; u = o.u; h = o.h; r.hh = 0.1; r.jumpEvt = tk; r.fallT = 0; } }
    const lim = Piste.limits(tr, H, o.i, o.t, u, o.w, o.vw, o.c, car.hw || HALF_W); const nw = lim.nw, free = r.opts && r.opts.leave && r.opts.leave !== "mur" && H.FM[o.i] < 0; const flat = o.ny > 0.25 || o.c > 0; let vn2 = r.vx * o.nx + r.vy * o.ny + r.vz * o.nz;
    if (r.out && Math.abs(u) <= o.w) r.out = false; if (!r.out && free && r.air && h > 0.9 && (u > lim.hi || u < lim.lo)) r.out = true;
    // barrières. Elles arrêtent aussi une voiture qui saute, sauf si la sortie de piste est permise
    if (!nw && !r.out && h > -1.2 && (u > lim.hi || u < lim.lo) && (!r.air || (flat && h < 40 && !r.fallT))) {
      const sg = u > lim.hi ? 1 : -1, tg = sg > 0 ? lim.hi : lim.lo, push = u - tg; r.x -= o.sx * push; r.y -= o.sy * push; r.z -= o.sz * push; const vs = r.vx * o.sx + r.vy * o.sy + r.vz * o.sz;
      if (vs * sg > 0) { const hit = Math.abs(vs), a = (1.22 + car.bounce) * vs; r.vx -= a * o.sx; r.vy -= a * o.sy; r.vz -= a * o.sz; const keep = 1 - Math.min(0.6, (0.09 * Math.min(1, hit / TECH.wallRef) + hit * 0.036) * ck * car.wall); r.vx *= keep; r.vy *= keep; r.vz *= keep; r.hits++; r.wallHit = hit; r.wallSide = sg; if (bike && hit > 12.5 && !r.magK) dropRider(r); if (hit > 5) { r.brv += sg * hit * 0.12; r.bpv -= hit * 0.05; } }
      const s0 = Math.sqrt(r.vx * r.vx + r.vy * r.vy + r.vz * r.vz); if (!r.air) { const want = Math.max(s0 * (1 - Math.min(0.06, 0.02 * ck * car.wall)), Math.min(s0, TECH.wallFloor)), sc = s0 > 1e-6 ? want / s0 : 1; r.vx *= sc; r.vy *= sc; r.vz *= sc; const gk = TECH.wallGuide * (r.fx * o.tx + r.fy * o.ty + r.fz * o.tz >= 0 ? 1 : -1); r.fx += o.tx * gk; r.fy += o.ty * gk; r.fz += o.tz * gk; }
      Piste.surface(tr, H, r.idx, tg, tk, o); u = tg; h = (r.x - o.px) * o.nx + (r.y - o.py) * o.ny + (r.z - o.pz) * o.nz; o.solid = Piste.solid(tr, H, o.i, u, o.w); vn2 = r.vx * o.nx + r.vy * o.ny + r.vz * o.nz;
    }
    // obstacles posés sur la route
    { const l = H.obs.get(o.i); if (l && h < 2.4) for (let q = 0; q < l.length; q++) { const b = l[q]; if (h > b.h) continue; const ds = (r.idx - b.i) * STEP, du = u - b.u, R = b.r + (car.ob || OBS_CAR), d2 = ds * ds + du * du; if (d2 >= R * R) continue; const d = Math.sqrt(d2) || 1e-4, a = ds / d, c = du / d, p = R - d; const ax = o.tx * a + o.sx * c, ay = o.ty * a + o.sy * c, az = o.tz * a + o.sz * c; r.x += ax * p; r.y += ay * p; r.z += az * p; const v = r.vx * ax + r.vy * ay + r.vz * az; if (v < 0) { const hit = -v, k = 1 - Math.min(0.65, hit * 0.04 * ck * car.wall); r.vx = (r.vx - 1.25 * v * ax) * k; r.vy = (r.vy - 1.25 * v * ay) * k; r.vz = (r.vz - 1.25 * v * az) * k; r.hits++; if (hit > r.wallHit) r.wallHit = hit; if (bike && hit > 13) dropRider(r); r.bpv -= hit * 0.06; } Piste.locate(tr, H, r.x, r.y, r.z, r.idx, tk, o); r.idx = o.idx; u = o.u; h = o.h; vn2 = r.vx * o.nx + r.vy * o.ny + r.vz * o.nz; } }
    r.magK = tr.flags[o.i] & Track.FLAG.MAG ? 1 : 0; const gapOk = r.magK && vfN > 33 ? 0.34 : GAP_OK; const inside = Math.abs(u) <= o.w + o.vw + 0.35 || (o.c > 0 && o.w * o.c > 2.6); const solid = o.solid && inside && !(r.out && Math.abs(u) > o.w + 0.2); let load = 0; r.landed = 0;
    if (!wasAir) {
      if (solid && h <= 0.012 && vn2 <= 0.004) {
        // la route repousse la voiture. Ce qu'elle repousse, c'est le poids ressenti
        load = Math.max(0, -vn2 / (DT * g) - r.magK * Math.max(0, Math.abs(vfN) - 31) * 0.8 / g); const v0 = Math.sqrt(r.vx * r.vx + r.vy * r.vy + r.vz * r.vz); r.vx -= vn2 * o.nx; r.vy -= vn2 * o.ny; r.vz -= vn2 * o.nz; const v1 = Math.sqrt(r.vx * r.vx + r.vy * r.vy + r.vz * r.vz); if (v1 > 1 && vn2 < 0 && -vn2 < v0 * 0.12) { const k = v0 / v1; r.vx *= k; r.vy *= k; r.vz *= k; } else if (-vn2 > 3.5) { r.bhv -= -vn2 * 0.12; const k = 1 - Math.min(0.3, (-vn2 - 3.5) * 0.02 * ck); r.vx *= k; r.vy *= k; r.vz *= k; r.thumpEvt = tk; r.thump = -vn2; }
        r.x -= o.nx * h; r.y -= o.ny * h; r.z -= o.nz * h; h = 0; r.nx = o.nx; r.ny = o.ny; r.nz = o.nz;
      } else if (solid && h <= gapOk && vn2 < (gapOk > GAP_OK ? 3.4 : 1.6)) { load = 0; if (h < 0) { r.x -= o.nx * h; r.y -= o.ny * h; r.z -= o.nz * h; h = 0; } const k = 0.35; r.nx += (o.nx - r.nx) * k; r.ny += (o.ny - r.ny) * k; r.nz += (o.nz - r.nz) * k; const l = 1 / Math.sqrt(r.nx * r.nx + r.ny * r.ny + r.nz * r.nz); r.nx *= l; r.ny *= l; r.nz *= l; }
      else { r.air = true; r.airT = 0; r.fallT = o.ny < 0.3 && solid ? 1 : 0; r.takeEvt = tk; if (r.fallT) r.dropEvt = tk; }
    } else if (solid && h <= 0 && wasH > -0.9 && h > -(Math.sqrt(r.vx * r.vx + r.vy * r.vy + r.vz * r.vz) * DT + 1.2)) {
      // réception. Plus on tombe à plat sur la route, plus on perd de vitesse et plus la voiture s'écrase sur ses roues
      const imp = Math.max(0, -vn2), up = r.nx * o.nx + r.ny * o.ny + r.nz * o.nz; r.vx -= vn2 * o.nx; r.vy -= vn2 * o.ny; r.vz -= vn2 * o.nz; const k = 1 - Math.min(0.34, Math.max(0, imp - 4) * 0.017 * ck * (0.8 + 0.2 * mass)); r.vx *= k; r.vy *= k; r.vz *= k; r.x -= o.nx * h; r.y -= o.ny * h; r.z -= o.nz * h; h = 0; r.air = false; r.landed = imp; r.landEvt = tk; r.landT = r.airT; r.airT = 0; r.fallT = 0; r.bhv -= Math.min(4.2, imp * 0.24); load = Math.min(4, 1 + imp * 0.25);
      if (up < 0.15) { r.vx *= 0.35; r.vy *= 0.35; r.vz *= 0.35; if (r.wreck <= 0) wreck(r, 34); } r.nx = o.nx; r.ny = o.ny; r.nz = o.nz;
    }
    r.hh = h; r.u = u;
    if (!r.air) { // l'avant de la voiture se couche dans le plan de la route
      const d = r.fx * r.nx + r.fy * r.ny + r.fz * r.nz; r.fx -= d * r.nx; r.fy -= d * r.ny; r.fz -= d * r.nz; const l = 1 / Math.sqrt(r.fx * r.fx + r.fy * r.fy + r.fz * r.fz); r.fx *= l; r.fy *= l; r.fz *= l;
    }
    r.load = load; r.loadG += (Math.max(0, Math.min(5, load)) - r.loadG) * (load > r.loadG ? 0.3 : 0.22);
    r.onVerge = !r.air && o.vw > 0.3 && Math.abs(u) > o.w - 0.25; { const k = H.FM[o.i]; const f = k >= 0 ? tr.forks[k] : null; const lane = f && f.m[Math.min(f.m.length - 1, o.i - f.a)] > 1.2 ? f.lanes[u < 0 ? 0 : 1] : null; r.onSurf = r.onVerge ? S.VERGE : lane && lane.s ? lane.s : tr.surf[o.t < 0.5 ? o.i : o.i + 1]; }
    // tapis et anneaux turbo
    if (!r.air) { const l = H.pads.get(o.i); if (l && (r.lastPad || 0) < r.tick - 18) for (let q = 0; q < l.length; q++) if (u > l[q].u0 - 0.6 && u < l[q].u1 + 0.6) { r.lastPad = r.tick; const k = l[q].k; giveBoost(r, k === 2 ? 110 : BOOST_TICKS, k === 2 ? 1.45 : 1); break; } }
    for (let i = Math.floor(r.prevIdx) + 1; i <= r.idx && i < r.prevIdx + 4; i++) { const q = H.rings.get(i); if (!q) continue; const a = u - q.u, b = h + 0.6 - q.h; if (a * a + b * b < q.r * q.r) { giveBoost(r, 90, 1.2); r.ringEvt = r.tick; } }
    suspension(r, vfN, aL, mass);
    const spd = Math.sqrt(r.vx * r.vx + r.vy * r.vy + r.vz * r.vz); if (spd > r.maxSpeed) r.maxSpeed = spd; if (r.vx !== r.vx || r.y !== r.y) { resetToCheckpoint(r); return; }
    // sans élan dans un looping ou une vrille, la voiture redescend. Au bout d'un instant elle repart de la dernière porte
    if (!r.air && tr.flags[o.i] & Track.FLAG.MAG && (vfN < -1.5 || (spd < 5 && r.dropEvt && tk - r.dropEvt < 600))) { if (++r.lostT > 48) { resetToCheckpoint(r); return; } } else r.lostT = 0;
    // chute hors de la route, ou porte manquée en retombant plus loin
    if (r.air && ((r.y < tr.groundY + 0.3 && (h < -1.5 || Math.abs(u) > o.w + 1.5)) || r.y < tr.groundY - 8 || h < -13 || r.airT > 420)) { resetToCheckpoint(r); return; }
    if (r.cp < tr.cps.length && r.idx > tr.cps[r.cp] + 1.5 && r.prevIdx >= tr.cps[r.cp]) { resetToCheckpoint(r); return; }
    poseOut(r, o); progress(r);
  }
  // la caisse bouge sur ses ressorts. bh hauteur, bp tangage, br roulis. Le poids, l'accélération et le virage la font travailler
  function suspension(r, vf, aL, mass) {
    const ax = (vf - r.lastVf) / DT; r.lastVf = vf; const soft = 0.75 + 0.35 * mass; const L = r.air ? 0 : Math.min(3.4, r.loadG); const th = r.air ? 0.085 : -(L - 1) * 0.052 * soft; const tp = r.air ? 0 : Math.max(-0.075, Math.min(0.05, ax * 0.0021 * soft)), tr = r.air ? 0 : Math.max(-0.12, Math.min(0.12, aL * 0.0027 * soft));
    r.bhv += ((th - r.bh) * 190 - r.bhv * 11) * DT; r.bh += r.bhv * DT; if (r.bh < -0.17) { r.bh = -0.17; if (r.bhv < 0) r.bhv *= -0.25; } if (r.bh > 0.12) { r.bh = 0.12; if (r.bhv > 0) r.bhv = 0; }
    r.bpv += ((tp - r.bp) * 120 - r.bpv * 9) * DT; r.bp = Math.max(-0.14, Math.min(0.14, r.bp + r.bpv * DT)); r.brv += ((tr - r.br) * 110 - r.brv * 8.5) * DT; r.br = Math.max(-0.2, Math.min(0.2, r.br + r.brv * DT));
  }

  // commandes compactées sur un octet par pas. bits 0 à 4 direction (0 à 30, 15 neutre), 5 gaz, 6 frein, 7 retour
  function packInput(inp) { const s = Math.max(0, Math.min(30, Math.round(inp.steer * 15) + 15)); return s | (inp.thr ? 32 : 0) | (inp.brk ? 64 : 0) | (inp.rst ? 128 : 0); }
  function unpackInput(b) { return { steer: ((b & 31) - 15) / 15, thr: (b & 32) ? 1 : 0, brk: (b & 64) ? 1 : 0, rst: (b & 128) ? 1 : 0 }; }
  const quant = (inp) => unpackInput(packInput(inp));

  // rejoue une série de commandes et renvoie la course. fuelTicks coupe les gaz au delà de ce pas (mode essence)
  function replay(tr, carId, bytes, fuelTicks, opts) {
    const r = newRun(tr, carId, opts); const n = bytes.length; const frames = []; const lim = fuelTicks == null ? 1e12 : fuelTicks;
    const ev = (opts && opts.events) || []; let ei = 0; const dr = (opts && opts.draft) || []; let di = 0;
    for (let i = 0; i < n && !r.finished; i++) {
      while (ei < ev.length && ev[ei][0] <= i) { if (ev[ei][0] === i) nudge(r, ev[ei][1], ev[ei][2], ev[ei][3], ev[ei][4], ev[ei][5]); ei++; }
      while (di < dr.length && dr[di][0] <= i) { r.draftT = dr[di][1]; di++; }
      const inp = unpackInput(bytes[i]); if (i >= lim) inp.thr = 0;
      step(r, inp); if (i % 6 === 0) frames.push(r.x, r.y, r.z, r.hd, r.pitch, r.rail ? 2 : r.down > 0 ? 3 : r.air ? 1 : 0, r.boostT > 0 ? 1 : 0, r.idx);
    }
    frames.push(r.x, r.y, r.z, r.hd, r.pitch, 0, 0, r.idx);
    return { run: r, frames };
  }
  // niveau d'aspiration visé, de 0 à 4, d'après les voitures devant. others liste de {x, z, y}
  function draftTarget(r, others) {
    if (r.rail || r.air) return 0; const fx = Math.sin(r.hd), fz = Math.cos(r.hd); const sp = r.vx * fx + r.vz * fz; if (sp < 15) return 0; let best = 0;
    for (let q = 0; q < others.length; q++) { const o = others[q]; const dx = o.x - r.x, dz = o.z - r.z; const ahead = dx * fx + dz * fz; const lat = Math.abs(dx * -Math.cos(r.hd) + dz * Math.sin(r.hd)); if (ahead < 3 || ahead > 42 || lat > 2.5 + ahead * 0.035 || Math.abs((o.y || 0) - r.y) > 2 + ahead * 0.12) continue; const k = 1 - Math.max(0, ahead - 14) / 34; if (k > best) best = k; }
    return Math.round(best * 4);
  }
  return { noDrift, carOn, gripOf, settle, visY, DT, CARS, CAR_ORDER, RALLY_ORDER, orderFor, DRIFT_TIERS, TECH, capMul, draftTarget, HALF_W, OBS_CAR, project, sampleAt, newRun, gridSlot, nudge, contactVs, step, resetToCheckpoint, packInput, unpackInput, quant, replay };
});
