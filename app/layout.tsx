import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { RegisterServiceWorker } from "./register-service-worker";
import "./styles.css";

export const metadata: Metadata = {
  title: "Qur’an Saku",
  description: "Ruang untuk membaca, menyimak, dan belajar Al-Qur’an.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#204638" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
