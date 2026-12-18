import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../store/auth";
import { useT } from "../lib/i18n";

const SKILL_OPTIONS = [
  "Machine Learning", "NLP", "Computer Vision", "Data Science",
  "Web Development", "Databases", "Security", "Robotics",
  "Distributed Systems", "Cloud Computing",
];

const WORK_STYLES = [
  "Applied / engineering-focused",
  "Research-focused",
  "Balanced",
];

const workStyleKeys: Record<string, "workStyle.applied" | "workStyle.research" | "workStyle.balanced"> = {
  "Applied / engineering-focused": "workStyle.applied",
  "Research-focused": "workStyle.research",
  "Balanced": "workStyle.balanced",
};

export default function ProfileSetup() {
  const t = useT();
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const loadMe = useAuth((s) => s.loadMe);

  const [skills, setSkills] = useState<string[]>(user?.skills ?? []);
  const [interests, setInterests] = useState(user?.interests ?? "");
  const [workStyle, setWorkStyle] = useState(user?.workStyle ?? WORK_STYLES[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.put("/students/profile", { skills, interests, workStyle });
      await loadMe();
      navigate("/");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        t("profileSetup.saveError");
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("profileSetup.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("profileSetup.subtitle")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          {error && (
            <div className="mb-3 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">
            {t("profileSetup.skillsLabel")} <span className="text-slate-400 dark:text-slate-500">{t("profileSetup.skillsHint")}</span>
          </label>
          <div className="flex flex-wrap gap-2 mb-4">
            {SKILL_OPTIONS.map((skill) => {
              const active = skills.includes(skill);
              return (
                <button
                  type="button"
                  key={skill}
                  onClick={() => toggleSkill(skill)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition ${
                    active
                      ? "bg-brand-light text-brand-dark border-brand-mid font-medium"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-brand-mid"
                  }`}
                >
                  {skill}
                </button>
              );
            })}
          </div>

          <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">
            {t("profileSetup.interestsLabel")} <span className="text-slate-400 dark:text-slate-500">{t("profileSetup.interestsHint")}</span>
          </label>
          <textarea
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            rows={3}
            className="w-full mb-4 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand/40"
            placeholder={t("profileSetup.interestsPlaceholder")}
          />

          <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">{t("profileSetup.workStyleLabel")}</label>
          <select
            value={workStyle}
            onChange={(e) => setWorkStyle(e.target.value)}
            className="w-full mb-5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
          >
            {WORK_STYLES.map((ws) => (
              <option key={ws} value={ws}>{t(workStyleKeys[ws])}</option>
            ))}
          </select>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2 rounded-lg bg-brand-dark text-white text-sm font-medium hover:opacity-90 disabled:opacity-60 transition"
          >
            {saving ? t("profileSetup.saving") : t("profileSetup.save")}
          </button>
        </form>
      </div>
    </div>
  );
}