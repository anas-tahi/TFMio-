import { create } from "zustand";

type Theme = "light" | "dark";
type Lang = "es" | "en";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "dark") root.classList.add("dark");
  else root.classList.remove("dark");
}

interface UIState {
  theme: Theme;
  lang: Lang;
  toggleTheme: () => void;
  toggleLang: () => void;
}

const storedTheme = (localStorage.getItem("tfestudio_theme") as Theme) || "light";
const storedLang = (localStorage.getItem("tfestudio_lang") as Lang) || "es";
applyTheme(storedTheme);

export const useUI = create<UIState>((set, get) => ({
  theme: storedTheme,
  lang: storedLang,

  toggleTheme: () => {
    const next: Theme = get().theme === "light" ? "dark" : "light";
    localStorage.setItem("tfestudio_theme", next);
    applyTheme(next);
    set({ theme: next });
  },

  toggleLang: () => {
    const next: Lang = get().lang === "es" ? "en" : "es";
    localStorage.setItem("tfestudio_lang", next);
    set({ lang: next });
  },
}));
