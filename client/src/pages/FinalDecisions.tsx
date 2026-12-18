import { useEffect, useState } from "react";
import api from "../lib/api";
import { useT } from "../lib/i18n";

interface StudentRef {
  fullName: string;
  email: string;
}

interface TopicRef {
  title: string;
}

interface WorkItem {
  _id: string;
  student: StudentRef;
  topic: TopicRef;
  coordinatorDecision: "approved" | "rejected" | "not_reviewed";
  coordinatorNote?: string;
}

const coordinatorLabelKeys: Record<string, "finalDecisions.coordApproved" | "finalDecisions.coordRejected" | "finalDecisions.coordNotReviewed"> = {
  approved: "finalDecisions.coordApproved",
  rejected: "finalDecisions.coordRejected",
  not_reviewed: "finalDecisions.coordNotReviewed",
};
const coordinatorColors: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400",
  not_reviewed: "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400",
};

export default function FinalDecisions() {
  const t = useT();
  const [items, setItems] = useState<WorkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<Record<string, boolean>>({});

  function load() {
    setLoading(true);
    api
      .get<{ works: WorkItem[] }>("/final-decisions")
      .then((res) => setItems(res.data.works))
      .catch(() => setError(t("finalDecisions.loadError")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(id: string, decision: "confirm" | "cancel") {
    setBusy((s) => ({ ...s, [id]: true }));
    try {
      await api.patch(`/final-decisions/${id}/decision`, { decision });
      setItems((prev) => prev.filter((w) => w._id !== id));
    } catch (err: any) {
      alert(err?.response?.data?.message || t("finalDecisions.decisionError"));
    } finally {
      setBusy((s) => ({ ...s, [id]: false }));
    }
  }

  return (
    <div className="px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("finalDecisions.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("finalDecisions.subtitle")}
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
            {t("finalDecisions.empty")}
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

              <span
                className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full mt-3 ${
                  coordinatorColors[item.coordinatorDecision]
                }`}
              >
                {t(coordinatorLabelKeys[item.coordinatorDecision])}
              </span>

              {item.coordinatorNote && (
                <div className="mt-3 text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 rounded-lg px-3 py-2 leading-relaxed border border-slate-100 dark:border-slate-800">
                  <strong>{t("finalDecisions.coordNote")}</strong> {item.coordinatorNote}
                </div>
              )}

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => decide(item._id, "confirm")}
                  disabled={busy[item._id]}
                  className="text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition disabled:opacity-60"
                >
                  {t("finalDecisions.confirm")}
                </button>
                <button
                  onClick={() => decide(item._id, "cancel")}
                  disabled={busy[item._id]}
                  className="text-xs px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition disabled:opacity-60"
                >
                  {t("finalDecisions.cancel")}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}