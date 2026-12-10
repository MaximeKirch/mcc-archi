// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MissionsRow } from "./MissionAccordion.tsx";

afterEach(cleanup);

// Two columns, no titles.
const colonnes = [
  { titre: "", missions: [{ libelle: "Conseil", definition: "Analyse." }, { libelle: "Diagnostic", definition: "" }] },
  { titre: "", missions: [{ libelle: "Relevé (BIM)", definition: "" }] },
];

describe("MissionsRow", () => {
  it("lists the missions in columns, with nothing to click and no definition", () => {
    const { container } = render(<MissionsRow label="Missions" colonnes={colonnes} />);
    expect([...container.querySelectorAll("ul")].map((ul) => [...ul.children].map((li) => li.textContent))).toEqual([
      ["Conseil", "Diagnostic"],
      ["Relevé (BIM)"],
    ]);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByText("Analyse.")).toBeNull();
  });

  it("shows the accroche above the columns, only when given", () => {
    const { rerender } = render(<MissionsRow label="" colonnes={colonnes} />);
    expect(screen.queryByRole("heading", { level: 4 })).toBeNull();

    rerender(<MissionsRow label="" accroche="Sur mesure" colonnes={colonnes} />);
    expect(screen.getByRole("heading", { level: 4 }).textContent).toBe("Sur mesure");
  });

  it("shows column headers only when titled, keeping an empty slot to align missions", () => {
    const { container } = render(
      <MissionsRow label="" colonnes={[{ ...colonnes[0], titre: "Phases préliminaires" }, colonnes[1]]} />,
    );
    expect(screen.getByRole("heading", { level: 4 }).textContent).toBe("Phases préliminaires");
    expect(container.querySelectorAll('[aria-hidden="true"].md\\:block')).toHaveLength(1);
  });
});
