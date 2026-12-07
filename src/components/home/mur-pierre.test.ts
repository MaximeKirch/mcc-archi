import { describe, expect, it } from "vitest";
import { WORDS } from "#/components/intro/words.ts";
import { deuxLignes, murPierre, type Mesure } from "./mur-pierre.ts";

// Close to Manrope 600 capitals plus the 0.09em letter-spacing.
const mesure: Mesure = (t, taille) => t.length * taille * 0.81;
const mots = [...WORDS];
const motsPlaces = (m: ReturnType<typeof murPierre>) => m.pierres.flatMap((p) => (p.mot === undefined ? [] : [p.mot]));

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
