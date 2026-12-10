import { describe, expect, it } from "vitest";
import { livrablesDe } from "./livrables.ts";

describe("livrablesDe", () => {
  it("splits the deliverables off the text, as typed in WordPress", () => {
    const { texte, livrables } = livrablesDe(
      '<p>Analyse.</p>\n<p><span class="taille-petit"><strong><em>LIVRABLES :<span>  </span>Plans / Coupes • Note d&rsquo;analyse •<span>  </span>Budget</em></strong></span></p>\n',
    );
    expect(texte.trim()).toBe("<p>Analyse.</p>");
    expect(livrables).toEqual(["Plans / Coupes", "Note d&rsquo;analyse", "Budget"]);
  });

  it("leaves a definition without deliverables whole", () => {
    expect(livrablesDe("<p>Analyse.</p>")).toEqual({ texte: "<p>Analyse.</p>", livrables: [] });
  });
});
