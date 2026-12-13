import { describe, expect, it } from "vitest";
import { sansNumero } from "./utils.ts";
import { deuxLignes } from "#/components/formules/FormuleCards.tsx";
import { accompagnementRempli, lienMission } from "#/components/home/AccompanimentSection.tsx";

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

describe("lienMission", () => {
  it("sends each card to the missions title with its first definition open", () => {
    expect([0, 1, 2].map((i) => lienMission("/atelier", i))).toEqual([
      "/atelier?mission=1#missions-titre",
      "/atelier?mission=5#missions-titre",
      "/atelier?mission=9#missions-titre",
    ]);
  });
  it("ignores plain anchors from WordPress, keeps links with their own query", () => {
    expect(lienMission("/atelier#agences", 1)).toBe("/atelier?mission=5#missions-titre");
    expect(lienMission("/atelier?mission=3#x", 0)).toBe("/atelier?mission=3#x");
  });
});
