// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PROJECT_LABELS } from "#/config/labels.ts";
import { ProjectSpecs } from "./ProjectSpecs.tsx";

const base = { localisation: "Évisa", annee: 2024, surface: 80, labels: PROJECT_LABELS };

describe("ProjectSpecs", () => {
  afterEach(cleanup);
  it("shows the free rows after the surface, in order, skipping incomplete ones", () => {
    render(
      <ProjectSpecs
        {...base}
        infos={[
          { cle: "Maître d'ouvrage", valeur: "Famille X" },
          { cle: "", valeur: "orphelin" },
          { cle: "Budget", valeur: "" },
          { cle: "Statut", valeur: "Livré" },
        ]}
      />,
    );
    const termes = screen.getAllByRole("term").map((t) => t.textContent);
    expect(termes.slice(-2)).toEqual(["Maître d'ouvrage", "Statut"]);
    expect(termes).not.toContain("Budget");
  });

  it("copes with ACF returning false", () => {
    render(<ProjectSpecs {...base} infos={false} />);
    expect(screen.getAllByRole("term")).toHaveLength(3);
  });
});
