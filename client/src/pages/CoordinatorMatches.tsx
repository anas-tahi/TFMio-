import { useEffect, useState } from "react";
import api from "../lib/api";
import { useT } from "../lib/i18n";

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

interface WorkItem {
  _id: string;
  student: StudentRef;
  tutor: TutorRef;
  topic: TopicRef;
  coordinatorDecision: "pending" | "approved" | "rejected" | "not_reviewed";
}

export default function CoordinatorMatches() {
  const t = useT();
  const [items, setItems] = useState<WorkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deciding, setDeciding] = useState<Record<string, boolean>>({});

  function load() {
    setLoading(true);
    api
      .get<{ works: WorkItem[] }>("/coordinator/matches")
      .then((res) => setItems(res.data.works))
      .catch(() => setError(t("coordMatches.loadError")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(id: string, decision: "approved" | "rejected" | "not_reviewed") {
    setDeciding((s) => ({ ...s, [id]: true }));
    try {
      await api.patch(`/coordinator/matches/${id}/decision`, { decision });
      setItems((prev) => prev.filter((w) => w._id !== id));
    } catch {
      alert(t("coordMatches.decisionError"));
    } finally {
      setDeciding((s) => ({ ...s, [id]: false }));
    }
  }

  return (
    <div className="px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("coordMatches.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("coordMatches.subtitle")}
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
            {t("coordMatches.empty")}
          </div>
        )}

        <div className="space-y-3">
          {items.map((item) => (
            <div key={item._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.student.fullName}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{item.student.email}</div>

              <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                {t("common.topic")}: <span className="text-slate-700 dark:text-slate-300">{item.topic.title}</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t("myWorks.tutorLabel")}: <span className="text-slate-700 dark:text-slate-300">{item.tutor.fullName}</span>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <button
                  onClick={() => decide(item._id, "approved")}
                  disabled={deciding[item._id]}
                  className="text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition disabled:opacity-60"
                >
                  {t("coordMatches.approve")}
                </button>
                <button
                  onClick={() => decide(item._id, "rejected")}
                  disabled={deciding[item._id]}
                  className="text-xs px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition disabled:opacity-60"
                >
                  {t("coordMatches.reject")}
                </button>
                <button
                  onClick={() => decide(item._id, "not_reviewed")}
                  disabled={deciding[item._id]}
                  className="text-xs px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition disabled:opacity-60"
                >
                  {t("coordMatches.skip")}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}