import { describe, expect, it } from "vitest";
import { WORDS } from "#/components/intro/words.ts";
import { deuxLignes, murPierre, type Mesure } from "./mur-pierre.ts";

// Close to Manrope 600 capitals plus the 0.09em letter-spacing.
const mesure: Mesure = (t, taille) => t.length * taille * 0.81;
const mots = [...WORDS];
const motsPlaces = (m: ReturnType<typeof murPierre>) => m.pierres.flatMap((p) => (p.mot === undefined ? [] : [p.mot]));

// Largest part of a stone (px²) that a 3px disc rolled inside it cannot reach: a dripping tail.
function languette(d: string, R = 3, S = 2): number {
  const v = d.match(/-?[\d.]+/g)!.map(Number), P: number[][] = [[v[0], v[1]]];
  for (let i = 2; i + 5 < v.length; i += 6) {
    const [a, b] = P[P.length - 1];
    for (const t of [0.25, 0.5, 0.75, 1]) {
      const q = 1 - t, k = [q * q * q, 3 * q * q * t, 3 * q * t * t, t * t * t];
      P.push([k[0] * a + k[1] * v[i] + k[2] * v[i + 2] + k[3] * v[i + 4], k[0] * b + k[1] * v[i + 1] + k[2] * v[i + 3] + k[3] * v[i + 5]]);
    }
  }
  const X0 = Math.min(...P.map((p) => p[0])) - 2, Y0 = Math.min(...P.map((p) => p[1])) - 2;
  const w = Math.ceil((Math.max(...P.map((p) => p[0])) - X0 + 2) * S), h = Math.ceil((Math.max(...P.map((p) => p[1])) - Y0 + 2) * S);
  const dedans = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) {
    const y = Y0 + (j + 0.5) / S, xs: number[] = [];
    P.forEach(([ax, ay], i) => {
      const [bx, by] = P[(i + 1) % P.length];
      if (ay > y !== by > y) xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
    });
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let i = Math.max(0, Math.ceil((xs[k] - X0) * S - 0.5)); i < w && X0 + (i + 0.5) / S < xs[k + 1]; i++) dedans[j * w + i] = 1;
  }
  // Chamfer distance (3-4) to the cells where `masque` is 0; the 2px margin keeps the border cells out.
  const distance = (masque: Uint8Array) => {
    const D = Float32Array.from(masque, (m) => (m ? 1e9 : 0));
    for (let j = 1; j < h - 1; j++)
      for (let k = j * w + 1; k < j * w + w - 1; k++) D[k] = Math.min(D[k], D[k - 1] + 3, D[k - w] + 3, D[k - w - 1] + 4, D[k - w + 1] + 4);
    for (let j = h - 2; j > 0; j--)
      for (let k = j * w + w - 2; k > j * w; k--) D[k] = Math.min(D[k], D[k + 1] + 3, D[k + w] + 3, D[k + w + 1] + 4, D[k + w - 1] + 4);
    return D;
  };
  const versBord = distance(dedans);
  const versCoeur = distance(Uint8Array.from(versBord, (x) => (x / 3 >= R * S ? 0 : 1)));
  const reste = Uint8Array.from(dedans, (x, k) => (x && versCoeur[k] / 3 > R * S + 1 ? 1 : 0));
  let pire = 0;
  for (let k0 = 0; k0 < w * h; k0++) {
    if (!reste[k0]) continue;
    let n = 0;
    const pile = [k0];
    reste[k0] = 0;
    while (pile.length) {
      const k = pile.pop()!;
      n++;
      for (const o of [k - 1, k + 1, k - w, k + w]) if (reste[o]) (reste[o] = 0), pile.push(o);
    }
    pire = Math.max(pire, n);
  }
  return pire / (S * S);
}

describe("murPierre", () => {
  it("draws the same wall for the same words and width", () => {
    expect(murPierre(mots, 1280, mesure)).toEqual(murPierre(mots, 1280, mesure));
  });

  it.each([
    ["desktop", 1280],
    ["tablet", 736],
    ["phone", 358],
  ])("gives every word one stone, with no running joint (%s)", (_, largeur) => {
    const mur = murPierre(mots, largeur, mesure);
    expect(motsPlaces(mur).sort((a, b) => a - b)).toEqual(mots.map((_, i) => i));
    expect(mur.sabres).toBe(0);
    expect(mur.pierres.every((p) => !p.d.includes("NaN"))).toBe(true);
  });

  it.each([[330, 520], [520, 760], [760, 1280]])("draws no soft stone dripping into a neighbour (%i-%ipx)", (de, a) => {
    for (let largeur = de; largeur < a; largeur += 17) {
      const mur = murPierre(mots, largeur, mesure);
      for (const p of mur.pierres) expect(languette(p.d), `${largeur}px ${p.d.slice(0, 20)}`).toBeLessThan(5);
    }
  }, 60_000);

  it("adds courses when the list is long", () => {
    const longue = [...mots, "Pierre sèche", "Lauze", "Chaux", "Granit", "Châtaignier", "Terrasses"];
    const mur = murPierre(longue, 358, mesure);
    expect(mur.hauteur).toBeGreaterThan(250);
    expect(mur.places).toBe(longue.length);
  });
});

describe("deuxLignes", () => {
  it("splits an expression at the middle space, or after the hyphen", () => {
    expect(deuxLignes("ARCHITECTURE VERNACULAIRE")).toEqual(["ARCHITECTURE", "VERNACULAIRE"]);
    expect(deuxLignes("SAVOIR-FAIRE")).toEqual(["SAVOIR-", "FAIRE"]);
  });
});
