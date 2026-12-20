import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { siteConfig } from "#/config/site.ts";
import { CONTACT_LABELS, withDefaults } from "#/config/labels.ts";
import { seoHead } from "#/lib/seo.ts";
import { contactPageQueryOptions } from "#/queries/contact.ts";
import { PageShell } from "#/components/page/PageShell.tsx";
import { ContactHero } from "#/components/contact/ContactHero.tsx";
import { ContactForm } from "#/components/contact/ContactForm.tsx";
import { ContactDetails } from "#/components/contact/ContactDetails.tsx";

export const Route = createFileRoute("/contact")({
  loader: async ({ context }) => {
    const page = await context.queryClient.ensureQueryData(contactPageQueryOptions);
    return { seo: page?.acf };
  },
  head: ({ loaderData }) =>
    seoHead(loaderData?.seo, {
      title: `Contact | ${siteConfig.name}`,
      description:
        "Contactez l'atelier Cuccà[sa] à Évisa, en Corse : projets de particuliers et collaborations avec les agences d'architecture.",
      path: "/contact",
    }),
  validateSearch: (search: Record<string, unknown>): { profil?: "particulier" | "agence"; message?: string } => ({
    profil: search.profil === "particulier" || search.profil === "agence" ? search.profil : undefined,
    message: typeof search.message === "string" ? search.message.slice(0, 1000) : undefined,
  }),
  component: ContactComponent,
});

function ContactComponent() {
  const { data: page } = useSuspenseQuery(contactPageQueryOptions);
  const contact = page?.acf ?? null;
  const labels = withDefaults(contact?.libelles, CONTACT_LABELS);
  const { profil, message } = Route.useSearch();

  return (
    <PageShell navLabel="Contact">
      <div className="mt-section md:mt-12 lg:grid lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="lg:pr-16">
          <ContactHero contact={contact} />
          <ContactForm fallbackEmail={contact?.email ?? ""} labels={labels} defaultProfil={profil} defaultMessage={message} />
        </div>
        <ContactDetails contact={contact} labels={labels} />
      </div>
    </PageShell>
  );
}
