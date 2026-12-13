import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { siteConfig } from "#/config/site.ts";
import type WordPressProject from "#/types/wordpress.ts";
import { decodeEntities } from "#/lib/utils.ts";
import { normalizeUrl } from "#/lib/wp.ts";

function normalizeProjectUrls(project: WordPressProject): WordPressProject {
  return {
    ...project,
    title: { rendered: decodeEntities(project.title.rendered) },
    acf: {
      ...project.acf,
      architecture_cover_image: normalizeUrl(project.acf.architecture_cover_image) as string,
      photo_couverture: normalizeUrl(project.acf.photo_couverture || false),
      galerie: Array.isArray(project.acf.galerie)
        ? project.acf.galerie.map((p) => ({ ...p, image: normalizeUrl(p.image || false) }))
        : false,
    },
  };
}

export async function fetchProjects(): Promise<WordPressProject[]> {
  const response = await fetch(
    `${siteConfig.apiUrl}/posts?per_page=100&orderby=menu_order&order=asc&${siteConfig.acfFormatParam}`,
  );
  if (!response.ok) {
    throw new Error("Erreur lors de la récupération des projets");
  }
  const projects: WordPressProject[] = await response.json();
  return projects.map(normalizeProjectUrls);
}

export const projectsQueryOptions = queryOptions({
  queryKey: ["projects"],
  queryFn: fetchProjects,
});

async function fetchProjectBySlug(slug: string): Promise<WordPressProject> {
  const response = await fetch(
    `${siteConfig.apiUrl}/posts?slug=${slug}&${siteConfig.acfFormatParam}`,
  );
  if (!response.ok) {
    throw new Error("Erreur lors de la récupération du projet");
  }
  const data: WordPressProject[] = await response.json();
  if (data.length === 0) {
    throw notFound();
  }
  return normalizeProjectUrls(data[0]);
}

export const projectBySlugQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["project", slug],
    queryFn: () => fetchProjectBySlug(slug),
  });
