import { useEffect, useState } from "react";
import api from "../lib/api";
import { useT } from "../lib/i18n";

interface TutorRef {
  fullName: string;
}

interface ProposalItem {
  _id: string;
  title: string;
  description: string;
  type: "TFM" | "TFG";
  tutor: TutorRef;
  status: "pending" | "revision_requested" | "accepted" | "rejected";
  revisionNote?: string;
  revisionCount: number;
}

const statusLabelKeys: Record<string, "proposalStatus.pending" | "proposalStatus.revision_requested" | "proposalStatus.accepted" | "proposalStatus.rejected"> = {
  pending: "proposalStatus.pending",
  revision_requested: "proposalStatus.revision_requested",
  accepted: "proposalStatus.accepted",
  rejected: "proposalStatus.rejected",
};
const statusColors: Record<string, string> = {
  pending: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
  revision_requested: "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400",
  accepted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400",
};

export default function MyProposals() {
  const t = useT();
  const [items, setItems] = useState<ProposalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function load() {
    setLoading(true);
    api
      .get<{ proposals: ProposalItem[] }>("/proposals/mine")
      .then((res) => setItems(res.data.proposals))
      .catch(() => setError(t("myProposals.loadError")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(item: ProposalItem) {
    setEditingId(item._id);
    setEditTitle(item.title);
    setEditDescription(item.description);
  }

  async function resubmit(id: string) {
    if (editTitle.trim().length < 5 || editDescription.trim().length < 20) {
      alert(t("myProposals.lengthError"));
      return;
    }
    setSubmitting(true);
    try {
      await api.patch(`/proposals/${id}`, { title: editTitle, description: editDescription });
      setEditingId(null);
      load();
    } catch (err: any) {
      alert(err?.response?.data?.message || t("myProposals.resubmitError"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("myProposals.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("myProposals.subtitle")}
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
            {t("myProposals.empty")}{" "}
            <a href="/propose-topic" className="text-brand font-medium">{t("myProposals.proposeOne")}</a>
          </div>
        )}

        <div className="space-y-3">
          {items.map((item) => (
            <div key={item._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.title}</div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[item.status]}`}>
                  {t(statusLabelKeys[item.status])}
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t("myProposals.tutorPrefix")} {item.tutor?.fullName} · {item.type}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{item.description}</p>

              {item.status === "revision_requested" && item.revisionNote && (
                <div className="mt-3 text-xs bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 rounded-lg px-3 py-2 leading-relaxed">
                  <strong>{t("myProposals.tutorAsksChanges")}</strong> {item.revisionNote}
                </div>
              )}

              {item.status === "revision_requested" && editingId !== item._id && (
                <button
                  onClick={() => startEdit(item)}
                  className="text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition mt-3"
                >
                  {t("myProposals.editAndResend")}
                </button>
              )}

              {editingId === item._id && (
                <div className="mt-3 space-y-2">
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full text-xs border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
                    placeholder={t("myProposals.titlePlaceholder")}
                  />
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    rows={4}
                    className="w-full text-xs border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
                    placeholder={t("myProposals.descriptionPlaceholder")}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => resubmit(item._id)}
                      disabled={submitting}
                      className="text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition disabled:opacity-60"
                    >
                      {submitting ? t("myProposals.sending") : t("myProposals.resubmit")}
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-xs px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition"
                    >
                      {t("myProposals.cancel")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}