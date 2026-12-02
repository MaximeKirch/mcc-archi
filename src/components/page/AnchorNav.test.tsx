// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { AnchorCards } from "./AnchorNav.tsx";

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
