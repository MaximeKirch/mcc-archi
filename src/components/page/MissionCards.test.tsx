// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MissionCards } from "./MissionCards.tsx";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

const colonnes = [
  {
    titre: "À la carte :",
    missions: [
      { libelle: "Conseil", definition: "<p>Analyse.</p><p>LIVRABLES : Compte-rendu • Fiche</p>" },
      { libelle: "Relevé", definition: "" },
    ],
  },
  { titre: "", missions: [{ libelle: "Esquisse", definition: "<p>Hypothèses.</p>" }] },
];

const cartes = [
  { titre: "Analyser", texte: "Pour qui.", photo: null },
  { titre: "Concevoir", texte: "", photo: null },
];

const aside = (container: HTMLElement) => container.querySelector('[aria-live="polite"]')!;

describe("MissionCards", () => {
  it("opens the first mission by default and numbers across cards", () => {
    const { container } = render(<MissionCards colonnes={colonnes} cartes={cartes} />);
    expect(screen.getByRole("button", { name: "01. Conseil" }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: "03. Esquisse" }).getAttribute("aria-expanded")).toBe("false");
    expect([...aside(container).querySelectorAll("li")].map((li) => li.textContent)).toEqual(["Compte-rendu", "Fiche"]);
  });

  it("switches the definition, and closes it on a second click", () => {
    const { container } = render(<MissionCards colonnes={colonnes} cartes={cartes} />);
    const esquisse = screen.getByRole("button", { name: "03. Esquisse" });
    fireEvent.click(esquisse);
    expect(aside(container).textContent).toContain("Hypothèses.");
    expect(aside(container).textContent).not.toContain("Analyse.");
    fireEvent.click(esquisse);
    expect(screen.queryAllByRole("region")).toHaveLength(0);
  });

  it("shows the hint until a click, and again once closed", () => {
    const { container } = render(<MissionCards colonnes={colonnes} cartes={cartes} aide="Aide." />);
    expect(aside(container).textContent).toContain("Aide.");
    const esquisse = screen.getByRole("button", { name: "03. Esquisse" });
    fireEvent.click(esquisse);
    expect(aside(container).textContent).not.toContain("Aide.");
    fireEvent.click(esquisse);
    expect(aside(container).textContent).toBe("Aide.");
  });

  it("shows a mission without definition as plain text", () => {
    render(<MissionCards colonnes={colonnes} cartes={cartes} />);
    expect(screen.queryByRole("button", { name: /Relevé/ })).toBeNull();
  });

  it("shows titles only when given, and links to contact", () => {
    render(<MissionCards colonnes={colonnes} cartes={cartes} titre="Comment ?" conclusion="Unique." />);
    expect(screen.getByRole("heading", { level: 3 }).textContent).toBe("Comment ?");
    expect(screen.getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual(["Analyser", "Concevoir"]);
    expect(screen.getAllByRole("heading", { level: 5 })).toHaveLength(1);
    expect(screen.getByText("Unique.")).toBeTruthy();
    expect(screen.getByRole("link").getAttribute("href")).toBe("/contact");
  });

  it("hides the parentheses on the card, not in the definition", () => {
    const missions = [{ libelle: "Esquisse (ESQ)", definition: "<p>Hypothèses.</p>" }];
    const { container } = render(<MissionCards colonnes={[{ titre: "", missions }]} cartes={cartes} />);
    expect(screen.getByRole("button").textContent).toBe("01. Esquisse");
    expect(aside(container).textContent).toContain("01. Esquisse (ESQ)");
    // Below lg, the unfolded definition carries the full title.
    expect(screen.getAllByRole("region").every((r) => r.textContent?.includes("Esquisse (ESQ)"))).toBe(true);
  });
});
