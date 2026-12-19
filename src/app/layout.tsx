import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import AppProviders from "@/components/providers/AppProviders";

export const metadata: Metadata = {
  title: {
    default: "PixelMart — Creative Studio & Digital Foundry",
    template: "%s · PixelMart",
  },
  description:
    "PixelMart is a curated digital asset foundry: UI kits, icons, fonts, 3D, templates, code and audio from independent creators. Discover with AI, pay securely, download instantly.",
  keywords: [
    "digital assets",
    "UI kits",
    "design templates",
    "icons",
    "fonts",
    "3D assets",
    "marketplace",
    "PixelMart",
  ],
};

export const viewport: Viewport = {
  themeColor: "#141416",
  width: "device-width",
  initialScale: 1,
};

/**
 * Applies the persisted theme before first paint so dark-mode users never see
 * a light flash. Kept inline (blocking) on purpose and mirrored by ThemeProvider.
 */
const THEME_SCRIPT = `(function(){try{var key="pixelmart-theme";var stored=localStorage.getItem(key);var prefersDark=window.matchMedia("(prefers-color-scheme: dark)").matches;var dark=stored==="dark"||(stored!=="light"&&prefersDark);var root=document.documentElement;root.classList.toggle("dark",dark);root.style.colorScheme=dark?"dark":"light";}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=DM+Sans:opsz,wght@9..40,100..1000&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full bg-paper font-sans text-ink antialiased">
        <AppProviders>{children}</AppProviders>
        <Toaster
          position="top-center"
          gutter={10}
          toastOptions={{
            duration: 3200,
            style: {
              background: "#141416",
              color: "#f6f1e7",
              borderRadius: "14px",
              padding: "10px 16px",
              fontSize: "13.5px",
              fontWeight: 500,
              maxWidth: "440px",
              boxShadow: "0 18px 40px -18px rgba(20,20,22,.55)",
            },
            success: { iconTheme: { primary: "#c9f24c", secondary: "#141416" } },
            error: { iconTheme: { primary: "#ff4d24", secondary: "#ffffff" } },
          }}
        />
      </body>
    </html>
  );
}
