import { useT } from "../lib/i18n";

export default function Footer() {
  const t = useT();
  return (
    <footer className="border-t border-slate-200 bg-white mt-auto dark:bg-slate-900 dark:border-slate-700">
      <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-brand-dark dark:text-white">
            TFE<span className="text-brand">studio</span>
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500">{t("footer.school")}</span>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>{t("footer.thesis")}</span>
          <span className="text-slate-300 dark:text-slate-600">·</span>
          <span>{t("footer.tutor")}</span>
        </div>
      </div>
    </footer>
  );
}
