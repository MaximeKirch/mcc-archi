import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'
import appCss from '../styles.css?url'
import manrope from '../assets/fonts/manrope-latin.woff2?url'
import type { QueryClient } from '@tanstack/react-query'
import { siteConfig } from '../config/site'
import { contactPageQueryOptions } from '../queries/contact'
import { jsonLdScript, organizationJsonLd } from '../lib/seo'
import { trackLinkClicks, umamiScripts } from '../lib/analytics'
import { useEffect } from 'react'
import { INTRO_HEAD_SCRIPT } from '../components/intro/intro-state'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  // Footer social links on every page.
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(contactPageQueryOptions),
  head: ({ loaderData }) => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: siteConfig.name },
      { property: 'og:site_name', content: siteConfig.name },
      { property: 'og:locale', content: 'fr_FR' },
    ],
    // Intro script first: it must set its class before the first paint.
    scripts: [{ children: INTRO_HEAD_SCRIPT }, jsonLdScript(organizationJsonLd(loaderData?.acf)), ...umamiScripts()],
    links: [
      { rel: 'preload', as: 'font', type: 'font/woff2', href: manrope, crossOrigin: 'anonymous' },
      { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/favicon-48.png' },
      { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/favicon-96.png' },
      { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/favicon-192.png' },
      { rel: 'apple-touch-icon', href: '/favicon-192.png' },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  useEffect(trackLinkClicks, [])

  return (
    // The intro <head> script adds a class before React hydrates.
    <html lang="fr" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <TanStackDevtools
          config={{ position: 'bottom-right' }}
          plugins={[
            { name: 'Tanstack Router', render: <TanStackRouterDevtoolsPanel /> },
            TanStackQueryDevtools,
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
