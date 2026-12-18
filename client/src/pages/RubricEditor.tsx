import { useEffect, useState } from "react";
import api from "../lib/api";
import { useT } from "../lib/i18n";

interface Criterion {
  name: string;
  maxPoints: number;
  weight: number;
}

interface RubricData {
  role: "tutor" | "jury";
  criteria: Criterion[];
  roleWeight: number;
}

// Mirrors server/src/config/gradingDefaults.ts (official UGR rule for the TFM:
// committee 70%, tutor 30%). Only used as the starting value for a rubric that
// hasn't been saved yet; the coordinator can change it freely.
const DEFAULT_ROLE_WEIGHT: Record<"tutor" | "jury", number> = {
  tutor: 0.3,
  jury: 0.7,
};

const emptyCriterion = (): Criterion => ({ name: "", maxPoints: 10, weight: 1 });

function RubricForm({
  role,
  initial,
  onSaved,
}: {
  role: "tutor" | "jury";
  initial?: RubricData;
  onSaved: () => void;
}) {
  const t = useT();
  const [criteria, setCriteria] = useState<Criterion[]>(
    initial?.criteria?.length ? initial.criteria : [emptyCriterion()]
  );
  const [roleWeight, setRoleWeight] = useState(initial?.roleWeight ?? DEFAULT_ROLE_WEIGHT[role]);
  const [saving, setSaving] = useState(false);

  function updateCriterion(i: number, field: keyof Criterion, value: string) {
    setCriteria((prev) =>
      prev.map((c, idx) =>
        idx === i
          ? { ...c, [field]: field === "name" ? value : Number(value) }
          : c
      )
    );
  }

  function addCriterion() {
    setCriteria((prev) => [...prev, emptyCriterion()]);
  }
  function removeCriterion(i: number) {
    setCriteria((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSave() {
    if (criteria.some((c) => !c.name.trim())) {
      alert(t("rubric.criteriaNameError"));
      return;
    }
    setSaving(true);
    try {
      await api.put("/rubrics", { role, criteria, roleWeight });
      onSaved();
    } catch (err: any) {
      alert(err?.response?.data?.message || t("rubric.saveError"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6">
      <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">
        {t("rubric.rubricOf")} {role === "tutor" ? t("rubric.tutor") : t("rubric.jury")}
      </div>

      <div className="space-y-2 mb-3">
        {criteria.map((c, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input
              value={c.name}
              onChange={(e) => updateCriterion(i, "name", e.target.value)}
              placeholder={t("rubric.criterionName")}
              className="flex-1 text-xs border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
            />
            <input
              type="number"
              value={c.maxPoints}
              onChange={(e) => updateCriterion(i, "maxPoints", e.target.value)}
              placeholder={t("rubric.max")}
              className="w-16 text-xs border border-slate-300 dark:border-slate-600 rounded-lg px-2 py-2"
            />
            <input
              type="number"
              step="0.1"
              value={c.weight}
              onChange={(e) => updateCriterion(i, "weight", e.target.value)}
              placeholder={t("rubric.weight")}
              className="w-16 text-xs border border-slate-300 dark:border-slate-600 rounded-lg px-2 py-2"
            />
            <button
              onClick={() => removeCriterion(i)}
              className="text-xs text-slate-400 dark:text-slate-500 hover:text-red-500"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={addCriterion}
        className="text-xs text-brand font-medium mb-4"
      >
        {t("rubric.addCriterion")}
      </button>

      <div className="flex items-center gap-2 mb-4">
        <label className="text-xs text-slate-500 dark:text-slate-400">
          {t("rubric.roleWeightLabel")}
        </label>
        <input
          type="number"
          step="0.1"
          min="0"
          max="1"
          value={roleWeight}
          onChange={(e) => setRoleWeight(Number(e.target.value))}
          className="w-20 text-xs border border-slate-300 dark:border-slate-600 rounded-lg px-2 py-2"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition disabled:opacity-60"
      >
        {saving ? t("rubric.saving") : t("rubric.save")}
      </button>
    </div>
  );
}

export default function RubricEditor() {
  const t = useT();
  const [rubrics, setRubrics] = useState<RubricData[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    api
      .get<{ rubrics: RubricData[] }>("/rubrics/mine")
      .then((res) => setRubrics(res.data.rubrics))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const tutorRubric = rubrics.find((r) => r.role === "tutor");
  const juryRubric = rubrics.find((r) => r.role === "jury");

  return (
    <div className="px-4 py-10">
      <div className="max-w-lg mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("rubricEditor.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("rubricEditor.subtitle")}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
            {t("rubricEditor.officialNote")}
          </p>
        </div>

        {loading ? (
          <div className="text-sm text-slate-500 dark:text-slate-400">{t("common.loading")}</div>
        ) : (
          <div className="space-y-4">
            <RubricForm role="tutor" initial={tutorRubric} onSaved={load} />
            <RubricForm role="jury" initial={juryRubric} onSaved={load} />
          </div>
        )}
      </div>
    </div>
  );
}