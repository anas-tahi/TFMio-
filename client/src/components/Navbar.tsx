import { useState, useRef, useEffect } from "react";
import { useAuth } from "../store/auth";
import { useUI } from "../store/ui";
import { useT } from "../lib/i18n";
import { displayFirstName } from "../lib/names";
import NotificationBell from "./NotificationBell";

function SunIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function ThemeToggle() {
  const theme = useUI((s) => s.theme);
  const toggleTheme = useUI((s) => s.toggleTheme);
  const t = useT();
  return (
    <button
      onClick={toggleTheme}
      title={t("theme.toggle")}
      aria-label={t("theme.toggle")}
      className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-brand-dark transition dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    >
      {theme === "light" ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}

function LangToggle() {
  const lang = useUI((s) => s.lang);
  const toggleLang = useUI((s) => s.toggleLang);
  return (
    <button
      onClick={toggleLang}
      title="ES / EN"
      aria-label="ES / EN"
      className="w-8 h-8 flex items-center justify-center rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-brand-dark transition dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    >
      {lang === "es" ? "EN" : "ES"}
    </button>
  );
}

const roleLinks: Record<string, { href: string; key: Parameters<ReturnType<typeof useT>>[0] }[]> = {
  student: [
    { href: "/", key: "nav.panel" },
    { href: "/my-works", key: "nav.myWork" },
    { href: "/recommendations", key: "nav.recommendations" },
    { href: "/propose-topic", key: "nav.proposeTopic" },
    { href: "/chat", key: "nav.messages" },
  ],
  tutor: [
    { href: "/", key: "nav.panel" },
    { href: "/my-works", key: "nav.myWorks" },
    { href: "/requests", key: "nav.requests" },
    { href: "/proposals", key: "nav.proposals" },
    { href: "/history", key: "nav.history" },
    { href: "/chat", key: "nav.messages" },
  ],
  coordinator: [
    { href: "/", key: "nav.panel" },
    { href: "/coordinator/matches", key: "nav.matches" },
    { href: "/coordinator/defense", key: "nav.defenses" },
    { href: "/coordinator/rubrics", key: "nav.rubrics" },
    { href: "/coordinator/history", key: "nav.history" },
    { href: "/coordinator/calendar", key: "nav.calendar" },
    { href: "/coordinator/pending-grades", key: "nav.pending" },
    { href: "/coordinator/grades", key: "nav.grades" },
  ],
};

// Where "Mi perfil" leads, per role. Coordinators have no editable profile.
const profileLinks: Record<string, string> = {
  student: "/profile-setup",
  tutor: "/tutor-profile",
};

export default function Navbar() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const t = useT();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (!user) return null;

  const links = roleLinks[user.role] ?? [];
  const profileHref = profileLinks[user.role];
  const firstName = displayFirstName(user.fullName);
  const roleLabelKey = `role.${user.role}` as Parameters<typeof t>[0];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 dark:bg-slate-900 dark:border-slate-700">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-6">
        <a href="/" className="text-xl font-bold text-brand-dark tracking-tight flex-shrink-0 dark:text-white">
          TFE<span className="text-brand">studio</span>
        </a>

        <nav className="hidden md:flex items-center gap-4 flex-1 whitespace-nowrap">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-slate-600 hover:text-brand-dark transition dark:text-slate-300 dark:hover:text-white"
            >
              {t(link.key)}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <LangToggle />
          <ThemeToggle />
          <NotificationBell />

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg px-2 py-1.5 transition dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span className="w-7 h-7 rounded-full bg-brand-light text-brand-dark flex items-center justify-center text-xs font-semibold dark:bg-brand-dark dark:text-brand-light">
                {firstName.charAt(0).toUpperCase()}
              </span>
              <span className="hidden sm:inline">{firstName}</span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-2 animate-fade-in dark:bg-slate-800 dark:border-slate-700">
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                  <div className="text-xs font-medium text-slate-800 dark:text-slate-100">{user.fullName}</div>
                  <div className="text-[11px] text-brand mt-0.5">{t(roleLabelKey)}</div>
                </div>
                {profileHref && (
                  <a
                    href={profileHref}
                    className="block px-4 py-2 text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    {t("nav.myProfile")}
                  </a>
                )}
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  {t("nav.logout")}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile nav links */}
      <nav className="md:hidden flex overflow-x-auto gap-4 px-4 pb-3 -mt-1">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="text-xs text-slate-600 whitespace-nowrap hover:text-brand-dark transition dark:text-slate-300 dark:hover:text-white"
          >
            {t(link.key)}
          </a>
        ))}
      </nav>
    </header>
  );
}
