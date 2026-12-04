// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { AnchorCards, balancedLines, sectionAnchors } from "./AnchorNav.tsx";

afterEach(cleanup);

const image = { url: "/photo.jpg", alt: "Façade", width: 1200, height: 1200, sizes: {} };

describe("AnchorCards", () => {
  it("shows each section's photo, the logo when it has none", () => {
    const { container } = render(
      <AnchorCards
        anchors={[
          { id: "a", label: "Avec photo", image },
          { id: "b", label: "Sans photo", image: null },
        ]}
      />,
    );
    const srcs = [...container.querySelectorAll("img")].map((img) => img.getAttribute("src"));
    expect(srcs[0]).toBe("/photo.jpg");
    expect(srcs[1]).toContain("FINAL");
    expect(screen.getByRole("link", { name: "Avec photo" }).getAttribute("href")).toBe("#a");
  });
});

describe("sectionAnchors", () => {
  it("keeps the section photo, null when missing", () => {
    const anchors = sectionAnchors([
      { id: "a", title: "Projets", photo: image },
      { id: "b", title: "Recherches", photo: false },
      { id: "c", title: "Savoir-faire" },
    ]);
    expect(anchors.map((a) => [a.id, a.label, a.image?.url ?? null])).toEqual([
      ["a", "Projets", "/photo.jpg"],
      ["b", "Recherches", null],
      ["c", "Savoir-faire", null],
    ]);
  });
});

describe("balancedLines", () => {
  it("uses the fewest lines, then the most even ones", () => {
    expect(balancedLines("Philosophie et parcours", 14)).toEqual(["Philosophie", "et parcours"]);
    expect(balancedLines("Accompagnement et missions", 14)).toEqual(["Accompagnement", "et missions"]);
    expect(balancedLines("Atelier", 14)).toEqual(["Atelier"]);
  });

  it("keeps a word longer than the limit on its own line", () => {
    expect(balancedLines("Réhabilitations lourdes", 14)).toEqual(["Réhabilitations", "lourdes"]);
  });
});
