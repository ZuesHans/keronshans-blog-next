import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import "@/themes/graphite/graphite.css";
import "@/themes/graphite/ember.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { PageTitleChanger } from "@/components/PageTitleChanger";
import Navigation from "@/components/Navigation";
import { getTheme } from "@/themes/registry";
import { paletteScript } from "@/themes/palette";
import { ViewTransitions } from "next-view-transitions";
import { getSiteConfig } from "@/lib/site";

export function generateMetadata(): Metadata {
  const site = getSiteConfig();
  return { title: site.title, description: site.description, icons: { icon: site.author.avatar } };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = getSiteConfig();
  return (
    <ViewTransitions>
      <html lang="zh-CN" suppressHydrationWarning>
        <head><script dangerouslySetInnerHTML={{ __html: paletteScript }} /></head>
        <body className={`font-body transition-colors duration-300 min-h-screen ${getTheme().className}`}>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
            <PageTitleChanger title={site.title} />
            <Navigation site={site} />
            <main className="pt-16">{children}</main>
          </ThemeProvider>
        </body>
      </html>
    </ViewTransitions>
  );
}
