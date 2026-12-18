import { useEffect, useState } from "react";
import api from "../lib/api";
import { useT } from "../lib/i18n";

interface StudentRef {
  fullName: string;
  email: string;
  skills?: string[];
  interests?: string;
}

interface TopicRef {
  title: string;
}

interface InterestItem {
  _id: string;
  student: StudentRef;
  topic: TopicRef;
  status: "pending" | "accepted" | "rejected";
  matchScore?: number;
  aiMatchSummary?: string;
  studentNote?: string;
}

export default function Requests() {
  const t = useT();
  const [items, setItems] = useState<InterestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deciding, setDeciding] = useState<Record<string, boolean>>({});

  function load() {
    setLoading(true);
    api
      .get<{ interests: InterestItem[] }>("/interests/mine")
      .then((res) => setItems(res.data.interests))
      .catch(() => setError(t("requests.loadError")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(id: string, decision: "accept" | "reject") {
    setDeciding((s) => ({ ...s, [id]: true }));
    try {
      await api.patch(`/interests/${id}/decision`, { decision });
      load();
    } catch {
      alert(t("requests.decisionError"));
    } finally {
      setDeciding((s) => ({ ...s, [id]: false }));
    }
  }

  const pending = items.filter((i) => i.status === "pending");
  const decided = items.filter((i) => i.status !== "pending");

  return (
    <div className="px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("requests.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("requests.subtitle")}
          </p>
        </div>

        {loading && <div className="text-sm text-slate-500 dark:text-slate-400">{t("requests.loading")}</div>}
        {error && (
          <div className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {!loading && !error && pending.length === 0 && (
          <div className="text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-center mb-6">
            {t("requests.empty")}
          </div>
        )}

        <div className="space-y-3 mb-8">
          {pending.map((item) => (
            <div key={item._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.student.fullName}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.student.email}</div>
                </div>
                {item.matchScore !== undefined && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand text-white">
                    {item.matchScore}% {t("requests.affinity")}
                  </span>
                )}
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t("requests.interestedIn")} <span className="text-slate-700 dark:text-slate-300">{item.topic.title}</span>
              </div>

              {item.aiMatchSummary && (
                <div className="mt-3 text-xs bg-brand-light text-brand-dark rounded-lg px-3 py-2 leading-relaxed">
                  <strong>{t("requests.aiWhyFits")}</strong> {item.aiMatchSummary}
                </div>
              )}

              {item.studentNote && (
                <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 italic">"{item.studentNote}"</div>
              )}

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => decide(item._id, "accept")}
                  disabled={deciding[item._id]}
                  className="text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition disabled:opacity-60"
                >
                  {t("requests.accept")}
                </button>
                <button
                  onClick={() => decide(item._id, "reject")}
                  disabled={deciding[item._id]}
                  className="text-xs px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition disabled:opacity-60"
                >
                  {t("requests.reject")}
                </button>
              </div>
            </div>
          ))}
        </div>

        {decided.length > 0 && (
          <>
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3">
              {t("requests.processedSection")}
            </h2>
            <div className="space-y-2">
              {decided.map((item) => (
                <div
                  key={item._id}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="text-sm text-slate-800 dark:text-slate-100">{item.student.fullName}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{item.topic.title}</div>
                  </div>
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      item.status === "accepted"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {item.status === "accepted" ? t("requests.accepted") : t("requests.rejected")}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}