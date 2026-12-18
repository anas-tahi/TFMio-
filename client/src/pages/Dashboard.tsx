import { useAuth } from "../store/auth";
import { displayFirstName } from "../lib/names";
import { useT, type TranslationKey } from "../lib/i18n";

const roleNextStepKeys: Record<string, TranslationKey[]> = {
  student: ["dashboard.student.step1", "dashboard.student.step2", "dashboard.student.step3"],
  tutor: ["dashboard.tutor.step1", "dashboard.tutor.step2", "dashboard.tutor.step3"],
  coordinator: ["dashboard.coordinator.step1", "dashboard.coordinator.step2", "dashboard.coordinator.step3"],
};

export default function Dashboard() {
  const t = useT();
  const user = useAuth((s) => s.user);

  if (!user) return null;

  const stepKeys = roleNextStepKeys[user.role] ?? [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
        {t("dashboard.greeting")} {displayFirstName(user.fullName)} 👋
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t("dashboard.welcome")}</p>

      <div className="mt-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">
          {t("dashboard.nextSteps")}
        </h2>
        <ul className="space-y-2">
          {stepKeys.map((key, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-brand-light text-brand-dark text-xs font-medium flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              {t(key)}
            </li>
          ))}
        </ul>

        {user.role === "student" && (
          <div className="flex flex-wrap gap-2 mt-4">
            <a
              href="/profile-setup"
              className="inline-block text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition"
            >
              {t("dashboard.completeProfile")}
            </a>
            <a
              href="/recommendations"
              className="inline-block text-xs px-4 py-2 rounded-lg border border-brand text-brand font-medium hover:bg-brand-light transition"
            >
              {t("dashboard.viewRecommendations")}
            </a>
            <a
              href="/propose-topic"
              className="inline-block text-xs px-4 py-2 rounded-lg border border-brand text-brand font-medium hover:bg-brand-light transition"
            >
              {t("dashboard.proposeTopic")}
            </a>
          </div>
        )}

        {user.role === "tutor" && (
          <div className="flex flex-wrap gap-2 mt-4">
            <a
              href="/topics/new"
              className="inline-block text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition"
            >
              {t("dashboard.publishTopic")}
            </a>
            <a
              href="/requests"
              className="inline-block text-xs px-4 py-2 rounded-lg border border-brand text-brand font-medium hover:bg-brand-light transition"
            >
              {t("dashboard.viewRequests")}
            </a>
            <a
              href="/final-decisions"
              className="inline-block text-xs px-4 py-2 rounded-lg border border-brand text-brand font-medium hover:bg-brand-light transition"
            >
              {t("dashboard.finalDecisions")}
            </a>
          </div>
        )}

        {user.role === "coordinator" && (
          <div className="flex flex-wrap gap-2 mt-4">
            <a
              href="/coordinator/matches"
              className="inline-block text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition"
            >
              {t("dashboard.reviewMatches")}
            </a>
            <a
              href="/coordinator/defense"
              className="inline-block text-xs px-4 py-2 rounded-lg border border-brand text-brand font-medium hover:bg-brand-light transition"
            >
              {t("dashboard.scheduleDefenses")}
            </a>
            <a
              href="/coordinator/rubrics"
              className="inline-block text-xs px-4 py-2 rounded-lg border border-brand text-brand font-medium hover:bg-brand-light transition"
            >
              {t("dashboard.rubrics")}
            </a>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t("dashboard.phase1")}</div>
          <div className="text-sm font-medium text-green-700 dark:text-green-400 mt-1">{t("dashboard.completed")}</div>
          <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">{t("dashboard.phase1Desc")}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t("dashboard.phase2")}</div>
          <div className="text-sm font-medium text-green-700 dark:text-green-400 mt-1">{t("dashboard.completed")}</div>
          <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">{t("dashboard.phase2Desc")}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t("dashboard.phase3")}</div>
          <div className="text-sm font-medium text-green-700 dark:text-green-400 mt-1">{t("dashboard.completed")}</div>
          <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">{t("dashboard.phase3Desc")}</div>
        </div>
      </div>
    </div>
  );
}