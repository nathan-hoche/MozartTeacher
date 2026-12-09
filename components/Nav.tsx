"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { getEngine } from "@/lib/engine";
import { useEngineState } from "@/lib/hooks";

const LINKS = [
  { href: "/learn", key: "nav.lessons" },
  { href: "/reading", key: "nav.reading" },
  { href: "/play", key: "nav.play" },
  { href: "/exam", key: "nav.exams" },
] as const;

function NavLinks({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const { t } = useTranslation();

  return (
    <nav className={className}>
      {LINKS.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13px] transition-colors sm:px-3 sm:text-sm ${
              active ? "bg-white/[0.06] text-ivory" : "text-muted hover:text-ivory"
            }`}
          >
            {t(link.key)}
          </Link>
        );
      })}
    </nav>
  );
}

function MicPill() {
  const { mic } = useEngineState();
  const { t } = useTranslation();

  const label =
    mic === "on"
      ? t("nav.micOn")
      : mic === "starting"
        ? t("nav.micStarting")
        : mic === "denied"
          ? t("nav.micDenied")
          : t("nav.micOff");

  const tone =
    mic === "on"
      ? "border-sage/40 text-sage"
      : mic === "denied" || mic === "error"
        ? "border-rose/40 text-rose"
        : "border-line-strong text-muted";

  return (
    <button
      type="button"
      onClick={() => {
        const engine = getEngine();
        if (mic === "on") engine.stopMic();
        else void engine.startMic();
      }}
      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors hover:bg-white/[0.04] ${tone}`}
      title={mic === "on" ? t("nav.stopListening") : t("nav.startListening")}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          mic === "on"
            ? "bg-sage live-dot"
            : mic === "denied" || mic === "error"
              ? "bg-rose"
              : "bg-line-strong"
        }`}
      />
      <span className="hidden sm:inline">{label}</span>
      <span className="sm:hidden">
        {mic === "on" ? t("nav.micOnShort") : t("nav.micOffShort")}
      </span>
    </button>
  );
}

export function Nav() {
  const { t } = useTranslation();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
        <div className="flex h-14 items-center gap-3 sm:h-16 sm:gap-6">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <g stroke="#e6b566" strokeWidth="1.1" opacity="0.9">
                <path d="M3 6h18M3 9h18M3 12h18M3 15h18M3 18h18" />
              </g>
              <ellipse
                cx="9.5"
                cy="15"
                rx="3"
                ry="2.2"
                fill="#e6b566"
                transform="rotate(-18 9.5 15)"
              />
              <path d="M12.4 14.6V6.2" stroke="#e6b566" strokeWidth="1.3" />
              <ellipse
                cx="17"
                cy="12"
                rx="2.6"
                ry="1.9"
                fill="#e6b566"
                transform="rotate(-18 17 12)"
              />
              <path d="M19.5 11.7V5.5" stroke="#e6b566" strokeWidth="1.3" />
            </svg>
            <span className="display whitespace-nowrap text-[1.15rem] leading-none text-ivory sm:text-[1.35rem]">
              Mozart<span className="hidden sm:inline"> Teacher</span>
            </span>
          </Link>

          <NavLinks className="hidden min-w-0 flex-1 items-center gap-1 sm:flex" />

          <div className="ml-auto flex items-center gap-2 sm:ml-0">
            <Link
              href="/settings"
              aria-label={t("nav.settings")}
              title={t("nav.settings")}
              className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
                pathname === "/settings"
                  ? "border-brass/50 text-brass"
                  : "border-line text-muted hover:border-line-strong hover:text-ivory"
              }`}
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                <path
                  d="M8 10.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M8 1.6v1.6M8 12.8v1.6M2.6 8H1M15 8h-1.6M3.9 3.9 2.8 2.8M13.2 13.2l-1.1-1.1M3.9 12.1 2.8 13.2M13.2 2.8l-1.1 1.1"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </Link>
            <LanguageSwitch />
            <MicPill />
          </div>
        </div>

        <NavLinks className="flex flex-wrap items-center gap-1 pb-2 sm:hidden" />
      </div>
    </header>
  );
}
