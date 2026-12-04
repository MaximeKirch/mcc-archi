import { describe, expect, it } from "vitest";
import { sansNumero } from "./utils.ts";
import { deuxLignes } from "#/components/formules/FormuleCards.tsx";
import { accompagnementRempli } from "#/components/home/AccompanimentSection.tsx";

describe("formule titles", () => {
  it("drops a typed number prefix", () => {
    expect(sansNumero("1 | ANALYSE & FAISABILITÉ")).toBe("ANALYSE & FAISABILITÉ");
    expect(sansNumero("3 |  SUIVI COMPLET")).toBe("SUIVI COMPLET");
    expect(sansNumero("02 / Conception")).toBe("Conception");
  });
  it("keeps numbers that are part of the title", () => {
    expect(sansNumero("3D et modélisation")).toBe("3D et modélisation");
    expect(sansNumero("2024-2025")).toBe("2024-2025");
    expect(sansNumero("1.5 jour")).toBe("1.5 jour");
  });
  it("never starts the second line with &", () => {
    expect(deuxLignes("SUIVI COMPLET & RÉCEPTION")).toEqual(["SUIVI COMPLET &", "RÉCEPTION"]);
    expect(deuxLignes("CONCEPTION  &  AUTORISATIONS")).toEqual(["CONCEPTION &", "AUTORISATIONS"]);
  });
  it("ignores blank home rows", () => {
    const vide = { numero: "", libelle: " ", texte: "<p></p>", texte_lien: "", cible_lien: "" };
    expect(accompagnementRempli([vide, { ...vide, libelle: "Analyse" }])).toHaveLength(1);
  });
});
