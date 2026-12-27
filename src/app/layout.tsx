import type { Metadata } from "next";
import "@fontsource-variable/source-sans-3";
import "@fontsource-variable/noto-sans-sc";
import "@fontsource-variable/lora";
import "@fontsource-variable/jetbrains-mono";
import "katex/dist/katex.min.css";
import "./globals.css";
import "@/themes/graphite/graphite.css";
import "@/themes/graphite/ember.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { PageTitleChanger } from "@/components/PageTitleChanger";
import Navigation from "@/components/Navigation";
import "@/themes/atlas.css";
import "@/themes/atlas-extra.css";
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
        <body className="atlas-shell">
          <ThemeProvider attribute="class" forcedTheme="light" enableSystem={false}>
            <PageTitleChanger title={site.title} />
            <Navigation site={site} />
            <main className="atlas-main">{children}</main>
            <footer className="atlas-footer">© {site.author.name}<a href="#top">回到顶部 ↑</a></footer>
          </ThemeProvider>
        </body>
      </html>
    </ViewTransitions>
  );
}
