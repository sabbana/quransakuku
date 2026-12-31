import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AppShell } from "./components/AppShell";
import { ThemeProvider } from "./components/ThemeProvider";
import { THEME_INIT_SCRIPT } from "./lib/theme";
import { RegisterServiceWorker } from "./register-service-worker";
import "./styles/tokens.css";
import "./styles/components.css";
import "./styles.css";

export const metadata: Metadata = {
  title: "Qur’an Saku",
  description: "Ruang untuk membaca, menyimak, dan belajar Al-Qur’an.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F6F0" },
    { media: "(prefers-color-scheme: dark)", color: "#111C19" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: Static pre-hydration theme script with no user input. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>
          <AppShell>{children}</AppShell>
          <RegisterServiceWorker />
        </ThemeProvider>
      </body>
    </html>
  );
}
