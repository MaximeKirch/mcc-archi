// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Carousel, cutAt, wordEnds, type Slide } from "./Carousel.tsx";

const slides: Slide[] = ["Un", "Deux", "Trois"].map((titre) => ({
  image: null,
  titre,
  texte: `<p>${titre}</p>`,
}));

const active = (container: HTMLElement) => container.querySelector<HTMLElement>("[data-active]")!;
const activeTitle = (container: HTMLElement) => active(container).querySelector("h4")?.textContent;
const control = (container: HTMLElement, name: "prev" | "next") =>
  active(container).querySelector<HTMLButtonElement>(`[data-control="${name}"]`)!;

afterEach(cleanup);

describe("Carousel", () => {
  it("renders nothing without slides", () => {
    const { container } = render(<Carousel slides={[]} label="Test" />);
    expect(container.firstChild).toBeNull();
  });

  it("has no controls for a single slide", () => {
    render(<Carousel slides={slides.slice(0, 1)} label="Test" />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("loops both ways and announces the position", () => {
    const { container } = render(<Carousel slides={slides} label="Test" />);

    fireEvent.click(control(container, "prev"));
    expect(activeTitle(container)).toBe("Trois");
    expect(active(container).textContent).toContain("03 / 03");
    expect(container.querySelector("[aria-live]")?.textContent).toBe("Diapositive 3 sur 3");

    fireEvent.click(control(container, "next"));
    expect(activeTitle(container)).toBe("Un");
  });

  it("moves with arrow keys and keeps hidden slides inert", () => {
    const { container } = render(<Carousel slides={slides} label="Test" />);
    const group = screen.getByRole("group", { name: "Test" });

    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(activeTitle(container)).toBe("Deux");

    const inert = container.querySelectorAll("[aria-roledescription='diapositive'][inert]");
    expect(inert).toHaveLength(2);
  });

  it("puts one title above the image, with or without one", () => {
    const image = { url: "/a.jpg", alt: "", width: 800, height: 600, sizes: {} };
    const { container } = render(
      <Carousel slides={[{ ...slides[0], image }, slides[1]]} label="Test" />,
    );
    const titles = container.querySelectorAll("h4");
    expect(titles).toHaveLength(2);
    expect(titles[0].nextElementSibling?.firstElementChild?.tagName).toBe("IMG");
  });

  it("puts the caption between counter and arrows, no forced italic", () => {
    const image = { url: "/a.jpg", alt: "", width: 800, height: 800, sizes: {} };
    const withCaption = slides.map((s, i) => ({
      ...s,
      image,
      legende: i === 0 ? "Halle de 1920" : "",
      texte: "<p>Court <em>droit</em></p>",
    }));
    const { container } = render(<Carousel slides={withCaption} label="Test" />);
    expect(screen.getByText("Halle de 1920").className).toContain("col-start-2");
    const text = container.querySelector(".texte-riche:not([aria-hidden])");
    expect(text?.textContent).toBe("Court droit");
    expect(text?.classList.contains("italic")).toBe(false);
  });

  it("keeps a short text whole, without Voir plus", () => {
    const { container } = render(<Carousel slides={slides} label="Test" />);
    expect(container.querySelector("[data-suite]")).toBeNull();
    expect(active(container).textContent).toContain("Un");
  });

  it("keeps focus on the same button in the new slide", () => {
    const { container } = render(<Carousel slides={slides} label="Test" />);
    control(container, "next").focus();

    fireEvent.click(control(container, "next"));
    expect(document.activeElement).toBe(control(container, "next"));
  });
});

// jsdom has no layout: 5 words a line, 23px each; the image box is 115px (5 lines).
describe("Carousel text beside the image", () => {
  const image = { url: "/a.jpg", alt: "", width: 900, height: 1200, sizes: {} };
  const words = (n: number, from = 0) => Array.from({ length: n }, (_, i) => `mot${from + i}`).join(" ");
  const long = (titre: string) => ({ image, titre, texte: `<p>${words(30)}</p><p>${words(30, 30)}</p>` });
  const restore: (() => void)[] = [];

  const setup = (desktop: boolean) => {
    const rect = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = function () {
      const count = this.textContent?.match(/\S+/g)?.length ?? 0;
      return { height: Math.ceil(count / 5) * 23, width: 300 } as DOMRect;
    };
    const clientHeight = Object.getOwnPropertyDescriptor(Element.prototype, "clientHeight")!;
    Object.defineProperty(Element.prototype, "clientHeight", { configurable: true, get: () => 115 });
    const rects = Range.prototype.getClientRects;
    Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
    const style = window.getComputedStyle;
    window.getComputedStyle = (el: Element) => Object.assign(style(el), { lineHeight: "23px" });
    window.matchMedia = ((query: string) => ({ matches: desktop, media: query })) as typeof window.matchMedia;
    globalThis.ResizeObserver = class {
      constructor(private callback: ResizeObserverCallback) {}
      observe(target: Element) {
        const entry = { target, borderBoxSize: [{ blockSize: 0 }] } as unknown as ResizeObserverEntry;
        this.callback([entry], this as unknown as ResizeObserver);
      }
      disconnect() {}
      unobserve() {}
    } as unknown as typeof ResizeObserver;
    restore.push(() => {
      HTMLElement.prototype.getBoundingClientRect = rect;
      Object.defineProperty(Element.prototype, "clientHeight", clientHeight);
      Range.prototype.getClientRects = rects;
      window.getComputedStyle = style;
    });
  };

  afterEach(() => {
    restore.splice(0).forEach((undo) => undo());
    delete (globalThis as { ResizeObserver?: unknown }).ResizeObserver;
  });

  const shown = (container: HTMLElement) =>
    active(container).querySelector<HTMLElement>(".texte-riche:not(.invisible):not(.sr-only)")!;

  it("cuts a long text with … on desktop, the whole one still read", () => {
    setup(true);
    const { container } = render(<Carousel slides={[long("Un")]} label="Test" />);
    expect(shown(container).getAttribute("aria-hidden")).toBe("true");
    expect(shown(container).textContent).toMatch(/…$/);
    expect(shown(container).textContent).not.toContain("mot59");
    expect(active(container).querySelector(".sr-only")?.textContent).toContain("mot59");
    expect(active(container).querySelector("[data-suite]")).toBeNull();
  });

  it("shows the whole text below lg", () => {
    setup(false);
    const { container } = render(<Carousel slides={[long("Un")]} label="Test" />);
    expect(shown(container).textContent).toContain("mot59");
    expect(shown(container).hasAttribute("aria-hidden")).toBe(false);
  });

  it("never cuts after the last word, even with spaces after it", () => {
    const root = document.createElement("div");
    root.innerHTML = "<p>Un deux</p>\n<p>Trois quatre </p>\n";
    expect(wordEnds(root)).toEqual([
      [0, 2],
      [0, 7],
      [2, 5],
    ]);
  });

  it("cuts at a word, drops what follows and ends with …", () => {
    const root = document.createElement("div");
    root.innerHTML = "<p>Un <strong>deux, trois</strong></p><p>Quatre</p>";
    cutAt(root, [1, 5]);
    expect(root.innerHTML).toBe('<p style="text-align-last: justify;">Un <strong>deux…</strong></p>');
  });
});
