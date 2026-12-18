import { useEffect, useState } from "react";
import api from "../lib/api";
import { useT } from "../lib/i18n";
import { useUI } from "../store/ui";

interface StudentRef {
  fullName: string;
  email: string;
}
interface TutorRef {
  fullName: string;
}
interface TopicRef {
  title: string;
}
interface Defense {
  date?: string;
}

interface WorkItem {
  _id: string;
  student: StudentRef;
  tutor: TutorRef;
  topic: TopicRef;
  stage: string;
  defense?: Defense;
}

export default function CoordinatorHistory() {
  const t = useT();
  const lang = useUI((s) => s.lang);
  const [items, setItems] = useState<WorkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<{ works: WorkItem[] }>("/history/coordinator")
      .then((res) => setItems(res.data.works))
      .catch(() => setError(t("coordHistory.loadError")))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("coordHistory.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("coordHistory.subtitle")}
          </p>
        </div>

        {loading && <div className="text-sm text-slate-500 dark:text-slate-400">{t("common.loading")}</div>}
        {error && (
          <div className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-center">
            {t("coordHistory.empty")}
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-950 text-left text-xs text-slate-500 dark:text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">{t("tutorHistory.colStudent")}</th>
                  <th className="px-4 py-3">{t("coordHistory.colTutor")}</th>
                  <th className="px-4 py-3">{t("tutorHistory.colTopic")}</th>
                  <th className="px-4 py-3">{t("tutorHistory.colStatus")}</th>
                  <th className="px-4 py-3">{t("tutorHistory.colDefenseDate")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="px-4 py-3">
                      <div className="text-slate-800 dark:text-slate-100">{item.student.fullName}</div>
                      <div className="text-xs text-slate-400 dark:text-slate-500">{item.student.email}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{item.tutor.fullName}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{item.topic.title}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {t((`stage.${item.stage}` as Parameters<typeof t>[0])) ?? item.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs">
                      {item.defense?.date
                        ? new Date(item.defense.date).toLocaleDateString(lang === "es" ? "es-ES" : "en-US")
                        : t("common.notScheduled")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}