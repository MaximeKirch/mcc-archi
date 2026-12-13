import { describe, expect, it } from "vitest";
import type WordPressProject from "#/types/wordpress.ts";
import { getGallery } from "./ProjectDetail.tsx";

const projet = (acf: Record<string, unknown>) => ({ acf }) as unknown as WordPressProject;

describe("getGallery", () => {
  it("keeps the gallery order and captions, skips rows without a photo", () => {
    const photos = getGallery(
      projet({
        galerie: [
          { image: "b.jpg", legende: " Façade " },
          { image: false, legende: "vide" },
          { image: "a.jpg" },
        ],
        image_1: "old.jpg",
      }),
    );
    expect(photos).toEqual([
      { url: "b.jpg", legende: "Façade" },
      { url: "a.jpg", legende: "" },
    ]);
  });

  it("falls back to image_1..6 before migration", () => {
    expect(getGallery(projet({ galerie: false, image_1: "x.jpg", image_2: false }))).toEqual([
      { url: "x.jpg", legende: "" },
    ]);
  });
});
