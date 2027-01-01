"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { ExploreIcon, HomeIcon, LibraryIcon, QuranIcon, SettingsIcon } from "./NavIcons";

export type NavItem = {
  href: "/" | "/quran" | "/explore" | "/library" | "/settings";
  label: string;
  renderIcon: () => ReactNode;
};

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Beranda", renderIcon: () => <HomeIcon /> },
  { href: "/quran", label: "Al-Qur’an", renderIcon: () => <QuranIcon /> },
  { href: "/explore", label: "Jelajahi", renderIcon: () => <ExploreIcon /> },
  { href: "/library", label: "Koleksi", renderIcon: () => <LibraryIcon /> },
  { href: "/settings", label: "Pengaturan", renderIcon: () => <SettingsIcon /> },
];

function isRouteActive(pathname: string, href: string): boolean {
  const normalized = pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (href === "/") return normalized === "/";
  return normalized === href || normalized.startsWith(`${href}/`);
}

export type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname() || "/";

  return (
    <div className="qs-shell">
      <a href="#main-content" className="qs-skip-link">
        Lewati ke konten utama
      </a>

      <header className="qs-mobile-header">
        <Logo />
      </header>

      <aside className="qs-rail" aria-label="Bilah samping Qur’an Saku">
        <Logo className="qs-rail-logo" />
        <nav className="qs-rail-nav" aria-label="Navigasi utama">
          <ul className="qs-rail-list">
            {NAV_ITEMS.map(({ href, label, renderIcon }) => {
              const active = isRouteActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className="qs-nav-link"
                    aria-current={active ? "page" : undefined}
                  >
                    <span className="qs-nav-icon" aria-hidden="true">
                      {renderIcon()}
                    </span>
                    <span>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <p className="qs-rail-note">
          Tanpa iklan, tanpa pelacakan, tanpa login wajib.
        </p>
      </aside>

      <div className="qs-content-column">
        <main id="main-content" tabIndex={-1} className="qs-main">
          {children}
        </main>
        <footer className="qs-footer">
          <p>
            Qur’an Saku — perangkat lunak sumber terbuka (GNU AGPL-3.0). Konten Al-Qur’an,
            terjemahan, tafsir, dan audio hanya ditampilkan setelah sumber serta izin terverifikasi.
          </p>
        </footer>
      </div>

      <nav className="qs-bottom-nav" aria-label="Navigasi utama bawah">
        <ul className="qs-bottom-list">
          {NAV_ITEMS.map(({ href, label, renderIcon }) => {
            const active = isRouteActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className="qs-bottom-link"
                  aria-current={active ? "page" : undefined}
                >
                  <span className="qs-nav-icon" aria-hidden="true">
                    {renderIcon()}
                  </span>
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
