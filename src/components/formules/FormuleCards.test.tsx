// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FormuleCards, cartesVisibles, deuxLignes } from "./FormuleCards.tsx";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

const item = (titre: string, puces: string[] = [`Visite ${titre}`]) => ({ titre, texte: "Pour qui.", puces, photo: null });

describe("FormuleCards", () => {
  it("opens and closes every card from any button", () => {
    render(<FormuleCards items={[item("A"), item("B"), item("C", [])]} />);
    const lists = () => ["A", "B"].map((t) => screen.getByText(`Visite ${t}`).closest("ul")!);
    const buttons = screen.getAllByRole("button", { name: "Voir plus" });
    expect(buttons).toHaveLength(2);
    expect(lists().map((l) => l.hidden)).toEqual([true, true]);
    for (const button of buttons) {
      expect(button.getAttribute("aria-controls")).toBe(lists().map((l) => l.id).join(" "));
    }

    fireEvent.click(buttons[1]);
    expect(lists().map((l) => l.hidden)).toEqual([false, false]);
    expect(buttons.map((b) => b.getAttribute("aria-expanded"))).toEqual(["true", "true"]);
    expect(buttons.map((b) => b.textContent)).toEqual(["Voir moins", "Voir moins"]);

    fireEvent.click(buttons[0]);
    expect(lists().map((l) => l.hidden)).toEqual([true, true]);
    expect(buttons.map((b) => b.getAttribute("aria-expanded"))).toEqual(["false", "false"]);
  });

  it("numbers the cards by position and shows a link only when given", () => {
    const { container } = render(
      <FormuleCards items={[{ ...item("A"), lien: { texte: "En savoir plus", href: "/atelier" } }, item("B")]} />,
    );
    const numbers = [...container.querySelectorAll('[aria-hidden="true"] > span')].map((s) => s.textContent);
    expect(numbers).toEqual(["01", "02"]);
    expect(screen.getByRole("link").textContent).toBe("En savoir plus →");
    expect(screen.getByRole("link").getAttribute("href")).toBe("/atelier");
  });

  it("names the arrows, only when there is something to scroll", () => {
    const { rerender } = render(<FormuleCards items={[item("A")]} />);
    expect(screen.queryByRole("button", { name: "Formule suivante" })).toBeNull();

    rerender(<FormuleCards items={[item("A"), item("B")]} />);
    expect(screen.getByRole("button", { name: "Formule précédente" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("button", { name: "Formule suivante" }).getAttribute("aria-disabled")).toBe("false");
  });

  it("counts every card fully in view", () => {
    const cartes = [0, 312, 624].map((gauche) => ({ gauche, largeur: 300 }));
    // Phone: one card at a time.
    expect(cartesVisibles(cartes, 0, 374)).toEqual([0, 0]);
    expect(cartesVisibles(cartes, 312, 374)).toEqual([1, 1]);
    expect(cartesVisibles(cartes, 566, 374)).toEqual([2, 2]);
    // Tablet: two fit, no jump from the first to the last.
    expect(cartesVisibles(cartes, 0, 700)).toEqual([0, 1]);
    expect(cartesVisibles(cartes, 252, 700)).toEqual([1, 2]);
    // Between two snaps with nothing fully visible: the nearest.
    expect(cartesVisibles(cartes, 150, 320)).toEqual([0, 0]);
  });

  it("splits a title in two even lines", () => {
    expect(deuxLignes("Analyse et faisabilité")).toEqual(["Analyse et", "faisabilité"]);
    expect(deuxLignes("Conception & autorisations")).toEqual(["Conception &", "autorisations"]);
    expect(deuxLignes("Suivi complet")).toEqual(["Suivi", "complet"]);
    expect(deuxLignes("Conseil")).toEqual(["Conseil"]);
  });
});
