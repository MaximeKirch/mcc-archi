// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { BookPreview } from "./BookPreview.tsx";

const pages = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ url: `/p${i + 1}.jpg`, alt: `Page ${i + 1}`, width: 800, height: 1130, sizes: {} }));
const counter = (container: HTMLElement) => container.querySelector("[aria-live]")?.textContent;
const next = () => screen.getByRole("button", { name: "Page suivante" }) as HTMLButtonElement;

afterEach(cleanup);

// jsdom has no matchMedia: the spread layout.
describe("BookPreview", () => {
  it("renders nothing without pages", () => {
    const { container } = render(<BookPreview pages={[]} label="Test" />);
    expect(container.firstChild).toBeNull();
  });

  it("has no controls for a single page", () => {
    render(<BookPreview pages={pages(1)} label="Test" />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("opens on pages 2-3, then reaches the back cover", () => {
    const { container } = render(<BookPreview pages={pages(4)} label="Test" />);
    expect(counter(container)).toBe("02–03 / 04");
    fireEvent.click(next());
    expect(counter(container)).toBe("04 / 04");
    expect(next().disabled).toBe(true);
  });

  it("goes back to the cover", () => {
    const { container } = render(<BookPreview pages={pages(4)} label="Test" />);
    fireEvent.click(screen.getByRole("button", { name: "Page précédente" }));
    expect(counter(container)).toBe("01 / 04");
  });

  it("ends on a full spread with an odd count", () => {
    const { container } = render(<BookPreview pages={pages(5)} label="Test" />);
    fireEvent.click(next());
    expect(counter(container)).toBe("04–05 / 05");
    expect(next().disabled).toBe(true);
  });

  it("turns with the arrow keys", () => {
    const { container } = render(<BookPreview pages={pages(4)} label="Test" />);
    fireEvent.keyDown(screen.getByRole("group", { name: "Test" }), { key: "ArrowRight" });
    expect(counter(container)).toBe("04 / 04");
  });

  it("only loads the pages near the open ones", () => {
    const { container } = render(<BookPreview pages={pages(12)} label="Test" />);
    expect(container.querySelectorAll("img")).toHaveLength(5);
  });
});
