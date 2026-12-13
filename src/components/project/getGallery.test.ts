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
      }),
    );
    expect(photos).toEqual([
      { url: "b.jpg", legende: "Façade" },
      { url: "a.jpg", legende: "" },
    ]);
  });

  it("is empty when the project has no gallery", () => {
    expect(getGallery(projet({ galerie: false }))).toEqual([]);
    expect(getGallery(projet({}))).toEqual([]);
  });
});
