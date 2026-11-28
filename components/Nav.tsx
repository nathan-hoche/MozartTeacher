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
            <LanguageSwitch />
            <MicPill />
          </div>
        </div>

        <NavLinks className="flex items-center gap-1 pb-2 sm:hidden" />
      </div>
    </header>
  );
}
