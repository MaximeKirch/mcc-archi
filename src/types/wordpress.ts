import type { ContactLabels, HomeLabels, ProjectLabels } from "#/config/labels.ts";

export default interface WordPressProject {
  id: number;
  slug: string;
  modified: string;
  categories: number[];
  title: {
    rendered: string;
  };
  acf: {
    title: string;
    description: string;
    annee: number;
    architecture_localisation: string;
    // Thumbnail of the cards.
    architecture_cover_image: string;
    // Hero of the project page; empty = the thumbnail.
    photo_couverture?: string | false;
    // Free key/value rows of the spec card, in the order the client set.
    infos?: { cle: string; valeur: string }[] | false;
    // Ordered photos with their caption. Replaces image_1..image_10.
    galerie?: { image: string | false; legende?: string }[] | false;
    image_1: string | false;
    image_2: string | false;
    image_3: string | false;
    image_4: string | false;
    image_5: string | false;
    image_6: string | false;
    image_7: string | false;
    image_8: string | false;
    image_9: string | false;
    image_10: string | false;
  };
}

export interface WordPressPage<Acf> {
  id: number;
  slug: string;
  title: { rendered: string };
  acf: Acf & SeoFields;
}

export interface SeoFields {
  seo_titre: string;
  seo_description: string;
}

export interface AccompanimentItem {
  numero: string;
  libelle: string;
  texte: string;
  texte_lien: string;
  cible_lien: string;
  // Both missing before the backend fields exist.
  photo?: AcfImage;
  // Minimal WYSIWYG html, one bullet per line.
  puces?: string;
}

export interface HomeAcf {
  accroche: string;
  // Moved out of `libelles` into the Contenu tab; the old value still counts.
  titre_accompagnement?: string;
  accompagnement: AcfList<AccompanimentItem>;
  // Words carved on the wall under the missions, most important first.
  mots_cles?: AcfList<{ mot?: string }>;
  libelles?: Partial<HomeLabels>;
}

export interface WordPressImage {
  url: string;
  alt: string;
  width: number;
  height: number;
  sizes: Record<string, string | number>;
}

type AcfList<T> = T[] | false | "";
type AcfImage = WordPressImage | false | null;

export interface CarouselSlide {
  image: AcfImage;
  titre: string;
  // Missing before the backend field exists.
  legende?: string;
  // Gone once merged into `texte` by the backend script.
  texte_court?: string;
  texte: string;
}

// Flexible content row: `acf_fc_layout` names the layout.
interface AcfSection {
  titre: string;
  ancre: string;
  // Card photo in the page hero. Missing before the backend field exists.
  photo?: AcfImage;
}

export type AtelierBloc = { titre: string } & (
  | {
      acf_fc_layout: "presentation" | "presentation_carrousel";
      accroche: string;
      texte_principal: string;
      texte_secondaire: string;
      citation: string;
      texte_final: string;
      // Only on presentation_carrousel (on presentation before the migration).
      carrousel?: AcfList<CarouselSlide>;
    }
  | { acf_fc_layout: "texte"; accroche?: string; texte: string; texte_lien: string; cible_lien: string }
  | { acf_fc_layout: "liste"; intro: string; elements: AcfList<{ titre: string; texte: string }> }
  | { acf_fc_layout: "texte_riche"; contenu: string }
  | {
      acf_fc_layout: "diplomes";
      // Missing until the backend field ships.
      titre_groupe?: string;
      elements: AcfList<{ lieu: string; intitule: string }>;
    }
  | {
      acf_fc_layout: "missions";
      accroche?: string;
      // Card layout (blocks with formules).
      grand_titre?: string;
      introduction?: string;
      conclusion?: string;
      libelle_focus?: string;
      aide_definition?: string;
      colonnes?: AcfList<{ titre: string; missions: AcfList<{ libelle: string; definition: string }> }>;
      // definition, texte: minimal WYSIWYG html (bold, italic), or plain text before it.
      formules?: AcfList<{ titre: string; texte: string; photo?: AcfImage }>;
      lien_formules?: string;
    }
  | {
      acf_fc_layout: "encadre";
      texte: string;
      texte_bouton: string;
      email: string;
      apercu_pages?: WordPressImage[] | false | "";
    }
);

export interface AtelierSection extends AcfSection {
  acf_fc_layout: "section";
  blocs: AcfList<AtelierBloc>;
}

export interface AtelierAcf {
  sections: AcfList<AtelierSection>;
}

export interface RechercheFiche {
  titre: string;
  annee: string;
  etiquette: string;
  pdf: { url: string; filename: string } | false | null;
  // Gallery; a single image before the backend change.
  couverture: AcfList<WordPressImage> | AcfImage;
  resume: string;
}

export interface SavoirFaireFiche {
  titre: string;
  dates: string;
  etiquette: string;
  lieu: string;
  photo: AcfList<WordPressImage> | AcfImage;
  description: string;
}

export type PortfolioSection = AcfSection &
  (
    | { acf_fc_layout: "projets" }
    | { acf_fc_layout: "recherches"; texte_lien: string; fiches: AcfList<RechercheFiche> }
    | { acf_fc_layout: "savoir_faire"; fiches: AcfList<SavoirFaireFiche> }
  );

export interface PortfolioAcf {
  sections: AcfList<PortfolioSection>;
  libelles_projet?: Partial<ProjectLabels>;
}

export type SocialNetwork = "facebook" | "instagram" | "linkedin";

export interface ContactAcf {
  titre_ligne_1: string;
  titre_ligne_2: string;
  intro: string;
  email: string;
  telephone: string;
  adresse: string;
  mention_intervention: string;
  reseaux: AcfList<{ reseau: SocialNetwork; url: string }>;
  libelles?: Partial<ContactLabels>;
}
