import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../store/auth";
import { useUI } from "../store/ui";
import { useT } from "../lib/i18n";

type DocType = "proposal" | "progress_report" | "memory";

interface DocumentItem {
  _id: string;
  type: DocType;
  fileName: string;
  status: "submitted" | "approved" | "revision_requested";
  aiSummary?: string;
  aiMissingSections?: string[];
  reviewNote?: string;
  createdAt: string;
}

const typeLabelKeys: Record<DocType, "docType.proposal" | "docType.progress_report" | "docType.memory"> = {
  proposal: "docType.proposal",
  progress_report: "docType.progress_report",
  memory: "docType.memory",
};
const statusLabelKeys: Record<string, "docStatus.submitted" | "docStatus.approved" | "docStatus.revision_requested"> = {
  submitted: "docStatus.submitted",
  approved: "docStatus.approved",
  revision_requested: "docStatus.revision_requested",
};
const statusColors: Record<string, string> = {
  submitted: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
  approved: "bg-emerald-50 text-emerald-700",
  revision_requested: "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400",
};

export default function Documents() {
  const t = useT();
  const lang = useUI((s) => s.lang);
  const { workId } = useParams<{ workId: string }>();
  const user = useAuth((s) => s.user);
  const isTutor = user?.role === "tutor";

  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [docType, setDocType] = useState<DocType>("proposal");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [reviewNote, setReviewNote] = useState<Record<string, string>>({});
  const [reviewing, setReviewing] = useState<Record<string, boolean>>({});

  function load() {
    setLoading(true);
    api
      .get<{ documents: DocumentItem[] }>(`/documents/${workId}`)
      .then((res) => setDocs(res.data.documents))
      .catch(() => setError(t("documents.loadError")))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [workId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      alert(t("documents.selectPdf"));
      return;
    }
    if (file.type !== "application/pdf") {
      alert(t("documents.onlyPdf"));
      return;
    }

    const formData = new FormData();
    formData.append("type", docType);
    formData.append("file", file);

    setSubmitting(true);
    try {
      await api.post(`/documents/${workId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setFile(null);
      load();
    } catch (err: any) {
      alert(err?.response?.data?.message || t("documents.submitError"));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDownload(id: string, fileName: string) {
    const res = await api.get(`/documents/file/${id}`, { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async function handleReview(id: string, decision: "approve" | "request_revision") {
    const note = reviewNote[id]?.trim();
    if (decision === "request_revision" && !note) {
      alert(t("documents.needNoteError"));
      return;
    }
    setReviewing((s) => ({ ...s, [id]: true }));
    try {
      await api.patch(`/documents/${id}/review`, { decision, note: note || undefined });
      load();
    } catch {
      alert(t("documents.reviewError"));
    } finally {
      setReviewing((s) => ({ ...s, [id]: false }));
    }
  }

  return (
    <div className="px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("documents.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isTutor
              ? t("documents.subtitleTutor")
              : t("documents.subtitleStudent")}
          </p>
        </div>

        {!isTutor && (
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 mb-6 space-y-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">{t("documents.docTypeLabel")}</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as DocType)}
                className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
              >
                <option value="proposal">{t("docType.proposal")}</option>
                <option value="progress_report">{t("docType.progress_report")}</option>
                <option value="memory">{t("docType.memory")}</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">{t("documents.pdfFileLabel")}</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 file:mr-3 file:text-xs file:px-3 file:py-1.5 file:rounded-md file:border-0 file:bg-brand-light file:text-brand-dark"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="text-xs px-4 py-2.5 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition disabled:opacity-60"
            >
              {submitting ? t("documents.analyzingSending") : t("documents.submit")}
            </button>
          </form>
        )}

        {loading && <div className="text-sm text-slate-500 dark:text-slate-400">{t("common.loading")}</div>}
        {error && (
          <div className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {!loading && !error && docs.length === 0 && (
          <div className="text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-center">
            {t("documents.empty")}
          </div>
        )}

        <div className="space-y-3">
          {docs.map((doc) => (
            <div key={doc._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{t(typeLabelKeys[doc.type])}</span>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[doc.status]}`}>
                  {t(statusLabelKeys[doc.status])}
                </span>
              </div>
              <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                {new Date(doc.createdAt).toLocaleDateString(lang === "es" ? "es-ES" : "en-US")}
              </div>

              <button
                onClick={() => handleDownload(doc._id, doc.fileName)}
                className="text-xs text-brand font-medium mt-2 flex items-center gap-1"
              >
                📄 {doc.fileName}
              </button>

              {doc.aiSummary && (
                <div className="mt-3 text-xs bg-brand-light text-brand-dark rounded-lg px-3 py-2 leading-relaxed">
                  <strong>{t("documents.aiSummary")}</strong> {doc.aiSummary}
                </div>
              )}
              {doc.aiMissingSections && doc.aiMissingSections.length > 0 && (
                <div className="mt-2 text-xs bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 rounded-lg px-3 py-2 leading-relaxed">
                  <strong>{t("documents.aiMissingSections")}</strong> {doc.aiMissingSections.join(", ")}
                </div>
              )}
              {doc.reviewNote && (
                <div className="mt-2 text-xs bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 rounded-lg px-3 py-2 leading-relaxed border border-slate-100 dark:border-slate-800">
                  <strong>{t("documents.tutorNote")}</strong> {doc.reviewNote}
                </div>
              )}

              {isTutor && doc.status === "submitted" && (
                <div className="mt-4 space-y-2">
                  <textarea
                    value={reviewNote[doc._id] || ""}
                    onChange={(e) => setReviewNote((s) => ({ ...s, [doc._id]: e.target.value }))}
                    placeholder={t("documents.notePlaceholder")}
                    rows={2}
                    className="w-full text-xs border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReview(doc._id, "approve")}
                      disabled={reviewing[doc._id]}
                      className="text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition disabled:opacity-60"
                    >
                      {t("documents.approve")}
                    </button>
                    <button
                      onClick={() => handleReview(doc._id, "request_revision")}
                      disabled={reviewing[doc._id]}
                      className="text-xs px-4 py-2 rounded-lg border border-amber-400 dark:border-amber-700 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/40 transition disabled:opacity-60"
                    >
                      {t("documents.requestChanges")}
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