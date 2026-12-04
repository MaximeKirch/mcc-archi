import { describe, expect, it } from "vitest";
import { titreAvecNombre } from "./nombre.ts";

describe("titreAvecNombre", () => {
  it("replaces a leading number word, keeping its case", () => {
    expect(titreAvecNombre("Quatre niveaux d'accompagnement", 3)).toBe("Trois niveaux d'accompagnement");
    expect(titreAvecNombre("deux niveaux", 4)).toBe("quatre niveaux");
    expect(titreAvecNombre("DEUX NIVEAUX", 3)).toBe("TROIS NIVEAUX");
  });
  it("replaces leading digits", () => {
    expect(titreAvecNombre("4 niveaux", 3)).toBe("3 niveaux");
  });
  it("leaves other titles and odd counts alone", () => {
    expect(titreAvecNombre("Nos niveaux d'accompagnement", 3)).toBe("Nos niveaux d'accompagnement");
    expect(titreAvecNombre("Deuxième temps", 3)).toBe("Deuxième temps");
    expect(titreAvecNombre("Deux niveaux", 1)).toBe("Deux niveaux");
    expect(titreAvecNombre("Deux niveaux", 12)).toBe("Deux niveaux");
  });
});
