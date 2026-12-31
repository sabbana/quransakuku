import Link from "next/link";

export type LogoProps = {
  className?: string;
};

export function Logo({ className = "" }: LogoProps) {
  const classes = ["qs-logo", className].filter(Boolean).join(" ");
  return (
    <Link href="/" className={classes} aria-label="Qur’an Saku — Beranda">
      <svg
        className="qs-logo-mark"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2.5 6.5c3-1.2 6.5-1 9.5 1 3-2 6.5-2.2 9.5-1v11c-3-1.2-6.5-1-9.5 1-3-2-6.5-2.2-9.5-1z" />
        <path d="M12 7.5v11" />
      </svg>
      <span>Qur’an Saku</span>
    </Link>
  );
}
