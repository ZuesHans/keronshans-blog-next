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
import { BLOG_AVATAR } from "@/lib/identity";
import { ViewTransitions } from "next-view-transitions";

export const metadata: Metadata = {
  title: "Keronshans",
  description: "Keronshans",
  icons: { icon: BLOG_AVATAR },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ViewTransitions>
      <html lang="zh-CN" suppressHydrationWarning>
        <head><script dangerouslySetInnerHTML={{ __html: paletteScript }} /></head>
        <body className={`font-body transition-colors duration-300 min-h-screen ${getTheme().className}`}>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
            <PageTitleChanger />
            <Navigation />
            <main className="pt-16">{children}</main>
          </ThemeProvider>
        </body>
      </html>
    </ViewTransitions>
  );
}
