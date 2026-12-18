import { useEffect, useState } from "react";
import api from "../lib/api";
import { useT } from "../lib/i18n";

interface Degree {
  matchingDeadline?: string;
  submissionDeadline?: string;
  presentationPeriodStart?: string;
  presentationPeriodEnd?: string;
  gradingDays?: number;
}

function toInputDate(iso?: string) {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export default function CoordinatorCalendar() {
  const t = useT();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const [matchingDeadline, setMatchingDeadline] = useState("");
  const [submissionDeadline, setSubmissionDeadline] = useState("");
  const [presentationPeriodStart, setPresentationPeriodStart] = useState("");
  const [presentationPeriodEnd, setPresentationPeriodEnd] = useState("");
  // Kept as text so an empty box is different from a real number.
  const [gradingDays, setGradingDays] = useState("7");

  useEffect(() => {
    api
      .get<{ degree: Degree }>("/degrees/calendar/mine")
      .then((res) => {
        const d = res.data.degree;
        setMatchingDeadline(toInputDate(d.matchingDeadline));
        setSubmissionDeadline(toInputDate(d.submissionDeadline));
        setPresentationPeriodStart(toInputDate(d.presentationPeriodStart));
        setPresentationPeriodEnd(toInputDate(d.presentationPeriodEnd));
        setGradingDays(String(d.gradingDays ?? 7));
      })
      .catch(() => setError(t("coordCalendar.loadError")))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await api.patch<{ degree: Degree }>("/degrees/calendar/mine", {
        matchingDeadline: matchingDeadline || null,
        submissionDeadline: submissionDeadline || null,
        presentationPeriodStart: presentationPeriodStart || null,
        presentationPeriodEnd: presentationPeriodEnd || null,
        // An empty box sends nothing, so the saved number stays as it is.
        gradingDays: gradingDays.trim() === "" ? undefined : Number(gradingDays),
      });
      // Show the number the server actually saved (it keeps it between 1 and 60).
      if (res.data.degree?.gradingDays !== undefined) {
        setGradingDays(String(res.data.degree.gradingDays));
      }
      setSaved(true);
    } catch {
      alert(t("coordCalendar.saveError"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDownloadReport() {
    const res = await api.get("/reports/assignments", { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "asignaciones-tfm.pdf");
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <div className="px-4 py-10">
      <div className="max-w-lg mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("coordCalendar.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("coordCalendar.subtitle")}
          </p>
        </div>

        {loading && <div className="text-sm text-slate-500 dark:text-slate-400">{t("common.loading")}</div>}
        {error && (
          <div className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {!loading && !error && (
          <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 space-y-4">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">
                {t("coordCalendar.matchingDeadline")}
              </label>
              <input
                type="date"
                value={matchingDeadline}
                onChange={(e) => setMatchingDeadline(e.target.value)}
                className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">
                {t("coordCalendar.submissionDeadline")}
              </label>
              <input
                type="date"
                value={submissionDeadline}
                onChange={(e) => setSubmissionDeadline(e.target.value)}
                className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">
                  {t("coordCalendar.presentationStart")}
                </label>
                <input
                  type="date"
                  value={presentationPeriodStart}
                  onChange={(e) => setPresentationPeriodStart(e.target.value)}
                  className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">
                  {t("coordCalendar.presentationEnd")}
                </label>
                <input
                  type="date"
                  value={presentationPeriodEnd}
                  onChange={(e) => setPresentationPeriodEnd(e.target.value)}
                  className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">
                {t("coordCalendar.gradingDaysLabel")}
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={gradingDays}
                onChange={(e) => {
                  setSaved(false);
                  setGradingDays(e.target.value);
                }}
                className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
              />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                {t("coordCalendar.gradingDaysHint")}
              </p>
            </div>

            {saved && (
              <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                {t("coordCalendar.savedOk")}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full text-xs px-4 py-2.5 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition disabled:opacity-60"
            >
              {saving ? t("coordCalendar.saving") : t("coordCalendar.save")}
            </button>
          </form>
        )}

        <button
          onClick={handleDownloadReport}
          className="w-full mt-4 text-xs px-4 py-2.5 rounded-lg border border-brand text-brand font-medium hover:bg-brand-light transition"
        >
          {t("coordCalendar.downloadReport")}
        </button>
      </div>
    </div>
  );
}