// Dry-stone wall after the client's sketch, laid with crossed joints (no "coups de sabre").
// Same words, width and seed give the same wall.

export type Mesure = (texte: string, taille: number) => number;

export interface Pierre {
  d: string;
  mot?: number;
  lignes?: string[];
  cx: number;
  cy: number;
}

export interface Mur {
  largeur: number;
  hauteur: number;
  pierres: Pierre[];
  taille: number;
  interligne: number;
  places: number;
  sabres: number;
}

type Pt = [number, number];
interface Bloc {
  pts: Pt[];
  mot?: number;
  x0: number;
  x1: number;
  top: number;
  bmin: number;
  dr: number;
  k: number;
  low?: boolean;
  up?: boolean;
  rad: number;
}

const GRAINE = 21;
// Courses standing along the width, as a share of the full height: 5, 4, 3, 2 like the sketch.
const PROFIL: [number, number][] = [[0.58, 1], [0.75, 0.8], [0.83, 0.6], [1.01, 0.4]];
// Gentler on a phone: the narrow wall needs its area for the words.
const PROFIL_TEL: [number, number][] = [[0.7, 1], [0.88, 0.85], [1.01, 0.7]];
const TREMBLE = 0.7;
const PETITES = 0.1;
const TROUS = 0.08;
const GRADIENT = 0.25;
const NIVEAU = 0.25;
const PAIRES = 0.18;
const OUVERTURE = 0.6;

const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const somme = (a: number[]) => a.reduce((x, y) => x + y, 0);
const f1 = (q: Pt) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;

// Two-word expressions split at the space nearest the middle, or after the hyphen.
export function deuxLignes(mot: string): string[] {
  if (mot.includes(" ")) {
    const espaces = [...mot].map((c, i) => (c === " " ? i : -1)).filter((i) => i > 0);
    const i = espaces.reduce((b, x) => (Math.abs(x - mot.length / 2) < Math.abs(b - mot.length / 2) ? x : b));
    return [mot.slice(0, i), mot.slice(i + 1)];
  }
  const i = mot.indexOf("-");
  return [mot.slice(0, i + 1), mot.slice(i + 1)];
}

const trace = (pts: Pt[]) => {
  const n = pts.length;
  let d = `M${f1(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${f1([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${f1([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${f1(p2)}`;
  }
  return d + "Z";
};

// Joints closer than `tol` to a joint of the course below.
function compterSabres(blocs: Bloc[], tol: number, g: number): number {
  const parK = new Map<number, Bloc[]>();
  for (const b of blocs) parK.set(b.k, [...(parK.get(b.k) ?? []), b]);
  const joints = (k: number, dessus: boolean) => {
    const L = (parK.get(k) ?? []).filter((s) => (dessus ? !s.low : !s.up)).sort((a, b) => a.x0 - b.x0);
    const out: number[] = [];
    for (let i = 0; i < L.length - 1; i++) {
      if (L[i + 1].x0 - L[i].x1 <= 2 * g + 2) out.push((L[i].x1 + L[i + 1].x0) / 2 + (dessus ? L[i].dr : 0));
    }
    return out;
  };
  let n = 0;
  for (const k of parK.keys()) {
    if (!parK.has(k - 1)) continue;
    const dessous = joints(k - 1, true);
    for (const j of joints(k, false)) if (dessous.some((b) => Math.abs(b - j) < tol)) n++;
  }
  return n;
}

export function murPierre(mots: string[], largeur: number, mesure: Mesure): Mur {
  const mobile = largeur < 640;
  const nC0 = mobile ? 7 : 5, H0 = mobile ? 250 : 172, ch0 = (H0 - 6) / nC0;
  let meilleur: Mur | undefined;
  // A longer list gets more courses, so every word has its stone.
  for (let plus = 0; plus < 4; plus++) {
    const mur = construire(mots, largeur, H0 + Math.round(plus * ch0), nC0 + plus, mobile, mesure);
    if (!meilleur || mur.places > meilleur.places) meilleur = mur;
    if (mur.places === mots.length) break;
  }
  return meilleur!;
}

function construire(ws: string[], W: number, H: number, nC: number, mob: boolean, mesure: Mesure): Mur {
  const base = H - 3;
  const r = rng(GRAINE * 191 + (mob ? 13 : 7));
  const g = mob ? 2.6 : 3, fs = mob ? 9.5 : 10.5, lh = fs * 1.25, pad = mob ? 8 : 10;
  const hs0 = [...Array(nC)].map((_, k) => 1 + GRADIENT * (0.5 - k / (nC - 1)));
  const hk = hs0.map((h) => (h * (base - 3)) / somme(hs0)), chAvg = (base - 3) / nC;
  const profil = (mob ? PROFIL_TEL : PROFIL).map(([u, f]) => [u + (r() - 0.5) * 0.05, f] as const);
  const nAt = (x: number) => {
    for (const [ue, f] of profil) if (x / W <= ue) return Math.round(f * nC);
    return 0;
  };
  const S = new Float64Array(W + 2).fill(base), S0 = S.slice(), E = S.slice();
  let S0c = S0.slice();
  const ci = (x: number) => Math.max(0, Math.min(W + 1, Math.round(x)));
  const remin = (a: number, b: number) => {
    for (let x = ci(a - 5); x <= ci(b + 5); x++) {
      let m = Infinity;
      for (let d = -5; d <= 5; d++) m = Math.min(m, S0[ci(x + d)]);
      E[x] = m;
    }
  };
  // The course below is frozen while a course is laid: a stone never sits on its neighbour.
  const freeze = (a = 0, b = W + 1) => {
    for (let x = ci(a); x <= ci(b); x++) S0[x] = S[x];
    remin(a, b);
  };
  const restore = (a: number, b: number) => {
    for (let x = ci(a); x <= ci(b); x++) S0[x] = S0c[x];
    remin(a, b);
  };
  const Bv = (x: number) => {
    let s = 0;
    for (let d = -5; d <= 5; d++) s += E[ci(x + d)];
    return s / 11 - g;
  };
  const linesOf = (w: string) => (mesure(w, fs) > (mob ? 110 : 140) && /[ -]/.test(w) ? deuxLignes(w) : [w]);
  const textW = (w: string) => Math.max(...linesOf(w).map((t) => mesure(t, fs)));
  const blocs: Bloc[] = [];
  let curK = 0, ch = chAvg;
  const place = (x0: number, x1: number, top: number, mot: number | undefined, dl = 0, dr = 0, half: { low?: boolean; up?: boolean } = {}) => {
    const w = x1 - x0, nB = Math.max(2, Math.round(w / 12)), bot: Pt[] = [];
    const n = Math.max(1, Math.ceil(w)), l = Math.round(ch * OUVERTURE);
    const raw = [...Array(n + 1)].map((_, i) => Bv(x0 + (w * i) / n));
    const win = (a: number[], i: number, f: (...v: number[]) => number) => f(...a.slice(Math.max(0, i - l), i + l + 1));
    // Rigid stone: no hanging part narrower than the window (the skyline dips at a support's end).
    const ero = raw.map((_, i) => win(raw, i, Math.min)), fond = ero.map((_, i) => win(ero, i, Math.max));
    const bAt = (x: number) => {
      const u = Math.max(0, Math.min(n, ((x - x0) / w) * n)), i = Math.min(n - 1, Math.floor(u));
      return fond[i] + (fond[i + 1] - fond[i]) * (u - i);
    };
    for (let i = 0; i <= nB; i++) {
      const x = x0 + (w * i) / nB;
      bot.push([x, bAt(x)]);
    }
    const tilt = (r() - 0.5) * (mot !== undefined ? 0.03 : 0.12), bul = (r() - 0.3) * 4.5, xm = (x0 + x1) / 2;
    const topAt = (x: number) => Math.min(top + tilt * (x - xm) - bul * Math.sin((Math.PI * (x - x0)) / w), bAt(x) - ch * 0.28);
    const nT = Math.max(2, Math.round(w / 26)), tp: Pt[] = [];
    for (let i = nT; i >= 0; i--) tp.push([x0 + dl + ((w + dr - dl) * i) / nT, topAt(x0 + (w * i) / nT)]);
    for (let x = Math.ceil(x0); x <= x1; x++) S[x] = Math.min(S[x], topAt(x));
    const bmin = Math.min(...bot.map((p) => p[1]));
    blocs.push({ pts: [...bot, ...tp], mot, x0, x1, top, bmin, dr, k: curK, ...half, rad: ch * (0.15 + r() * 0.3) });
  };
  let wi = 0, target = base, jointsBelow: number[] = [], midsBelow: number[] = [];
  for (let k = 0; k < nC; k++) {
    curK = k;
    ch = hk[k];
    target -= ch;
    freeze();
    S0c = S0.slice();
    const want = Math.ceil((ws.length - wi) / (nC - k)), dmin = Math.max(ch * 0.33, mob ? 9 : 11);
    const okEnd = (e: number) => jointsBelow.every((j) => Math.abs(j - (e + g / 2)) >= dmin);
    const nearMid = (e: number) => midsBelow.reduce((b, m) => Math.min(b, Math.abs(m - e)), Infinity);
    const jointsThis: number[] = [], midsThis: number[] = [];
    let x = 1 + r() * 3, placed = 0, run = r() < 0.5 ? 0 : 1, lean: number | null = null;
    while (x < W - 6) {
      if (nAt(x) <= k) {
        x += 4;
        lean = null;
        continue;
      }
      let xe = x;
      while (xe < W - 2 && nAt(xe) > k) xe += 2;
      const topCourse = k === nAt(x) - 1;
      const t = ws[wi], need = t ? textW(t) + 2 * pad : 0, lines = t ? linesOf(t).length : 0;
      const tryWord = !!t && placed < want && run <= 0 && need <= xe - x - 4;
      const u = r();
      const wd = tryWord ? need : u < PETITES ? ch * (0.45 + r() * 0.3) : u < PETITES + 0.25 ? ch * (1 + r() * 0.5) : ch * (1.6 + r() * 1.4);
      // End where this stone bridges the course below: near the middle of a stone there, clear of its joints.
      const lo = x + (tryWord ? need : Math.max(ch * 0.45, wd * 0.6)), hi = Math.min(xe - 3, x + (tryWord ? need + ch * 0.9 : wd * 1.45));
      let e = -1, best = Infinity;
      for (let c = Math.ceil(lo); c <= hi; c++) {
        if (!okEnd(c)) continue;
        const sc = Math.abs(c - (x + wd)) * (tryWord ? 2 : 0.5) + (midsBelow.length ? nearMid(c + g / 2) : 0);
        if (sc < best) {
          best = sc;
          e = c;
        }
      }
      if (e < 0) {
        let far = -1;
        for (let c = Math.ceil(lo); c <= hi; c++) {
          const d = jointsBelow.reduce((m, j) => Math.min(m, Math.abs(j - c - g / 2)), Infinity);
          if (d > far) {
            far = d;
            e = c;
          }
        }
        if (e < 0) e = Math.min(xe - 3, x + wd);
      }
      let last = false;
      if (xe - 3 - e < ch * 0.45) {
        e = xe - 3;
        last = true;
      }
      const w = e - x;
      if (w < ch * 0.35) {
        x += Math.max(w, 2) + g;
        lean = null;
        continue;
      }
      let bmin = Infinity;
      for (let xx = x; xx <= e; xx += 3) bmin = Math.min(bmin, Bv(xx));
      const isWord = tryWord && w >= need - 0.5;
      let h = Math.min(Math.max(bmin - (target + (r() - 0.5) * ch * NIVEAU), ch * 0.55), ch * 1.35);
      if (isWord) h = Math.max(h, lines * lh + 13);
      else h = Math.min(h, Math.max(w * 1.5, ch * 0.5));
      if (topCourse && !isWord && r() < TROUS) {
        x = e + g;
        lean = null;
        continue;
      }
      // Against the top edge: trim the stone rather than drop it.
      if (bmin - h < 2) h = bmin - 2;
      if (h < ch * 0.5 || (isWord && h < lines * lh + 8)) {
        x = e + g;
        lean = null;
        continue;
      }
      const cap = Math.min(h * 0.25, ch * 0.22);
      const lim = (q: number) => (isWord ? Math.max(-5, Math.min(5, q)) : q);
      const dl = lim(lean ?? (r() - 0.5) * h * 0.4);
      const dr = Math.min(Math.max(lim(Math.max(-cap, Math.min(cap, (r() - 0.5) * h * 0.5))), dl - w * 0.5), dl + w * 0.5);
      const top = bmin - h;
      if (!isWord && !last && h > ch * 0.9 && w > ch * 1.4 && r() < PAIRES) {
        // Two thin stones over one thick: the lower one full length, the upper split off-centre.
        const fl = 0.42 + r() * 0.16;
        place(x, e, bmin - h * fl, undefined, dl * fl, dr * fl, { low: true });
        freeze(Math.ceil(x), Math.floor(e));
        const ux0 = x + dl * fl, ux1 = e + dr * fl, wsUp = (ux1 - ux0) * (0.4 + r() * 0.25);
        if (ux1 - ux0 - wsUp - g > ch * 0.45) {
          const mid = (r() - 0.5) * 4;
          place(ux0, ux0 + wsUp, top, undefined, dl * (1 - fl), mid, { up: true });
          place(ux0 + wsUp + g, ux1, top, undefined, mid, dr * (1 - fl), { up: true });
          jointsThis.push(ux0 + wsUp + g / 2 + mid);
          midsThis.push(ux0 + wsUp / 2, (ux0 + wsUp + g + ux1) / 2);
        } else {
          place(ux0, ux1, top, undefined, dl * (1 - fl), dr * (1 - fl), { up: true });
          midsThis.push((ux0 + ux1) / 2);
        }
        restore(Math.ceil(x), Math.floor(e));
      } else {
        place(x, e, top, isWord ? wi : undefined, dl, dr);
        midsThis.push((x + e) / 2 + (dl + dr) / 2);
      }
      if (!last) jointsThis.push(e + g / 2 + dr);
      if (isWord) {
        wi++;
        placed++;
        const ecart = 1 + Math.floor(r() * 2);
        // Phone with many words left: word stones may touch.
        run = mob && ws.length - wi > (nC - k) * 1.5 ? 0 : ecart;
      } else run--;
      lean = last ? null : dr;
      x = e + g;
    }
    jointsBelow = jointsThis;
    midsBelow = midsThis;
  }
  // Words left over: onto the stones big enough for them, spread out.
  const placedW = new Set(blocs.filter((s) => s.mot !== undefined).map((s) => s.mot));
  ws.forEach((w, i) => {
    if (placedW.has(i)) return;
    const need = textW(w) + 2 * pad - 2, hh = linesOf(w).length * lh + 10;
    let best: Bloc | undefined, bestD = -1;
    for (const s of blocs) {
      if (s.mot !== undefined || s.x1 - s.x0 < need || s.bmin - s.top < hh) continue;
      const d = Math.min(...blocs.filter((o) => o.mot !== undefined).map((o) => Math.hypot((o.x0 + o.x1 - (s.x0 + s.x1)) / 4, o.top - s.top)), 1e9);
      if (d > bestD) {
        bestD = d;
        best = s;
      }
    }
    if (best) best.mot = i;
  });
  // Felt-pen outline: rounded corners, then a slight tremble along the line.
  const hand = (pts: Pt[], rad: number) => {
    const P: Pt[] = [];
    pts.forEach((p, i) => {
      const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length];
      const ta = Math.min(rad / (Math.hypot(a[0] - p[0], a[1] - p[1]) || 1), 0.45), tb = Math.min(rad / (Math.hypot(b[0] - p[0], b[1] - p[1]) || 1), 0.45);
      const p1: Pt = [p[0] + (a[0] - p[0]) * ta, p[1] + (a[1] - p[1]) * ta], p2: Pt = [p[0] + (b[0] - p[0]) * tb, p[1] + (b[1] - p[1]) * tb];
      for (const t of [0, 0.33, 0.67, 1]) {
        const q = 1 - t;
        P.push([q * q * p1[0] + 2 * q * t * p[0] + t * t * p2[0], q * q * p1[1] + 2 * q * t * p[1] + t * t * p2[1]]);
      }
    });
    const Q: Pt[] = [];
    P.forEach((p, i) => {
      const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - p[0], b[1] - p[1]), n = Math.max(1, Math.round(L / 5));
      for (let s = 0; s < n; s++) Q.push([p[0] + ((b[0] - p[0]) * s) / n, p[1] + ((b[1] - p[1]) * s) / n]);
    });
    const ph1 = r() * 6.28, ph2 = r() * 6.28;
    let acc = 0;
    return trace(
      Q.map((q, i) => {
        const a = Q[(i - 1 + Q.length) % Q.length], b = Q[(i + 1) % Q.length];
        const nx = -(b[1] - a[1]), ny = b[0] - a[0], L = Math.hypot(nx, ny) || 1;
        acc += Math.hypot(q[0] - a[0], q[1] - a[1]);
        const off = TREMBLE * (0.6 * Math.sin(acc * 0.21 + ph1) + 0.4 * Math.sin(acc * 0.53 + ph2)) + (r() - 0.5) * 0.3 * TREMBLE;
        return [q[0] + (nx / L) * off, q[1] + (ny / L) * off];
      }),
    );
  };
  const pierres: Pierre[] = blocs.map((s) => {
    const d = hand(s.pts, s.rad);
    if (s.mot === undefined) return { d, cx: 0, cy: 0 };
    return { d, mot: s.mot, lignes: linesOf(ws[s.mot]), cx: (s.x0 + s.x1) / 2, cy: (s.top + s.bmin) / 2 };
  });
  return {
    largeur: W,
    hauteur: H,
    pierres,
    taille: fs,
    interligne: lh,
    places: pierres.filter((p) => p.mot !== undefined).length,
    sabres: compterSabres(blocs, chAvg * 0.25, g),
  };
}
