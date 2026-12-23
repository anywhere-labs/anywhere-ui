"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "next-themes"
import { usePathname } from "next/navigation"
import { Suspense, useState } from "react"

import { DocumentTitle } from "@/components/document-title"
import { HtmlLang, useI18n } from "@/components/i18n-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { WebContextMenuHost } from "@/components/ui/web-context-menu-host"
import { APP_CONFIG } from "@/lib/config"
import type { MessageKey } from "@/lib/i18n"

const ROUTE_TITLE_KEYS: Array<[string, MessageKey]> = [
  ["/account/profile", "shell.navProfile"],
  ["/account/appearance", "shell.navAppearance"],
  ["/account/gallery", "shell.navGallery"],
  ["/account", "shell.navHome"],
  ["/workbench", "shell.navWorkbench"],
  ["/admin/items", "shell.navItems"],
  ["/admin/settings", "shell.navSettings"],
  ["/admin", "shell.navOverview"],
  ["/sign-in", "signIn.title"],
]

function ConsoleDocumentTitle() {
  const pathname = usePathname()
  const { t } = useI18n()
  const match = ROUTE_TITLE_KEYS.find(
    ([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
  const title = match ? `${t(match[1])} · ${APP_CONFIG.brandName}` : APP_CONFIG.brandName
  return <DocumentTitle title={title} />
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { refetchOnWindowFocus: false, retry: false },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem
        disableTransitionOnChange
      >
        <TooltipProvider>
          <HtmlLang />
          <Suspense fallback={null}>
            <ConsoleDocumentTitle />
          </Suspense>
          {children}
          <WebContextMenuHost />
          <Toaster position="top-center" />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
