import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { buildLightThemeCss } from "@/lib/theme/light-theme";
import { loadLightTheme } from "@/lib/theme/load-light-theme";
import "./globals.css";

/** Headings: confident, modern geometric sans. */
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

/** Body text: built for screens, the most readable at small sizes. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

/** Labels, status panel and code. */
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Israel — Full-Stack Developer",
  description:
    "Israel builds the systems behind the interface — React and Next.js on the front end, Node.js and TypeScript services underneath.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Admin-chosen light-mode palette (/admin/theme). Only hex colours make it
  // into this CSS (see normalizeLightTheme), so inlining it is safe.
  const lightThemeCss = buildLightThemeCss(await loadLightTheme());

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      {lightThemeCss ? (
        <head>
          <style id="light-theme" dangerouslySetInnerHTML={{ __html: lightThemeCss }} />
        </head>
      ) : null}
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
