import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import SimilarTopicsNotice from "../components/SimilarTopicsNotice";
import { useT } from "../lib/i18n";

interface Degree {
  _id: string;
  name: string;
  shortName: string;
  level: "TFM" | "TFG";
}

const SKILL_OPTIONS = [
  "Machine Learning", "NLP", "Computer Vision", "Data Science",
  "Web Development", "Databases", "Security", "Robotics",
  "Distributed Systems", "Cloud Computing",
];

export default function CreateTopic() {
  const t = useT();
  const navigate = useNavigate();
  const [degrees, setDegrees] = useState<Degree[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [department, setDepartment] = useState("");
  const [type, setType] = useState<"TFM" | "TFG">("TFM");
  const [selectedDegrees, setSelectedDegrees] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [totalSpots, setTotalSpots] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<{ degrees: Degree[] }>("/degrees").then((res) => setDegrees(res.data.degrees));
  }, []);

  function toggleDegree(id: string) {
    setSelectedDegrees((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  }

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  async function handleSubmit(e: React.FormEvent, publish: boolean) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/topics", {
        title,
        description,
        department,
        type,
        degrees: selectedDegrees,
        skills,
        totalSpots,
        status: publish ? "active" : "draft",
      });
      navigate("/");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string; errors?: { message: string }[] } } })
          ?.response?.data;
      setError(msg?.errors?.[0]?.message || msg?.message || t("createTopic.createError"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("createTopic.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("createTopic.subtitle")}
          </p>
        </div>

        <form className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          {error && (
            <div className="mb-3 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">{t("createTopic.titleLabel")}</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={5}
            className="w-full mb-3 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
            placeholder={t("createTopic.titlePlaceholder")}
          />

          <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">{t("createTopic.descriptionLabel")}</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            minLength={20}
            rows={4}
            className="w-full mb-3 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand/40"
            placeholder={t("createTopic.descriptionPlaceholder")}
          />

          <SimilarTopicsNotice
            audience="tutor"
            title={title}
            description={description}
            skills={skills}
            className="mb-3"
          />

          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">{t("createTopic.departmentLabel")}</label>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
                placeholder={t("createTopic.departmentPlaceholder")}
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">{t("createTopic.typeLabel")}</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as "TFM" | "TFG")}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
              >
                <option value="TFM">TFM</option>
                <option value="TFG">TFG</option>
              </select>
            </div>
          </div>

          <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">
            {t("createTopic.degreesLabel")} <span className="text-slate-400 dark:text-slate-500">{t("createTopic.degreesHint")}</span>
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {degrees.map((d) => {
              const active = selectedDegrees.includes(d._id);
              return (
                <button
                  type="button"
                  key={d._id}
                  onClick={() => toggleDegree(d._id)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition ${
                    active
                      ? "bg-brand-light text-brand-dark border-brand-mid font-medium"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:border-brand-mid"
                  }`}
                >
                  {d.shortName}
                </button>
              );
            })}
            {degrees.length === 0 && (
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {t("createTopic.noDegrees")}
              </span>
            )}
          </div>

          <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">
            {t("createTopic.skillsLabel")} <span className="text-slate-400 dark:text-slate-500">{t("createTopic.skillsHint")}</span>
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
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

          <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">{t("createTopic.spotsLabel")}</label>
          <input
            type="number"
            min={1}
            value={totalSpots}
            onChange={(e) => setTotalSpots(Number(e.target.value))}
            className="w-24 mb-5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
          />

          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSubmit(e, false)}
              className="flex-1 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-60 transition"
            >
              {t("createTopic.saveDraft")}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSubmit(e, true)}
              className="flex-1 py-2 rounded-lg bg-brand-dark text-white text-sm font-medium hover:opacity-90 disabled:opacity-60 transition"
            >
              {saving ? t("createTopic.publishing") : t("createTopic.publish")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}