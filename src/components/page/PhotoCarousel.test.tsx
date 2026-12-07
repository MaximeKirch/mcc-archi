// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { WordPressImage } from "#/types/wordpress.ts";
import { PhotoCarousel } from "./PhotoCarousel.tsx";

const images: WordPressImage[] = ["a", "b", "c"].map((name) => ({
  url: `https://example.com/${name}.jpg`,
  alt: name,
  width: 100,
  height: 100,
  sizes: {},
}));

const shown = () => screen.getAllByRole("img").map((img) => img.getAttribute("alt"));
const counter = (container: HTMLElement) => container.querySelector("[aria-hidden='true'].font-mono")?.textContent;

afterEach(cleanup);

const view = (list = images) =>
  render(<PhotoCarousel images={list} sizes="100vw" imageClass="" label="Test" />);

describe("PhotoCarousel", () => {
  it("shows a single photo without controls", () => {
    view(images.slice(0, 1));
    expect(shown()).toEqual(["a"]);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("loops both ways with the arrows", () => {
    const { container } = view();
    fireEvent.click(screen.getByLabelText("Photo précédente"));
    expect(shown()).toEqual(["c"]);
    expect(counter(container)).toBe("03 / 03");
    fireEvent.click(screen.getByLabelText("Photo suivante"));
    expect(shown()).toEqual(["a"]);
  });

  it("follows a swipe", () => {
    view();
    const stage = screen.getAllByRole("img")[0].parentElement!;
    fireEvent.pointerDown(stage, { pointerType: "touch", clientX: 200, clientY: 0 });
    fireEvent.pointerUp(stage, { pointerType: "touch", clientX: 100, clientY: 0 });
    expect(shown()).toEqual(["b"]);
  });

  it("follows the arrow keys", () => {
    view();
    fireEvent.keyDown(screen.getByRole("group"), { key: "ArrowLeft" });
    expect(shown()).toEqual(["c"]);
  });
});
