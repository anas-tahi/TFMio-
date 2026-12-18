import { useEffect, useState } from "react";
import api from "../lib/api";
import { useT } from "../lib/i18n";

interface StudentRef {
  fullName: string;
  email: string;
}

interface ProposalItem {
  _id: string;
  student: StudentRef;
  title: string;
  description: string;
  type: "TFM" | "TFG";
  status: "pending" | "revision_requested" | "accepted" | "rejected";
  revisionNote?: string;
  revisionCount: number;
}

export default function Proposals() {
  const t = useT();
  const [items, setItems] = useState<ProposalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});
  const [showNoteFor, setShowNoteFor] = useState<string | null>(null);

  function load() {
    setLoading(true);
    api
      .get<{ proposals: ProposalItem[] }>("/proposals/received")
      .then((res) => setItems(res.data.proposals))
      .catch(() => setError(t("proposals.loadError")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(id: string, decision: "accept" | "reject" | "request_changes") {
    const note = noteDraft[id]?.trim();
    if (decision === "request_changes" && !note) {
      alert(t("proposals.needNoteError"));
      return;
    }
    setBusy((s) => ({ ...s, [id]: true }));
    try {
      await api.patch(`/proposals/${id}/decision`, { decision, note: note || undefined });
      setShowNoteFor(null);
      load();
    } catch (err: any) {
      alert(err?.response?.data?.message || t("proposals.decisionError"));
    } finally {
      setBusy((s) => ({ ...s, [id]: false }));
    }
  }

  const pending = items.filter((i) => i.status === "pending");
  const decided = items.filter((i) => i.status !== "pending");

  const statusLabelKeys: Record<string, "proposalStatus.revision_requested" | "proposalStatus.accepted" | "proposalStatus.rejected"> = {
    revision_requested: "proposalStatus.revision_requested",
    accepted: "proposalStatus.accepted",
    rejected: "proposalStatus.rejected",
  };
  const statusColors: Record<string, string> = {
    revision_requested: "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400",
    accepted: "bg-emerald-50 text-emerald-700",
    rejected: "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400",
  };

  return (
    <div className="px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("proposals.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("proposals.subtitle")}
          </p>
        </div>

        {loading && <div className="text-sm text-slate-500 dark:text-slate-400">{t("common.loading")}</div>}
        {error && (
          <div className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {!loading && !error && pending.length === 0 && (
          <div className="text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-center mb-6">
            {t("proposals.empty")}
          </div>
        )}

        <div className="space-y-3 mb-8">
          {pending.map((item) => (
            <div key={item._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.student.fullName}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.student.email}</div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {item.type}
                </span>
              </div>

              <div className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-3">{item.title}</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{item.description}</p>

              {item.revisionCount > 0 && (
                <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-2">
                  {t("proposals.resentAfter")} {item.revisionCount} {t("proposals.rounds")}
                </div>
              )}

              {showNoteFor === item._id && (
                <textarea
                  value={noteDraft[item._id] || ""}
                  onChange={(e) => setNoteDraft((s) => ({ ...s, [item._id]: e.target.value }))}
                  placeholder={t("proposals.notePlaceholder")}
                  rows={3}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 mt-3"
                />
              )}

              <div className="flex flex-wrap gap-2 mt-4">
                <button
                  onClick={() => decide(item._id, "accept")}
                  disabled={busy[item._id]}
                  className="text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition disabled:opacity-60"
                >
                  {t("proposals.accept")}
                </button>
                {showNoteFor === item._id ? (
                  <button
                    onClick={() => decide(item._id, "request_changes")}
                    disabled={busy[item._id]}
                    className="text-xs px-4 py-2 rounded-lg bg-amber-500 text-white font-medium hover:bg-amber-600 dark:hover:bg-amber-700 transition disabled:opacity-60"
                  >
                    {t("proposals.sendChangeRequest")}
                  </button>
                ) : (
                  <button
                    onClick={() => setShowNoteFor(item._id)}
                    disabled={busy[item._id]}
                    className="text-xs px-4 py-2 rounded-lg border border-amber-400 dark:border-amber-700 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/40 transition disabled:opacity-60"
                  >
                    {t("proposals.requestChanges")}
                  </button>
                )}
                <button
                  onClick={() => decide(item._id, "reject")}
                  disabled={busy[item._id]}
                  className="text-xs px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition disabled:opacity-60"
                >
                  {t("proposals.reject")}
                </button>
              </div>
            </div>
          ))}
        </div>

        {decided.length > 0 && (
          <>
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3">
              {t("proposals.historySection")}
            </h2>
            <div className="space-y-2">
              {decided.map((item) => (
                <div
                  key={item._id}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="text-sm text-slate-800 dark:text-slate-100">{item.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{item.student.fullName}</div>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[item.status]}`}>
                    {t(statusLabelKeys[item.status])}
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